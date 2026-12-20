/* Corrección automática y pistas del nivel Avanzado.
   El formato está explicado en comprobaciones.js. */

Object.assign(COMPROBACIONES, {

  /* ---------- 1. Programación funcional ---------- */
  'a1-funcional/reto-1': {
    pistas: [
      'map(función, lista) aplica la función a cada elemento. La función puede ser una lambda: lambda n: n.capitalize()',
      'map() no devuelve una lista. Conviértelo con list(...) antes de mostrarlo.',
    ],
    casos: [
      ['Pone la primera letra en mayúscula', `
p, r = programa(), ["Ana", "Luis", "Marta"]
espera("<map object" not in p.salida, "Se muestra el objeto map, no los nombres. Conviértelo con list().")
espera(p.guarda(r) or str(r) in p.salida, f"El resultado debería ser {r}.")`],
      ['Funciona con otros nombres', `
p, r = programa(lista=["PEDRO", "eva"]), ["Pedro", "Eva"]
espera(p.guarda(r) or str(r) in p.salida, f"Con lista = ['PEDRO', 'eva'] debería quedar {r}.")`],
      ['Usa map y muestra el resultado', `
p = programa()
espera(p.menciona("map"), "Resuélvelo con map().")
espera(p.dice("Ana", "Luis", "Marta"), "Muestra la lista con print().")`],
    ],
  },
  'a1-funcional/reto-2': {
    pistas: [
      'reduce(función, lista) va combinando de a dos: la función recibe a (el resultado hasta ahora) y b (el siguiente número).',
      'La función debe devolver el mayor de los dos: a if a > b else b.',
    ],
    casos: [
      ['Encuentra el mayor', `
espera(programa().tiene(89), "Debería mostrarse 89.")`],
      ['Funciona con otras listas', `
espera(programa(lista=[100, 4, 7]).tiene(100), "Con lista = [100, 4, 7] debería mostrarse 100.")
espera(programa(lista=[-5, -2, -9]).tiene(-2), "Con lista = [-5, -2, -9] debería mostrarse -2. Si usas un valor inicial, quítalo.")`],
      ['Usa reduce, sin max()', `
p = programa()
espera(p.menciona("reduce"), "Resuélvelo con reduce().")
nombres = [n for n in ast.walk(p.arbol) if isinstance(n, ast.Name) and n.id == "max"]
espera(not nombres or any(isinstance(n.ctx, ast.Store) for n in nombres), "El reto es hacerlo sin la función max().")`],
    ],
  },

  /* ---------- 2. Context managers ---------- */
  'a2-context-managers/reto-1': {
    pistas: [
      'Lo que va antes de yield ocurre al entrar; lo que va después, al salir.',
      'Para la línea de guiones usa print("-" * 20).',
      'Pruébalo con with titulo(): y un print() adentro.',
    ],
    casos: [
      ['Muestra una línea de guiones al entrar y otra al salir', `
p = programa()
espera(p.usa("Yield", "ClassDef"), "Falta yield: separa lo que ocurre al entrar de lo que ocurre al salir.")
p.ejecuta("with titulo():\\n    print('contenido de prueba')", "Al usar with titulo():")
antes, hay, despues = p.texto.partition("contenido de prueba")
espera(hay, "No se ejecutó el contenido del bloque with.")
guiones = lambda t: re.search(r"^\\s*(-\\s?){3}", t, re.M)
espera(guiones(antes), "Al entrar debería mostrarse una línea de guiones, antes del contenido.")
espera(guiones(despues), "Al salir debería mostrarse otra línea de guiones, después del contenido.")`],
      ['Lo pruebas con un bloque with', `
p = programa()
espera(p.usa("With") and len(p.lineas) >= 3, "Usa with titulo(): con un print() adentro para ver el resultado.")`],
    ],
  },
  'a2-context-managers/reto-2': {
    pistas: [
      'En __enter__ muestra "Conexión abierta" y en __exit__ muestra "Conexión cerrada". __exit__ se ejecuta aunque haya un error.',
      'Para provocar un error dentro del with: raise ValueError("Algo salió mal").',
      'Si __exit__ devuelve True, el error se detiene ahí y el programa continúa.',
    ],
    casos: [
      ['Abre al entrar y cierra al salir', `
p = programa(_tolera=True)
p.ejecuta("with ConexionSimulada():\\n    print('contenido de prueba')", "Al usar with ConexionSimulada():")
antes, _, despues = norm(p.texto).partition("contenido de prueba")
espera("conexion abierta" in antes, "Al entrar debería mostrarse «Conexión abierta».")
espera("conexion cerrada" in despues, "Al salir debería mostrarse «Conexión cerrada», después del contenido.")`],
      ['Cierra aunque haya un error', `
p = programa(_tolera=True)
p.ejecuta("try:\\n    with ConexionSimulada():\\n        raise ValueError('error de prueba')\\nexcept ValueError:\\n    pass", "Al provocar un error dentro del with")
espera("conexion cerrada" in norm(p.texto), "Si hay un error dentro del with también debería mostrarse «Conexión cerrada».")`],
      ['Lo pruebas con un error', `
p = programa(_tolera=True)
espera(p.usa("With") and p.dice("conexión abierta", "conexión cerrada"), "Prueba la clase con with ConexionSimulada(): y provoca un error adentro.")
espera(any(isinstance(n, (ast.Raise, ast.BinOp, ast.Call, ast.Subscript)) and not (isinstance(n, ast.Call) and getattr(n.func, "id", "") == "print")
    for w in ast.walk(p.arbol) if isinstance(w, ast.With) for s in w.body for n in ast.walk(s)), "Provoca un error dentro del with, por ejemplo con raise ValueError(\\"Algo salió mal\\").")`],
    ],
  },

  /* ---------- 3. Concurrencia ---------- */
  'a3-concurrencia/reto-1': {
    pistas: [
      'En descargar(): muestra que empieza, espera con await asyncio.sleep(tiempo) y muestra que terminó.',
      'En main(): await asyncio.gather(descargar("a.zip", 1), descargar("b.zip", 2), ...).',
    ],
    casos: [
      ['descargar() avisa cuándo empieza y termina', `
p = programa()
p.ejecuta("import asyncio\\nasyncio.run(descargar('prueba.zip', 1))", "Al usar descargar('prueba.zip', 1)")
espera(len(re.findall("prueba.zip", p.texto)) >= 2, "descargar('prueba.zip', 1) debería mostrar el nombre del archivo al empezar y al terminar.")`],
      ['Mientras una espera, las otras avanzan', `
p = programa()
p.ejecuta("import asyncio\\nasync def _prueba():\\n    await asyncio.gather(descargar('lento', 2), descargar('corto', 1))\\nasyncio.run(_prueba())", "Al descargar dos archivos a la vez")
espera(p.espero > 0.5, "descargar() no espera. Usa await asyncio.sleep(tiempo).")
espera(p.espero < 2.5, "Una descarga bloquea a la otra. Usa await asyncio.sleep(tiempo) en vez de time.sleep().")
espera(abs(p.espero - 2) < 0.4 and p.texto.rfind("corto") < p.texto.rfind("lento"), "La descarga debería durar lo que indica tiempo, y la más corta terminar primero.")`],
      ['Descarga 3 archivos a la vez', `
p = programa()
espera(p.espero > 0.5, "Dentro de main(), descarga 3 archivos de 1, 2 y 3 segundos.")
espera(p.espero < 5.5, "Las descargas van una después de otra. Ponlas juntas en await asyncio.gather(...).")
espera(abs(p.espero - 3) < 0.4 and len(p.lineas) >= 6, "Deberían verse 3 descargas, de 1, 2 y 3 segundos, cada una con su inicio y su final.")`],
    ],
  },

  /* ---------- 4. Introspección ---------- */
  'a4-introspeccion/reto-1': {
    pistas: [
      'Primero crea el objeto: libro = Libro("título", "autor", 200).',
      'vars(libro).items() entrega parejas. Recórrelas con for clave, valor in ...',
    ],
    casos: [
      ['Crea un libro y muestra sus atributos', `
p = programa()
espera(any(isinstance(n, ast.Call) and getattr(n.func, "id", "") == "Libro" for n in ast.walk(p.arbol)), "Crea un objeto de la clase Libro.")
espera(p.dice("titulo", "autor", "paginas"), "Muestra el nombre de los tres atributos: titulo, autor y paginas.")
for libro in [x for x in p.v.values() if type(x).__name__ == "Libro"][:1]:
    for k, x in vars(libro).items():
        espera(norm(x) in norm(p.salida), f"Falta mostrar el valor de {k}: {x}.")`],
      ['Usa vars() y un bucle', `
p = programa()
espera(p.menciona("vars", "__dict__"), "Obtén los atributos con vars(objeto), sin escribirlos uno por uno.")
espera(p.usa("For", "comprehension"), "Recorre vars(objeto).items() con un bucle for.")`],
    ],
  },
  'a4-introspeccion/reto-2': {
    pistas: [
      'Crea el objeto y recorre datos.items() con un for.',
      'setattr(obj, clave, valor) crea el atributo. getattr(obj, clave) lo lee.',
    ],
    casos: [
      ['Añade los atributos y los muestra', `
p = programa()
espera(p.dice("rojo", "M", "20"), "Deberían verse los tres valores: rojo, M y 20.")`],
      ['Funciona con otros datos', `
p = programa(datos={"marca": "Acme", "peso": 75})
espera(p.dice("Acme", "75"), "Con datos = {'marca': 'Acme', 'peso': 75} deberían verse Acme y 75. Recorre el diccionario en vez de escribir cada atributo.")
objetos = [x for x in p.v.values() if type(x).__name__ == "Objeto"]
espera(not objetos or any(vars(x) == {"marca": "Acme", "peso": 75} for x in objetos), "El objeto debería tener un atributo por cada clave del diccionario.")`],
      ['Usa setattr() y getattr()', `
p = programa()
espera(p.menciona("setattr"), "Añade los atributos con setattr().")
espera(p.menciona("getattr"), "Lee los atributos con getattr().")`],
    ],
  },

  /* ---------- 5. Testing ---------- */
  'a5-testing/reto-1': {
    pistas: [
      'La clase de test hereda de unittest.TestCase, y cada método de prueba empieza por test_.',
      'Dentro de cada test: self.assertEqual(Calculadora().sumar(2, 3), 5).',
      'Al final, fuera de la clase: unittest.main(argv=["ignorado"], exit=False).',
    ],
    casos: [
      ['Tus tests se ejecutan y pasan', `
p = programa()
m = re.search(r"Ran (\\d+) test", p.salida)
espera(m, "No se ejecutó ningún test. Termina el programa con unittest.main().")
espera(int(m[1]) > 0, "Se ejecutaron 0 tests. Sus nombres deben empezar por test_ y la clase debe heredar de unittest.TestCase.")
espera("FAILED" not in p.salida, "Alguno de tus tests falla. Pulsa Ejecutar para ver cuál.")`],
      ...['sumar', 'restar', 'multiplicar'].map(m => [`Hay un test que vigila ${m}()`, `
p = programa()
p.ejecuta("""
import unittest as _u, io as _io
Calculadora.${m} = lambda self, a, b: 987654.5
_clases = [c for c in list(globals().values()) if isinstance(c, type) and issubclass(c, _u.TestCase) and c is not _u.TestCase]
_r = _u.TextTestRunner(stream=_io.StringIO()).run(_u.TestSuite([_u.defaultTestLoader.loadTestsFromTestCase(c) for c in _clases]))
""", "Al ejecutar tus tests")
espera(not p.v["_r"].wasSuccessful(), "Cambié ${m}() para que diera mal el resultado y ningún test lo notó. Agrega uno que compruebe ${m}().")`]),
    ],
  },

  /* ---------- 6. SQLite ---------- */
  'a6-sqlite/reto-1': {
    pistas: [
      'Primero CREATE TABLE contactos (id INTEGER PRIMARY KEY, nombre TEXT, telefono TEXT).',
      'Para insertar: cursor.execute("INSERT INTO contactos (nombre, telefono) VALUES (?, ?)", ("Ana", "600")).',
      'La consulta es SELECT nombre FROM contactos ORDER BY nombre. Recorre cursor.fetchall() para mostrarla.',
    ],
    casos: [
      ['Crea la tabla con 3 contactos', `
filas = programa().base("SELECT id, nombre, telefono FROM contactos")
espera(len(filas) >= 3, f"La tabla contactos tiene {len(filas)} fila(s) y deberían ser 3.")`],
      ['Ordena los nombres con SQL', `
p = programa()
espera(any(re.search(r"select\\b.*\\border\\s+by\\b.*nombre", c, re.I | re.S) for c in p.consultas), "Haz la consulta con SELECT y ORDER BY nombre.")`],
      ['Muestra solo los nombres, en orden', `
p = programa()
filas = p.base("SELECT nombre, telefono FROM contactos ORDER BY nombre")
espera(re.search(".*?".join(re.escape(str(f[0])) for f in filas), p.salida, re.S), "Muestra los nombres en orden alfabético: " + ", ".join(str(f[0]) for f in filas) + ".")
espera(not any(f[1] and str(f[1]) in p.salida for f in filas), "Se ven también los teléfonos. Pide solo la columna nombre en el SELECT.")`],
    ],
  },
  'a6-sqlite/reto-2': {
    pistas: [
      'Crea la tabla con producto TEXT, cantidad INTEGER y precio REAL, e inserta 4 filas o más.',
      'La consulta es SELECT SUM(cantidad * precio) FROM ventas.',
      'cursor.fetchone() devuelve una tupla. El total es su primer elemento: [0].',
    ],
    casos: [
      ['Crea la tabla con al menos 4 ventas', `
filas = programa().base("SELECT producto, cantidad, precio FROM ventas")
espera(len(filas) >= 4, f"La tabla ventas tiene {len(filas)} fila(s) y deberían ser 4 o más.")`],
      ['Calcula el total con SQL', `
p = programa()
espera(any(re.search(r"\\b(sum|total)\\s*\\(", c, re.I) for c in p.consultas), "Haz la suma en la consulta, con SUM(cantidad * precio).")`],
      ['Muestra el total correcto', `
p = programa()
total = p.base("SELECT SUM(cantidad * precio) FROM ventas")[0][0] or 0
espera(p.tiene(total, 0.011) or f"{total:,.0f}" in p.salida, f"Con tus ventas, el total debería ser {total}.")`],
    ],
  },

  /* ---------- 8. Algoritmos I ---------- */
  'a8-algoritmos-1/reto-1': {
    pistas: [
      'Toda función recursiva necesita un caso que la detenga: si n es 0, la suma es 0.',
      'En los demás casos, la suma hasta n es n + suma_hasta(n - 1).',
    ],
    casos: [
      ['Suma del 1 a n', `
p = programa()
p.devuelve("suma_hasta", [10], 55)
p.devuelve("suma_hasta", [1], 1)
p.devuelve("suma_hasta", [100], 5050)`],
      ['Es recursiva, sin bucles', `
f = next((n for n in ast.walk(programa().arbol) if isinstance(n, ast.FunctionDef) and n.name == "suma_hasta"), None)
espera(f, "No encuentro la función «suma_hasta».")
dentro = list(ast.walk(f))
espera(not any(isinstance(n, (ast.For, ast.While, ast.comprehension)) for n in dentro), "El reto es hacerlo sin bucles.")
espera(any(isinstance(n, ast.Call) and getattr(n.func, "id", "") == "suma_hasta" for n in dentro), "La función debe llamarse a sí misma.")`],
      ['La pruebas con n = 10', `
espera(programa().tiene(55), "Muestra el resultado de suma_hasta(10): 55.")`],
    ],
  },
  'a8-algoritmos-1/reto-2': {
    pistas: [
      'Necesitas dos bucles: el de afuera recorre cada posición i, y el de adentro busca el más pequeño desde i + 1.',
      'Guarda la posición del más pequeño (indice_minimo) y, al terminar el bucle de adentro, intercambia los dos elementos.',
      'Para intercambiar: lista[i], lista[m] = lista[m], lista[i]. Al final, return lista.',
    ],
    casos: [
      ['Ordena de menor a mayor', `
p = programa()
p.devuelve("selection_sort", [[64, 25, 12, 22, 11]], [11, 12, 22, 25, 64])`],
      ['Funciona con repetidos, negativos y listas cortas', `
p = programa()
p.devuelve("selection_sort", [[3, 1, 3, -2]], [-2, 1, 3, 3])
p.devuelve("selection_sort", [[7]], [7])`],
      ['Lo haces tú, sin sorted() ni sort()', `
espera(not programa().menciona("sorted", "sort"), "El reto es escribir el algoritmo, sin sorted() ni .sort().")`],
      ['Muestras el resultado', `
espera("1112222564" in "".join(re.findall(r"\\d", programa().salida)), "Muestra el resultado de ordenar [64, 25, 12, 22, 11].")`],
    ],
  },

  /* ---------- 9. Algoritmos II ---------- */
  'a9-algoritmos-2/reto-1': {
    pistas: [
      'Recorre el texto. Con cada "(" haz pila.append() y con cada ")" haz pila.pop().',
      'Si aparece ")" y la pila está vacía, ya no está balanceado: return False.',
      'Al final está balanceado solo si la pila quedó vacía.',
    ],
    casos: [
      ['Acepta los textos balanceados', `
p = programa()
for t in ["(a(b)c)", "()()", "hola"]:
    p.devuelve("parentesis_balanceados", [t], True)`],
      ['Detecta un cierre de más', `
p = programa()
for t in ["(a(b)c))", ")("]:
    p.devuelve("parentesis_balanceados", [t], False)`],
      ['Detecta uno que nunca se cierra', `
programa().devuelve("parentesis_balanceados", ["((a)"], False)`],
      ['Usa una pila y muestra las pruebas', `
p = programa()
espera(p.menciona("append"), "Resuélvelo con una pila: guarda cada paréntesis que se abre con append().")
espera(len(p.lineas) >= 2 or p.dice("True", "False"), "Prueba la función con «(a(b)c)» y «(a(b)c))», y muestra los resultados.")`],
    ],
  },
  'a9-algoritmos-2/reto-2': {
    pistas: [
      'while clientes: se repite mientras quede alguien en la cola.',
      'clientes.popleft() saca al primero de la fila y lo devuelve.',
    ],
    casos: [
      ['Atiende a todos en orden de llegada', `
p = programa()
espera(p.dice("Ana", "Luis", "Marta", "Pedro", "Sofía"), "Muestra un mensaje por cada uno de los 5 clientes.")
espera(re.search("ana.*luis.*marta.*pedro.*sofia", norm(p.salida), re.S), "Deberían atenderse en orden de llegada: primero Ana y al final Sofía.")`],
      ['Funciona con otra cola', `
from collections import deque
p = programa(clientes=deque(["Zoe", "Iván"]))
espera(re.search("zoe.*ivan", norm(p.salida), re.S), "Con una cola de Zoe e Iván, debería atenderse primero a Zoe y después a Iván.")
espera(not p.dice("Marta"), "Usa los clientes que hay en la cola, sin escribir sus nombres.")`],
      ['Los saca de la cola con popleft()', `
p = programa()
espera(p.menciona("popleft"), "Saca a cada cliente con popleft().")
espera(len(p.v.get("clientes", ())) == 0, "Al terminar, la cola debería quedar vacía.")`],
    ],
  },

  /* ---------- 10. Buenas prácticas ---------- */
  'a10-buenas-practicas/reto-1': {
    pistas: [
      'Para eliminar, quédate con las tareas cuyo título sea distinto: [t for t in self.tareas if t.titulo != titulo].',
      'En guardar_en_archivo, abre la ruta que recibes: with open(ruta, "w") as f: y escribe una línea por tarea.',
      'Para el estado: "hecha" if tarea.completada else "pendiente".',
    ],
    casos: [
      ['eliminar() quita solo esa tarea', `
p = programa()
p.ejecuta("gp = GestorTareas()\\nfor t in ['Leer', 'Nadar', 'Cantar']:\\n    gp.agregar(t)\\ngp.eliminar('Nadar')", "Al usar eliminar('Nadar')")
quedan = p.evalua("[t.titulo for t in gp.tareas]")
espera(quedan == ["Leer", "Cantar"], f"Con las tareas Leer, Nadar y Cantar, después de eliminar('Nadar') deberían quedar Leer y Cantar, pero quedan: {', '.join(quedan) or 'ninguna'}.")`],
      ['guardar_en_archivo() escribe todas las tareas', `
p = programa()
p.ejecuta("gp = GestorTareas()\\ngp.agregar('Leer')\\ngp.agregar('Cantar')\\ngp.guardar_en_archivo('prueba.txt')", "Al usar guardar_en_archivo('prueba.txt')")
texto = p.archivo("prueba.txt")
for t in ["Leer", "Cantar"]:
    espera(t in texto, f"En el archivo falta la tarea «{t}».")`],
      ['Guarda también el estado', `
p = programa()
p.ejecuta("gp = GestorTareas()\\ngp.agregar('Leer')\\ngp.guardar_en_archivo('uno.txt')\\ngp.completar('Leer')\\ngp.guardar_en_archivo('dos.txt')", "Al usar guardar_en_archivo()")
espera(p.archivo("uno.txt") != p.archivo("dos.txt"), "El archivo queda igual si la tarea está completada o pendiente. Escribe también su estado.")`],
      ['Lo pruebas todo junto', `
llamados = {getattr(n.func, "attr", "") for n in ast.walk(programa().arbol) if isinstance(n, ast.Call)}
for m in ["eliminar", "guardar_en_archivo"]:
    espera(m in llamados, f"Crea un GestorTareas, agrega tareas y prueba {m}().")`],
    ],
  },

  /* ---------- Examen (sin pistas) ---------- */
  'examen-avanzado/reto-1': {
    casos: [
      ['Ordena de mayor a menor', `
p = programa()
p.devuelve("bubble_sort_descendente", [[5, 2, 8, 1, 9, 3]], [9, 8, 5, 3, 2, 1])
p.devuelve("bubble_sort_descendente", [[1, 4, -3, 4]], [4, 4, 1, -3])`],
      ['Lo haces tú, sin sorted() ni sort()', `
espera(not programa().menciona("sorted", "sort"), "El ejercicio es adaptar el algoritmo, sin sorted() ni .sort().")`],
      ['Muestras el resultado', `
espera("985321" in "".join(re.findall(r"\\d", programa().salida)), "Muestra el resultado de ordenar [5, 2, 8, 1, 9, 3].")`],
    ],
  },
  'examen-avanzado/reto-2': {
    casos: [
      ['Avisa al entrar y al salir', `
p = programa(_tolera=True)
espera(p.usa("Yield", "ClassDef"), "Falta yield: separa lo que ocurre al entrar de lo que ocurre al salir.")
p.ejecuta("with registrar_bloque('Ventas'):\\n    print('contenido de prueba')", "Al usar with registrar_bloque('Ventas'):")
antes, _, despues = norm(p.texto).partition("contenido de prueba")
espera(re.search(r"iniciando:\\s*ventas", antes), "Al entrar debería mostrarse «Iniciando: Ventas».")
espera(re.search(r"finalizado:\\s*ventas", despues), "Al salir debería mostrarse «Finalizado: Ventas».")`],
      ['Avisa al salir aunque haya un error', `
p = programa(_tolera=True)
p.ejecuta("try:\\n    with registrar_bloque('Ventas'):\\n        raise ValueError('error de prueba')\\nexcept ValueError:\\n    pass", "Al provocar un error dentro del with")
espera(re.search(r"finalizado:\\s*ventas", norm(p.texto)), "Si hay un error dentro del bloque no se muestra «Finalizado: Ventas». Usa try y finally.")`],
    ],
  },
});
