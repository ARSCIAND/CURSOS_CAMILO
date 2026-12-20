/* exams.js — Exámenes de autoevaluación por módulo (Básico, Intermedio, Avanzado) */

const EXAM_BASICO = {
  id: 'examen-basico',
  title: '📝 Examen: Módulo Básico',
  levelTitle: 'Básico',
  levelKey: 'basico',
  intro: 'Repasa los fundamentos de Python: variables, operadores, condicionales, bucles, listas, diccionarios, strings, funciones y manejo de errores. Necesitas 70% o más para considerarlo aprobado.',
  questions: [
    { question: '¿Cuál es el resultado de print(3 + 2 * 2)?', options: ['10', '7', '12', '9'], correct: 1,
      explanation: 'Python respeta la precedencia de operadores: primero la multiplicación (2*2=4) y luego la suma (3+4=7).' },
    { question: '¿Qué tipo de dato devuelve type(3.0)?', options: ['int', 'float', 'str', 'bool'], correct: 1,
      explanation: 'Cualquier número con punto decimal es de tipo float.' },
    { question: '¿Cuál es la forma correcta de crear una f-string en Python?', options: ['f"Hola {nombre}"', '"Hola {nombre}"f', '%s Hola nombre', 'f"Hola" + nombre'], correct: 0,
      explanation: 'La f va antes de las comillas, y las variables van entre llaves { }.' },
    { question: '¿Qué hace el operador // en Python?', options: ['División normal (con decimales)', 'División entera (sin decimales)', 'Calcula el resto de una división', 'Eleva a una potencia'], correct: 1,
      explanation: '// devuelve el cociente entero, descartando la parte decimal.' },
    { question: '¿Qué imprime este código?\nfor i in range(3):\n    print(i)', options: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3', 'Produce un error'], correct: 0,
      explanation: 'range(3) genera 0, 1 y 2 (el límite superior no se incluye).' },
    { question: '¿Cuál de estas estructuras de datos NO permite elementos duplicados?', options: ['Lista', 'Tupla', 'Diccionario (valores)', 'Conjunto (set)'], correct: 3,
      explanation: 'Un set es, por definición, una colección de elementos únicos.' },
    { question: 'Dada una lista "datos", ¿cómo accedes a su último elemento?', options: ['datos[-1]', 'datos[end]', 'datos[last]', 'datos[len(datos)]'], correct: 0,
      explanation: 'Los índices negativos cuentan desde el final: -1 es siempre el último elemento.' },
    { question: '¿Qué palabra clave se usa para capturar una excepción en Python?', options: ['catch', 'except', 'rescue', 'error'], correct: 1,
      explanation: 'La sintaxis es try / except, a diferencia de otros lenguajes que usan try/catch.' },
    { question: '¿Cuál es la forma correcta de definir una función en Python?', options: ['function suma(a, b):', 'def suma(a, b):', 'func suma(a, b) {}', 'define suma(a, b):'], correct: 1,
      explanation: 'Las funciones se definen con la palabra clave def.' },
    { question: '¿Qué devuelve len("Python")?', options: ['5', '6', '7', 'Produce un error'], correct: 1,
      explanation: '"Python" tiene 6 caracteres: P-y-t-h-o-n.' },
    { question: '¿Cuál es la diferencia principal entre una lista y una tupla?', options: ['Las tuplas son mutables y las listas no', 'Las listas son mutables y las tuplas no', 'No hay ninguna diferencia', 'Las tuplas solo pueden contener números'], correct: 1,
      explanation: 'Las listas se pueden modificar tras crearse; las tuplas son inmutables.' },
    { question: '¿Qué hace el método .append() sobre una lista?', options: ['Elimina el último elemento', 'Añade un elemento al final de la lista', 'Ordena la lista', 'Invierte el orden de la lista'], correct: 1,
      explanation: '.append(valor) agrega "valor" al final de la lista.' },
  ],
  practical: [
    { title: 'Ejercicio 1: Números primos', description: 'Escribe una función es_primo(n) que devuelva True si n es un número primo y False en caso contrario. Pruébala con los números del 2 al 20.',
      starter: `def es_primo(n):\n    pass\n\nfor n in range(2, 21):\n    print(n, es_primo(n))\n`,
      solution: `def es_primo(n):
    if n < 2:
        return False
    for divisor in range(2, n):
        if n % divisor == 0:
            return False
    return True

for n in range(2, 21):
    print(n, es_primo(n))` },
    { title: 'Ejercicio 2: Estadísticas de temperaturas', description: 'Dada temperaturas = [22, 19, 25, 30, 18, 27], calcula el promedio y muestra cuántas temperaturas están por encima del promedio.',
      starter: `temperaturas = [22, 19, 25, 30, 18, 27]\n`,
      solution: `temperaturas = [22, 19, 25, 30, 18, 27]
promedio = sum(temperaturas) / len(temperaturas)
sobre_promedio = [t for t in temperaturas if t > promedio]
print(f"Promedio: {promedio:.2f}")
print(f"Por encima del promedio: {len(sobre_promedio)}")` },
  ]
};

