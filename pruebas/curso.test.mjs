/* Pruebas de la plataforma. Sin dependencias:  node --test pruebas/curso.test.mjs
   Ejecutan con el mismo motor de la página todos los ejemplos y soluciones del curso. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const leer = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8');

/* ---------- Catálogo y cursos ---------- */
const registrados = {};
const ctx = vm.createContext({ console, Plataforma: { registrarContenido: (id, c) => { registrados[id] = c; } } });
vm.runInContext(leer('cursos/catalogo.js') + '\n;globalThis.CATALOGO = CATALOGO;', ctx);
const disponibles = ctx.CATALOGO.filter(c => c.estado === 'disponible');
disponibles.forEach(c => c.archivos.forEach(f => vm.runInContext(leer(f), ctx)));

for (const meta of disponibles) {
  const c = registrados[meta.id];
  const todo = [...(c.lecciones || []), ...(c.examenes || []), ...(c.proyectos || [])];

  test(`${meta.id}: la estructura usa cada contenido exactamente una vez`, () => {
    const ids = todo.map(x => x.id);
    assert.equal(new Set(ids).size, ids.length, 'hay ids repetidos');
    const usados = c.niveles.flatMap(n => n.secciones.flatMap(s => s.items.map(i => i.id || i)));
    assert.deepEqual([...usados].sort(), [...ids].sort());
  });

  test(`${meta.id}: las preguntas de examen son válidas`, () => {
    for (const ex of c.examenes || []) for (const q of ex.questions) {
      assert.ok(q.options.length >= 2, q.question);
      assert.ok(Number.isInteger(q.correct) && q.options[q.correct] !== undefined, q.question);
      assert.equal(new Set(q.options).size, q.options.length, 'opciones repetidas: ' + q.question);
      assert.ok(q.explanation, 'sin explicación: ' + q.question);
    }
  });
}

test('la versión es la misma en utilidades.js e index.html', () => {
  const v = leer('assets/js/utilidades.js').match(/VERSION = '([\d.]+)'/)[1];
  const usos = [...leer('index.html').matchAll(/(?:src|href)="([^"?]+)\?v=([\d.]+)"/g)];
  assert.ok(usos.length >= 10, 'index.html no carga los archivos de la página');
  for (const [, archivo, x] of usos) { assert.equal(x, v); assert.ok(fs.existsSync(path.join(RAIZ, archivo)), archivo); }
});

/* ---------- Archivo de progreso ---------- */
/** Un navegador nuevo, con su propio almacenamiento. */
function equipo() {
  const mem = {};
  const c = vm.createContext({ console, window: { addEventListener() {}, matchMedia: () => ({ matches: false }) }, document: { addEventListener() {} },
    localStorage: { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); } } });
  const js = ['assets/js/utilidades.js', 'assets/js/ejecutor.js', 'assets/js/copia.js', 'assets/js/examen.js', 'cursos/catalogo.js', 'assets/js/plataforma.js',
    ...disponibles.flatMap(x => x.archivos)].map(leer).join('\n;');
  vm.runInContext(js + '\n;globalThis.x = { Copia, Progreso, Borradores, Plataforma, calcularNota, apruebaExamen };', c);
  return c.x;
}

test('el progreso viaja en el .md a otro equipo y continúa donde quedó', () => {
  const a = equipo(), b = equipo();
  a.Progreso.marcar('python', 'b1-intro');
  a.Progreso.registrarExamen('python', 'examen-basico', 80, true);
  a.Progreso.visitar('python', 'b3-operadores');
  a.Progreso.resolverReto('python/b1-intro/reto-1');
  a.Borradores.guardar('python/b1-intro/reto-1', 'x = """\n```\nñ"""');
  const md = a.Copia.crear();
  assert.match(md, /- \[x\] .+\n- \[ \] /);
  b.Progreso.visitar('python', 'b1-intro'); // abrió la primera clase antes de subirlo
  const r = b.Copia.restaurar(md.replace(/\n/g, '\r\n')); // también si un editor cambia los saltos
  assert.equal(r.nuevas, 2);
  assert.equal(r.item.id, 'b3-operadores');
  assert.equal(b.Progreso.retoResuelto('python/b1-intro/reto-1'), true);
  assert.equal(b.Progreso.examen('python', 'examen-basico').mejor, 80);
  assert.equal(b.Borradores.leer('python/b1-intro/reto-1'), a.Borradores.leer('python/b1-intro/reto-1'));
});

test('subir un archivo viejo no quita avance ni código más nuevo', () => {
  const a = equipo();
  a.Progreso.visitar('python', 'b1-intro');
  a.Borradores.guardar('p', 'viejo', 1000);
  const md = a.Copia.crear();
  a.Progreso.marcar('python', 'b1-intro');
  a.Progreso.visitar('python', 'b2-variables');
  a.Borradores.guardar('p', 'nuevo', 2000);
  assert.equal(a.Copia.restaurar(md).item.id, 'b2-variables');
  assert.equal(a.Progreso.completada('python', 'b1-intro'), true);
  assert.equal(a.Borradores.leer('p'), 'nuevo');
});

