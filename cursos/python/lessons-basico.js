/* Módulo BÁSICO: fundamentos de Python desde cero */
const BASICO_LESSONS = [

{
  id: 'b1-intro',
  title: '1. Introducción a Python',
  blocks: [
    { type: 'html', content: `
      <p>Python es un lenguaje de programación interpretado, de alto nivel y de propósito general,
      creado por Guido van Rossum en 1991. Es muy popular por su sintaxis clara y legible, lo que lo
      convierte en una excelente primera opción para aprender a programar.</p>
      <p>Se usa en desarrollo web, ciencia de datos, inteligencia artificial, automatización,
      scripting, videojuegos y mucho más.</p>
      <h3>¿Cómo funciona esta página?</h3>
      <p>Cada bloque de código que veas en el curso es <strong>editable y ejecutable</strong>.
      Pulsa el botón <em>▶ Ejecutar</em> para correr el código de verdad, directamente en tu navegador
      (la primera vez tardará unos segundos en cargar el intérprete de Python). No necesitas instalar nada.</p>
      <div class="note tip">💡 Prueba a modificar el código de los ejemplos y vuelve a ejecutarlo. ¡Es la mejor
      forma de aprender!</div>
      <h3>Tu primer programa</h3>
      <p>La función <code>print()</code> muestra texto en la salida. Todo lo que se ejecuta con Python
      se hace línea por línea, de arriba hacia abajo.</p>
    `},
    { type: 'example', title: 'Hola, mundo', code: `print("¡Hola, mundo!")\nprint("Estoy aprendiendo Python 🐍")` },
    { type: 'html', content: `
      <h3>Comentarios</h3>
      <p>Los comentarios sirven para explicar el código y no se ejecutan. En Python empiezan con
      <code>#</code> para una línea, o se escriben entre triple comillas para varias líneas.</p>
    `},
    { type: 'example', title: 'Comentarios', code: `# Esto es un comentario de una línea
"""
Esto es un comentario
de varias líneas
"""
print("El código sigue funcionando")  # comentario al final de una línea` },
    { type: 'exercise', title: 'Ejercicio 1: Preséntate',
      description: 'Escribe un programa que imprima tu nombre, tu edad y una frase sobre por qué quieres aprender Python (3 líneas con print()).',
      starter: `# Escribe aquí tu código
print("Me llamo ...")
`,
      solution: `print("Me llamo Ana")\nprint("Tengo 20 años")\nprint("Quiero aprender Python para analizar datos")` },
    { type: 'exercise', title: 'Ejercicio 2: Arte con print',
      description: 'Usa varias llamadas a print() para dibujar un pequeño triángulo con asteriscos (*).',
      starter: `# Pista: cada print imprime una línea nueva\n`,
      solution: `print("*")\nprint("**")\nprint("***")\nprint("****")` },
  ]
},

{
  id: 'b2-variables',
  title: '2. Variables y tipos de datos',
  blocks: [
    { type: 'html', content: `
      <p>Una <strong>variable</strong> es un nombre que usamos para guardar un valor en la memoria del
      ordenador. En Python no hace falta declarar el tipo: se crea automáticamente al asignar un valor
      con <code>=</code>.</p>
    `},
    { type: 'example', title: 'Creando variables', code: `nombre = "Carlos"
edad = 25
altura = 1.78
es_estudiante = True

print(nombre, edad, altura, es_estudiante)` },
    { type: 'html', content: `
      <h3>Tipos de datos básicos</h3>
      <ul>
        <li><code>int</code> — números enteros: <code>10</code>, <code>-3</code></li>
        <li><code>float</code> — números decimales: <code>3.14</code>, <code>-0.5</code></li>
        <li><code>str</code> — cadenas de texto: <code>"hola"</code>, <code>'python'</code></li>
        <li><code>bool</code> — valores lógicos: <code>True</code> / <code>False</code></li>
      </ul>
      <p>Puedes averiguar el tipo de un valor con la función <code>type()</code>.</p>
    `},
    { type: 'example', title: 'La función type()', code: `x = 10
y = 3.14
z = "texto"
w = True

print(type(x))
print(type(y))
print(type(z))
print(type(w))` },
    { type: 'html', content: `
      <h3>Conversión de tipos (casting)</h3>
      <p>Se puede convertir entre tipos usando <code>int()</code>, <code>float()</code>, <code>str()</code> y <code>bool()</code>.</p>
    `},
    { type: 'example', title: 'Conversión de tipos', code: `edad_texto = "18"
edad_numero = int(edad_texto)
print(edad_numero + 2)   # ahora sí se puede sumar

numero = 7
texto = str(numero)
print("Tengo " + texto + " manzanas")` },
    { type: 'html', content: `
      <div class="note warn">⚠️ Python distingue mayúsculas de minúsculas: <code>Nombre</code> y
      <code>nombre</code> son variables distintas. Los nombres de variable no pueden empezar por un número
      ni contener espacios.</div>
    `},
    { type: 'exercise', title: 'Ejercicio 1: Datos personales',
      description: 'Crea variables para: nombre (str), edad (int), peso (float) y si te gusta programar (bool). Imprime cada una junto con su tipo usando type().',
      starter: `nombre = "..."\n# completa el resto\n`,
      solution: `nombre = "Luis"
edad = 30
peso = 70.5
le_gusta_programar = True

print(nombre, type(nombre))
print(edad, type(edad))
print(peso, type(peso))
print(le_gusta_programar, type(le_gusta_programar))` },
    { type: 'exercise', title: 'Ejercicio 2: Conversión',
      description: 'Pide dos números como texto (usa las variables a = "12" y b = "8"), conviértelos a enteros y muestra su suma.',
      starter: `a = "12"\nb = "8"\n# convierte y suma\n`,
      solution: `a = "12"
b = "8"
suma = int(a) + int(b)
print("La suma es:", suma)` },
  ]
},

{
  id: 'b3-operadores',
  title: '3. Operadores',
  blocks: [
    { type: 'html', content: `
      <h3>Operadores aritméticos</h3>
      <table style="width:100%; border-collapse:collapse; font-size:0.92rem;">
      <tr><td><code>+</code></td><td>suma</td><td><code>-</code></td><td>resta</td></tr>
      <tr><td><code>*</code></td><td>multiplicación</td><td><code>/</code></td><td>división (float)</td></tr>
      <tr><td><code>//</code></td><td>división entera</td><td><code>%</code></td><td>módulo (resto)</td></tr>
      <tr><td><code>**</code></td><td>potencia</td><td></td><td></td></tr>
      </table>
    `},
    { type: 'example', title: 'Aritmética', code: `a = 17
b = 5

print(a + b)
print(a - b)
print(a * b)
print(a / b)    # división normal -> float
print(a // b)   # división entera
print(a % b)    # resto de la división
print(a ** 2)   # potencia` },
    { type: 'html', content: `
      <h3>Operadores de comparación</h3>
      <p><code>==</code> igual, <code>!=</code> distinto, <code>&gt;</code>, <code>&lt;</code>,
      <code>&gt;=</code>, <code>&lt;=</code>. Siempre devuelven <code>True</code> o <code>False</code>.</p>
      <h3>Operadores lógicos</h3>
      <p><code>and</code>, <code>or</code>, <code>not</code> combinan condiciones booleanas.</p>
    `},
    { type: 'example', title: 'Comparaciones y lógica', code: `edad = 20
tiene_carnet = True

print(edad >= 18)
print(edad >= 18 and tiene_carnet)
print(edad < 18 or not tiene_carnet)` },
    { type: 'html', content: `
      <h3>Operadores de asignación abreviada</h3>
      <p><code>x += 1</code> equivale a <code>x = x + 1</code>. También existen <code>-=</code>,
      <code>*=</code>, <code>/=</code>, etc.</p>
    `},
    { type: 'example', title: 'Asignación abreviada', code: `contador = 0
contador += 1
contador += 1
contador *= 3
print(contador)` },
    { type: 'exercise', title: 'Ejercicio 1: Calculadora simple',
      description: 'Con a = 15 y b = 4, imprime el resultado de suma, resta, multiplicación, división, división entera, resto y potencia (a elevado a b).',
      starter: `a = 15\nb = 4\n`,
      solution: `a = 15
b = 4
print(a + b)
print(a - b)
print(a * b)
print(a / b)
print(a // b)
print(a % b)
print(a ** b)` },
    { type: 'exercise', title: 'Ejercicio 2: ¿Es par?',
      description: 'Usa el operador módulo (%) para comprobar si el número n = 42 es par, e imprime True o False.',
      starter: `n = 42\n`,
      solution: `n = 42
es_par = n % 2 == 0
print(es_par)` },
  ]
},

{
  id: 'b4-io',
  title: '4. Entrada, salida y formateo de texto',
  blocks: [
    { type: 'html', content: `
      <p><code>input()</code> permite pedir datos al usuario (siempre devuelve texto, un <code>str</code>).
      En esta página, <code>input()</code> te pedirá la respuesta en un campo debajo de la salida.</p>
    `},
    { type: 'example', title: 'input() básico', code: `nombre = input("¿Cómo te llamas? ")
print("Hola, " + nombre + "!")` },
    { type: 'html', content: `
      <h3>f-strings: la forma moderna de formatear texto</h3>
      <p>Colocando una <code>f</code> antes de las comillas puedes insertar variables y expresiones
      directamente dentro del texto usando llaves <code>{ }</code>.</p>
    `},
    { type: 'example', title: 'f-strings', code: `nombre = "Marta"
edad = 22
print(f"Me llamo {nombre} y tengo {edad} años")
print(f"El año que viene tendré {edad + 1} años")
pi = 3.14159
print(f"Pi con 2 decimales: {pi:.2f}")` },
    { type: 'html', content: `
      <h3>print() con varios argumentos</h3>
      <p><code>print()</code> acepta varios valores separados por comas y parámetros como
      <code>sep</code> (separador) y <code>end</code> (qué imprimir al final en vez del salto de línea).</p>
    `},
    { type: 'example', title: 'Parámetros de print', code: `print("a", "b", "c")
print("a", "b", "c", sep=" - ")
print("sin salto de línea al final", end=" ")
print("continúa aquí")` },
    { type: 'exercise', title: 'Ejercicio 1: Formulario básico',
      description: 'Pide con input() el nombre y la edad del usuario (edad como texto) y muestra una frase usando f-strings, por ejemplo: "Hola Ana, dentro de 5 años tendrás 25 años".',
      starter: `nombre = input("Nombre: ")\nedad = int(input("Edad: "))\n`,
      solution: `nombre = input("Nombre: ")
edad = int(input("Edad: "))
print(f"Hola {nombre}, dentro de 5 años tendrás {edad + 5} años")` },
    { type: 'exercise', title: 'Ejercicio 2: Precio con IVA',
      description: 'Dado precio = 49.99, calcula el precio con un 21% de IVA y muéstralo con 2 decimales usando una f-string.',
      starter: `precio = 49.99\n`,
      solution: `precio = 49.99
precio_final = precio * 1.21
print(f"Precio final: {precio_final:.2f} €")` },
  ]
},

{
  id: 'b5-condicionales',
  title: '5. Estructuras condicionales (if / elif / else)',
  blocks: [
    { type: 'html', content: `
      <p>Las condicionales permiten ejecutar código solo si se cumple una condición. En Python, los
      bloques se marcan con <strong>indentación</strong> (sangría), normalmente 4 espacios — no se usan
      llaves <code>{ }</code> como en otros lenguajes.</p>
    `},
    { type: 'example', title: 'if / elif / else', code: `nota = 7

if nota >= 9:
    print("Sobresaliente")
elif nota >= 7:
    print("Notable")
elif nota >= 5:
    print("Aprobado")
else:
    print("Suspenso")` },
    { type: 'html', content: `
      <h3>Condiciones anidadas y combinadas</h3>
    `},
    { type: 'example', title: 'Condiciones combinadas', code: `edad = 25
tiene_entrada = True

if edad >= 18:
    if tiene_entrada:
        print("Puede entrar")
    else:
        print("Necesita comprar entrada")
else:
    print("No tiene edad suficiente")

# La misma lógica de forma más compacta:
if edad >= 18 and tiene_entrada:
    print("Puede entrar (versión corta)")` },
    { type: 'html', content: `
      <h3>Operador ternario</h3>
      <p>Una forma abreviada de escribir un if/else que devuelve un valor.</p>
    `},
    { type: 'example', title: 'Expresión ternaria', code: `edad = 16
estado = "mayor de edad" if edad >= 18 else "menor de edad"
print(estado)` },
    { type: 'exercise', title: 'Ejercicio 1: Clasificador de temperatura',
      description: 'Dada temp = 32, imprime "Calor" si es mayor a 30, "Templado" si está entre 15 y 30 (inclusive), y "Frío" si es menor a 15.',
      starter: `temp = 32\n`,
      solution: `temp = 32
if temp > 30:
    print("Calor")
elif temp >= 15:
    print("Templado")
else:
    print("Frío")` },
    { type: 'exercise', title: 'Ejercicio 2: Año bisiesto',
      description: 'Dado anio = 2024, determina si es bisiesto. Regla: divisible entre 4 y (no divisible entre 100 o divisible entre 400).',
      starter: `anio = 2024\n`,
      solution: `anio = 2024
es_bisiesto = anio % 4 == 0 and (anio % 100 != 0 or anio % 400 == 0)
print(es_bisiesto)` },
  ]
},

{
  id: 'b6-bucles',
  title: '6. Bucles: for y while',
  blocks: [
    { type: 'html', content: `
      <h3>El bucle for</h3>
      <p>Se usa para recorrer una secuencia (rango de números, lista, texto, etc.). La función
      <code>range()</code> genera una secuencia de números.</p>
    `},
    { type: 'example', title: 'for con range()', code: `for i in range(5):
    print(i)

print("---")

for i in range(2, 10, 2):   # inicio, fin (exclusivo), paso
    print(i)` },
    { type: 'example', title: 'for sobre una lista y un texto', code: `frutas = ["manzana", "pera", "uva"]
for fruta in frutas:
    print(fruta)

print("---")

for letra in "Python":
    print(letra)` },
    { type: 'html', content: `
      <h3>El bucle while</h3>
      <p>Repite un bloque mientras una condición sea verdadera. Hay que tener cuidado de que la
      condición llegue a ser falsa en algún momento, o el bucle nunca terminará.</p>
    `},
    { type: 'example', title: 'while', code: `contador = 0
while contador < 5:
    print("Contador:", contador)
    contador += 1
print("Fin del bucle")` },
    { type: 'html', content: `
      <h3>break y continue</h3>
      <p><code>break</code> corta el bucle inmediatamente. <code>continue</code> salta a la siguiente
      iteración sin ejecutar el resto del código de ese ciclo.</p>
    `},
    { type: 'example', title: 'break y continue', code: `for i in range(10):
    if i == 6:
        break          # detiene el bucle al llegar a 6
    if i % 2 == 0:
        continue        # se salta los pares
    print(i)` },
    { type: 'exercise', title: 'Ejercicio 1: Tabla de multiplicar',
      description: 'Usando un bucle for, imprime la tabla del 7 del 1 al 10, con el formato "7 x 1 = 7".',
      starter: `n = 7\n`,
      solution: `n = 7
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")` },
    { type: 'exercise', title: 'Ejercicio 2: Suma acumulada con while',
      description: 'Usando while, suma los números del 1 al 100 y muestra el resultado final (debería ser 5050).',
      starter: `suma = 0\nn = 1\n`,
      solution: `suma = 0
n = 1
while n <= 100:
    suma += n
    n += 1
print(suma)` },
    { type: 'exercise', title: 'Ejercicio 3: Números primos',
      description: 'Imprime todos los números primos entre 2 y 30 (pista: usa un bucle for anidado y break/continue).',
      starter: `for n in range(2, 31):\n    # comprueba si n es primo\n    pass\n`,
      solution: `for n in range(2, 31):
    es_primo = True
    for divisor in range(2, n):
        if n % divisor == 0:
            es_primo = False
            break
    if es_primo:
        print(n)` },
  ]
},

{
  id: 'b7-listas',
  title: '7. Listas',
  blocks: [
    { type: 'html', content: `
      <p>Una <strong>lista</strong> es una colección ordenada y modificable de elementos. Se define con
      corchetes <code>[ ]</code> y puede contener cualquier tipo de dato, incluso mezclado.</p>
    `},
    { type: 'example', title: 'Crear y acceder a listas', code: `numeros = [10, 20, 30, 40, 50]

print(numeros[0])     # primer elemento
print(numeros[-1])    # último elemento
print(numeros[1:3])   # slicing: del índice 1 al 2
print(len(numeros))   # longitud de la lista` },
    { type: 'html', content: `<h3>Métodos más usados</h3>`},
    { type: 'example', title: 'Modificar listas', code: `frutas = ["manzana", "pera"]

frutas.append("uva")           # añade al final
frutas.insert(1, "kiwi")       # inserta en una posición
frutas.remove("pera")          # elimina por valor
ultimo = frutas.pop()          # elimina y devuelve el último
print(frutas)
print("Se eliminó:", ultimo)

frutas.sort()                  # ordena alfabéticamente
print(frutas)

frutas.reverse()                # invierte el orden
print(frutas)` },
    { type: 'html', content: `
      <h3>Recorrer listas</h3>
    `},
    { type: 'example', title: 'Recorrer con for y enumerate', code: `colores = ["rojo", "verde", "azul"]

for color in colores:
    print(color)

print("---")

for indice, color in enumerate(colores):
    print(indice, "->", color)` },
    { type: 'html', content: `
      <h3>Comprensión de listas (introducción)</h3>
      <p>Una forma muy pythonica de crear listas a partir de otra secuencia en una sola línea.</p>
    `},
    { type: 'example', title: 'List comprehension básica', code: `cuadrados = [x**2 for x in range(1, 6)]
print(cuadrados)

pares = [x for x in range(20) if x % 2 == 0]
print(pares)` },
    { type: 'exercise', title: 'Ejercicio 1: Gestión de tareas',
      description: 'Crea una lista vacía "tareas". Añade "Estudiar", "Cocinar" y "Correr". Elimina "Cocinar" e imprime la lista final junto con su longitud.',
      starter: `tareas = []\n`,
      solution: `tareas = []
tareas.append("Estudiar")
tareas.append("Cocinar")
tareas.append("Correr")
tareas.remove("Cocinar")
print(tareas)
print(len(tareas))` },
    { type: 'exercise', title: 'Ejercicio 2: Suma y promedio',
      description: 'Dada la lista notas = [8, 5, 9, 7, 6], calcula e imprime la suma, el máximo, el mínimo y el promedio (usa sum(), max(), min()).',
      starter: `notas = [8, 5, 9, 7, 6]\n`,
      solution: `notas = [8, 5, 9, 7, 6]
print(sum(notas))
print(max(notas))
print(min(notas))
print(sum(notas) / len(notas))` },
    { type: 'exercise', title: 'Ejercicio 3: Filtrado con comprensión',
      description: 'Dada palabras = ["sol", "python", "hi", "programación", "paz"], crea una nueva lista solo con las palabras de más de 3 letras usando comprensión de listas.',
      starter: `palabras = ["sol", "python", "hi", "programación", "paz"]\n`,
      solution: `palabras = ["sol", "python", "hi", "programación", "paz"]
largas = [p for p in palabras if len(p) > 3]
print(largas)` },
  ]
},

{
  id: 'b8-tuplas-sets',
  title: '8. Tuplas y conjuntos',
  blocks: [
    { type: 'html', content: `
      <h3>Tuplas</h3>
      <p>Una tupla es como una lista, pero <strong>inmutable</strong>: una vez creada no se puede
      modificar. Se definen con paréntesis <code>( )</code>. Son útiles para datos que no deben cambiar,
      como coordenadas.</p>
    `},
    { type: 'example', title: 'Tuplas', code: `punto = (3, 4)
print(punto[0], punto[1])

# Desempaquetado de tuplas
x, y = punto
print(f"x={x}, y={y}")

# punto[0] = 10   <- esto daría error, las tuplas no se pueden modificar` },
    { type: 'html', content: `
      <h3>Conjuntos (sets)</h3>
      <p>Un conjunto es una colección <strong>no ordenada</strong> de elementos <strong>únicos</strong>
      (no admite duplicados). Se define con llaves <code>{ }</code> y es muy útil para eliminar
      duplicados o hacer operaciones de conjuntos matemáticos.</p>
    `},
    { type: 'example', title: 'Conjuntos', code: `numeros = {1, 2, 2, 3, 3, 3, 4}
print(numeros)   # los duplicados desaparecen

a = {1, 2, 3, 4}
b = {3, 4, 5, 6}

print(a | b)   # unión
print(a & b)   # intersección
print(a - b)   # diferencia` },
    { type: 'example', title: 'Quitar duplicados de una lista', code: `lista = [1, 2, 2, 3, 4, 4, 4, 5]
sin_duplicados = list(set(lista))
print(sin_duplicados)` },
    { type: 'exercise', title: 'Ejercicio 1: Coordenadas',
      description: 'Crea una tupla llamada "coordenada" con los valores (10, -5). Desempaquétala en dos variables x, y y muestra su suma.',
      starter: `coordenada = (10, -5)\n`,
      solution: `coordenada = (10, -5)
x, y = coordenada
print(x + y)` },
    { type: 'exercise', title: 'Ejercicio 2: Estudiantes en común',
      description: 'Dadas clase_a = {"Ana", "Luis", "Marta"} y clase_b = {"Marta", "Pedro", "Ana"}, muestra los estudiantes que están en ambas clases (intersección) y los que están solo en clase_a (diferencia).',
      starter: `clase_a = {"Ana", "Luis", "Marta"}\nclase_b = {"Marta", "Pedro", "Ana"}\n`,
      solution: `clase_a = {"Ana", "Luis", "Marta"}
clase_b = {"Marta", "Pedro", "Ana"}
print(clase_a & clase_b)
print(clase_a - clase_b)` },
  ]
},

{
  id: 'b9-diccionarios',
  title: '9. Diccionarios',
  blocks: [
    { type: 'html', content: `
      <p>Un diccionario almacena pares <strong>clave: valor</strong>. Es una de las estructuras más
      usadas en Python porque permite buscar información rápidamente por su clave, en vez de por
      posición como en las listas.</p>
    `},
    { type: 'example', title: 'Crear y acceder', code: `persona = {
    "nombre": "Elena",
    "edad": 28,
    "ciudad": "Madrid"
}

print(persona["nombre"])
print(persona.get("edad"))
print(persona.get("profesion", "No especificada"))  # valor por defecto` },
    { type: 'example', title: 'Modificar y recorrer', code: `persona = {"nombre": "Elena", "edad": 28}

persona["edad"] = 29          # modificar
persona["ciudad"] = "Madrid"  # añadir nueva clave
del persona["ciudad"]         # eliminar

for clave, valor in persona.items():
    print(clave, "->", valor)

print(list(persona.keys()))
print(list(persona.values()))` },
    { type: 'html', content: `
      <h3>Diccionarios anidados</h3>
      <p>Los valores de un diccionario pueden ser a su vez listas, diccionarios, etc.</p>
    `},
    { type: 'example', title: 'Estructuras anidadas', code: `estudiantes = {
    "Ana": {"nota": 9, "aprobado": True},
    "Luis": {"nota": 4, "aprobado": False}
}

print(estudiantes["Ana"]["nota"])

for nombre, info in estudiantes.items():
    print(f"{nombre}: nota={info['nota']}, aprobado={info['aprobado']}")` },
    { type: 'exercise', title: 'Ejercicio 1: Agenda de contactos',
      description: 'Crea un diccionario "agenda" con 3 nombres como claves y su número de teléfono (texto) como valor. Añade un contacto nuevo y luego imprime todos los contactos con un bucle for.',
      starter: `agenda = {}\n`,
      solution: `agenda = {
    "Ana": "600111222",
    "Luis": "600333444",
    "Marta": "600555666"
}
agenda["Pedro"] = "600777888"

for nombre, telefono in agenda.items():
    print(f"{nombre}: {telefono}")` },
    { type: 'exercise', title: 'Ejercicio 2: Contar palabras',
      description: 'Dada frase = "el perro corre y el gato duerme y el perro ladra", cuenta cuántas veces aparece cada palabra usando un diccionario.',
      starter: `frase = "el perro corre y el gato duerme y el perro ladra"\npalabras = frase.split()\nconteo = {}\n`,
      solution: `frase = "el perro corre y el gato duerme y el perro ladra"
palabras = frase.split()
conteo = {}
for palabra in palabras:
    conteo[palabra] = conteo.get(palabra, 0) + 1
print(conteo)` },
  ]
},

{
  id: 'b10-strings',
  title: '10. Cadenas de texto (strings) y sus métodos',
  blocks: [
    { type: 'html', content: `
      <p>Los strings en Python tienen muchísimos métodos útiles para transformarlos y analizarlos.
      Recuerda que los strings son <strong>inmutables</strong>: los métodos devuelven un string nuevo,
      no modifican el original.</p>
    `},
    { type: 'example', title: 'Métodos comunes', code: `texto = "  Hola Mundo Python  "

print(texto.strip())          # quita espacios al inicio/final
print(texto.upper())          # mayúsculas
print(texto.lower())          # minúsculas
print(texto.strip().replace("Mundo", "Amigo"))
print(texto.strip().split(" "))  # divide en lista de palabras
print("-".join(["a", "b", "c"]))  # une una lista en un string` },
    { type: 'example', title: 'Búsqueda y comprobación', code: `frase = "Python es un lenguaje muy versátil"

print("Python" in frase)
print(frase.startswith("Python"))
print(frase.endswith("versátil"))
print(frase.find("lenguaje"))     # índice donde empieza (-1 si no existe)
print(frase.count("a"))           # cuántas veces aparece "a"` },
    { type: 'html', content: `
      <h3>Indexado y slicing</h3>
      <p>Los strings se comportan como listas de caracteres para acceder a posiciones o sublistas.</p>
    `},
    { type: 'example', title: 'Slicing de strings', code: `palabra = "PROGRAMACION"

print(palabra[0])       # primer carácter
print(palabra[-1])      # último carácter
print(palabra[0:4])     # del 0 al 3
print(palabra[::-1])    # invertir el string
print(palabra[::2])     # un carácter de cada dos` },
    { type: 'exercise', title: 'Ejercicio 1: Validador de email simple',
      description: 'Dado email = "usuario@correo.com", comprueba que contiene "@" y termina en ".com", e imprime True o False para cada comprobación.',
      starter: `email = "usuario@correo.com"\n`,
      solution: `email = "usuario@correo.com"
print("@" in email)
print(email.endswith(".com"))` },
    { type: 'exercise', title: 'Ejercicio 2: Palíndromo',
      description: 'Escribe código que compruebe si la palabra = "reconocer" es un palíndromo (se lee igual al derecho y al revés).',
      starter: `palabra = "reconocer"\n`,
      solution: `palabra = "reconocer"
es_palindromo = palabra == palabra[::-1]
print(es_palindromo)` },
    { type: 'exercise', title: 'Ejercicio 3: Contar vocales',
      description: 'Dada frase = "El veloz murciélago hindú comía feliz cardillo y kiwi", cuenta cuántas vocales (a, e, i, o, u) tiene, sin distinguir mayúsculas.',
      starter: `frase = "El veloz murciélago hindú comía feliz cardillo y kiwi"\n`,
      solution: `frase = "El veloz murciélago hindú comía feliz cardillo y kiwi"
vocales = "aeiou"
contador = 0
for letra in frase.lower():
    if letra in vocales:
        contador += 1
print(contador)` },
  ]
},

{
  id: 'b11-funciones',
  title: '11. Funciones',
  blocks: [
    { type: 'html', content: `
      <p>Una función es un bloque de código reutilizable que realiza una tarea concreta. Se define con
      <code>def</code>, puede recibir parámetros y puede devolver un resultado con <code>return</code>.</p>
    `},
    { type: 'example', title: 'Definir y llamar una función', code: `def saludar(nombre):
    return f"Hola, {nombre}!"

mensaje = saludar("Sofía")
print(mensaje)
print(saludar("Diego"))` },
    { type: 'html', content: `
      <h3>Parámetros por defecto y múltiples valores</h3>
    `},
    { type: 'example', title: 'Parámetros por defecto', code: `def calcular_precio(precio, descuento=0):
    return precio - (precio * descuento / 100)

print(calcular_precio(100))         # sin descuento
print(calcular_precio(100, 20))     # 20% de descuento

def dividir(a, b):
    cociente = a // b
    resto = a % b
    return cociente, resto   # devuelve una tupla

c, r = dividir(17, 5)
print(f"Cociente: {c}, resto: {r}")` },
    { type: 'html', content: `
      <h3>Alcance de variables (scope)</h3>
      <p>Las variables creadas dentro de una función son <strong>locales</strong>: solo existen dentro
      de ella. Las variables definidas fuera son <strong>globales</strong>.</p>
    `},
    { type: 'example', title: 'Variables locales vs globales', code: `x = 10   # variable global

def funcion():
    x = 5   # variable local, distinta de la global
    print("Dentro de la función:", x)

funcion()
print("Fuera de la función:", x)` },
    { type: 'exercise', title: 'Ejercicio 1: Área de un rectángulo',
      description: 'Escribe una función area_rectangulo(base, altura) que devuelva el área, y úsala para calcular el área de un rectángulo de base 8 y altura 3.',
      starter: `def area_rectangulo(base, altura):\n    # completa\n    pass\n`,
      solution: `def area_rectangulo(base, altura):
    return base * altura

print(area_rectangulo(8, 3))` },
    { type: 'exercise', title: 'Ejercicio 2: Es par o impar',
      description: 'Escribe una función es_par(n) que devuelva True si n es par y False si es impar. Pruébala con varios números usando un bucle for.',
      starter: `def es_par(n):\n    pass\n`,
      solution: `def es_par(n):
    return n % 2 == 0

for n in [1, 2, 3, 4, 5, 6]:
    print(n, es_par(n))` },
    { type: 'exercise', title: 'Ejercicio 3: Factorial',
      description: 'Escribe una función factorial(n) que calcule el factorial de n usando un bucle, y muestra factorial(6).',
      starter: `def factorial(n):\n    pass\n`,
      solution: `def factorial(n):
    resultado = 1
    for i in range(1, n + 1):
        resultado *= i
    return resultado

print(factorial(6))` },
  ]
},

{
  id: 'b12-errores',
  title: '12. Manejo de errores básico (try / except)',
  blocks: [
    { type: 'html', content: `
      <p>Cuando ocurre un error en tiempo de ejecución, Python lanza una <strong>excepción</strong> y el
      programa se detiene, a menos que la capturemos con <code>try / except</code>.</p>
    `},
    { type: 'example', title: 'try / except básico', code: `try:
    numero = int("no soy un número")
except ValueError:
    print("Error: eso no es un número válido")

print("El programa continúa ejecutándose")` },
    { type: 'example', title: 'Varias excepciones y finally', code: `def dividir(a, b):
    try:
        resultado = a / b
        print(f"Resultado: {resultado}")
    except ZeroDivisionError:
        print("Error: no se puede dividir entre cero")
    except TypeError:
        print("Error: los valores deben ser números")
    finally:
        print("Operación finalizada")

dividir(10, 2)
dividir(10, 0)
dividir(10, "a")` },
    { type: 'html', content: `
      <h3>Excepciones más comunes</h3>
      <ul>
        <li><code>ValueError</code> — valor de tipo correcto pero contenido inválido</li>
        <li><code>TypeError</code> — operación entre tipos incompatibles</li>
        <li><code>ZeroDivisionError</code> — división entre cero</li>
        <li><code>IndexError</code> — índice de lista fuera de rango</li>
        <li><code>KeyError</code> — clave inexistente en un diccionario</li>
      </ul>
      <div class="note tip">💡 Es buena práctica capturar excepciones específicas en vez de usar un
      <code>except:</code> genérico, para no ocultar errores inesperados.</div>
    `},
    { type: 'exercise', title: 'Ejercicio 1: Entrada segura',
      description: 'Escribe una función pedir_edad() que use input() para pedir la edad, la convierta a entero dentro de un try/except, y en caso de ValueError imprima un mensaje de error en vez de romper el programa. Pruébala.',
      starter: `def pedir_edad():\n    pass\n\npedir_edad()\n`,
      solution: `def pedir_edad():
    entrada = input("Introduce tu edad: ")
    try:
        edad = int(entrada)
        print(f"Tu edad es {edad}")
    except ValueError:
        print("Eso no parece una edad válida")

pedir_edad()` },
    { type: 'exercise', title: 'Ejercicio 2: Acceso seguro a lista y diccionario',
      description: 'Dados lista = [1, 2, 3] y datos = {"a": 1}, intenta acceder a lista[10] y a datos["z"] dentro de bloques try/except capturando IndexError y KeyError respectivamente, mostrando un mensaje amigable en cada caso.',
      starter: `lista = [1, 2, 3]\ndatos = {"a": 1}\n`,
      solution: `lista = [1, 2, 3]
datos = {"a": 1}

try:
    print(lista[10])
except IndexError:
    print("Ese índice no existe en la lista")

try:
    print(datos["z"])
except KeyError:
    print("Esa clave no existe en el diccionario")` },
  ]
},

];