const EXAM_INTERMEDIO = {
  id: 'examen-intermedio',
  title: '📝 Examen: Módulo Intermedio',
  levelTitle: 'Intermedio',
  levelKey: 'intermedio',
  intro: 'Repasa comprensiones, funciones avanzadas, POO (clases, herencia), archivos, excepciones, generadores, decoradores y expresiones regulares. Necesitas 70% o más para considerarlo aprobado.',
  questions: [
    { question: '¿Qué produce [x**2 for x in range(4)]?', options: ['[0, 1, 4, 9]', '[1, 4, 9, 16]', '[0, 2, 4, 6]', 'Produce un error'], correct: 0,
      explanation: 'Es una list comprehension: eleva al cuadrado cada valor de 0 a 3.' },
    { question: '¿Qué hace *args en la definición de una función?', options: ['Recibe argumentos con nombre en un diccionario', 'Recibe un número variable de argumentos posicionales, agrupados en una tupla', 'Solo permite un argumento', 'Genera un error de sintaxis'], correct: 1,
      explanation: '*args agrupa cualquier cantidad de argumentos posicionales en una tupla.' },
    { question: '¿Cómo se hace que una clase Hija herede de una clase Padre?', options: ['class Hija extends Padre:', 'class Hija inherits Padre:', 'class Hija(Padre):', 'class Hija: use Padre'], correct: 2,
      explanation: 'En Python, la clase padre se indica entre paréntesis: class Hija(Padre):' },
    { question: '¿Para qué sirve el método __init__ en una clase?', options: ['Es el destructor del objeto', 'Es el constructor: inicializa los atributos al crear el objeto', 'Convierte el objeto en texto', 'Elimina atributos del objeto'], correct: 1,
      explanation: '__init__ se ejecuta automáticamente al crear una instancia con NombreClase(...).' },
    { question: '¿Qué hace super().__init__(...) dentro de una clase hija?', options: ['Llama al constructor de la clase padre', 'Crea una nueva clase', 'Elimina la herencia', 'No tiene ningún efecto'], correct: 0,
      explanation: 'Permite reutilizar la lógica de inicialización ya definida en la clase padre.' },
    { question: '¿Qué distingue a un generador de una función normal?', options: ['Un generador usa yield y produce valores uno a uno bajo demanda', 'Un generador siempre es más lento', 'No hay ninguna diferencia', 'Un generador no puede usar bucles'], correct: 0,
      explanation: 'yield pausa la función y "recuerda" su estado hasta el siguiente valor pedido, ahorrando memoria.' },
    { question: '¿Qué hace un decorador en Python?', options: ['Cambia el tipo de una variable', 'Envuelve una función para añadirle comportamiento extra sin modificar su código', 'Elimina una función', 'Solo puede aplicarse a clases'], correct: 1,
      explanation: 'Un decorador recibe una función y devuelve otra función "envuelta" con lógica adicional.' },
    { question: '¿Qué módulo de la librería estándar se usa para expresiones regulares?', options: ['regex', 're', 'regexp', 'pattern'], correct: 1,
      explanation: 'Se importa con "import re".' },
    { question: '¿Qué modo de apertura de archivo añade contenido al final sin borrar lo existente?', options: ['"w"', '"r"', '"a"', '"x"'], correct: 2,
      explanation: '"a" (append) escribe al final del archivo sin sobrescribir su contenido previo.' },
    { question: '¿Qué excepción debes capturar al acceder a una clave inexistente de un diccionario?', options: ['IndexError', 'KeyError', 'ValueError', 'TypeError'], correct: 1,
      explanation: 'KeyError se lanza cuando una clave no existe en el diccionario.' },
    { question: '¿Qué es lambda x: x * 2?', options: ['Una función anónima de una sola expresión', 'Un método especial de las clases', 'Un tipo de decorador', 'Un tipo de generador'], correct: 0,
      explanation: 'lambda crea una función sin nombre, útil para operaciones cortas como key= en sorted().' },
    { question: '¿Qué hace json.dumps(diccionario)?', options: ['Convierte un diccionario de Python en un string con formato JSON', 'Lee un archivo .json del disco', 'Convierte un string JSON en un diccionario', 'Borra un archivo JSON'], correct: 0,
      explanation: 'dumps = "dump string": serializa un objeto Python a texto JSON. Su opuesto es json.loads().' },
  ],
  practical: [
    { title: 'Ejercicio 1: Decorador contador de llamadas', description: 'Escribe un decorador contar_llamadas que lleve la cuenta de cuántas veces se ha llamado a la función decorada, imprimiendo el número de llamada cada vez.',
      starter: `def contar_llamadas(funcion):\n    pass\n\n@contar_llamadas\ndef saludar():\n    print("Hola")\n\nsaludar()\nsaludar()\nsaludar()\n`,
      solution: `def contar_llamadas(funcion):
    contador = {"veces": 0}
    def envoltura(*args, **kwargs):
        contador["veces"] += 1
        print(f"Llamada número {contador['veces']}")
        return funcion(*args, **kwargs)
    return envoltura

@contar_llamadas
def saludar():
    print("Hola")

saludar()
saludar()
saludar()` },
    { title: 'Ejercicio 2: Jerarquía de empleados', description: 'Crea una clase Empleado(nombre, salario_base) con un método salario() que devuelva salario_base. Crea una clase Vendedor que herede de Empleado y añada comisión, sobreescribiendo salario() para sumarla. Compara ambos.',
      starter: `class Empleado:\n    def __init__(self, nombre, salario_base):\n        self.nombre = nombre\n        self.salario_base = salario_base\n    def salario(self):\n        return self.salario_base\n`,
      solution: `class Empleado:
    def __init__(self, nombre, salario_base):
        self.nombre = nombre
        self.salario_base = salario_base
    def salario(self):
        return self.salario_base

class Vendedor(Empleado):
    def __init__(self, nombre, salario_base, comision):
        super().__init__(nombre, salario_base)
        self.comision = comision
    def salario(self):
        return super().salario() + self.comision

e = Empleado("Ana", 1500)
v = Vendedor("Luis", 1200, 400)
print(e.nombre, e.salario())
print(v.nombre, v.salario())` },
  ]
};

