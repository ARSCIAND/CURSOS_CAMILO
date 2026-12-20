/* Módulo INTERMEDIO: profundizando en Python */
const INTERMEDIO_LESSONS = [

{
  id: 'i1-funciones-avanzadas',
  title: '1. Funciones avanzadas: *args, **kwargs y lambda',
  blocks: [
    { type: 'html', content: `
      <h3>*args y **kwargs</h3>
      <p><code>*args</code> permite que una función reciba un número variable de argumentos
      posicionales (se agrupan en una tupla). <code>**kwargs</code> hace lo mismo con argumentos con
      nombre (se agrupan en un diccionario).</p>
    `},
    { type: 'example', title: '*args', code: `def sumar_todos(*numeros):
    print(numeros)   # es una tupla
    return sum(numeros)

print(sumar_todos(1, 2, 3))
print(sumar_todos(10, 20, 30, 40))` },
    { type: 'example', title: '**kwargs', code: `def crear_perfil(**datos):
    print(datos)   # es un diccionario
    for clave, valor in datos.items():
        print(f"{clave}: {valor}")

crear_perfil(nombre="Ana", edad=25, ciudad="Sevilla")` },
    { type: 'html', content: `
      <h3>Funciones lambda</h3>
      <p>Son funciones anónimas de una sola expresión, útiles para operaciones cortas que se pasan
      como argumento a otras funciones (por ejemplo, para ordenar).</p>
    `},
    { type: 'example', title: 'lambda', code: `cuadrado = lambda x: x ** 2
print(cuadrado(5))

sumar = lambda a, b: a + b
print(sumar(3, 4))

# Uso típico: como key en sorted()
personas = [("Ana", 25), ("Luis", 19), ("Marta", 32)]
por_edad = sorted(personas, key=lambda persona: persona[1])
print(por_edad)` },
    { type: 'exercise', title: 'Ejercicio 1: Promedio flexible',
      description: 'Escribe una función promedio(*numeros) que calcule el promedio de cualquier cantidad de números y pruébala con 3 y con 5 números distintos.',
      starter: `def promedio(*numeros):\n    pass\n`,
      solution: `def promedio(*numeros):
    return sum(numeros) / len(numeros)

print(promedio(1, 2, 3))
print(promedio(10, 20, 30, 40, 50))` },
    { type: 'exercise', title: 'Ejercicio 2: Ordenar por longitud',
      description: 'Dada palabras = ["hola", "a", "programacion", "sol"], ordénala por longitud de palabra usando sorted() con una lambda como key.',
      starter: `palabras = ["hola", "a", "programacion", "sol"]\n`,
      solution: `palabras = ["hola", "a", "programacion", "sol"]
ordenadas = sorted(palabras, key=lambda p: len(p))
print(ordenadas)` },
  ]
},

{
  id: 'i2-comprensiones',
  title: '2. Comprensión de listas, diccionarios y conjuntos',
  blocks: [
    { type: 'html', content: `
      <p>Las comprensiones son una forma compacta y muy "pythonica" de crear listas, diccionarios o
      conjuntos a partir de una secuencia, opcionalmente filtrando o transformando sus elementos.</p>
    `},
    { type: 'example', title: 'List comprehension con condición', code: `numeros = range(1, 21)

pares_al_cuadrado = [n**2 for n in numeros if n % 2 == 0]
print(pares_al_cuadrado)

# Comprensión anidada (aplanar una matriz)
matriz = [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
plana = [valor for fila in matriz for valor in fila]
print(plana)` },
    { type: 'example', title: 'Dict comprehension', code: `nombres = ["Ana", "Luis", "Marta"]

longitudes = {nombre: len(nombre) for nombre in nombres}
print(longitudes)

cuadrados = {n: n**2 for n in range(1, 6)}
print(cuadrados)` },
    { type: 'example', title: 'Set comprehension', code: `frase = "el veloz murcielago volaba"
letras_unicas = {letra for letra in frase if letra != " "}
print(letras_unicas)` },
    { type: 'exercise', title: 'Ejercicio 1: Tabla de temperaturas',
      description: 'Dada celsius = [0, 10, 20, 30, 40], crea un diccionario que mapee cada temperatura en Celsius a su equivalente en Fahrenheit (F = C * 9/5 + 32) usando dict comprehension.',
      starter: `celsius = [0, 10, 20, 30, 40]\n`,
      solution: `celsius = [0, 10, 20, 30, 40]
tabla = {c: c * 9/5 + 32 for c in celsius}
print(tabla)` },
    { type: 'exercise', title: 'Ejercicio 2: Aplanar y filtrar',
      description: 'Dada matriz = [[1,2,3],[4,5,6],[7,8,9]], obtén en una sola línea una lista aplanada solo con los números pares.',
      starter: `matriz = [[1,2,3],[4,5,6],[7,8,9]]\n`,
      solution: `matriz = [[1,2,3],[4,5,6],[7,8,9]]
pares = [n for fila in matriz for n in fila if n % 2 == 0]
print(pares)` },
  ]
},

{
  id: 'i3-modulos',
  title: '3. Módulos y paquetes',
  blocks: [
    { type: 'html', content: `
      <p>Un módulo es simplemente un archivo <code>.py</code> con código Python que se puede importar
      en otro archivo. Python incluye muchísimos módulos en su <strong>librería estándar</strong>.</p>
      <div class="note warn">⚠️ En esta página, cada caja de código se ejecuta en un entorno aislado, así
      que solo podrás importar módulos de la librería estándar de Python (math, random, datetime,
      json, etc.), no paquetes externos que requieran instalación con pip ni acceso a internet.</div>
    `},
    { type: 'example', title: 'El módulo math', code: `import math

print(math.sqrt(16))
print(math.pi)
print(math.floor(4.7))
print(math.ceil(4.2))
print(math.factorial(5))` },
    { type: 'example', title: 'El módulo random', code: `import random

print(random.randint(1, 10))          # entero aleatorio entre 1 y 10
print(random.choice(["cara", "cruz"]))  # elige un elemento al azar

lista = [1, 2, 3, 4, 5]
random.shuffle(lista)                  # mezcla la lista en el sitio
print(lista)` },
    { type: 'example', title: 'Importar de formas distintas', code: `from math import sqrt, pi
import datetime as dt

print(sqrt(25))
print(pi)

hoy = dt.date.today()
print(hoy)` },
    { type: 'html', content: `
      <h3>Crear tus propios módulos</h3>
      <p>En un proyecto normal (fuera de esta página), podrías crear un archivo <code>utilidades.py</code>
      con funciones propias, y luego usar <code>import utilidades</code> desde otro archivo del mismo
      proyecto para reutilizarlas.</p>
    `},
    { type: 'exercise', title: 'Ejercicio 1: Calculadora geométrica',
      description: 'Usando el módulo math, calcula el área de un círculo de radio 7 (área = pi * r^2) y muéstrala con 2 decimales.',
      starter: `import math\nradio = 7\n`,
      solution: `import math
radio = 7
area = math.pi * radio ** 2
print(f"{area:.2f}")` },
    { type: 'exercise', title: 'Ejercicio 2: Simulador de dado',
      description: 'Usando random, simula lanzar un dado de 6 caras 10 veces e imprime todos los resultados en una lista.',
      starter: `import random\n`,
      solution: `import random
resultados = [random.randint(1, 6) for _ in range(10)]
print(resultados)` },
  ]
},

{
  id: 'i4-poo-basico',
  title: '4. Programación orientada a objetos: clases y objetos',
  blocks: [
    { type: 'html', content: `
      <p>La programación orientada a objetos (POO) organiza el código en <strong>clases</strong>
      (plantillas) que definen atributos (datos) y métodos (comportamiento), a partir de las cuales se
      crean <strong>objetos</strong> (instancias).</p>
    `},
    { type: 'example', title: 'Tu primera clase', code: `class Perro:
    def __init__(self, nombre, raza):
        self.nombre = nombre   # atributo
        self.raza = raza

    def ladrar(self):          # método
        print(f"{self.nombre} dice: ¡Guau!")

    def describir(self):
        return f"{self.nombre} es un perro de raza {self.raza}"

mi_perro = Perro("Toby", "Labrador")
mi_perro.ladrar()
print(mi_perro.describir())` },
    { type: 'html', content: `
      <p><code>__init__</code> es el <strong>constructor</strong>: se ejecuta automáticamente al crear
      un objeto nuevo. <code>self</code> hace referencia al propio objeto y siempre es el primer
      parámetro de los métodos.</p>
    `},
    { type: 'example', title: 'Varios objetos de la misma clase', code: `class CuentaBancaria:
    def __init__(self, titular, saldo=0):
        self.titular = titular
        self.saldo = saldo

    def depositar(self, cantidad):
        self.saldo += cantidad

    def retirar(self, cantidad):
        if cantidad > self.saldo:
            print("Fondos insuficientes")
        else:
            self.saldo -= cantidad

    def __str__(self):
        return f"Cuenta de {self.titular}: {self.saldo}€"

cuenta1 = CuentaBancaria("Ana", 100)
cuenta2 = CuentaBancaria("Luis")

cuenta1.depositar(50)
cuenta2.depositar(20)
cuenta1.retirar(30)

print(cuenta1)
print(cuenta2)` },
    { type: 'exercise', title: 'Ejercicio 1: Clase Rectángulo',
      description: 'Crea una clase Rectangulo con atributos base y altura, y métodos area() y perimetro(). Crea un objeto con base=5 y altura=3 y muestra ambos valores.',
      starter: `class Rectangulo:\n    def __init__(self, base, altura):\n        pass\n`,
      solution: `class Rectangulo:
    def __init__(self, base, altura):
        self.base = base
        self.altura = altura

    def area(self):
        return self.base * self.altura

    def perimetro(self):
        return 2 * (self.base + self.altura)

r = Rectangulo(5, 3)
print(r.area())
print(r.perimetro())` },
    { type: 'exercise', title: 'Ejercicio 2: Clase Producto e inventario',
      description: 'Crea una clase Producto(nombre, precio, cantidad) con un método valor_total() que devuelva precio * cantidad. Crea 3 productos distintos y muestra el valor total de cada uno.',
      starter: `class Producto:\n    def __init__(self, nombre, precio, cantidad):\n        pass\n`,
      solution: `class Producto:
    def __init__(self, nombre, precio, cantidad):
        self.nombre = nombre
        self.precio = precio
        self.cantidad = cantidad

    def valor_total(self):
        return self.precio * self.cantidad

productos = [
    Producto("Teclado", 25, 10),
    Producto("Ratón", 15, 20),
    Producto("Monitor", 150, 5)
]

for p in productos:
    print(f"{p.nombre}: {p.valor_total()}€")` },
  ]
},

{
  id: 'i5-herencia',
  title: '5. Herencia y polimorfismo',
  blocks: [
    { type: 'html', content: `
      <p>La <strong>herencia</strong> permite que una clase (hija) reutilice y extienda el
      comportamiento de otra clase (padre). El <strong>polimorfismo</strong> permite que distintas
      clases respondan de forma distinta al mismo método.</p>
    `},
    { type: 'example', title: 'Herencia básica', code: `class Animal:
    def __init__(self, nombre):
        self.nombre = nombre

    def hacer_sonido(self):
        return "..."

    def presentarse(self):
        return f"Soy {self.nombre} y digo: {self.hacer_sonido()}"

class Perro(Animal):
    def hacer_sonido(self):
        return "Guau"

class Gato(Animal):
    def hacer_sonido(self):
        return "Miau"

animales = [Perro("Toby"), Gato("Michi"), Animal("Desconocido")]
for animal in animales:
    print(animal.presentarse())` },
    { type: 'html', content: `
      <p>Este último ejemplo es <strong>polimorfismo</strong>: el mismo método <code>presentarse()</code>
      produce resultados distintos según la clase real de cada objeto.</p>
      <h3>super()</h3>
      <p><code>super()</code> permite llamar a métodos de la clase padre desde la clase hija,
      típicamente dentro de <code>__init__</code>.</p>
    `},
    { type: 'example', title: 'super()', code: `class Vehiculo:
    def __init__(self, marca, modelo):
        self.marca = marca
        self.modelo = modelo

    def describir(self):
        return f"{self.marca} {self.modelo}"

class Coche(Vehiculo):
    def __init__(self, marca, modelo, puertas):
        super().__init__(marca, modelo)   # reutiliza el __init__ del padre
        self.puertas = puertas

    def describir(self):
        base = super().describir()
        return f"{base} ({self.puertas} puertas)"

mi_coche = Coche("Toyota", "Corolla", 4)
print(mi_coche.describir())` },
    { type: 'exercise', title: 'Ejercicio 1: Formas geométricas',
      description: 'Crea una clase base Forma con un método area() que devuelva 0. Crea dos clases hijas Circulo(radio) y Cuadrado(lado) que sobreescriban area(). Ponlas en una lista y muestra el área de cada una.',
      starter: `import math\n\nclass Forma:\n    def area(self):\n        return 0\n`,
      solution: `import math

class Forma:
    def area(self):
        return 0

class Circulo(Forma):
    def __init__(self, radio):
        self.radio = radio
    def area(self):
        return math.pi * self.radio ** 2

class Cuadrado(Forma):
    def __init__(self, lado):
        self.lado = lado
    def area(self):
        return self.lado ** 2

formas = [Circulo(3), Cuadrado(4)]
for f in formas:
    print(f"{type(f).__name__}: {f.area():.2f}")` },
    { type: 'exercise', title: 'Ejercicio 2: Empleados',
      description: 'Crea una clase Empleado(nombre, salario) con un método salario_anual(). Crea una clase Gerente que herede de Empleado y añada un bono, sobreescribiendo salario_anual() para sumar el bono. Compara ambos.',
      starter: `class Empleado:\n    def __init__(self, nombre, salario):\n        self.nombre = nombre\n        self.salario = salario\n    def salario_anual(self):\n        return self.salario * 12\n`,
      solution: `class Empleado:
    def __init__(self, nombre, salario):
        self.nombre = nombre
        self.salario = salario
    def salario_anual(self):
        return self.salario * 12

class Gerente(Empleado):
    def __init__(self, nombre, salario, bono):
        super().__init__(nombre, salario)
        self.bono = bono
    def salario_anual(self):
        return super().salario_anual() + self.bono

e = Empleado("Ana", 2000)
g = Gerente("Luis", 3000, 5000)
print(e.salario_anual())
print(g.salario_anual())` },
  ]
},

{
  id: 'i6-archivos',
  title: '6. Manejo de archivos',
  blocks: [
    { type: 'html', content: `
      <p>Python permite leer y escribir archivos de texto con la función <code>open()</code>. Se
      recomienda usar la sentencia <code>with</code>, que cierra el archivo automáticamente.</p>
      <div class="note warn">⚠️ En esta página el sistema de archivos es virtual y temporal (vive solo
      en la memoria del navegador durante tu sesión), así que es perfecto para practicar sin riesgo,
      aunque los archivos no persistirán al recargar la página.</div>
    `},
    { type: 'example', title: 'Escribir y leer un archivo', code: `# Escritura
with open("notas.txt", "w") as archivo:
    archivo.write("Primera línea\\n")
    archivo.write("Segunda línea\\n")

# Lectura completa
with open("notas.txt", "r") as archivo:
    contenido = archivo.read()
    print(contenido)` },
    { type: 'example', title: 'Leer línea por línea y añadir contenido', code: `with open("registro.txt", "w") as f:
    f.write("Evento 1\\n")
    f.write("Evento 2\\n")

with open("registro.txt", "a") as f:   # "a" = append, añade al final
    f.write("Evento 3\\n")

with open("registro.txt", "r") as f:
    for linea in f:
        print("Línea:", linea.strip())` },
    { type: 'html', content: `
      <h3>Trabajar con CSV y JSON</h3>
    `},
    { type: 'example', title: 'El módulo json', code: `import json

datos = {"nombre": "Ana", "edad": 25, "hobbies": ["leer", "correr"]}

# Convertir un diccionario a texto JSON
texto_json = json.dumps(datos, indent=2)
print(texto_json)

# Convertir texto JSON de vuelta a un diccionario
datos_recuperados = json.loads(texto_json)
print(datos_recuperados["nombre"])` },
    { type: 'exercise', title: 'Ejercicio 1: Guardar una lista de tareas',
      description: 'Escribe en un archivo "tareas.txt" tres tareas, una por línea. Luego léelas y muéstralas numeradas (1., 2., 3.).',
      starter: `tareas = ["Comprar pan", "Estudiar Python", "Hacer ejercicio"]\n`,
      solution: `tareas = ["Comprar pan", "Estudiar Python", "Hacer ejercicio"]

with open("tareas.txt", "w") as f:
    for tarea in tareas:
        f.write(tarea + "\\n")

with open("tareas.txt", "r") as f:
    for i, linea in enumerate(f, start=1):
        print(f"{i}. {linea.strip()}")` },
    { type: 'exercise', title: 'Ejercicio 2: Guardar datos como JSON',
      description: 'Crea un diccionario con información de un producto (nombre, precio, stock), guárdalo en "producto.json" y vuelve a leerlo, mostrando su contenido.',
      starter: `import json\nproducto = {"nombre": "Teclado", "precio": 25.5, "stock": 100}\n`,
      solution: `import json
producto = {"nombre": "Teclado", "precio": 25.5, "stock": 100}

with open("producto.json", "w") as f:
    json.dump(producto, f)

with open("producto.json", "r") as f:
    cargado = json.load(f)

print(cargado)` },
  ]
},

{
  id: 'i7-excepciones-avanzado',
  title: '7. Manejo de excepciones avanzado',
  blocks: [
    { type: 'html', content: `
      <h3>Excepciones personalizadas</h3>
      <p>Puedes crear tus propias clases de excepción heredando de <code>Exception</code>, para
      representar errores específicos de tu programa.</p>
    `},
    { type: 'example', title: 'Excepción personalizada', code: `class SaldoInsuficienteError(Exception):
    pass

def retirar(saldo, cantidad):
    if cantidad > saldo:
        raise SaldoInsuficienteError(f"No tienes suficiente saldo para retirar {cantidad}")
    return saldo - cantidad

try:
    nuevo_saldo = retirar(100, 150)
except SaldoInsuficienteError as e:
    print("Error personalizado:", e)` },
    { type: 'html', content: `
      <h3>raise y re-lanzar excepciones</h3>
    `},
    { type: 'example', title: 'raise', code: `def validar_edad(edad):
    if edad < 0:
        raise ValueError("La edad no puede ser negativa")
    if edad > 130:
        raise ValueError("Edad poco realista")
    return edad

for edad in [25, -5, 200]:
    try:
        validar_edad(edad)
        print(f"{edad}: válida")
    except ValueError as e:
        print(f"{edad}: inválida ({e})")` },
    { type: 'html', content: `
      <h3>Jerarquía de excepciones y except múltiple</h3>
    `},
    { type: 'example', title: 'Capturar varias excepciones a la vez', code: `def procesar(valor):
    try:
        resultado = 100 / int(valor)
        return resultado
    except (ValueError, ZeroDivisionError) as e:
        return f"Error al procesar '{valor}': {e}"

print(procesar("5"))
print(procesar("0"))
print(procesar("abc"))` },
    { type: 'exercise', title: 'Ejercicio 1: Validador de contraseña',
      description: 'Crea una excepción ContraseñaInvalidaError. Escribe una función validar_contrasena(pw) que la lance si pw tiene menos de 8 caracteres, y pruébala con "abc" y con "abcdefgh123".',
      starter: `class ContraseñaInvalidaError(Exception):\n    pass\n\ndef validar_contrasena(pw):\n    pass\n`,
      solution: `class ContraseñaInvalidaError(Exception):
    pass

def validar_contrasena(pw):
    if len(pw) < 8:
        raise ContraseñaInvalidaError("La contraseña debe tener al menos 8 caracteres")
    return True

for pw in ["abc", "abcdefgh123"]:
    try:
        validar_contrasena(pw)
        print(f"'{pw}' es válida")
    except ContraseñaInvalidaError as e:
        print(f"'{pw}' inválida: {e}")` },
    { type: 'exercise', title: 'Ejercicio 2: Calculadora robusta',
      description: 'Escribe una función calcular(a, b, operacion) que soporte "+", "-", "*", "/" y lance ValueError si la operación no es reconocida, capturando también ZeroDivisionError en la división. Pruébala con varios casos.',
      starter: `def calcular(a, b, operacion):\n    pass\n`,
      solution: `def calcular(a, b, operacion):
    try:
        if operacion == "+":
            return a + b
        elif operacion == "-":
            return a - b
        elif operacion == "*":
            return a * b
        elif operacion == "/":
            return a / b
        else:
            raise ValueError(f"Operación no soportada: {operacion}")
    except ZeroDivisionError:
        return "Error: división entre cero"

print(calcular(10, 5, "+"))
print(calcular(10, 0, "/"))
try:
    print(calcular(10, 5, "%"))
except ValueError as e:
    print(e)` },
  ]
},

{
  id: 'i8-iteradores-generadores',
  title: '8. Iteradores y generadores',
  blocks: [
    { type: 'html', content: `
      <p>Un <strong>iterador</strong> es un objeto que produce valores uno a uno (lo que hace posible
      los bucles <code>for</code>). Un <strong>generador</strong> es una forma sencilla de crear
      iteradores usando funciones con <code>yield</code>, sin guardar toda la secuencia en memoria.</p>
    `},
    { type: 'example', title: 'Tu primer generador', code: `def contar_hasta(n):
    numero = 1
    while numero <= n:
        yield numero
        numero += 1

for valor in contar_hasta(5):
    print(valor)

# También se puede convertir a lista
print(list(contar_hasta(3)))` },
    { type: 'html', content: `
      <p>A diferencia de una función normal, una función con <code>yield</code> no ejecuta todo su
      código de golpe: se "pausa" en cada <code>yield</code> y continúa donde se quedó la próxima vez
      que se le pide un valor. Esto es muy eficiente para secuencias grandes.</p>
    `},
    { type: 'example', title: 'Generador de números pares (eficiente en memoria)', code: `def pares_hasta(limite):
    n = 0
    while n <= limite:
        yield n
        n += 2

suma = sum(pares_hasta(1000000))   # nunca crea una lista de un millón de elementos
print(suma)` },
    { type: 'html', content: `<h3>Expresiones generadoras</h3>`},
    { type: 'example', title: 'Generator expression', code: `cuadrados_gen = (x**2 for x in range(10))   # paréntesis en vez de corchetes
print(cuadrados_gen)          # es un objeto generador, no una lista
print(sum(cuadrados_gen))     # se consume al recorrerlo` },
    { type: 'exercise', title: 'Ejercicio 1: Generador de Fibonacci',
      description: 'Escribe un generador fibonacci(n) que produzca los primeros n números de la sucesión de Fibonacci (0, 1, 1, 2, 3, 5, 8, ...).',
      starter: `def fibonacci(n):\n    pass\n`,
      solution: `def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        yield a
        a, b = b, a + b

print(list(fibonacci(10)))` },
    { type: 'exercise', title: 'Ejercicio 2: Filtrar con generador',
      description: 'Escribe un generador multiplos_de(n, limite) que produzca los múltiplos de n hasta limite (inclusive). Pruébalo con n=3, limite=30.',
      starter: `def multiplos_de(n, limite):\n    pass\n`,
      solution: `def multiplos_de(n, limite):
    valor = n
    while valor <= limite:
        yield valor
        valor += n

print(list(multiplos_de(3, 30)))` },
  ]
},

{
  id: 'i9-decoradores',
  title: '9. Decoradores',
  blocks: [
    { type: 'html', content: `
      <p>Un decorador es una función que envuelve a otra función para añadirle comportamiento extra sin
      modificar su código. Es un concepto que se apoya en que, en Python, las funciones son
      "ciudadanos de primera clase" (se pueden pasar como argumentos, igual que cualquier otro valor).</p>
    `},
    { type: 'example', title: 'Tu primer decorador', code: `def decorador_saludo(funcion):
    def envoltura(*args, **kwargs):
        print("Antes de ejecutar la función")
        resultado = funcion(*args, **kwargs)
        print("Después de ejecutar la función")
        return resultado
    return envoltura

@decorador_saludo
def saludar(nombre):
    print(f"Hola, {nombre}!")

saludar("Ana")` },
    { type: 'html', content: `
      <p>La sintaxis <code>@decorador_saludo</code> encima de <code>def saludar</code> es equivalente a
      escribir <code>saludar = decorador_saludo(saludar)</code>.</p>
      <h3>Un decorador práctico: medir tiempo de ejecución</h3>
    `},
    { type: 'example', title: 'Decorador para medir tiempo', code: `import time

def medir_tiempo(funcion):
    def envoltura(*args, **kwargs):
        inicio = time.time()
        resultado = funcion(*args, **kwargs)
        fin = time.time()
        print(f"{funcion.__name__} tardó {fin - inicio:.6f} segundos")
        return resultado
    return envoltura

@medir_tiempo
def suma_lenta(n):
    return sum(range(n))

print(suma_lenta(1000000))` },
    { type: 'example', title: 'Decorador con caché simple (memoización)', code: `def memoizar(funcion):
    cache = {}
    def envoltura(n):
        if n not in cache:
            cache[n] = funcion(n)
        return cache[n]
    return envoltura

@memoizar
def factorial(n):
    print(f"Calculando factorial({n})...")
    return 1 if n <= 1 else n * factorial(n - 1)

print(factorial(5))
print(factorial(5))   # esta vez usa el resultado guardado en caché` },
    { type: 'exercise', title: 'Ejercicio 1: Decorador de registro (logging)',
      description: 'Escribe un decorador registrar_llamada que imprima el nombre de la función y sus argumentos cada vez que se llama, y aplícalo a una función sumar(a, b).',
      starter: `def registrar_llamada(funcion):\n    pass\n`,
      solution: `def registrar_llamada(funcion):
    def envoltura(*args, **kwargs):
        print(f"Llamando a {funcion.__name__} con args={args}, kwargs={kwargs}")
        return funcion(*args, **kwargs)
    return envoltura

@registrar_llamada
def sumar(a, b):
    return a + b

print(sumar(3, 4))` },
    { type: 'exercise', title: 'Ejercicio 2: Decorador de reintentos',
      description: 'Escribe un decorador reintentar que, si la función lanza una excepción, la vuelva a intentar hasta 3 veces antes de propagar el error (usa un contador y un bucle for dentro de la envoltura).',
      starter: `def reintentar(funcion):\n    pass\n`,
      solution: `import random

def reintentar(funcion):
    def envoltura(*args, **kwargs):
        for intento in range(1, 4):
            try:
                return funcion(*args, **kwargs)
            except Exception as e:
                print(f"Intento {intento} fallido: {e}")
        raise Exception("Todos los intentos fallaron")
    return envoltura

@reintentar
def operacion_inestable():
    if random.random() < 0.7:
        raise ValueError("Fallo simulado")
    return "¡Éxito!"

print(operacion_inestable())` },
  ]
},

{
  id: 'i10-regex',
  title: '10. Expresiones regulares (módulo re)',
  blocks: [
    { type: 'html', content: `
      <p>Las expresiones regulares (regex) son patrones que permiten buscar, validar y extraer texto de
      forma muy potente. En Python se usan a través del módulo <code>re</code>.</p>
    `},
    { type: 'example', title: 'Buscar y comprobar coincidencias', code: `import re

texto = "Mi teléfono es 600-123-456 y mi email es ana@correo.com"

# search: busca la primera coincidencia
telefono = re.search(r"\\d{3}-\\d{3}-\\d{3}", texto)
print(telefono.group())

# match de un patrón simple
if re.match(r"Mi", texto):
    print("El texto empieza con 'Mi'")` },
    { type: 'example', title: 'findall y sub', code: `import re

texto = "Precios: 10€, 25€, 100€ y 3.5€"

# findall: todas las coincidencias
precios = re.findall(r"\\d+\\.?\\d*€", texto)
print(precios)

# sub: reemplazar coincidencias
censurado = re.sub(r"\\d+\\.?\\d*€", "[PRECIO]", texto)
print(censurado)` },
    { type: 'html', content: `
      <h3>Símbolos más usados</h3>
      <ul>
        <li><code>\\d</code> dígito, <code>\\w</code> letra/número/guion bajo, <code>\\s</code> espacio</li>
        <li><code>+</code> uno o más, <code>*</code> cero o más, <code>?</code> cero o uno</li>
        <li><code>{n}</code> exactamente n veces, <code>{n,m}</code> entre n y m veces</li>
        <li><code>^</code> inicio de texto, <code>$</code> fin de texto</li>
        <li><code>[abc]</code> uno de esos caracteres, <code>[^abc]</code> ninguno de esos</li>
      </ul>
    `},
    { type: 'example', title: 'Validar formato de email', code: `import re

def es_email_valido(email):
    patron = r"^[\\w.\\-]+@[\\w\\-]+\\.[a-zA-Z]{2,}$"
    return re.match(patron, email) is not None

for correo in ["ana@correo.com", "no-es-email", "luis@dominio.co"]:
    print(correo, "->", es_email_valido(correo))` },
    { type: 'exercise', title: 'Ejercicio 1: Extraer números',
      description: 'Dado texto = "Tengo 3 gatos, 12 peces y 1 perro", usa re.findall para extraer todos los números como lista de strings.',
      starter: `import re\ntexto = "Tengo 3 gatos, 12 peces y 1 perro"\n`,
      solution: `import re
texto = "Tengo 3 gatos, 12 peces y 1 perro"
numeros = re.findall(r"\\d+", texto)
print(numeros)` },
    { type: 'exercise', title: 'Ejercicio 2: Validar código postal',
      description: 'Escribe una función que valide si un texto es un código postal español válido (5 dígitos exactos) usando re.fullmatch. Pruébala con "28001", "1234" y "280011".',
      starter: `import re\n\ndef es_codigo_postal(cp):\n    pass\n`,
      solution: `import re

def es_codigo_postal(cp):
    return re.fullmatch(r"\\d{5}", cp) is not None

for cp in ["28001", "1234", "280011"]:
    print(cp, es_codigo_postal(cp))` },
  ]
},

];
