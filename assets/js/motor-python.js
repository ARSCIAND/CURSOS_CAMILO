/* motor-python.js — cómo se ejecuta un programa del estudiante.
   No toca la página: lo usan el worker (python-worker.js) y las pruebas (pruebas/).

   input(): un worker no puede quedarse esperando al usuario sin cabeceras especiales
   del servidor, que GitHub Pages no permite. Por eso, cuando falta una respuesta, el
   programa se corta, la página la pide y se ejecuta de nuevo desde el principio con las
   respuestas ya dadas. La semilla de random se repite para que el resultado sea el mismo. */

const PREPARACION_PYTHON = `
import asyncio, builtins, io, json, linecache, random, sys, time, traceback, types
from asyncio import events
from pyodide.code import eval_code_async

ARCHIVO = "programa.py"


class _FaltaRespuesta(BaseException):
    """input() necesita una respuesta que la página todavía no ha pedido."""


class _Consola(io.TextIOBase):
    """Envía la salida línea por línea, como una terminal."""
    def __init__(self):
        self.pendiente = ""

    def writable(self):
        return True

    def write(self, texto):
        if _falta:  # un "except:" del estudiante se tragó la pausa: se repite aquí
            raise _FaltaRespuesta()
        self.pendiente += texto
        if "\\n" in texto:
            self.flush()
        return len(texto)

    def flush(self):
        if self.pendiente:
            texto, self.pendiente = self.pendiente, ""
            _al_escribir(texto)


_dormir = time.sleep


def _sleep(segundos):
    # Muestra lo escrito antes de quedarse esperando
    _consola.flush()
    _al_pausar()
    _dormir(segundos)


time.sleep = _sleep


class _Reloj:
    """Selector mínimo: aquí no hay red que vigilar, solo esperas de tiempo."""
    def select(self, espera):
        if espera and espera > 0:
            time.sleep(espera)
        return []


class _Bucle(asyncio.BaseEventLoop):
    def __init__(self):
        super().__init__()
        self._selector = _Reloj()

    def _process_events(self, eventos):
        pass

    def _write_to_self(self):
        pass


def _asyncio_run(main, *, debug=None, loop_factory=None):
    # El asyncio.run original falla porque Pyodide ya tiene un bucle en marcha
    if not asyncio.iscoroutine(main):
        raise ValueError(f"a coroutine was expected, got {main!r}")
    anterior = events._get_running_loop()
    events._set_running_loop(None)
    bucle = _Bucle()
    try:
        return bucle.run_until_complete(main)
    finally:
        try:
            pendientes = asyncio.all_tasks(bucle)
            for tarea in pendientes:
                tarea.cancel()
            if pendientes:
                bucle.run_until_complete(asyncio.gather(*pendientes, return_exceptions=True))
            bucle.run_until_complete(bucle.shutdown_asyncgens())
        finally:
            bucle.close()
            events._set_running_loop(anterior)


asyncio.run = _asyncio_run
_consola = _Consola()
_respuestas = []
_falta = False


def _input(mensaje=""):
    global _falta
    if _falta:
        raise _FaltaRespuesta()
    _consola.write(str(mensaje))
    if _respuestas:
        respuesta = _respuestas.pop(0)
        _consola.write(respuesta + "\\n")
        return respuesta
    _consola.flush()
    _falta = True
    _al_pedir()
    raise _FaltaRespuesta()


builtins.input = _input


def _describir(error):
    """Traza como la de una terminal, solo con las líneas del estudiante."""
    tb = error.__traceback__
    while tb and tb.tb_frame.f_code.co_filename != ARCHIVO:
        tb = tb.tb_next
    linea = getattr(error, "lineno", None) if isinstance(error, SyntaxError) else None
    paso = tb
    while paso:
        if paso.tb_frame.f_code.co_filename == ARCHIVO:
            linea = paso.tb_lineno
        paso = paso.tb_next
    texto = "".join(traceback.format_exception(type(error), error, tb)).rstrip()
    return {"error": texto, "tipo": type(error).__name__, "linea": linea}


async def _ejecutar(codigo, respuestas, semilla):
    global _falta
    _falta = False
    _respuestas[:] = json.loads(respuestas)
    _consola.pendiente = ""
    sys.stdout = sys.stderr = _consola
    sys.argv = [ARCHIVO]
    random.seed(semilla)
    # Módulo nuevo en cada ejecución, igual que al correr un archivo .py
    modulo = types.ModuleType("__main__")
    modulo.__file__ = ARCHIVO
    sys.modules["__main__"] = modulo
    linecache.cache[ARCHIVO] = (len(codigo), codigo.splitlines(True), None, ARCHIVO)
    resultado = {}
    try:
        await eval_code_async(codigo, modulo.__dict__, filename=ARCHIVO)
    except _FaltaRespuesta:
        pass
    except SystemExit as fin:
        if isinstance(fin.code, str) and not _falta:
            _consola.write(fin.code + "\\n")
    except BaseException as error:
        resultado = _describir(error)
    _consola.flush()
    if _falta:
        resultado = {"falta": True}
    return json.dumps(resultado)

_ejecutar
`;

/** Prepara Pyodide. alEscribir(texto) recibe la salida; alPedir() avisa que input() espera. */
async function crearMotorPython(cargarPyodide, indexURL, { alEscribir, alPedir, alPausar = () => {} }) {
  const py = await cargarPyodide({ indexURL });
  const espacio = py.toPy({ _al_escribir: alEscribir, _al_pedir: alPedir, _al_pausar: alPausar, __name__: 'motor' });
  const ejecutar = py.runPython(PREPARACION_PYTHON, { globals: espacio });
  return {
    /** → {} si terminó bien, { falta } si input() espera, { error, tipo, linea } si falló */
    async ejecutar(codigo, respuestas = [], semilla = 1) {
      // Paquetes incluidos que hay que cargar aparte (sqlite3). Si uno no está, el import
      // del estudiante dará un ModuleNotFoundError normal.
      try { await py.loadPackagesFromImports(codigo, { messageCallback() {}, errorCallback() {} }); } catch { /* ver arriba */ }
      return JSON.parse(await ejecutar(codigo, JSON.stringify(respuestas), semilla));
    },
  };
}

globalThis.crearMotorPython = crearMotorPython;