const EXAM_AVANZADO = {
  id: 'examen-avanzado',
  title: '📝 Examen: Módulo Avanzado',
  levelTitle: 'Avanzado',
  levelKey: 'avanzado',
  intro: 'Repasa programación funcional, context managers, concurrencia, introspección, testing, bases de datos, algoritmos y buenas prácticas. Necesitas 70% o más para considerarlo aprobado.',
  questions: [
    { question: '¿Qué hace functools.reduce(funcion, lista)?', options: ['Filtra los elementos de una lista', 'Aplica una función de forma acumulativa a los elementos de una secuencia', 'Ordena una lista', 'Convierte un generador en una lista'], correct: 1,
      explanation: 'reduce va combinando pares de elementos con la función dada hasta obtener un único resultado.' },
    { question: '¿Qué métodos debe implementar una clase para usarse con la sentencia "with"?', options: ['__init__ y __del__', '__enter__ y __exit__', '__start__ y __stop__', '__open__ y __close__'], correct: 1,
      explanation: '__enter__ se ejecuta al entrar al bloque with, y __exit__ al salir (incluso si hay una excepción).' },
    { question: 'En asyncio, ¿qué ocurre al ejecutar "await asyncio.sleep(2)"?', options: ['Bloquea por completo el programa durante 2 segundos', 'Cede el control durante 2 segundos, permitiendo que otras tareas asíncronas avancen', 'Detiene el programa de forma permanente', 'Crea un hilo del sistema operativo nuevo'], correct: 1,
      explanation: 'asyncio logra concurrencia cooperativa: mientras una tarea "espera", otras pueden ejecutarse.' },
    { question: '¿Qué devuelve type(objeto)?', options: ['El valor almacenado en el objeto', 'La clase a la que pertenece el objeto', 'La dirección de memoria', 'Un valor booleano'], correct: 1,
      explanation: 'type() revela la clase (el "tipo") de cualquier objeto en Python.' },
    { question: '¿Para qué sirve self.assertEqual(a, b) en un test de unittest?', options: ['Para comprobar que a y b son iguales dentro de una prueba', 'Para comparar los tipos de a y b', 'Para medir el tiempo que tarda una función', 'Para crear una nueva clase de test'], correct: 0,
      explanation: 'Si a y b no son iguales, la prueba falla y unittest reporta el error.' },
    { question: '¿Qué módulo de la librería estándar permite usar una base de datos SQL sin instalar nada externo?', options: ['mysql', 'sqlite3', 'postgres', 'sqlalchemy'], correct: 1,
      explanation: 'sqlite3 viene incluido en Python y no requiere un servidor de base de datos aparte.' },
    { question: '¿Por qué se deben usar parámetros con "?" en las consultas SQL en vez de concatenar texto?', options: ['Es más rápido en todos los casos', 'Para evitar vulnerabilidades de inyección SQL', 'Python lo exige obligatoriamente', 'No hay ninguna diferencia real'], correct: 1,
      explanation: 'Concatenar texto en una consulta permite que datos maliciosos alteren la consulta SQL (inyección SQL).' },
    { question: '¿Qué estructura de datos sigue el principio LIFO (último en entrar, primero en salir)?', options: ['Cola (queue)', 'Pila (stack)', 'Diccionario', 'Conjunto (set)'], correct: 1,
      explanation: 'Una pila añade y retira elementos siempre por el mismo extremo ("el último que entró es el primero en salir").' },
    { question: '¿Qué representa la notación de complejidad O(n²)?', options: ['Complejidad constante', 'Complejidad lineal', 'Complejidad cuadrática (crece con el cuadrado de n)', 'Complejidad logarítmica'], correct: 2,
      explanation: 'Es típica de algoritmos con bucles anidados sobre los mismos datos, como el bubble sort.' },
    { question: '¿Qué es PEP 8?', options: ['Un módulo especial de Python', 'La guía de estilo oficial para escribir código Python', 'Un framework para crear APIs', 'Una versión antigua de Python'], correct: 1,
      explanation: 'PEP 8 define convenciones de nombres, indentación y formato para que el código Python sea consistente.' },
    { question: '¿Qué ventaja tiene collections.deque sobre una lista normal para implementar una cola (FIFO)?', options: ['Es más lento al insertar o eliminar al inicio', 'Es mucho más eficiente (O(1)) al insertar o eliminar al inicio', 'No puede usarse como cola', 'Solo admite números como elementos'], correct: 1,
      explanation: 'Eliminar el primer elemento de una lista es O(n); con deque es O(1), ideal para colas.' },
    { question: '¿Qué anotación de tipo indica que un parámetro puede ser un string o no tener valor (None)?', options: ['str', 'Optional[str]', 'any', 'str!None'], correct: 1,
      explanation: 'Optional[str] (del módulo typing) equivale a decir "str o None".' },
  ],
  practical: [
    { title: 'Ejercicio 1: Ordenar de mayor a menor', description: 'Adapta el algoritmo de ordenamiento burbuja (bubble sort) para que ordene una lista de mayor a menor en vez de menor a mayor. Pruébalo con [5, 2, 8, 1, 9, 3].',
      starter: `def bubble_sort_descendente(lista):\n    lista = lista.copy()\n    pass\n`,
      solution: `def bubble_sort_descendente(lista):
    lista = lista.copy()
    n = len(lista)
    for i in range(n):
        for j in range(0, n - i - 1):
            if lista[j] < lista[j + 1]:
                lista[j], lista[j + 1] = lista[j + 1], lista[j]
    return lista

print(bubble_sort_descendente([5, 2, 8, 1, 9, 3]))` },
    { title: 'Ejercicio 2: Context manager de registro', description: 'Crea un context manager (con clase o con @contextmanager) llamado registrar_bloque(nombre) que imprima "Iniciando: {nombre}" al entrar y "Finalizado: {nombre}" al salir, incluso si ocurre un error dentro del bloque.',
      starter: `from contextlib import contextmanager\n\n@contextmanager\ndef registrar_bloque(nombre):\n    pass\n`,
      solution: `from contextlib import contextmanager

@contextmanager
def registrar_bloque(nombre):
    print(f"Iniciando: {nombre}")
    try:
        yield
    finally:
        print(f"Finalizado: {nombre}")

with registrar_bloque("Cálculo de ventas"):
    total = sum(range(100))
    print("Total:", total)` },
  ]
};

const EXAMS = [EXAM_BASICO, EXAM_INTERMEDIO, EXAM_AVANZADO];
