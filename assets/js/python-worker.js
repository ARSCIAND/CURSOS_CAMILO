/* python-worker.js — Python en segundo plano, para que un bucle infinito
   no congele la página. Mensajes: entra {id, codigo, respuestas, semilla}
   o {id, codigo, casos} para corregir un ejercicio;
   salen {tipo: 'listo' | 'fallo' | 'texto' | 'pide' | 'corrige' | 'fin'}. */

importScripts('motor-python.js' + self.location.search, '../../vendor/pyodide/pyodide.js');

const LIMITE = 100000; // caracteres de salida por ejecución
let id = 0;
let escritos = 0;
let bufer = '';
let ultimo = 0;

// Los print() se agrupan: miles de mensajes por segundo congelarían la página
function enviar() {
  if (bufer) postMessage({ tipo: 'texto', id, texto: bufer });
  bufer = '';
  ultimo = performance.now();
}

const motor = crearMotorPython(loadPyodide, new URL('../../vendor/pyodide/', self.location.href).href, {
  alEscribir(texto) {
    if (escritos > LIMITE) return;
    escritos += texto.length;
    bufer += escritos > LIMITE ? texto.slice(0, 2000) + '\n… (salida recortada: es demasiado larga)\n' : texto;
    if (escritos > LIMITE || performance.now() - ultimo > 60) enviar();
  },
  alPausar: enviar,
  alPedir() { enviar(); postMessage({ tipo: 'pide', id }); },
});
motor.then(() => postMessage({ tipo: 'listo' }), (e) => postMessage({ tipo: 'fallo', mensaje: String(e) }));

let cola = Promise.resolve();
self.onmessage = ({ data }) => {
  cola = cola.then(async () => {
    const m = await motor;
    id = data.id;
    escritos = 0;
    let resultado;
    if (data.casos) {
      await m.preparar(data.codigo);
      postMessage({ tipo: 'corrige', id });
      resultado = { casos: m.comprobar(data.codigo, data.casos) };
    } else resultado = await m.ejecutar(data.codigo, data.respuestas, data.semilla);
    enviar();
    postMessage({ tipo: 'fin', id, resultado });
  }).catch((e) => postMessage({ tipo: 'fin', id: data.id, resultado: { error: String(e && e.message || e), tipo: 'Fatal' } }));
};