test('rechaza archivos ajenos y limpia datos manipulados', () => {
  const a = equipo();
  for (const t of ['', '# Notas', '```json\n{"a":1}\n```', '{"app":"aula-codigo","progreso":null}']) assert.throws(() => a.Copia.restaurar(t));
  a.Copia.restaurar(JSON.stringify({ app: 'aula-codigo', progreso: { python: { completadas: { falsa: 1 }, examenes: { 'examen-basico': { mejor: '<img src=x>', intentos: -4 } }, ultima: 'zzz' } }, codigo: { p: 5 } }));
  assert.equal(a.Progreso.examen('python', 'examen-basico').mejor, 0);
  assert.equal(a.Progreso.completada('python', 'falsa'), false);
  assert.equal(a.Progreso.curso('python').ultima, null);
  assert.equal(a.Borradores.leer('p'), null);
});

/* ---------- Nota de los exámenes ---------- */
test('la nota suma 70% de preguntas y 30% de ejercicios', () => {
  const { calcularNota: nota } = equipo();
  assert.equal(nota(20, 20, 2, 2), 100);
  assert.equal(nota(20, 20, 0, 2), 70);
  assert.equal(nota(19, 20, 0, 2), 67);
  assert.equal(nota(12, 20, 2, 2), 72);
  assert.equal(nota(16, 20, 1, 2), 71);
  assert.equal(nota(15, 20, 0, 0), 75); // curso sin ejercicios corregibles
});
test('para aprobar hacen falta 70 y al menos un ejercicio', () => {
  const { apruebaExamen: aprueba } = equipo();
  assert.equal(aprueba(70, 0, 2), false);
  assert.equal(aprueba(70, 1, 2), true);
  assert.equal(aprueba(69, 2, 2), false);
  assert.equal(aprueba(70, 0, 0), true); // examen sin ejercicios corregibles
});
test('un examen aprobado antes sigue aprobado, y las preguntas a medias se guardan', () => {
  const { Progreso: p } = equipo();
  p.registrarExamen('python', 'examen-basico', 75, true);
  p.registrarExamen('python', 'examen-basico', 40, false);
  assert.equal(p.completada('python', 'examen-basico'), true);
  assert.equal(p.examen('python', 'examen-basico').mejor, 75);
  p.preguntasListas('python', 'examen-intermedio', [1, 0]);
  p._d = null; // como al recargar la página
  assert.equal(p.preguntasListas('python', 'examen-intermedio').join(), '1,0');
  assert.equal(p.examen('python', 'examen-intermedio'), null);
  assert.equal(p.preguntasListas('python', 'examen-intermedio', null), null);
});

/* ---------- Motor de Python ---------- */
vm.runInThisContext(leer('assets/js/motor-python.js'));
const { loadPyodide } = createRequire(import.meta.url)(path.join(RAIZ, 'vendor/pyodide/pyodide.js'));
let salida = '';
const motor = await crearMotorPython(loadPyodide, path.join(RAIZ, 'vendor/pyodide/'), {
  alEscribir: (t) => { salida += t; }, alPedir: () => {},
});
async function correr(codigo, respuestas) {
  salida = '';
  return { ...(await motor.ejecutar(codigo, respuestas)), salida };
}

async function corregir(codigo, casos) {
  await motor.preparar(codigo);
  return motor.comprobar(codigo, casos);
}

for (const meta of disponibles.filter(c => c.lenguaje === 'python')) {
  const c = registrados[meta.id];
  for (const x of [...c.lecciones, ...c.examenes]) {
    test(`${meta.id}/${x.id}: ejemplos y soluciones funcionan`, async () => {
      for (const b of [...(x.blocks || []), ...(x.practical || [])]) {
        const codigo = b.type === 'example' ? b.code : b.solution;
        if (!codigo) continue;
        const r = await correr(codigo, Array(50).fill('5'));
        const azar = /random/.test(codigo) && r.tipo === 'Exception'; // reintentos que pueden agotarse a propósito
        assert.ok(!r.error || azar, `${b.title}\n${r.error}`);
        if (/unittest\.main/.test(codigo)) assert.match(r.salida, /Ran [1-9]/, `${b.title}: no ejecutó ninguna prueba`);
      }
    });
  }
}

/* ---------- Corrección automática ---------- */
for (const meta of disponibles.filter(c => c.lenguaje === 'python')) {
  const c = registrados[meta.id];
  const ejercicios = Object.fromEntries([...c.lecciones, ...c.examenes].flatMap(x =>
    [...(x.blocks || []).filter(b => b.type === 'exercise'), ...(x.practical || [])].map((e, i) => [`${x.id}/reto-${i + 1}`, e])));

  for (const [clave, { casos }] of Object.entries(c.comprobaciones || {})) {
    test(`comprobar ${clave}: acepta la solución y rechaza el punto de partida`, async () => {
      const ej = ejercicios[clave];
      assert.ok(ej, 'no existe ese ejercicio');
      for (const r of await corregir(ej.solution, casos)) assert.ok(r.ok, JSON.stringify(r));
      const inicio = await corregir(ej.starter, casos);
      assert.ok(inicio.some(r => !r.ok), 'aprueba sin hacer nada');
      assert.ok(inicio.every(r => !r.interno), JSON.stringify(inicio));
    });
  }
}

