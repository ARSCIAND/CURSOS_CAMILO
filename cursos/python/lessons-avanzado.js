/* Módulo AVANZADO: dominando Python */
const AVANZADO_LESSONS = [

{
  id: 'a1-funcional',
  title: '1. Programación funcional: map, filter, reduce',
  blocks: [
    { type: 'html', content: `
      <p>Python permite un estilo de programación funcional: tratar las funciones como valores y
      combinarlas para transformar datos sin bucles explícitos.</p>
    `},
    { type: 'example', title: 'map y filter', code: `numeros = [1, 2, 3, 4, 5, 6, 7, 8]

# map: aplica una función a cada elemento
dobles = list(map(lambda x: x * 2, numeros))
print(dobles)

# filter: se queda solo con los elementos que cumplen una condición
pares = list(filter(lambda x: x % 2 == 0, numeros))
print(pares)

# se pueden combinar
dobles_de_pares = list(map(lambda x: x * 2, filter(lambda x: x % 2 == 0, numeros)))
print(dobles_de_pares)` },
    { type: 'example', title: 'functools.reduce', code: `from functools import reduce

numeros = [1, 2, 3, 4, 5]

suma_total = reduce(lambda acumulado, x: acumulado + x, numeros)
print(suma_total)

producto_total = reduce(lambda acumulado, x: acumulado * x, numeros, 1)
print(producto_total)` },
    { type: 'html', content: `
      <div class="note tip">💡 En la práctica, muchas veces una comprensión de listas es más legible
      que <code>map</code>/<code>filter</code> combinados con <code>lambda</code>. Ambos estilos son
      válidos; es bueno saber leer los dos.</div>
      <h3>functools.partial</h3>
      <p>Permite "fijar" algunos argumentos de una función para crear una nueva función más específica.</p>
    `},
    { type: 'example', title: 'functools.partial', code: `from functools import partial

def potencia(base, exponente):
    return base ** exponente

cuadrado = partial(potencia, exponente=2)
cubo = partial(potencia, exponente=3)

print(cuadrado(5))
print(cubo(2))` },
    { type: 'exercise', title: 'Ejercicio 1: Procesar nombres',
      description: 'Dada lista = ["ana", "LUIS", "Marta"], usa map para poner cada nombre con la primera letra en mayúscula (método .capitalize()) y muestra el resultado como lista.',
      starter: `lista = ["ana", "LUIS", "Marta"]\n`,
      solution: `lista = ["ana", "LUIS", "Marta"]
capitalizados = list(map(lambda n: n.capitalize(), lista))
print(capitalizados)` },
    { type: 'exercise', title: 'Ejercicio 2: Máximo con reduce',
      description: 'Usa functools.reduce para encontrar el número mayor de la lista = [3, 67, 12, 89, 45] sin usar la función max().',
      starter: `from functools import reduce\nlista = [3, 67, 12, 89, 45]\n`,
      solution: `from functools import reduce
lista = [3, 67, 12, 89, 45]
mayor = reduce(lambda a, b: a if a > b else b, lista)
print(mayor)` },
  ]
},

{
  id: 'a2-context-managers',
  title: '2. Context managers (with)',
  blocks: [
    { type: 'html', content: `
      <p>Ya usaste <code>with open(...) as f:</code> para archivos. Esto funciona porque
      <code>open()</code> devuelve un <strong>context manager</strong>: un objeto que define qué hacer
      al entrar y al salir del bloque <code>with</code> (por ejemplo, cerrar el archivo automáticamente,
      incluso si ocurre un error).</p>
    `},
    { type: 'example', title: 'Crear un context manager con una clase', code: `class Cronometro:
    def __enter__(self):
        import time
        self.inicio = time.time()
        print("Cronómetro iniciado")
        return self

    def __exit__(self, tipo_exc, valor_exc, traceback):
        import time
        duracion = time.time() - self.inicio
        print(f"Tiempo transcurrido: {duracion:.4f} segundos")
        return False   # no suprime excepciones

with Cronometro():
    total = sum(range(1000000))
    print("Suma calculada:", total)` },
    { type: 'html', content: `
      <h3>Con contextlib: una forma más rápida</h3>
      <p>El decorador <code>@contextmanager</code> permite crear un context manager con una función
      generadora, sin necesidad de escribir una clase completa.</p>
    `},
    { type: 'example', title: 'contextlib.contextmanager', code: `from contextlib import contextmanager

@contextmanager
def seccion(nombre):
    print(f"--- Inicio: {nombre} ---")
    yield
    print(f"--- Fin: {nombre} ---")

with seccion("Cálculo"):
    resultado = 2 + 2
    print("Resultado:", resultado)` },
    { type: 'exercise', title: 'Ejercicio 1: Context manager de indentación',
      description: 'Crea un context manager (con clase o con @contextmanager) llamado "titulo" que, al entrar, imprima una línea de guiones, y al salir, imprima otra línea de guiones, rodeando el contenido del bloque.',
      starter: `from contextlib import contextmanager\n\n@contextmanager\ndef titulo():\n    pass\n`,
      solution: `from contextlib import contextmanager

@contextmanager
def titulo():
    print("-" * 20)
    yield
    print("-" * 20)

with titulo():
    print("Contenido importante")` },
    { type: 'exercise', title: 'Ejercicio 2: Manejo seguro de recursos',
      description: 'Crea una clase ConexionSimulada que en __enter__ imprima "Conexión abierta" y en __exit__ imprima "Conexión cerrada", incluso si ocurre un error dentro del bloque. Prueba provocando un error dentro del with y comprueba que igualmente se cierra.',
      starter: `class ConexionSimulada:\n    def __enter__(self):\n        pass\n    def __exit__(self, tipo, valor, tb):\n        pass\n`,
      solution: `class ConexionSimulada:
    def __enter__(self):
        print("Conexión abierta")
        return self
    def __exit__(self, tipo, valor, tb):
        print("Conexión cerrada")
        return True   # suprime la excepción para que el ejemplo no rompa el programa

with ConexionSimulada():
    print("Usando la conexión...")
    raise ValueError("Algo salió mal")

print("El programa continúa después del with")` },
  ]
},

{
  id: 'a3-concurrencia',
  title: '3. Concurrencia: hilos, procesos y asyncio',
  blocks: [
    { type: 'html', content: `
      <p>Cuando un programa necesita hacer varias cosas "a la vez" (por ejemplo, esperar respuestas de
      red mientras hace otros cálculos), Python ofrece tres herramientas principales: hilos
      (<code>threading</code>), procesos (<code>multiprocessing</code>) y corrutinas
      (<code>asyncio</code>).</p>
      <div class="note warn">⚠️ Esta página ejecuta Python dentro del navegador (WebAssembly de un solo
      hilo), por lo que <code>threading</code> y <code>multiprocessing</code> no pueden demostrarse aquí
      con paralelismo real. Los ejemplos de esta sección se muestran solo como referencia de sintaxis;
      pruébalos en tu propio ordenador con una instalación normal de Python para ver el comportamiento
      real. La parte de <strong>asyncio</strong>, en cambio, sí funciona en esta página.</div>
    `},
    { type: 'code', title: 'threading (referencia, para tu Python local)', code: `import threading
import time

def tarea(nombre, segundos):
    print(f"{nombre} empieza")
    time.sleep(segundos)
    print(f"{nombre} termina")

hilo1 = threading.Thread(target=tarea, args=("Hilo A", 2))
hilo2 = threading.Thread(target=tarea, args=("Hilo B", 1))

hilo1.start()
hilo2.start()
hilo1.join()
hilo2.join()
print("Ambos hilos terminaron")` },
    { type: 'code', title: 'multiprocessing (referencia, para tu Python local)', code: `from multiprocessing import Process

def calcular_cuadrados(rango):
    resultado = [x**2 for x in rango]
    print(f"Proceso terminado, ejemplo: {resultado[:3]}...")

if __name__ == "__main__":
    p1 = Process(target=calcular_cuadrados, args=(range(1000000),))
    p2 = Process(target=calcular_cuadrados, args=(range(1000000),))
    p1.start(); p2.start()
    p1.join(); p2.join()` },
    { type: 'html', content: `
      <p><strong>Diferencia clave:</strong> los hilos comparten memoria y son livianos, pero en Python
      están limitados por el GIL (Global Interpreter Lock) para tareas de CPU. Los procesos sí logran
      paralelismo real de CPU, pero cada uno tiene su propia memoria (más pesados). Para tareas de
      espera (red, disco), lo más moderno y eficiente suele ser <code>asyncio</code>.</p>
      <h3>asyncio: programación asíncrona con async/await</h3>
      <p><code>asyncio</code> permite ejecutar muchas tareas que "esperan" cosas (como respuestas de
      red) de forma concurrente en un único hilo, cediendo el control mientras cada una espera.</p>
    `},
    { type: 'example', title: 'Tu primera corrutina', code: `import asyncio

async def saludar(nombre, segundos):
    print(f"{nombre}: empiezo a esperar {segundos}s")
    await asyncio.sleep(segundos)
    print(f"{nombre}: ¡terminé!")

async def main():
    await asyncio.gather(
        saludar("Tarea A", 2),
        saludar("Tarea B", 1),
    )

asyncio.run(main())` },
    { type: 'html', content: `
      <p>Fíjate en el orden de la salida: aunque "Tarea A" empieza primero y espera más tiempo,
      "Tarea B" termina antes porque ambas corrutinas se ejecutan de forma concurrente, no una detrás de
      otra.</p>
    `},
    { type: 'exercise', title: 'Ejercicio 1: Descargas simuladas',
      description: 'Escribe una corrutina descargar(nombre, tiempo) que simule una descarga con asyncio.sleep(tiempo) e imprima cuándo empieza y termina. Usa asyncio.gather para "descargar" 3 archivos con tiempos distintos (1, 2 y 3 segundos) de forma concurrente.',
      starter: `import asyncio\n\nasync def descargar(nombre, tiempo):\n    pass\n\nasync def main():\n    pass\n\nasyncio.run(main())\n`,
      solution: `import asyncio

async def descargar(nombre, tiempo):
    print(f"Descargando {nombre}...")
    await asyncio.sleep(tiempo)
    print(f"{nombre} descargado")

async def main():
    await asyncio.gather(
        descargar("archivo1.zip", 1),
        descargar("archivo2.zip", 2),
        descargar("archivo3.zip", 3),
    )

asyncio.run(main())` },
  ]
},

{
  id: 'a4-introspeccion',
  title: '4. Introspección y metaprogramación',
  blocks: [
    { type: 'html', content: `
      <p>Python es un lenguaje muy "reflexivo": permite inspeccionar y modificar objetos, clases y el
      propio programa en tiempo de ejecución.</p>
    `},
    { type: 'example', title: 'dir(), type(), isinstance()', code: `class Persona:
    def __init__(self, nombre):
        self.nombre = nombre

p = Persona("Ana")

print(type(p))
print(isinstance(p, Persona))
print(isinstance(p, str))
atributos = [a for a in dir(p) if not a.startswith("__")]
print(atributos)` },
    { type: 'example', title: 'getattr, setattr, hasattr', code: `class Config:
    def __init__(self):
        self.modo = "produccion"

cfg = Config()

print(hasattr(cfg, "modo"))
print(getattr(cfg, "modo"))
print(getattr(cfg, "version", "no definida"))   # valor por defecto

setattr(cfg, "version", "1.0")
print(cfg.version)` },
    { type: 'html', content: `
      <h3>Metaclases (introducción conceptual)</h3>
      <p>Así como una clase es una "plantilla" para crear objetos, una <strong>metaclase</strong> es una
      "plantilla" para crear clases. Por defecto, todas las clases en Python son instancias de
      <code>type</code>. Es un tema avanzado que rara vez se necesita en el día a día, pero es la base
      de herramientas como los ORMs (por ejemplo, Django).</p>
    `},
    { type: 'example', title: 'type() como creador de clases', code: `# Una clase creada de la forma habitual...
class Punto:
    def __init__(self, x, y):
        self.x = x
        self.y = y

# ...es equivalente a crearla dinámicamente con type(nombre, bases, atributos)
def init_punto(self, x, y):
    self.x = x
    self.y = y

PuntoDinamico = type("PuntoDinamico", (), {"__init__": init_punto})

p = PuntoDinamico(3, 4)
print(p.x, p.y)
print(type(Punto), type(PuntoDinamico))   # ambas son instancias de 'type'` },
    { type: 'exercise', title: 'Ejercicio 1: Inspector de objetos',
      description: 'Crea una clase Libro(titulo, autor, paginas). Crea un objeto y usa un bucle for con vars(objeto).items() para imprimir todos sus atributos con su valor.',
      starter: `class Libro:\n    def __init__(self, titulo, autor, paginas):\n        self.titulo = titulo\n        self.autor = autor\n        self.paginas = paginas\n`,
      solution: `class Libro:
    def __init__(self, titulo, autor, paginas):
        self.titulo = titulo
        self.autor = autor
        self.paginas = paginas

libro = Libro("Cien años de soledad", "García Márquez", 471)
for clave, valor in vars(libro).items():
    print(f"{clave}: {valor}")` },
    { type: 'exercise', title: 'Ejercicio 2: Atributos dinámicos',
      description: 'Crea una clase vacía Objeto. Usa setattr() para añadirle 3 atributos distintos en un bucle a partir de un diccionario datos = {"color": "rojo", "talla": "M", "precio": 20}, y luego imprímelos con getattr().',
      starter: `class Objeto:\n    pass\n\ndatos = {"color": "rojo", "talla": "M", "precio": 20}\n`,
      solution: `class Objeto:
    pass

datos = {"color": "rojo", "talla": "M", "precio": 20}
obj = Objeto()

for clave, valor in datos.items():
    setattr(obj, clave, valor)

for clave in datos:
    print(clave, "=", getattr(obj, clave))` },
  ]
},

{
  id: 'a5-testing',
  title: '5. Testing con unittest',
  blocks: [
    { type: 'html', content: `
      <p>Escribir pruebas automáticas permite comprobar que el código funciona como esperamos y detectar
      errores cuando lo modificamos. <code>unittest</code> es el framework de pruebas incluido en la
      librería estándar de Python.</p>
    `},
    { type: 'example', title: 'Tu primer test', code: `import unittest

def sumar(a, b):
    return a + b

class TestSumar(unittest.TestCase):
    def test_numeros_positivos(self):
        self.assertEqual(sumar(2, 3), 5)

    def test_numeros_negativos(self):
        self.assertEqual(sumar(-1, -1), -2)

    def test_cero(self):
        self.assertEqual(sumar(0, 0), 0)

# En un archivo normal se usaría "python -m unittest", aquí lo ejecutamos manualmente:
resultado = unittest.main(argv=['ignorado'], exit=False, verbosity=2)` },
    { type: 'html', content: `
      <h3>Aserciones más comunes</h3>
      <ul>
        <li><code>assertEqual(a, b)</code> — a es igual a b</li>
        <li><code>assertTrue(x)</code> / <code>assertFalse(x)</code></li>
        <li><code>assertRaises(Excepcion)</code> — comprueba que se lanza una excepción</li>
        <li><code>assertIn(elemento, coleccion)</code></li>
      </ul>
    `},
    { type: 'example', title: 'Probar excepciones', code: `import unittest

def dividir(a, b):
    if b == 0:
        raise ValueError("No se puede dividir entre cero")
    return a / b

class TestDividir(unittest.TestCase):
    def test_division_normal(self):
        self.assertEqual(dividir(10, 2), 5)

    def test_division_por_cero(self):
        with self.assertRaises(ValueError):
            dividir(10, 0)

unittest.main(argv=['ignorado'], exit=False, verbosity=2)` },
    { type: 'exercise', title: 'Ejercicio 1: Probar una clase Calculadora',
      description: 'Crea una clase Calculadora con métodos sumar, restar y multiplicar. Escribe una clase de test TestCalculadora con al menos un test para cada método y ejecútala con unittest.main().',
      starter: `import unittest\n\nclass Calculadora:\n    def sumar(self, a, b):\n        return a + b\n    def restar(self, a, b):\n        return a - b\n    def multiplicar(self, a, b):\n        return a * b\n`,
      solution: `import unittest

class Calculadora:
    def sumar(self, a, b):
        return a + b
    def restar(self, a, b):
        return a - b
    def multiplicar(self, a, b):
        return a * b

class TestCalculadora(unittest.TestCase):
    def setUp(self):
        self.calc = Calculadora()

    def test_sumar(self):
        self.assertEqual(self.calc.sumar(2, 3), 5)

    def test_restar(self):
        self.assertEqual(self.calc.restar(5, 3), 2)

    def test_multiplicar(self):
        self.assertEqual(self.calc.multiplicar(4, 3), 12)

unittest.main(argv=['ignorado'], exit=False, verbosity=2)` },
  ]
},

{
  id: 'a6-sqlite',
  title: '6. Bases de datos con sqlite3',
  blocks: [
    { type: 'html', content: `
      <p><code>sqlite3</code> es un módulo de la librería estándar que permite usar una base de datos
      SQL ligera, guardada en un solo archivo (o en memoria), sin necesidad de instalar ningún servidor.</p>
    `},
    { type: 'example', title: 'Crear una tabla e insertar datos', code: `import sqlite3

conexion = sqlite3.connect(":memory:")   # base de datos en memoria
cursor = conexion.cursor()

cursor.execute("""
    CREATE TABLE usuarios (
        id INTEGER PRIMARY KEY,
        nombre TEXT NOT NULL,
        edad INTEGER
    )
""")

cursor.execute("INSERT INTO usuarios (nombre, edad) VALUES (?, ?)", ("Ana", 25))
cursor.execute("INSERT INTO usuarios (nombre, edad) VALUES (?, ?)", ("Luis", 30))
conexion.commit()

cursor.execute("SELECT * FROM usuarios")
for fila in cursor.fetchall():
    print(fila)

conexion.close()` },
    { type: 'html', content: `
      <div class="note warn">⚠️ Usa siempre parámetros con <code>?</code> como en el ejemplo (nunca
      concatenación de strings) para evitar vulnerabilidades de <strong>inyección SQL</strong>.</div>
      <h3>Consultas con condiciones y actualización</h3>
    `},
    { type: 'example', title: 'WHERE, UPDATE y DELETE', code: `import sqlite3

conexion = sqlite3.connect(":memory:")
cursor = conexion.cursor()
cursor.execute("CREATE TABLE productos (id INTEGER PRIMARY KEY, nombre TEXT, precio REAL, stock INTEGER)")

productos = [
    ("Teclado", 25.0, 10),
    ("Ratón", 15.0, 0),
    ("Monitor", 150.0, 5),
]
cursor.executemany("INSERT INTO productos (nombre, precio, stock) VALUES (?, ?, ?)", productos)
conexion.commit()

cursor.execute("SELECT nombre, precio FROM productos WHERE stock > 0")
print("Con stock:", cursor.fetchall())

cursor.execute("UPDATE productos SET precio = precio * 0.9 WHERE nombre = ?", ("Teclado",))
cursor.execute("DELETE FROM productos WHERE stock = 0")
conexion.commit()

cursor.execute("SELECT * FROM productos")
print("Final:", cursor.fetchall())

conexion.close()` },
    { type: 'exercise', title: 'Ejercicio 1: Mini agenda en SQL',
      description: 'Crea una tabla "contactos" (id, nombre, telefono). Inserta 3 contactos, y luego haz una consulta SELECT que muestre solo los nombres ordenados alfabéticamente (ORDER BY nombre).',
      starter: `import sqlite3\nconexion = sqlite3.connect(":memory:")\ncursor = conexion.cursor()\n`,
      solution: `import sqlite3
conexion = sqlite3.connect(":memory:")
cursor = conexion.cursor()

cursor.execute("CREATE TABLE contactos (id INTEGER PRIMARY KEY, nombre TEXT, telefono TEXT)")
cursor.executemany("INSERT INTO contactos (nombre, telefono) VALUES (?, ?)", [
    ("Marta", "600111222"),
    ("Ana", "600333444"),
    ("Luis", "600555666"),
])
conexion.commit()

cursor.execute("SELECT nombre FROM contactos ORDER BY nombre")
for fila in cursor.fetchall():
    print(fila[0])

conexion.close()` },
    { type: 'exercise', title: 'Ejercicio 2: Agregaciones',
      description: 'Con una tabla "ventas" (producto, cantidad, precio), inserta al menos 4 filas y usa SQL para calcular el total de ingresos (SUM(cantidad * precio)) con una consulta.',
      starter: `import sqlite3\nconexion = sqlite3.connect(":memory:")\ncursor = conexion.cursor()\n`,
      solution: `import sqlite3
conexion = sqlite3.connect(":memory:")
cursor = conexion.cursor()

cursor.execute("CREATE TABLE ventas (producto TEXT, cantidad INTEGER, precio REAL)")
cursor.executemany("INSERT INTO ventas VALUES (?, ?, ?)", [
    ("Teclado", 3, 25.0),
    ("Ratón", 5, 15.0),
    ("Monitor", 2, 150.0),
    ("Teclado", 1, 25.0),
])
conexion.commit()

cursor.execute("SELECT SUM(cantidad * precio) FROM ventas")
total = cursor.fetchone()[0]
print(f"Ingresos totales: {total}€")

conexion.close()` },
  ]
},

{
  id: 'a7-apis-web',
  title: '7. Trabajar con APIs web y datos remotos',
  blocks: [
    { type: 'html', content: `
      <p>Muchos programas necesitan comunicarse con servicios externos a través de APIs web, típicamente
      usando el protocolo HTTP y el formato JSON. La librería más usada para esto en Python es
      <a href="https://pypi.org/project/requests/" target="_blank" rel="noopener">requests</a>
      (se instala con <code>pip install requests</code>).</p>
      <div class="note warn">⚠️ Esta sección es <strong>conceptual</strong>: el código de esta lección no
      se puede probar de forma fiable dentro de esta página, porque requiere instalar paquetes externos
      y hacer peticiones de red reales, algo fuera del entorno aislado del navegador. Cópialo y pruébalo
      en tu propio ordenador con Python instalado.</div>
    `},
    { type: 'code', title: 'GET request con requests (para tu Python local)', code: `import requests

respuesta = requests.get("https://api.github.com/users/octocat")

if respuesta.status_code == 200:
    datos = respuesta.json()   # convierte el JSON de la respuesta en un diccionario
    print(datos["name"])
    print(datos["public_repos"])
else:
    print("Error:", respuesta.status_code)` },
    { type: 'code', title: 'POST request con datos JSON (para tu Python local)', code: `import requests

payload = {"titulo": "Aprender Python", "completado": False}
respuesta = requests.post("https://jsonplaceholder.typicode.com/todos", json=payload)

print(respuesta.status_code)
print(respuesta.json())` },
    { type: 'html', content: `
      <h3>Manejo de errores en peticiones reales</h3>
      <p>En código de producción es importante manejar tiempos de espera, errores de conexión y
      códigos de estado HTTP distintos de 200.</p>
    `},
    { type: 'code', title: 'Manejo robusto de peticiones (para tu Python local)', code: `import requests

try:
    respuesta = requests.get("https://api.ejemplo.com/datos", timeout=5)
    respuesta.raise_for_status()   # lanza una excepción si el código no es 2xx
    datos = respuesta.json()
    print(datos)
except requests.exceptions.Timeout:
    print("La petición tardó demasiado")
except requests.exceptions.HTTPError as e:
    print(f"Error HTTP: {e}")
except requests.exceptions.RequestException as e:
    print(f"Error de conexión: {e}")` },
    { type: 'html', content: `
      <div class="note tip">💡 En el módulo básico de la librería estándar (sin instalar nada) también
      existe <code>urllib.request</code>, más limitado y verboso que <code>requests</code>, pero útil
      cuando no se puede instalar paquetes externos.</div>
      <h3>Para practicar de verdad</h3>
      <p>Instala Python en tu ordenador, crea un entorno virtual, instala <code>requests</code> con
      <code>pip install requests</code>, y prueba a consumir APIs públicas y gratuitas como
      <code>https://api.github.com</code> o <code>https://jsonplaceholder.typicode.com</code>.</p>
    `},
  ]
},

{
  id: 'a8-algoritmos-1',
  title: '8. Estructuras de datos y algoritmos I: recursión, búsqueda y ordenamiento',
  blocks: [
    { type: 'html', content: `
      <h3>Recursión</h3>
      <p>Una función recursiva es aquella que se llama a sí misma para resolver un problema dividiéndolo
      en subproblemas más pequeños. Siempre necesita un <strong>caso base</strong> que detenga la
      recursión.</p>
    `},
    { type: 'example', title: 'Recursión: factorial y Fibonacci', code: `def factorial(n):
    if n <= 1:            # caso base
        return 1
    return n * factorial(n - 1)   # caso recursivo

def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print(factorial(6))
print([fibonacci(i) for i in range(10)])` },
    { type: 'html', content: `
      <h3>Búsqueda binaria</h3>
      <p>Sobre una lista <strong>ordenada</strong>, la búsqueda binaria encuentra un elemento en
      O(log n) comparaciones, descartando la mitad de la lista en cada paso.</p>
    `},
    { type: 'example', title: 'Búsqueda binaria', code: `def busqueda_binaria(lista, objetivo):
    izquierda, derecha = 0, len(lista) - 1
    while izquierda <= derecha:
        medio = (izquierda + derecha) // 2
        if lista[medio] == objetivo:
            return medio
        elif lista[medio] < objetivo:
            izquierda = medio + 1
        else:
            derecha = medio - 1
    return -1   # no encontrado

numeros = [1, 3, 5, 7, 9, 11, 13, 15, 17]
print(busqueda_binaria(numeros, 13))
print(busqueda_binaria(numeros, 4))` },
    { type: 'html', content: `
      <h3>Algoritmos de ordenamiento clásicos</h3>
      <p>Python ya incluye <code>sorted()</code> y <code>.sort()</code> (muy eficientes), pero entender
      cómo funcionan por dentro algoritmos como <em>bubble sort</em> o <em>quicksort</em> es clave para
      cualquier entrevista técnica y para entender la complejidad algorítmica.</p>
    `},
    { type: 'example', title: 'Bubble sort (ordenamiento burbuja)', code: `def bubble_sort(lista):
    lista = lista.copy()
    n = len(lista)
    for i in range(n):
        for j in range(0, n - i - 1):
            if lista[j] > lista[j + 1]:
                lista[j], lista[j + 1] = lista[j + 1], lista[j]
    return lista

print(bubble_sort([5, 2, 8, 1, 9, 3]))` },
    { type: 'example', title: 'Quicksort (recursivo)', code: `def quicksort(lista):
    if len(lista) <= 1:
        return lista
    pivote = lista[len(lista) // 2]
    menores = [x for x in lista if x < pivote]
    iguales = [x for x in lista if x == pivote]
    mayores = [x for x in lista if x > pivote]
    return quicksort(menores) + iguales + quicksort(mayores)

print(quicksort([5, 2, 8, 1, 9, 3, 7]))` },
    { type: 'exercise', title: 'Ejercicio 1: Suma recursiva',
      description: 'Escribe una función recursiva suma_hasta(n) que sume todos los números del 1 a n (sin usar bucles), y pruébala con n=10.',
      starter: `def suma_hasta(n):\n    pass\n`,
      solution: `def suma_hasta(n):
    if n <= 0:
        return 0
    return n + suma_hasta(n - 1)

print(suma_hasta(10))` },
    { type: 'exercise', title: 'Ejercicio 2: Implementar selection sort',
      description: 'Implementa el algoritmo "selection sort": en cada pasada, busca el elemento más pequeño del resto de la lista y colócalo en su posición correcta. Pruébalo con [64, 25, 12, 22, 11].',
      starter: `def selection_sort(lista):\n    lista = lista.copy()\n    pass\n`,
      solution: `def selection_sort(lista):
    lista = lista.copy()
    n = len(lista)
    for i in range(n):
        indice_minimo = i
        for j in range(i + 1, n):
            if lista[j] < lista[indice_minimo]:
                indice_minimo = j
        lista[i], lista[indice_minimo] = lista[indice_minimo], lista[i]
    return lista

print(selection_sort([64, 25, 12, 22, 11]))` },
  ]
},

{
  id: 'a9-algoritmos-2',
  title: '9. Estructuras de datos y algoritmos II: pilas, colas y complejidad',
  blocks: [
    { type: 'html', content: `
      <h3>Pilas (stacks) — LIFO</h3>
      <p>Una pila sigue el orden "el último en entrar es el primero en salir" (LIFO). En Python, una
      lista normal ya funciona bien como pila usando <code>append()</code> y <code>pop()</code>.</p>
    `},
    { type: 'example', title: 'Pila con lista', code: `pila = []
pila.append(1)
pila.append(2)
pila.append(3)
print(pila)

print(pila.pop())   # saca el último: 3
print(pila.pop())   # saca el último: 2
print(pila)` },
    { type: 'html', content: `
      <h3>Colas (queues) — FIFO</h3>
      <p>Una cola sigue "el primero en entrar es el primero en salir" (FIFO). Para colas eficientes se
      recomienda <code>collections.deque</code> en vez de listas (sacar el primer elemento de una lista
      es lento, O(n); con deque es O(1)).</p>
    `},
    { type: 'example', title: 'Cola con collections.deque', code: `from collections import deque

cola = deque()
cola.append("cliente 1")
cola.append("cliente 2")
cola.append("cliente 3")
print(cola)

print(cola.popleft())   # atiende al primero: cliente 1
print(cola.popleft())   # atiende al siguiente: cliente 2
print(cola)` },
    { type: 'html', content: `
      <h3>Complejidad algorítmica (notación Big O)</h3>
      <p>La notación Big O describe cómo crece el tiempo (o memoria) que necesita un algoritmo a medida
      que crecen los datos de entrada. Algunas complejidades comunes, de mejor a peor:</p>
      <ul>
        <li><code>O(1)</code> — constante: acceder a un elemento de una lista por índice</li>
        <li><code>O(log n)</code> — logarítmica: búsqueda binaria</li>
        <li><code>O(n)</code> — lineal: recorrer una lista una vez</li>
        <li><code>O(n log n)</code> — la mayoría de algoritmos de ordenamiento eficientes</li>
        <li><code>O(n²)</code> — cuadrática: bucles anidados sobre los mismos datos (bubble sort)</li>
      </ul>
    `},
    { type: 'example', title: 'Comparar complejidad: búsqueda lineal vs binaria', code: `import time

def busqueda_lineal(lista, objetivo):
    for i, valor in enumerate(lista):
        if valor == objetivo:
            return i
    return -1

def busqueda_binaria(lista, objetivo):
    izq, der = 0, len(lista) - 1
    while izq <= der:
        medio = (izq + der) // 2
        if lista[medio] == objetivo:
            return medio
        elif lista[medio] < objetivo:
            izq = medio + 1
        else:
            der = medio - 1
    return -1

datos = list(range(200000))
objetivo = 199999   # el peor caso: está al final

inicio = time.time()
busqueda_lineal(datos, objetivo)
print(f"Lineal: {time.time() - inicio:.6f}s")

inicio = time.time()
busqueda_binaria(datos, objetivo)
print(f"Binaria: {time.time() - inicio:.6f}s")` },
    { type: 'exercise', title: 'Ejercicio 1: Validar paréntesis con una pila',
      description: 'Escribe una función parentesis_balanceados(texto) que use una pila para comprobar si los paréntesis "(", ")" de un texto están correctamente balanceados. Pruébala con "(a(b)c)" y "(a(b)c))".',
      starter: `def parentesis_balanceados(texto):\n    pila = []\n    pass\n`,
      solution: `def parentesis_balanceados(texto):
    pila = []
    for caracter in texto:
        if caracter == "(":
            pila.append(caracter)
        elif caracter == ")":
            if not pila:
                return False
            pila.pop()
    return len(pila) == 0

print(parentesis_balanceados("(a(b)c)"))
print(parentesis_balanceados("(a(b)c))"))` },
    { type: 'exercise', title: 'Ejercicio 2: Simulador de atención al cliente',
      description: 'Usando collections.deque como cola, simula la atención de 5 clientes en orden de llegada, imprimiendo un mensaje cada vez que se atiende a uno.',
      starter: `from collections import deque\nclientes = deque(["Ana", "Luis", "Marta", "Pedro", "Sofía"])\n`,
      solution: `from collections import deque
clientes = deque(["Ana", "Luis", "Marta", "Pedro", "Sofía"])

while clientes:
    cliente = clientes.popleft()
    print(f"Atendiendo a {cliente}...")

print("Todos los clientes han sido atendidos")` },
  ]
},

{
  id: 'a10-buenas-practicas',
  title: '10. Buenas prácticas, tipado y proyecto final',
  blocks: [
    { type: 'html', content: `
      <h3>PEP 8: la guía de estilo de Python</h3>
      <p><a href="https://peps.python.org/pep-0008/" target="_blank" rel="noopener">PEP 8</a> es la guía
      de estilo oficial de Python. Algunas reglas clave:</p>
      <ul>
        <li>4 espacios de indentación (nunca tabs).</li>
        <li><code>snake_case</code> para variables y funciones, <code>PascalCase</code> para clases,
        <code>MAYUSCULAS</code> para constantes.</li>
        <li>Nombres descriptivos: <code>calcular_total()</code> mejor que <code>ct()</code>.</li>
        <li>Líneas de máximo ~79-99 caracteres.</li>
        <li>Dos líneas en blanco entre funciones/clases de nivel superior.</li>
      </ul>
      <h3>Docstrings</h3>
      <p>Documentan qué hace una función, clase o módulo. Se colocan justo debajo de la definición,
      entre triple comillas.</p>
    `},
    { type: 'example', title: 'Docstrings y type hints', code: `def calcular_precio_final(precio: float, descuento: float = 0.0) -> float:
    """
    Calcula el precio final aplicando un descuento porcentual.

    Args:
        precio: precio original del producto.
        descuento: porcentaje de descuento (0-100).

    Returns:
        El precio final tras aplicar el descuento.
    """
    return precio - (precio * descuento / 100)

print(calcular_precio_final(100, 20))
print(calcular_precio_final.__doc__)` },
    { type: 'html', content: `
      <p>Las anotaciones de tipo (<em>type hints</em>) como <code>precio: float</code> y
      <code>-&gt; float</code> no son obligatorias ni Python las verifica en tiempo de ejecución, pero
      mejoran mucho la legibilidad y permiten que herramientas como <code>mypy</code> o el propio editor
      detecten errores antes de ejecutar el código.</p>
      <h3>Entornos virtuales y pip (para tu Python local)</h3>
      <p>En un proyecto real, cada proyecto debería tener su propio entorno aislado de dependencias:</p>
    `},
    { type: 'code', title: 'Entornos virtuales (terminal, no es código Python)', code: `# Crear un entorno virtual
python -m venv venv

# Activarlo (Windows)
venv\\Scripts\\activate

# Activarlo (Mac/Linux)
source venv/bin/activate

# Instalar dependencias
pip install requests pandas

# Guardar las dependencias del proyecto
pip freeze > requirements.txt

# Instalar las dependencias de un proyecto ya existente
pip install -r requirements.txt` },
    { type: 'html', content: `
      <h3>Proyecto final integrador: Gestor de tareas</h3>
      <p>Vamos a combinar muchos conceptos del curso (clases, listas, diccionarios, manejo de archivos,
      excepciones, tipado) en un mini proyecto: un gestor de tareas en memoria.</p>
    `},
    { type: 'example', title: 'Proyecto: Gestor de tareas', code: `from dataclasses import dataclass, field
from typing import List

@dataclass
class Tarea:
    titulo: str
    completada: bool = False

class GestorTareas:
    def __init__(self):
        self.tareas: List[Tarea] = []

    def agregar(self, titulo: str) -> None:
        self.tareas.append(Tarea(titulo))

    def completar(self, titulo: str) -> bool:
        for tarea in self.tareas:
            if tarea.titulo == titulo:
                tarea.completada = True
                return True
        return False

    def pendientes(self) -> List[Tarea]:
        return [t for t in self.tareas if not t.completada]

    def resumen(self) -> str:
        total = len(self.tareas)
        completadas = total - len(self.pendientes())
        return f"{completadas}/{total} tareas completadas"


gestor = GestorTareas()
gestor.agregar("Estudiar Python")
gestor.agregar("Hacer la compra")
gestor.agregar("Ejercicio")

gestor.completar("Hacer la compra")

for tarea in gestor.tareas:
    estado = "✔" if tarea.completada else "○"
    print(f"[{estado}] {tarea.titulo}")

print(gestor.resumen())` },
    { type: 'html', content: `
      <p>Este ejemplo usa <code>@dataclass</code>, una forma moderna y concisa de crear clases que
      principalmente almacenan datos, generando automáticamente <code>__init__</code> y otros métodos.</p>
    `},
    { type: 'exercise', title: 'Reto final: Amplía el gestor de tareas',
      description: 'Copia el GestorTareas del ejemplo y añade: (1) un método eliminar(titulo) que quite una tarea por título, (2) un método guardar_en_archivo(ruta) que escriba todas las tareas (con su estado) en un archivo de texto usando lo aprendido sobre manejo de archivos. Pruébalo todo junto.',
      starter: `from dataclasses import dataclass\nfrom typing import List\n\n@dataclass\nclass Tarea:\n    titulo: str\n    completada: bool = False\n\nclass GestorTareas:\n    def __init__(self):\n        self.tareas: List[Tarea] = []\n\n    def agregar(self, titulo):\n        self.tareas.append(Tarea(titulo))\n\n    def completar(self, titulo):\n        for tarea in self.tareas:\n            if tarea.titulo == titulo:\n                tarea.completada = True\n                return True\n        return False\n\n    # TODO: añade eliminar() y guardar_en_archivo()\n`,
      solution: `from dataclasses import dataclass
from typing import List

@dataclass
class Tarea:
    titulo: str
    completada: bool = False

class GestorTareas:
    def __init__(self):
        self.tareas: List[Tarea] = []

    def agregar(self, titulo):
        self.tareas.append(Tarea(titulo))

    def completar(self, titulo):
        for tarea in self.tareas:
            if tarea.titulo == titulo:
                tarea.completada = True
                return True
        return False

    def eliminar(self, titulo):
        self.tareas = [t for t in self.tareas if t.titulo != titulo]

    def guardar_en_archivo(self, ruta):
        with open(ruta, "w") as f:
            for tarea in self.tareas:
                estado = "hecha" if tarea.completada else "pendiente"
                f.write(f"{tarea.titulo} - {estado}\\n")

gestor = GestorTareas()
gestor.agregar("Estudiar Python")
gestor.agregar("Hacer la compra")
gestor.completar("Hacer la compra")
gestor.eliminar("Estudiar Python")
gestor.agregar("Proyecto final")

gestor.guardar_en_archivo("tareas_finales.txt")

with open("tareas_finales.txt") as f:
    print(f.read())` },
  ]
},

];
