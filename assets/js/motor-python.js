/* motor-python.js — cómo se ejecuta un programa del estudiante.
   No toca la página: lo usan el worker (python-worker.js) y las pruebas (pruebas/).

   input(): un worker no puede quedarse esperando al usuario sin cabeceras especiales
   del servidor, que GitHub Pages no permite. Por eso, cuando falta una respuesta, el
   programa se corta, la página la pide y se ejecuta de nuevo desde el principio con las
   respuestas ya dadas. La semilla de random se repite para que el resultado sea el mismo. */

const PREPARACION_PYTHON = `
import ast, asyncio, builtins, inspect, io, json, linecache, os, random, re, shutil, sys, tempfile, time, traceback, types, unicodedata
from asyncio import events
from pyodide.code import eval_code_async

ARCHIVO = "programa.py"


class _FaltaRespuesta(BaseException):
    """input() necesita una respuesta que la página todavía no ha pedido."""


class _Consola(io.TextIOBase):
    """Envía la salida línea por línea, como una terminal."""
    def __init__(self):
        self.pendiente = ""
        self.captura = None  # lista: se guarda la salida en vez de mostrarla

    def writable(self):
        return True

    def write(self, texto):
        if _falta:  # un "except:" del estudiante se tragó la pausa: se repite aquí
            raise _FaltaRespuesta()
        if self.captura is not None:
            self.captura.append(texto)
            if len(self.captura) > 20000:
                raise _SalidaInfinita()
            return len(texto)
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
    global _adelanto
    if _comprobando:  # al corregir no se espera: solo se adelanta el reloj
        _adelanto += max(segundos, 0)
        return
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

    def time(self):
        return super().time() + _adelanto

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
_comprobando = False
_adelanto = 0.0  # segundos de espera que se saltaron al corregir


def _input(mensaje=""):
    global _falta
    if _falta:
        raise _FaltaRespuesta()
    if _comprobando:
        if _respuestas:
            return _respuestas.pop(0)
        raise EOFError("El programa pide más datos de los que necesita este ejercicio")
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


# ---------- Corrector de ejercicios ----------
# Cada comprobación es un pequeño código Python (ver cursos/python/comprobaciones.js)
# que usa programa(...) para correr la solución del estudiante y espera(...) para evaluarla.

class _NoCumple(Exception):
    """La solución funciona, pero no hace lo que pide el ejercicio."""


class _ErrorAlumno(Exception):
    """El código del estudiante falló mientras se comprobaba."""
    def __init__(self, error, contexto):
        self.datos = _describir(error)
        self.contexto = contexto


class _SalidaInfinita(BaseException):
    pass


def espera(condicion, mensaje):
    if not condicion:
        raise _NoCumple(mensaje)


def norm(texto):
    """Minúsculas y sin tildes, para no exigir una escritura exacta."""
    texto = unicodedata.normalize("NFD", str(texto).lower())
    return "".join(c for c in texto if not unicodedata.combining(c))


def _cambiar(arbol, nombre, valor):
    """Reemplaza el valor inicial de una variable del enunciado."""
    def nodo(viejo):
        nuevo = ast.parse(repr(valor), mode="eval").body
        for n in ast.walk(nuevo):
            ast.copy_location(n, viejo)
        return nuevo
    es = lambda t: isinstance(t, ast.Name) and t.id == nombre
    for n in arbol.body:
        if isinstance(n, ast.AnnAssign) and n.value and es(n.target):
            n.value = nodo(n.value)
            return
        if isinstance(n, ast.Assign):
            for t in n.targets:
                if es(t):
                    n.value = nodo(n.value)
                    return
                if isinstance(t, ast.Tuple) and isinstance(n.value, ast.Tuple) and len(t.elts) == len(n.value.elts):
                    for i, e in enumerate(t.elts):
                        if es(e):
                            n.value.elts[i] = nodo(n.value.elts[i])
                            return
    raise _NoCumple(f"No encuentro la variable «{nombre}». Conserva la línea que venía en el ejercicio.")


_conexiones = []  # bases de datos que abrió el programa que se está corrigiendo


def _vigilar_sql():
    """Anota las consultas y el contenido de cada base de datos. → función para dejar de hacerlo."""
    import sqlite3
    conectar = sqlite3.connect

    class Conexion(sqlite3.Connection):
        def __init__(self, *args, **kwargs):
            super().__init__(*args, **kwargs)
            self.consultas, self.copia = [], None
            self.set_trace_callback(self.consultas.append)
            _conexiones.append(self)

        def copiar(self):
            if self.copia is None:
                self.set_trace_callback(None)
                formato, self.row_factory = self.row_factory, None
                self.copia = "\\n".join(self.iterdump())
                self.row_factory = formato

        def close(self):
            try:
                self.copiar()
            except sqlite3.Error:  # ya estaba cerrada
                pass
            super().close()

    sqlite3.connect = lambda *args, **kwargs: conectar(*args, **{**kwargs, "factory": Conexion})

    def terminar():
        sqlite3.connect = conectar
    return terminar


class _Programa:
    """Una ejecución completa del código del estudiante."""
    def __init__(self, codigo, entradas, cambios, tolera=False):
        os.chdir(tempfile.mkdtemp(dir=_carpeta))  # cada ejecución empieza sin archivos
        partes = [f"{k} = {v!r}" for k, v in cambios.items()]
        if entradas:
            partes.append("la respuesta " + repr(entradas[0]))
        self._contexto = "Con " + " y ".join(partes) if partes else ""
        try:
            self.arbol = ast.parse(codigo, ARCHIVO)
        except SyntaxError as error:
            raise _ErrorAlumno(error, "")
        for nombre, valor in cambios.items():
            _cambiar(self.arbol, nombre, valor)
        modulo = types.ModuleType("__main__")
        modulo.__file__ = ARCHIVO
        sys.modules["__main__"] = modulo
        linecache.cache[ARCHIVO] = (len(codigo), codigo.splitlines(True), None, ARCHIVO)
        self.v = modulo.__dict__
        self._entradas = list(entradas or [])
        _conexiones.clear()
        try:
            self._correr(lambda: exec(compile(self.arbol, ARCHIVO, "exec"), self.v), self._contexto)
        except _ErrorAlumno:
            if not tolera:  # solo para ejercicios que pueden fallar al azar
                raise
        self._bases = list(_conexiones)
        for c in self._bases:
            if c.copia is None:
                c.copiar()
        self.consultas = [q for c in self._bases for q in c.consultas]
        self.salida = self.texto
        self.pidio = len(entradas or []) - len(_respuestas)
        self.lineas = [l.strip() for l in self.salida.splitlines() if l.strip()]
        self.numeros = [float(n) for n in re.findall(r"(?<![\\d.])-?\\d+(?:\\.\\d+)?", self.salida)]

    def _correr(self, accion, contexto):
        _respuestas[:] = self._entradas
        _consola.captura = []
        inicio = _adelanto
        try:
            return accion()
        except SystemExit:
            pass
        except _SalidaInfinita:
            raise _NoCumple("Tu programa imprime sin parar. Revisa la condición del bucle.")
        except BaseException as error:
            raise _ErrorAlumno(error, contexto)
        finally:
            self.espero = _adelanto - inicio
            self.texto = "".join(_consola.captura)
            _consola.captura = None

    # --- Qué mostró ---
    def dice(self, *palabras):
        return all(re.search(r"\\b" + re.escape(norm(p)) + r"\\b", norm(self.salida)) for p in palabras)

    def tiene(self, numero, margen=1e-6):
        return any(abs(n - numero) <= margen for n in self.numeros)

    def sin(self, *textos):
        """La salida sin esos textos: sirve para comparar dos ejecuciones."""
        s = norm(self.salida)
        for t in textos:
            s = s.replace(norm(t), "")
        return " ".join(s.split())

    # --- Cómo está escrito ---
    def usa(self, *nodos):
        return any(type(n).__name__ in nodos for n in ast.walk(self.arbol))

    def menciona(self, *nombres):
        """¿Usa alguna de esas funciones o métodos?"""
        return any(getattr(n, "id", getattr(n, "attr", getattr(n, "name", None))) in nombres for n in ast.walk(self.arbol))

    def guarda(self, valor):
        """¿Alguna variable del estudiante tiene ese valor?"""
        return any(type(x) is type(valor) and x == valor for k, x in list(self.v.items()) if not k.startswith("__"))

    # --- Funciones ---
    def devuelve(self, nombre, args, esperado):
        f = self.v.get(nombre)
        espera(isinstance(f, types.FunctionType), f"No encuentro la función «{nombre}». Revisa que conserve ese nombre.")
        llamada = f"{nombre}({', '.join(map(repr, args))})"
        try:
            inspect.signature(f).bind(*args)
        except TypeError:
            raise _NoCumple(f"La función «{nombre}» debe poder llamarse así: {llamada}")
        self._comparar(llamada, self._correr(lambda: f(*args), f"Al llamar {llamada}"), esperado)

    def _comparar(self, llamada, r, esperado, margen=1e-6):
        espera(r is not None, f"{llamada} no devuelve nada. Usa return para devolver el resultado.")
        igual = r == esperado or (isinstance(r, float) and isinstance(esperado, (int, float)) and abs(r - esperado) < margen)
        espera(igual, f"{llamada} debería dar {esperado!r}, pero da {r!r}.")

    # --- Código escrito por la comprobación, que usa lo que definió el estudiante ---
    # Después de cada uno, p.texto tiene lo que se mostró al ejecutarlo.
    def evalua(self, expresion):
        return self._correr(lambda: eval(expresion, self.v), f"Al usar {expresion}")

    def da(self, expresion, esperado, margen=1e-6):
        self._comparar(expresion, self.evalua(expresion), esperado, margen)

    def ejecuta(self, codigo, contexto="Al probar tu función"):
        self._correr(lambda: exec(codigo, self.v), contexto)

    def errores(self, expresion):
        """Nombres del error que lanza (y de sus clases base), o [] si no lanza ninguno."""
        def intento():
            try:
                eval(expresion, self.v)
            except Exception as error:
                return [c.__name__ for c in type(error).__mro__]
            return []
        return self._correr(intento, f"Al usar {expresion}")

    def base(self, consulta):
        """Filas de una consulta sobre la base de datos tal como la dejó el programa."""
        import sqlite3
        fallo = "No encuentro la base de datos. Ábrela con sqlite3.connect()."
        for c in self._bases:
            copia = sqlite3.connect(":memory:")
            try:
                copia.executescript(c.copia)
                return copia.execute(consulta).fetchall()
            except sqlite3.Error as error:
                falta = re.search(r"no such (table|column): (\\w+)", str(error))
                fallo = f"No encuentro la {'tabla' if falta[1] == 'table' else 'columna'} «{falta[2]}». Revisa el CREATE TABLE." if falta else f"La base de datos da un error: {error}"
            finally:
                copia.close()
        raise _NoCumple(fallo)

    def archivo(self, nombre):
        try:
            with open(nombre, encoding="utf-8") as f:
                texto = f.read()
        except OSError:
            raise _NoCumple(f"No se creó el archivo {nombre}. Ábrelo con open() en modo \\"w\\".")
        espera(texto.strip(), f"El archivo {nombre} quedó vacío. Escribe en él y ciérralo: con with se cierra solo.")
        return texto


def _comprobar(codigo, casos):
    """→ [{nombre, ok, mensaje?, error?}] . Si el programa ni siquiera corre, se detiene ahí."""
    global _falta, _comprobando, _carpeta
    _falta, _comprobando = False, True
    _consola.pendiente = ""
    sys.stdout = sys.stderr = _consola
    sys.argv = [ARCHIVO]
    resultados = []
    _inicio, _carpeta = os.getcwd(), tempfile.mkdtemp()
    dejar_de_vigilar = lambda: None
    if "sqlite3" in codigo:
        try:
            dejar_de_vigilar = _vigilar_sql()
        except ImportError:  # no se pudo descargar: lo dirá el import del estudiante
            pass
    try:
        for nombre, prueba in json.loads(casos):
            random.seed(1)
            r = {"nombre": nombre, "ok": False}
            resultados.append(r)
            try:
                def programa(entradas=None, _tolera=False, **cambios):
                    return _Programa(codigo, entradas, cambios, _tolera)
                exec(prueba, {"programa": programa, "espera": espera, "norm": norm, "re": re, "ast": ast})
                r["ok"] = True
            except _NoCumple as e:
                r["mensaje"] = str(e)
            except _ErrorAlumno as e:
                r.update(e.datos, contexto=e.contexto)
                if not e.contexto:
                    break
            except Exception as e:
                r["interno"] = repr(e)
    finally:
        dejar_de_vigilar()
        _conexiones.clear()
        os.chdir(_inicio)
        shutil.rmtree(_carpeta, ignore_errors=True)
        _comprobando = False
        _consola.captura = None
        _respuestas.clear()
    return json.dumps(resultados)

(_ejecutar, _comprobar)
`;

