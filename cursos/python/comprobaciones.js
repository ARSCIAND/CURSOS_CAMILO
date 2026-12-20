/* =====================================================================
   cursos/python/comprobaciones.js — Corrección automática y pistas
   ---------------------------------------------------------------------
   Clave: "<id de la clase>/reto-<número de ejercicio en esa clase>".
     pistas: ayudas de menor a mayor detalle, sin dar la respuesta.
     casos:  [ 'Qué se comprueba', `código Python` ]
   En el código de cada caso:
     p = programa()                  corre la solución del estudiante
     p = programa(n=7)               igual, pero cambiando el valor inicial de n
     p = programa(["Ana", "20"])     igual, respondiendo a input()
     espera(condición, "mensaje")    el mensaje se muestra si no se cumple
     p.salida, p.lineas, p.numeros   lo que mostró
     p.dice("hola"), p.tiene(5)      ¿aparece esa palabra / ese número?
     p.v["x"], p.guarda(valor)       variables del estudiante
     p.usa("For")                    ¿usa ese elemento? (nombres del módulo ast)
     p.menciona("sorted")            ¿usa esa función o método?
     p.devuelve("f", [1, 2], 3)      ¿f(1, 2) devuelve 3?
     p.da("Caja(2).area()", 4)       ¿esa expresión da 4?  (p.evalua solo la calcula)
     p.errores("f(0)")               nombres del error que lanza, o []
     p.ejecuta("código")             corre código que usa lo del estudiante
     p.texto                         lo que se mostró en la última de estas llamadas
     p.archivo("datos.txt")          contenido de un archivo que creó el programa
     p.base("SELECT ...")            filas de la base de datos que dejó el programa
     p.consultas                     instrucciones SQL que ejecutó
     p.espero                        segundos que esperó con sleep (al corregir se saltan)
   Acepta formas distintas de resolverlo: comprueba lo que pide el enunciado,
   no que se parezca a la solución propuesta.
   ===================================================================== */