const { BIEN, MAL } = await import('./respuestas.mjs');
const casosDe = (clave) => registrados.python.comprobaciones[clave].casos;
test('acepta otras formas correctas de resolver', async () => {
  const fallos = [];
  for (const [clave, codigo] of BIEN) for (const r of await corregir(codigo, casosDe(clave))) if (!r.ok) fallos.push(`${clave}: ${JSON.stringify(r)}`);
  assert.deepEqual(fallos, []);
});
test('rechaza errores típicos y explica cuál es', async () => {
  for (const [clave, codigo, motivo] of MAL) {
    const r = await corregir(codigo, casosDe(clave));
    assert.ok(r.every(x => !x.interno), JSON.stringify(r));
    assert.match(r.filter(x => !x.ok).map(x => x.mensaje || x.error).join('\n'), motivo, `${clave}\n${codigo}`);
  }
});
test('corregir no deja archivos ni ve los de ejecuciones anteriores', async () => {
  await correr('open("tareas.txt", "w").write("viejo")');
  const r = await corregir('tareas = []\nprint(1)', casosDe('i6-archivos/reto-1'));
  assert.match(r[0].mensaje, /No se creó/);
  assert.equal((await correr('print(open("tareas.txt").read())')).salida, 'viejo\n');
});
test('corregir no altera las ejecuciones siguientes', async () => {
  await corregir('while True: print(1)', casosDe('b1-intro/reto-1'));
  assert.equal((await correr('print(input())', ['hola'])).salida, 'hola\nhola\n');
});

test('todos los ejercicios del curso se corrigen solos', () => {
  const c = registrados.python;
  const total = [...c.lecciones, ...c.examenes].reduce((n, x) => n + (x.blocks || []).filter(b => b.type === 'exercise').length + (x.practical || []).length, 0);
  assert.equal(Object.keys(c.comprobaciones).length, total);
});
test('corregir no espera de verdad, y ejecutar sí', async () => {
  const codigo = 'import asyncio\nasyncio.run(asyncio.sleep(0.2))';
  let t0 = performance.now();
  await corregir(codigo.replace('0.2', '30'), [['x', 'espera(29 < programa().espero < 31, "mal")']]).then(r => assert.ok(r[0].ok, JSON.stringify(r)));
  assert.ok(performance.now() - t0 < 5000);
  t0 = performance.now();
  await correr(codigo);
  assert.ok(performance.now() - t0 >= 190);
});

test('input(): pide, recibe y muestra la respuesta', async () => {
  const codigo = 'n = input("Nombre: ")\nprint("Hola", n)';
  assert.equal((await correr(codigo)).falta, true);
  assert.equal(salida, 'Nombre: ');
  assert.equal((await correr(codigo, ['Ana'])).salida, 'Nombre: Ana\nHola Ana\n');
});

test('input() dentro de un try/except genérico también pide la respuesta', async () => {
  const codigo = 'while True:\n    try:\n        x = int(input("n: "))\n        break\n    except:\n        print("mal")\nprint(x)';
  assert.equal((await correr(codigo)).falta, true);
  assert.equal(salida, 'n: ');
  assert.equal((await correr(codigo, ['a', '7'])).salida, 'n: a\nmal\nn: 7\n7\n');
});

test('random da lo mismo al repetir con más respuestas', async () => {
  const codigo = 'import random\nprint(random.random())\ninput()';
  const uno = (await correr(codigo)).salida;
  assert.ok((await correr(codigo, ['x'])).salida.startsWith(uno));
});

test('cada ejecución empieza limpia y como programa principal', async () => {
  await correr('x = 1');
  assert.equal((await correr('print(x)')).tipo, 'NameError');
  assert.equal((await correr('if __name__ == "__main__":\n    print("ok")')).salida, 'ok\n');
});

test('los errores muestran la línea del estudiante', async () => {
  const r = await correr('a = 1\nprint(a / 0)');
  assert.equal(r.linea, 2);
  assert.match(r.error, /programa\.py", line 2[\s\S]*print\(a \/ 0\)[\s\S]*ZeroDivisionError/);
  assert.doesNotMatch(r.error, /_pyodide|eval_code/);
  assert.equal((await correr('print("hola"')).linea, 1);
});

test('asyncio.run devuelve el valor y sys.exit no es un error', async () => {
  assert.equal((await correr('import asyncio\nasync def f():\n    await asyncio.sleep(0.01)\n    return 7\nprint(asyncio.run(f()))')).salida, '7\n');
  assert.equal((await correr('import sys\nprint("a", end="")\nsys.exit()')).error, undefined);
  assert.equal(salida, 'a');
});

test('un módulo que no está da ModuleNotFoundError', async () => {
  assert.equal((await correr('import modulo_que_no_existe')).tipo, 'ModuleNotFoundError');
});