/** Prepara Pyodide. alEscribir(texto) recibe la salida; alPedir() avisa que input() espera. */
async function crearMotorPython(cargarPyodide, indexURL, { alEscribir, alPedir, alPausar = () => {} }) {
  const py = await cargarPyodide({ indexURL });
  const espacio = py.toPy({ _al_escribir: alEscribir, _al_pedir: alPedir, _al_pausar: alPausar, __name__: 'motor' });
  const [ejecutar, corregir] = py.runPython(PREPARACION_PYTHON, { globals: espacio });
  return {
    /** Carga los paquetes incluidos que van aparte (sqlite3). Si uno no está, el import
        del estudiante dará un ModuleNotFoundError normal. */
    async preparar(codigo) {
      try { await py.loadPackagesFromImports(codigo, { messageCallback() {}, errorCallback() {} }); } catch { /* ver arriba */ }
    },
    /** → {} si terminó bien, { falta } si input() espera, { error, tipo, linea } si falló */
    async ejecutar(codigo, respuestas = [], semilla = 1) {
      await this.preparar(codigo);
      return JSON.parse(await ejecutar(codigo, JSON.stringify(respuestas), semilla));
    },
    /** Antes hay que llamar a preparar(). casos: [[nombre, códigoPython]] → [{ nombre, ok, mensaje?, error?, tipo?, linea?, contexto? }] */
    comprobar(codigo, casos) { return JSON.parse(corregir(codigo, JSON.stringify(casos))); },
  };
}

globalThis.crearMotorPython = crearMotorPython;