const COMPROBACIONES = {

  /* ---------- 1. Introducción ---------- */
  'b1-intro/reto-1': {
    pistas: [
      'Cada print() muestra una línea. Necesitas tres.',
      'El texto va entre comillas: print("Tengo 20 años").',
    ],
    casos: [
      ['Muestra al menos 3 líneas', `
p = programa()
espera(len(p.lineas) >= 3, f"Tu programa muestra {len(p.lineas)} línea(s) y se piden 3.")`],
      ['Cuenta tus propios datos', `
p = programa()
espera("Me llamo ..." not in p.salida, "Cambia los puntos suspensivos por tu nombre.")
espera(p.numeros or p.dice("años"), "Falta una línea con tu edad.")`],
    ],
  },
  'b1-intro/reto-2': {
    pistas: [
      'Empieza con print("*") y agrega un asterisco más en cada línea.',
      'La segunda línea sería print("**"). Continúa hasta tener por lo menos tres.',
    ],
    casos: [
      ['Dibuja un triángulo con asteriscos', `
p = programa()
filas = [len(l) for l in p.lineas if set(l) <= set("* ")]
espera(len(filas) >= 3, "Muestra al menos 3 líneas formadas solo por asteriscos.")
i = filas.index(max(filas))
sube = all(a < b for a, b in zip(filas[:i], filas[1:i + 1]))
baja = all(a > b for a, b in zip(filas[i:], filas[i + 1:]))
espera(sube and baja, "Las líneas no forman un triángulo: cada una debe ser más larga (o más corta) que la anterior.")`],
    ],
  },

  /* ---------- 2. Variables ---------- */
  'b2-variables/reto-1': {
    pistas: [
      'El peso lleva punto decimal (70.5) y el bool se escribe True o False, sin comillas.',
      'Puedes mostrar dos cosas a la vez: print(nombre, type(nombre)).',
    ],
    casos: [
      ['Crea una variable de cada tipo', `
p = programa()
espera(p.v.get("nombre") != "...", "Cambia los puntos suspensivos por un nombre.")
tipos = {type(x) for k, x in p.v.items() if not k.startswith("__")}
for t, ayuda in [(str, "str (texto entre comillas)"), (int, "int (número entero, como 30)"), (float, "float (con punto decimal, como 70.5)"), (bool, "bool (True o False, sin comillas)")]:
    espera(t in tipos, "Falta una variable de tipo " + ayuda + ".")`],
      ['Muestra el tipo de cada una', `
p = programa()
for t in ["str", "int", "float", "bool"]:
    espera(p.dice(t), f"No se ve el tipo {t} en la salida. Usa type() dentro de print().")`],
    ],
  },
  'b2-variables/reto-2': {
    pistas: [
      'int("12") convierte el texto "12" en el número 12.',
      'Convierte las dos variables antes de sumarlas: si sumas textos, se pegan uno detrás del otro.',
    ],
    casos: [
      ['Suma "12" y "8"', `
p = programa()
espera(not p.tiene(128), "Salió 128 porque sumaste textos. Conviértelos primero con int().")
espera(p.tiene(20), "La suma de 12 y 8 debería mostrar 20.")`],
      ['Funciona con otros números', `
p = programa(a="5", b="30")
espera(p.tiene(35), 'Con a = "5" y b = "30" debería mostrar 35. Calcula el resultado con las variables.')`],
    ],
  },

  /* ---------- 3. Operadores ---------- */
  'b3-operadores/reto-1': {
    pistas: [
      'Los operadores son: + - * / // % **',
      'La división / da decimales; // da solo la parte entera y % lo que sobra.',
    ],
    casos: [
      ['Muestra las 7 operaciones', `
p = programa()
for nombre, r in [("la suma (+)", 19), ("la resta (-)", 11), ("la multiplicación (*)", 60), ("la división (/)", 3.75), ("la potencia (**)", 50625)]:
    espera(p.tiene(r, 0.01), f"Falta {nombre}: debería dar {r}.")
espera(p.numeros.count(3) >= 2, "Faltan la división entera (//) y el resto (%). Con 15 y 4, las dos dan 3.")`],
      ['Funciona con otros números', `
p = programa(a=17, b=5)
for nombre, r in [("la suma", 22), ("la resta", 12), ("la multiplicación", 85), ("la división", 3.4), ("la división entera", 3), ("el resto", 2), ("la potencia", 1419857)]:
    espera(p.tiene(r, 0.01), f"Con a = 17 y b = 5, {nombre} debería dar {r}. Usa las variables a y b.")`],
    ],
  },
  'b3-operadores/reto-2': {
    pistas: [
      'n % 2 da lo que sobra al dividir entre 2. ¿Cuánto sobra si el número es par?',
      'Una comparación con == ya da True o False: puedes mostrarla directamente.',
    ],
    casos: [
      ['42 es par', `
p = programa()
espera(p.dice("true") and not p.dice("false"), "Con n = 42 debería mostrar True.")`],
      ['Reconoce un número impar', `
p = programa(n=7)
espera(p.dice("false") and not p.dice("true"), "Con n = 7 debería mostrar False.")`],
    ],
  },

  /* ---------- 4. Entrada y salida ---------- */
  'b4-io/reto-1': {
    pistas: [
      'Una f-string lleva una f antes de las comillas y las variables entre llaves: f"Hola {nombre}".',
      'Dentro de las llaves también puedes hacer cuentas, como {edad + 5}.',
    ],
    casos: [
      ['Usa el nombre y la edad que escribe la persona', `
for nombre, edad in [("Ana", 20), ("Luis", 33)]:
    p = programa([nombre, str(edad)])
    espera(p.dice(nombre), f"Si la persona escribe {nombre}, ese nombre debería aparecer en la frase.")
    espera(p.tiene(edad + 5) or p.tiene(edad), f"Si la edad es {edad}, la frase debería mostrar {edad + 5}, los años que tendrá dentro de 5.")`],
      ['Está hecho con una f-string', `
espera(programa(["Ana", "20"]).usa("JoinedStr"), 'Escribe la frase con una f-string: f"Hola {nombre}".')`],
    ],
  },
  'b4-io/reto-2': {
    pistas: [
      'Sumar un 21% es lo mismo que multiplicar por 1.21.',
      'Para mostrar 2 decimales escribe :.2f después de la variable, dentro de las llaves.',
    ],
    casos: [
      ['Calcula el precio con IVA', `
p = programa()
espera(p.tiene(60.49, 0.011), "49.99 más el 21% debería dar 60.49.")
p = programa(precio=200)
espera(p.tiene(242), "Con precio = 200 debería dar 242. Calcula el resultado con la variable precio.")`],
      ['Muestra 2 decimales', `
p = programa(precio=200)
espera(re.search(r"(?<![\\d.])242\\.00(?!\\d)", p.salida), "Con precio = 200 debería verse 242.00. Usa :.2f dentro de las llaves.")`],
    ],
  },

  /* ---------- 5. Condicionales ---------- */
  'b5-condicionales/reto-1': {
    pistas: [
      'Hay tres caminos: if, elif y else.',
      'Pregunta primero si temp > 30. Si no se cumple, en el elif basta con comprobar temp >= 15.',
    ],
    casos: [
      ['Más de 30 es Calor', `
for t in [32, 31]:
    p = programa(temp=t)
    espera(p.dice("calor") and not p.dice("templado") and not p.dice("frío"), f"Con temp = {t} debería mostrar solo Calor.")`],
      ['Entre 15 y 30 es Templado', `
for t in [20, 30, 15]:
    p = programa(temp=t)
    espera(p.dice("templado") and not p.dice("calor") and not p.dice("frío"), f"Con temp = {t} debería mostrar solo Templado.")`],
      ['Menos de 15 es Frío', `
for t in [14, -3]:
    p = programa(temp=t)
    espera(p.dice("frío") and not p.dice("calor") and not p.dice("templado"), f"Con temp = {t} debería mostrar solo Frío.")`],
    ],
  },
  'b5-condicionales/reto-2': {
    pistas: [
      'Un número es divisible entre 4 si anio % 4 == 0.',
      'Combina las partes con and y or, y usa paréntesis como en la regla del enunciado.',
    ],
    casos: [
      ['Distingue un año bisiesto de uno normal', `
si, no = programa(anio=2024), programa(anio=2023)
espera(si.salida.strip() and no.salida.strip(), "Muestra el resultado con print(), tanto si es bisiesto como si no.")
espera(si.sin("2024") != no.sin("2023"), "Muestra lo mismo para 2024 (bisiesto) y 2023 (no bisiesto).")`],
      ['1900 no es bisiesto', `
espera(programa(anio=1900).sin("1900") == programa(anio=2023).sin("2023"), "1900 es divisible entre 100 pero no entre 400, así que no es bisiesto.")`],
      ['2000 sí es bisiesto', `
espera(programa(anio=2000).sin("2000") == programa(anio=2024).sin("2024"), "2000 es divisible entre 400, así que sí es bisiesto.")`],
    ],
  },

  /* ---------- 6. Bucles ---------- */
  'b6-bucles/reto-1': {
    pistas: [
      'range(1, 11) va del 1 al 10: el último número no se incluye.',
      'Dentro del bucle muestra una f-string con n, i y la multiplicación n * i.',
    ],
    casos: [
      ['Muestra la tabla completa, del 1 al 10', `
for n in [7, 9]:
    texto = re.sub(r"[ \\t]+", "", re.sub("[×*X]", "x", programa(n=n).salida))
    for i in range(1, 11):
        espera(re.search(rf"(?<!\\d){n}x{i}={n * i}(?!\\d)", texto), f"Con n = {n} falta la línea «{n} x {i} = {n * i}», con ese formato.")`],
      ['No se pasa del 10', `
espera(not re.search(r"7\\s*[x×*]\\s*(0|11)\\s*=", programa().salida.lower()), "La tabla debe ir solo del 1 al 10. Revisa los números de range().")`],
      ['Usa un bucle for', `
espera(programa().usa("For"), "Resuélvelo con un bucle for en lugar de escribir cada línea.")`],
    ],
  },
  'b6-bucles/reto-2': {
    pistas: [
      'El bucle debe repetirse mientras n <= 100.',
      'En cada vuelta suma n a suma y después aumenta n en 1. Si olvidas aumentarlo, el bucle no termina.',
    ],
    casos: [
      ['El resultado es 5050', `
p = programa()
espera(p.numeros, "Muestra el resultado final con print().")
espera(p.numeros[-1] == 5050 or (p.tiene(5050) and len(p.lineas) == 1), f"El resultado debería ser 5050, pero muestra {p.numeros[-1]:g}. Revisa si el bucle incluye el 100.")`],
      ['Usa un bucle while', `
espera(programa().usa("While"), "Resuélvelo con un bucle while.")`],
    ],
  },
  'b6-bucles/reto-3': {
    pistas: [
      'Un número es primo si ningún otro, desde 2 hasta el anterior a él, lo divide exactamente.',
      'Antes del segundo bucle crea es_primo = True. Si encuentras un divisor, cámbialo a False y usa break.',
      'El print(n) va después del bucle interior, solo si es_primo sigue en True.',
    ],
    casos: [
      ['Muestra todos los primos', `
p = programa()
faltan = [n for n in (2, 3, 5, 7, 11, 13, 17, 19, 23, 29) if not p.tiene(n)]
espera(not faltan, f"Falta mostrar: {', '.join(map(str, faltan))}.")`],
      ['No muestra números que no son primos', `
p = programa()
sobran = [n for n in (4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28) if p.tiene(n)]
espera(p.numeros, "Tu programa todavía no muestra ningún número.")
espera(not sobran, f"Estos números no son primos: {', '.join(map(str, sobran))}.")`],
    ],
  },

  /* ---------- 7. Listas ---------- */
  'b7-listas/reto-1': {
    pistas: [
      'append() añade un elemento al final y remove() elimina el que le indiques.',
      'len(tareas) da la cantidad de elementos.',
    ],
    casos: [
      ['La lista termina con Estudiar y Correr', `
t = programa().v.get("tareas")
espera(isinstance(t, list), "Conserva la lista llamada tareas.")
espera("Cocinar" not in t, 'Falta eliminar "Cocinar" de la lista.')
espera(t == ["Estudiar", "Correr"], f"La lista debería ser ['Estudiar', 'Correr'], pero es {t}.")`],
      ['Muestra la lista y su longitud', `
p = programa()
espera(p.dice("Estudiar", "Correr"), "Muestra la lista final con print().")
espera(p.tiene(2), "Falta mostrar la longitud de la lista con len().")`],
    ],
  },
  'b7-listas/reto-2': {
    pistas: [
      'sum(notas), max(notas) y min(notas) reciben la lista completa.',
      'El promedio es la suma dividida entre la cantidad de notas: len(notas).',
    ],
    casos: [
      ['Muestra los cuatro resultados', `
p = programa()
for nombre, r in [("la suma", 35), ("el máximo", 9), ("el mínimo", 5), ("el promedio", 7)]:
    espera(p.tiene(r, 0.01), f"Falta {nombre}: debería ser {r}.")`],
      ['Funciona con otras notas', `
p = programa(notas=[10, 4, 1, 3])
for nombre, r in [("la suma", 18), ("el máximo", 10), ("el mínimo", 1), ("el promedio", 4.5)]:
    espera(p.tiene(r, 0.01), f"Con notas = [10, 4, 1, 3], {nombre} debería ser {r}.")`],
    ],
  },
  'b7-listas/reto-3': {
    pistas: [
      'La forma es [p for p in palabras if condición].',
      'len(p) da la cantidad de letras. «Más de 3» es len(p) > 3.',
    ],
    casos: [
      ['Se queda con las palabras de más de 3 letras', `
p, r = programa(), ["python", "programación"]
espera(p.guarda(r) or str(r) in p.salida, f"La nueva lista debería ser {r}.")`],
      ['Funciona con otras palabras', `
p, r = programa(palabras=["tres", "uno", "casa"]), ["tres", "casa"]
espera(p.guarda(r) or str(r) in p.salida, f"Con palabras = ['tres', 'uno', 'casa'] debería quedar {r}.")`],
      ['Usa comprensión de listas', `
espera(programa().usa("ListComp"), "Resuélvelo con una comprensión de listas: [p for p in palabras if ...].")`],
    ],
  },

  /* ---------- 8. Tuplas y conjuntos ---------- */
  'b8-tuplas-sets/reto-1': {
    pistas: [
      'Desempaquetar es repartir los valores: x, y = coordenada.',
      'Luego muestra la suma de las dos variables.',
    ],
    casos: [
      ['Desempaqueta la tupla en x, y', `
v = programa().v
espera("x" in v and "y" in v, "Crea las variables x, y a partir de la tupla.")
espera((v["x"], v["y"]) == (10, -5), "x debería valer 10, y debería valer -5.")`],
      ['Muestra la suma', `
espera(programa().tiene(5), "10 más -5 debería mostrar 5.")
espera(programa(coordenada=(3, 4)).tiene(7), "Con coordenada = (3, 4) debería mostrar 7. Suma las variables x, y.")`],
    ],
  },
  'b8-tuplas-sets/reto-2': {
    pistas: [
      'La intersección se obtiene con & y la diferencia con -.',
      'En la diferencia importa el orden: clase_a - clase_b son los que están solo en clase_a.',
    ],
    casos: [
      ['Muestra quiénes están en ambas clases', `
p = programa()
espera(p.salida.strip(), "Muestra los resultados con print().")
hay = lambda l, *n: {x for x in ("ana", "luis", "marta", "pedro") if re.search(rf"\\b{x}\\b", norm(l))} == set(n)
espera(p.guarda({"Ana", "Marta"}) or any(hay(l, "ana", "marta") for l in p.lineas), "En ambas clases están Ana y Marta.")`],
      ['Muestra quiénes están solo en clase_a', `
p = programa()
espera(p.salida.strip(), "Muestra los resultados con print().")
hay = lambda l, *n: {x for x in ("ana", "luis", "marta", "pedro") if re.search(rf"\\b{x}\\b", norm(l))} == set(n)
espera(p.guarda({"Luis"}) or any(hay(l, "luis") for l in p.lineas), "Solo en clase_a está Luis.")`],
      ['Funciona con otros grupos', `
p = programa(clase_a={"Eva", "Juan"}, clase_b={"Juan", "Pepe"})
espera(p.dice("Eva", "Juan"), "Con otros estudiantes debería cambiar el resultado. Usa las variables clase_a y clase_b.")`],
    ],
  },

  /* ---------- 9. Diccionarios ---------- */
  'b9-diccionarios/reto-1': {
    pistas: [
      'Cada contacto es una pareja clave: valor, como "Ana": "600111222".',
      'Para añadir otro: agenda["Pedro"] = "600777888".',
      'for nombre, telefono in agenda.items(): recorre las parejas.',
    ],
    casos: [
      ['La agenda tiene al menos 4 contactos', `
a = programa().v.get("agenda")
espera(isinstance(a, dict), "Conserva el diccionario llamado agenda.")
espera(len(a) >= 4, f"La agenda tiene {len(a)} contacto(s). Deben ser 3 más el que añades después.")
espera(all(isinstance(t, str) for t in a.values()), "Escribe los teléfonos como texto, entre comillas.")`],
      ['Muestra todos los contactos con un for', `
p = programa()
espera(p.v.get("agenda"), "La agenda todavía está vacía.")
for nombre, telefono in p.v["agenda"].items():
    espera(str(nombre) in p.salida and str(telefono) in p.salida, f"Falta mostrar a {nombre} con su teléfono.")
espera(p.usa("For", "ListComp", "GeneratorExp"), "Recorre la agenda con un bucle for.")`],
    ],
  },
  'b9-diccionarios/reto-2': {
    pistas: [
      'Recorre palabras con un for y usa cada palabra como clave de conteo.',
      'conteo.get(palabra, 0) da lo contado hasta ahora, o 0 si es la primera vez. Súmale 1 y guárdalo.',
    ],
    casos: [
      ['Cuenta bien cada palabra', `
p = programa()
r = {"el": 3, "perro": 2, "corre": 1, "y": 2, "gato": 1, "duerme": 1, "ladra": 1}
c = p.v.get("conteo")
espera(c != {}, "El diccionario conteo sigue vacío.")
espera(c == r or p.guarda(r), "El conteo no coincide: por ejemplo, «el» aparece 3 veces, «perro» 2 y «gato» 1.")`],
      ['Funciona con otra frase', `
p = programa(frase="sol mar sol")
r = {"sol": 2, "mar": 1}
espera(p.v.get("conteo") == r or p.guarda(r), "Con la frase «sol mar sol» debería quedar {'sol': 2, 'mar': 1}.")`],
    ],
  },

  /* ---------- 10. Cadenas ---------- */
  'b10-strings/reto-1': {
    pistas: [
      'El operador in dice si un texto contiene a otro: "a" in "casa".',
      'email.endswith(...) dice si termina con lo que le indiques.',
    ],
    casos: [
      ['El email del ejercicio cumple las dos', `
r = re.findall(r"\\b(true|false)\\b", norm(programa().salida))
espera(len(r) >= 2, 'Muestra dos resultados: uno para "@" y otro para ".com".')
espera(r == ["true", "true"], "Con usuario@correo.com las dos comprobaciones deberían dar True.")`],
      ['Detecta un email sin @', `
r = re.findall(r"\\b(true|false)\\b", norm(programa(email="usuario.com").salida))
espera(r == ["false", "true"], "Con usuario.com debería mostrar False (no tiene @) y luego True.")`],
      ['Detecta un email que no termina en .com', `
r = re.findall(r"\\b(true|false)\\b", norm(programa(email="ana@mi.com.org").salida))
espera(r == ["true", "false"], "Con ana@mi.com.org debería mostrar True y luego False: contiene .com, pero no al final.")`],
    ],
  },
  'b10-strings/reto-2': {
    pistas: [
      'palabra[::-1] da la palabra al revés.',
      'Compárala con la original usando ==.',
    ],
    casos: [
      ['Distingue un palíndromo', `
si, no = programa(), programa(palabra="python")
espera(si.salida.strip() and no.salida.strip(), "Muestra el resultado con print(), tanto si es palíndromo como si no.")
espera(si.sin("reconocer") != no.sin("python", "nohtyp"), "Muestra lo mismo para «reconocer» (palíndromo) y «python» (no lo es).")`],
      ['Funciona con otras palabras', `
espera(programa(palabra="oso").sin("oso") == programa().sin("reconocer"), "«oso» también es un palíndromo.")
espera(programa(palabra="cosa").sin("cosa", "asoc") == programa(palabra="python").sin("python", "nohtyp"), "«cosa» no es un palíndromo.")`],
    ],
  },
  'b10-strings/reto-3': {
    pistas: [
      'Recorre la frase letra por letra con un for y pregunta si cada letra está en "aeiou".',
      'Usa frase.lower() para que las mayúsculas también cuenten.',
    ],
    casos: [
      ['Cuenta las vocales de la frase', `
p = programa()
f = "el veloz murciélago hindú comía feliz cardillo y kiwi"
sin_tildes = sum(c in "aeiou" for c in f)
con_tildes = sum(c in "aeiouáéíóú" for c in f)
espera(p.numeros, "Muestra la cantidad de vocales con print().")
espera(p.tiene(sin_tildes) or p.tiene(con_tildes), f"Debería dar {sin_tildes}, o {con_tildes} si también cuentas las vocales con tilde.")`],
      ['Cuenta también las mayúsculas', `
espera(programa(frase="AEIOU xyz").tiene(5), "Con la frase «AEIOU xyz» debería dar 5.")`],
      ['Funciona si no hay vocales', `
espera(programa(frase="xyz").tiene(0), "Con la frase «xyz» debería dar 0.")`],
    ],
  },

  /* ---------- 11. Funciones ---------- */
  'b11-funciones/reto-1': {
    pistas: [
      'El área es la base por la altura. Devuélvela con return en lugar de pass.',
      'Para usarla: print(area_rectangulo(8, 3)).',
    ],
    casos: [
      ['La función devuelve el área', `
p = programa()
p.devuelve("area_rectangulo", [8, 3], 24)
p.devuelve("area_rectangulo", [2, 5], 10)
p.devuelve("area_rectangulo", [2.5, 4], 10)`],
      ['La usas con base 8 y altura 3', `
p = programa()
espera(p.tiene(24) or p.guarda(24), "Llama a la función con 8 y 3, y muestra el resultado: 24.")`],
    ],
  },
  'b11-funciones/reto-2': {
    pistas: [
      'Ya sabes comprobar si un número es par con %. Ahora devuélvelo con return.',
      'Para probarla, recorre una lista: for n in [1, 2, 3, 4]:',
    ],
    casos: [
      ['Devuelve True con los pares', `
p = programa()
for n in [4, 10, 0]:
    p.devuelve("es_par", [n], True)`],
      ['Devuelve False con los impares', `
p = programa()
for n in [3, 7]:
    p.devuelve("es_par", [n], False)`],
      ['La pruebas con un bucle for', `
p = programa()
espera(p.usa("For") and p.salida.strip(), "Prueba la función con varios números dentro de un for y muestra los resultados.")`],
    ],
  },
  'b11-funciones/reto-3': {
    pistas: [
      'El factorial de 4 es 1 * 2 * 3 * 4. Empieza con resultado = 1.',
      'Recorre range(1, n + 1) y multiplica resultado por cada número.',
      'El return va fuera del bucle, al final de la función.',
    ],
    casos: [
      ['Calcula el factorial', `
p = programa()
p.devuelve("factorial", [1], 1)
p.devuelve("factorial", [4], 24)
p.devuelve("factorial", [6], 720)`],
      ['El factorial de 0 es 1', `
programa().devuelve("factorial", [0], 1)`],
      ['Usa un bucle y muestra factorial(6)', `
p = programa()
espera(p.usa("For", "While"), "Calcula el factorial con un bucle.")
espera(p.tiene(720), "Muestra el resultado de factorial(6): 720.")`],
    ],
  },

  /* ---------- 12. Errores ---------- */
  'b12-errores/reto-1': {
    pistas: [
      'Guarda en una variable lo que devuelve input() y conviértelo con int() dentro del try.',
      'En except ValueError: muestra un mensaje que la persona entienda.',
    ],
    casos: [
      ['Pide la edad con input()', `
p = programa(["30"] * 5)
espera("pedir_edad" in p.v, "Conserva la función pedir_edad().")
espera(p.pidio > 0, "El programa no pide la edad. Usa input() dentro de la función y llámala al final.")`],
      ['No se rompe si escriben texto', `
p = programa(["abc", "abc", "30", "30", "30"])
espera(p.pidio > 0, "El programa todavía no pide la edad.")
espera(p.salida.strip(), "Si escriben «abc», muestra un mensaje que explique el error.")`],
    ],
  },
  'b12-errores/reto-2': {
    pistas: [
      'Usa un try/except para la lista y otro distinto para el diccionario.',
      'El primero lleva except IndexError: y el segundo except KeyError:',
    ],
    casos: [
      ['Muestra un mensaje por cada error', `
p = programa()
espera(len(p.lineas) >= 2, f"Tu programa muestra {len(p.lineas)} mensaje(s) y deberían ser 2: uno por la lista y otro por el diccionario.")`],
      ['Captura IndexError y KeyError', `
p = programa()
usados = {n.id for h in ast.walk(p.arbol) if isinstance(h, ast.ExceptHandler) and h.type for n in ast.walk(h.type) if isinstance(n, ast.Name)}
for e in ["IndexError", "KeyError"]:
    espera(e in usados, f"Falta un bloque except {e}:")`],
    ],
  },

  /* ---------- Examen (sin pistas) ---------- */
  'examen-basico/reto-1': {
    casos: [
      ['Reconoce los números primos', `
p = programa()
for n in [2, 3, 7, 19, 97]:
    p.devuelve("es_primo", [n], True)`],
      ['Descarta los que no son primos', `
p = programa()
for n in [4, 9, 15, 25]:
    p.devuelve("es_primo", [n], False)`],
      ['1 no es primo', `
programa().devuelve("es_primo", [1], False)`],
      ['La pruebas del 2 al 20', `
p = programa()
espera(p.usa("For", "While") and p.salida.strip(), "Prueba la función con los números del 2 al 20 y muestra los resultados.")`],
    ],
  },
  'examen-basico/reto-2': {
    casos: [
      ['Muestra cuántas superan el promedio', `
p = programa()
espera(p.tiene(3), "El promedio es 23.5, así que 3 temperaturas lo superan.")`],
      ['Funciona con otras temperaturas', `
p = programa(temperaturas=[10, 10, 10, 30])
espera(p.tiene(1), "Con temperaturas = [10, 10, 10, 30] solo 1 supera el promedio.")`],
    ],
  },
};
