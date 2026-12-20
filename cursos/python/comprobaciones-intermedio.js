/* Corrección automática y pistas del nivel Intermedio.
   El formato está explicado en comprobaciones.js. */

Object.assign(COMPROBACIONES, {

  /* ---------- 1. Funciones avanzadas ---------- */
  'i1-funciones-avanzadas/reto-1': {
    pistas: [
      'Dentro de la función, numeros es una tupla con todo lo que recibió. Puedes usar sum() y len() con ella.',
      'El promedio es la suma dividida entre la cantidad. Devuélvelo con return.',
    ],
    casos: [
      ['Funciona con cualquier cantidad de números', `
p = programa()
p.devuelve("promedio", [1, 2, 3], 2)
p.devuelve("promedio", [10, 20, 30, 40, 50], 30)
p.devuelve("promedio", [4], 4)`],
      ['La pruebas con 3 y con 5 números', `
espera(len(programa().numeros) >= 2, "Llama a promedio() dos veces, con 3 y con 5 números, y muestra los resultados.")`],
    ],
  },
  'i1-funciones-avanzadas/reto-2': {
    pistas: [
      'La forma es sorted(palabras, key=lambda p: ...).',
      'La lambda recibe una palabra y debe devolver aquello por lo que se ordena: su longitud, len(p).',
    ],
    casos: [
      ['Ordena de la más corta a la más larga', `
p, r = programa(), ["a", "sol", "hola", "programacion"]
espera(p.guarda(r) or str(r) in p.salida, f"El resultado debería ser {r}.")`],
      ['Funciona con otras palabras', `
p, r = programa(palabras=["tres", "uno", "x"]), ["x", "uno", "tres"]
espera(p.guarda(r) or str(r) in p.salida, f"Con palabras = ['tres', 'uno', 'x'] debería quedar {r}.")`],
      ['Usa sorted() con una lambda', `
p = programa()
espera(p.menciona("sorted") and p.usa("Lambda"), "Resuélvelo con sorted() y una lambda en key.")`],
    ],
  },

  /* ---------- 2. Comprensiones ---------- */
  'i2-comprensiones/reto-1': {
    pistas: [
      'La forma es {clave: valor for c in celsius}.',
      'La clave es c y el valor es la fórmula: c * 9/5 + 32.',
    ],
    casos: [
      ['Convierte todas las temperaturas', `
def bien(p, r):
    igual = lambda d: isinstance(d, dict) and d.keys() == r.keys() and all(isinstance(x, (int, float)) and abs(x - r[k]) < 0.01 for k, x in d.items())
    return any(igual(x) for x in list(p.v.values())) or str(r) in p.salida
r = {0: 32.0, 10: 50.0, 20: 68.0, 30: 86.0, 40: 104.0}
espera(bien(programa(), r), f"El diccionario debería ser {r}.")
espera(bien(programa(celsius=[100, -40]), {100: 212.0, -40: -40.0}), "Con celsius = [100, -40] debería quedar {100: 212.0, -40: -40.0}.")`],
      ['Usa dict comprehension', `
espera(programa().usa("DictComp"), "Resuélvelo con una comprensión de diccionario: {clave: valor for ...}.")`],
    ],
  },
  'i2-comprensiones/reto-2': {
    pistas: [
      'Necesitas dos for dentro de los corchetes: primero las filas y después los números de cada fila.',
      'La forma es [n for fila in matriz for n in fila if ...]. Un número es par si n % 2 == 0.',
    ],
    casos: [
      ['Obtiene solo los pares, sin listas internas', `
p, r = programa(), [2, 4, 6, 8]
espera(p.guarda(r) or str(r) in p.salida, f"La lista debería ser {r}.")`],
      ['Funciona con otra matriz', `
p, r = programa(matriz=[[10, 3], [7, 12]]), [10, 12]
espera(p.guarda(r) or str(r) in p.salida, f"Con matriz = [[10, 3], [7, 12]] debería quedar {r}.")`],
      ['Usa comprensión de listas', `
espera(programa().usa("ListComp"), "Resuélvelo en una sola línea con una comprensión de listas.")`],
    ],
  },

  /* ---------- 3. Módulos ---------- */
  'i3-modulos/reto-1': {
    pistas: [
      'El número pi está en math.pi y el cuadrado se escribe radio ** 2.',
      'Para ver 2 decimales usa una f-string con :.2f.',
    ],
    casos: [
      ['Calcula el área', `
espera(programa().tiene(153.94, 0.011), "Con radio = 7 el área debería ser 153.94.")
espera(programa(radio=30).tiene(2827.43, 0.011), "Con radio = 30 el área debería ser 2827.43. Usa la variable radio y math.pi.")`],
      ['Muestra 2 decimales', `
espera(re.search(r"(?<![\\d.])153\\.94(?!\\d)", programa().salida), "Debería verse 153.94, con 2 decimales. Usa :.2f dentro de las llaves.")`],
    ],
  },
  'i3-modulos/reto-2': {
    pistas: [
      'random.randint(1, 6) da un número del 1 al 6, incluidos los dos extremos.',
      'Repítelo 10 veces con un bucle y append(), o con una comprensión de listas.',
    ],
    casos: [
      ['Muestra una lista con 10 resultados del 1 al 6', `
p = programa()
listas = [[int(n) for n in re.findall(r"\\d+", t)] for t in re.findall(r"\\[([^\\[\\]]*)\\]", p.salida)]
espera(listas, "Muestra la lista de resultados con print().")
espera(len(listas[-1]) == 10, f"La lista tiene {len(listas[-1])} resultado(s) y deberían ser 10.")
espera(set(listas[-1]) <= {1, 2, 3, 4, 5, 6}, "Los resultados de un dado van del 1 al 6.")`],
      ['Los resultados son al azar', `
salidas = [programa().salida for _ in range(15)]
espera(len(set(salidas)) > 1, "Siempre salen los mismos números. Usa el módulo random.")
vistos = {int(n) for s in salidas for t in re.findall(r"\\[([^\\[\\]]*)\\]", s) for n in re.findall(r"\\d+", t)}
faltan = {1, 2, 3, 4, 5, 6} - vistos
espera(not faltan, f"En 150 lanzamientos nunca salió {', '.join(map(str, sorted(faltan)))}. Revisa los límites: randint(1, 6) incluye los dos extremos.")`],
    ],
  },

  /* ---------- 4. Clases ---------- */
  'i4-poo-basico/reto-1': {
    pistas: [
      'En __init__ guarda los datos en el objeto: self.base = base.',
      'Los métodos usan esos datos: def area(self): return self.base * self.altura.',
      'El perímetro es 2 * (base + altura). Para crear el objeto: r = Rectangulo(5, 3).',
    ],
    casos: [
      ['Guarda base y altura', `
p = programa()
p.da("Rectangulo(5, 3).base", 5)
p.da("Rectangulo(5, 3).altura", 3)`],
      ['Calcula el área', `
p = programa()
p.da("Rectangulo(5, 3).area()", 15)
p.da("Rectangulo(2, 10).area()", 20)`],
      ['Calcula el perímetro', `
p = programa()
p.da("Rectangulo(5, 3).perimetro()", 16)
p.da("Rectangulo(2, 10).perimetro()", 24)`],
      ['Muestra los dos valores', `
p = programa()
espera(p.tiene(15) and p.tiene(16), "Crea un rectángulo de base 5 y altura 3, y muestra su área (15) y su perímetro (16).")`],
    ],
  },
  'i4-poo-basico/reto-2': {
    pistas: [
      'Guarda nombre, precio y cantidad en self dentro de __init__.',
      'valor_total() devuelve self.precio * self.cantidad.',
      'Puedes poner los 3 productos en una lista y recorrerla con un for.',
    ],
    casos: [
      ['valor_total() multiplica precio por cantidad', `
p = programa()
p.da("Producto('Mesa', 20, 3).valor_total()", 60)
p.da("Producto('Lápiz', 2.5, 4).valor_total()", 10)`],
      ['Muestra el valor de 3 productos', `
espera(len(programa().numeros) >= 3, "Crea 3 productos y muestra el valor total de cada uno.")`],
    ],
  },

  /* ---------- 5. Herencia ---------- */
  'i5-herencia/reto-1': {
    pistas: [
      'Para heredar, escribe el nombre de la clase base entre paréntesis: class Circulo(Forma):',
      'Cada clase hija tiene su propio __init__ y su propio area().',
      'El área del círculo es math.pi * radio ** 2 y la del cuadrado es lado ** 2.',
    ],
    casos: [
      ['Circulo calcula su área', `
p = programa()
p.da("Circulo(3).area()", 28.27, 0.011)`],
      ['Cuadrado calcula su área', `
p = programa()
p.da("Cuadrado(4).area()", 16)`],
      ['Las dos heredan de Forma', `
p = programa()
p.da("Forma().area()", 0)
for c in ["Circulo", "Cuadrado"]:
    espera(p.evalua(f"issubclass({c}, Forma)"), f"{c} debe heredar de Forma: class {c}(Forma):")`],
      ['Muestra las áreas recorriendo una lista', `
p = programa()
espera(len(p.numeros) >= 2, "Muestra el área de cada forma con print().")
espera(p.usa("List", "ListComp"), "Pon las formas en una lista y recórrela.")`],
    ],
  },
  'i5-herencia/reto-2': {
    pistas: [
      'Gerente recibe nombre, salario y bono. super().__init__(nombre, salario) guarda los dos primeros.',
      'En salario_anual() de Gerente, super().salario_anual() da el cálculo de Empleado. Súmale self.bono.',
    ],
    casos: [
      ['Empleado sigue funcionando igual', `
programa().da("Empleado('Ana', 2000).salario_anual()", 24000)`],
      ['Gerente suma el bono', `
p = programa()
p.da("Gerente('Luis', 3000, 5000).salario_anual()", 41000)
p.da("Gerente('Eva', 1000, 0).salario_anual()", 12000)`],
      ['Gerente hereda de Empleado', `
espera(programa().evalua("issubclass(Gerente, Empleado)"), "Gerente debe heredar de Empleado: class Gerente(Empleado):")`],
      ['Compara los dos salarios', `
espera(len(programa().numeros) >= 2, "Crea un Empleado y un Gerente, y muestra el salario anual de cada uno.")`],
    ],
  },

  /* ---------- 6. Archivos ---------- */
  'i6-archivos/reto-1': {
    pistas: [
      'Para escribir: with open("tareas.txt", "w") as f: y dentro f.write(tarea + "\\n").',
      'Para leer, abre el archivo con "r" y recórrelo con un for: cada vuelta es una línea.',
      'enumerate(f, start=1) te da el número. Usa linea.strip() para quitar el salto de línea.',
    ],
    casos: [
      ['Guarda una tarea por línea en tareas.txt', `
for tareas in (["Comprar pan", "Estudiar Python", "Hacer ejercicio"], ["Leer", "Nadar"]):
    p = programa(tareas=tareas)
    lineas = [l.strip() for l in p.archivo("tareas.txt").splitlines() if l.strip()]
    espera(lineas == tareas, f"tareas.txt debería tener {len(tareas)} líneas, una por tarea, pero contiene {lineas}.")`],
      ['Lee el archivo', `
p = programa()
espera(sum(isinstance(n, ast.Call) and getattr(n.func, "id", getattr(n.func, "attr", "")) in ("open", "read_text") for n in ast.walk(p.arbol)) >= 2 or p.menciona("seek"), "Después de guardar, vuelve a abrir el archivo para leer las tareas.")`],
      ['Muestra las tareas numeradas', `
p = programa()
for i, t in enumerate(["Comprar pan", "Estudiar Python", "Hacer ejercicio"], 1):
    espera(re.search(rf"\\b{i}\\.\\s*{t}", p.salida), f"Debería verse «{i}. {t}».")`],
    ],
  },
  'i6-archivos/reto-2': {
    pistas: [
      'json.dump(producto, f) guarda el diccionario en un archivo abierto con "w".',
      'json.load(f) lo recupera desde el archivo abierto con "r".',
    ],
    casos: [
      ['Guarda el producto en producto.json', `
import json
for cambio in ({}, {"producto": {"nombre": "Mesa", "precio": 80, "stock": 3}}):
    p = programa(**cambio)
    texto = p.archivo("producto.json")
    try:
        datos = json.loads(texto)
    except ValueError:
        datos = None
    espera(datos is not None, "producto.json no contiene JSON válido. Guárdalo con json.dump().")
    espera(datos == p.v.get("producto", datos), f"producto.json debería contener el producto, pero contiene {datos}.")`],
      ['Vuelve a leerlo y lo muestra', `
p = programa(producto={"nombre": "Mesa", "precio": 80, "stock": 3})
espera(p.menciona("load", "loads"), "Falta leer el archivo con json.load().")
espera(p.dice("Mesa") and p.tiene(80) and p.tiene(3), "Muestra el contenido que leíste: nombre, precio y stock.")`],
    ],
  },

  /* ---------- 7. Excepciones ---------- */
  'i7-excepciones-avanzado/reto-1': {
    pistas: [
      'Para lanzar el error: raise ContraseñaInvalidaError("mensaje").',
      'Solo debe lanzarse si len(pw) < 8.',
      'Al probarla, llama a la función dentro de un try y captura con except ContraseñaInvalidaError.',
    ],
    casos: [
      ['Rechaza las de menos de 8 caracteres', `
p = programa()
for pw in ["abc", "1234567"]:
    espera("ContraseñaInvalidaError" in p.errores(f"validar_contrasena({pw!r})"), f"validar_contrasena({pw!r}) debería lanzar ContraseñaInvalidaError: tiene {len(pw)} caracteres.")`],
      ['Acepta las de 8 o más', `
p = programa()
for pw in ["abcdefgh", "abcdefgh123"]:
    espera(not p.errores(f"validar_contrasena({pw!r})"), f"validar_contrasena({pw!r}) no debería lanzar ningún error: tiene {len(pw)} caracteres.")`],
      ['La pruebas y muestras el resultado', `
espera(programa().salida.strip(), "Prueba la función con «abc» y «abcdefgh123», y muestra qué pasa en cada caso.")`],
    ],
  },
  'i7-excepciones-avanzado/reto-2': {
    pistas: [
      'Usa if / elif para cada operación y, en el else, raise ValueError("...").',
      'Pon la división dentro de un try con except ZeroDivisionError:',
    ],
    casos: [
      ['Hace las cuatro operaciones', `
p = programa()
for op, r in [("+", 15), ("-", 5), ("*", 50), ("/", 2)]:
    p.devuelve("calcular", [10, 5, op], r)`],
      ['Lanza ValueError si no conoce la operación', `
espera("ValueError" in programa().errores("calcular(10, 5, '%')"), "calcular(10, 5, '%') debería lanzar ValueError.")`],
      ['Controla la división entre cero', `
espera("ZeroDivisionError" not in programa().errores("calcular(10, 0, '/')"), "calcular(10, 0, '/') se rompe con ZeroDivisionError. Captúralo con except.")`],
      ['La pruebas con varios casos', `
espera(len(programa().lineas) >= 2, "Llama a calcular() con varios casos y muestra los resultados.")`],
    ],
  },

  /* ---------- 8. Generadores ---------- */
  'i8-iteradores-generadores/reto-1': {
    pistas: [
      'Empieza con a, b = 0, 1 y repite n veces con un for.',
      'En cada vuelta entrega a con yield y después avanza: a, b = b, a + b.',
    ],
    casos: [
      ['Es un generador', `
espera(programa().evalua("hasattr(fibonacci(3), '__next__')"), "fibonacci() debe entregar los números con yield.")`],
      ['Produce los números correctos', `
p = programa()
p.da("list(fibonacci(10))", [0, 1, 1, 2, 3, 5, 8, 13, 21, 34])
p.da("list(fibonacci(1))", [0])`],
    ],
  },
  'i8-iteradores-generadores/reto-2': {
    pistas: [
      'Empieza con valor = n y usa un while que continúe mientras valor <= limite.',
      'Dentro del while: yield valor y después valor += n. También puedes usar range().',
    ],
    casos: [
      ['Es un generador', `
espera(programa().evalua("hasattr(multiplos_de(3, 9), '__next__')"), "multiplos_de() debe entregar los números con yield.")`],
      ['Incluye el límite si es múltiplo', `
r = programa().evalua("list(multiplos_de(3, 30))")
espera(30 in r, "Falta el 30: el límite también se incluye.")
espera([x for x in r if x != 0] == [3, 6, 9, 12, 15, 18, 21, 24, 27, 30], f"Con n = 3 y limite = 30 debería dar los múltiplos de 3 hasta 30, pero da {r}.")`],
      ['No se pasa del límite', `
r = programa().evalua("list(multiplos_de(5, 12))")
espera([x for x in r if x != 0] == [5, 10], f"Con n = 5 y limite = 12 debería dar [5, 10], pero da {r}.")`],
      ['Lo pruebas y muestras el resultado', `
espera(programa().tiene(30), "Prueba el generador con n = 3 y limite = 30, y muestra los números.")`],
    ],
  },

  /* ---------- 9. Decoradores ---------- */
  'i9-decoradores/reto-1': {
    pistas: [
      'Un decorador define otra función adentro y la devuelve: def envoltura(*args, **kwargs): ... return envoltura.',
      'Dentro de envoltura, muestra funcion.__name__ y args. Luego devuelve funcion(*args, **kwargs).',
      'Para aplicarlo, escribe @registrar_llamada justo encima de def sumar(a, b):',
    ],
    casos: [
      ['Muestra el nombre y los argumentos', `
p = programa()
espera(callable(p.evalua("registrar_llamada(len)")), "El decorador debe devolver la función envoltura. ¿Falta el return?")
p.ejecuta("@registrar_llamada\\ndef restar(a, b):\\n    return a - b\\nresultado_prueba = restar(94, 31)", "Al decorar otra función")
espera("restar" in p.texto, "Al llamar la función decorada debería mostrarse su nombre. Usa funcion.__name__.")
espera("94" in p.texto and "31" in p.texto, "Al llamar la función decorada deberían mostrarse sus argumentos.")`],
      ['La función sigue devolviendo su resultado', `
p = programa()
p.ejecuta("@registrar_llamada\\ndef restar(a, b):\\n    return a - b\\nresultado_prueba = restar(94, 31)", "Al decorar otra función")
espera(p.v["resultado_prueba"] == 63, "La función decorada perdió su resultado. En la envoltura usa return funcion(*args, **kwargs).")`],
      ['Lo aplicas a sumar(a, b)', `
p = programa()
p.da("sumar(3, 4)", 7)
espera("sumar" in p.texto, "Aplica el decorador con @registrar_llamada encima de sumar.")`],
    ],
  },
  'i9-decoradores/reto-2': {
    pistas: [
      'Dentro de la envoltura, usa for intento in range(3): con un try adentro.',
      'En el try: return funcion(*args, **kwargs). Si funciona, el return termina el bucle.',
      'Si el bucle acaba sin éxito, lanza el error con raise, fuera del for.',
    ],
    casos: [
      ['Si funciona a la primera, no repite', `
p = programa(_tolera=True)
espera(callable(p.evalua("reintentar(len)")), "El decorador debe devolver la función envoltura. ¿Falta el return?")
p.ejecuta("veces_prueba = []\\n@reintentar\\ndef fp():\\n    veces_prueba.append(1)\\n    return 'listo'")
espera(p.evalua("fp()") == "listo", "La función decorada debe devolver el resultado de la original.")
espera(len(p.v["veces_prueba"]) == 1, "Si la función no falla, debe llamarse una sola vez.")`],
      ['Vuelve a intentar cuando falla', `
p = programa(_tolera=True)
p.ejecuta("veces_prueba = []\\n@reintentar\\ndef fp():\\n    veces_prueba.append(1)\\n    if len(veces_prueba) < 3:\\n        raise ValueError('falla')\\n    return 'listo'")
espera(not p.errores("fp()"), "Una función que falla 2 veces y funciona a la tercera debería terminar bien.")
espera(p.evalua("fp()") == "listo", "Cuando por fin funciona, debe devolver el resultado de la función.")`],
      ['Después de 3 intentos, deja pasar el error', `
p = programa(_tolera=True)
p.ejecuta("veces_prueba = []\\n@reintentar\\ndef fp():\\n    veces_prueba.append(1)\\n    if len(veces_prueba) > 50: return\\n    raise ValueError('falla')")
hubo = p.errores("fp()")
n = len(p.v["veces_prueba"])
espera(n in (3, 4), f"Si siempre falla, debería intentarlo 3 veces, pero lo intentó {n}.")
espera(hubo, "Si todos los intentos fallan, el error debe propagarse. Usa raise después del bucle.")`],
    ],
  },

  /* ---------- 10. Expresiones regulares ---------- */
  'i10-regex/reto-1': {
    pistas: [
      '\\d representa un dígito y + significa «uno o más».',
      'La forma es re.findall(r"patrón", texto).',
    ],
    casos: [
      ['Extrae los tres números', `
p, r = programa(), ["3", "12", "1"]
espera(not (p.guarda(["3", "1", "2", "1"]) or str(["3", "1", "2", "1"]) in p.salida), "El 12 quedó separado en 1 y 2. Agrega + para tomar varios dígitos juntos.")
espera(p.guarda(r) or str(r) in p.salida, f"El resultado debería ser {r}.")`],
      ['Funciona con otro texto', `
p, r = programa(texto="Faltan 250 metros y 7 pasos"), ["250", "7"]
espera(p.guarda(r) or str(r) in p.salida, f"Con «Faltan 250 metros y 7 pasos» debería dar {r}.")`],
      ['Usa re.findall', `
espera(programa().menciona("findall"), "Resuélvelo con re.findall().")`],
    ],
  },
  'i10-regex/reto-2': {
    pistas: [
      '\\d{5} significa exactamente 5 dígitos.',
      're.fullmatch() devuelve None si no coincide. Compáralo con is not None para obtener True o False.',
    ],
    casos: [
      ['Acepta 5 dígitos', `
p = programa()
for cp in ["28001", "08080"]:
    espera(p.evalua(f"es_codigo_postal({cp!r})"), f"es_codigo_postal({cp!r}) debería devolver True.")`],
      ['Rechaza lo demás', `
p = programa()
for cp in ["1234", "280011", "28a01", ""]:
    espera(not p.evalua(f"es_codigo_postal({cp!r})"), f"es_codigo_postal({cp!r}) debería devolver False.")`],
      ['Usa re.fullmatch y muestra las pruebas', `
p = programa()
espera(p.menciona("fullmatch"), "Resuélvelo con re.fullmatch().")
espera(p.salida.strip(), "Prueba la función con «28001», «1234» y «280011», y muestra los resultados.")`],
    ],
  },

  /* ---------- Examen (sin pistas) ---------- */
  'examen-intermedio/reto-1': {
    casos: [
      ['Muestra el número de cada llamada', `
p = programa()
espera([n for n in p.numeros if n in (1, 2, 3)] == [1, 2, 3], "Al llamar tres veces a saludar() deberían verse los números 1, 2 y 3.")`],
      ['Sigue ejecutando la función original', `
espera(len(re.findall("hola", norm(programa().salida))) == 3, "saludar() debería mostrar «Hola» en cada una de las tres llamadas.")`],
      ['Cada función tiene su propia cuenta', `
p = programa()
p.ejecuta("@contar_llamadas\\ndef otra():\\n    pass", "Al decorar otra función")
for n in ["1", "2"]:
    p.evalua("otra()")
    espera(re.findall(r"\\d+", p.texto) == [n], f"Al decorar otra función, su llamada número {n} debería mostrar {n}. Guarda el contador dentro del decorador.")`],
    ],
  },
  'examen-intermedio/reto-2': {
    casos: [
      ['Empleado devuelve su salario base', `
programa().da("Empleado('Ana', 1500).salario()", 1500)`],
      ['Vendedor suma la comisión', `
p = programa()
p.da("Vendedor('Luis', 1200, 400).salario()", 1600)
p.da("Vendedor('Eva', 1000, 0).salario()", 1000)`],
      ['Vendedor hereda de Empleado', `
espera(programa().evalua("issubclass(Vendedor, Empleado)"), "Vendedor debe heredar de Empleado: class Vendedor(Empleado):")`],
      ['Compara los dos salarios', `
espera(len(programa().numeros) >= 2, "Crea un Empleado y un Vendedor, y muestra el salario de cada uno.")`],
    ],
  },
});
