# Aula Código — plataforma de cursos

Plataforma web para organizar y publicar tus cursos de programación en un solo lugar.
Hoy tiene el curso **Python: de cero a avanzado** y está preparada para sumar más cursos.

Es un sitio estático: no necesita base de datos ni instalar dependencias. Funciona sin internet
(Python se ejecuta en el navegador con Pyodide, incluido en `vendor/pyodide`).

## Cómo abrirla

- **Windows:** doble clic en `iniciar.bat` (deja abierta la ventana negra mientras la usas).
- **Mac / Linux:** `sh iniciar.sh`
- **Manual:** dentro de esta carpeta, `python -m http.server 8000` y abre <http://localhost:8000>
- **Desde VS Code:** abre esta carpeta, abre la terminal (Terminal → Nueva terminal) y ejecuta
  `python -m http.server 8000`. También sirve la extensión *Live Server*.

No abras `index.html` con doble clic: el navegador bloquea la carga de Python fuera de un servidor.

## Qué incluye

- **Inicio:** presentación, cifras, «Continúa donde lo dejaste» y el catálogo.
- **Catálogo** (`#/cursos`): búsqueda y filtros por categoría (aparecen cuando hay cursos de 2 o más categorías).
- **Página del curso:** lo que aprenderás, ruta por niveles, temario completo por secciones, requisitos
  y cómo practicar en tu computador con VS Code.
- **Aula:** temario lateral con progreso, temas de la clase, editor con colores, números de línea y
  sangría automática, retos con solución, índice de la clase y botón «Completar y continuar».
- **Exámenes:** preguntas con explicación inmediata (70% de la nota) y ejercicios de código que se corrigen
  solos (30%). Se aprueba con 70 y al menos un ejercicio resuelto. La solución de los ejercicios aparece al entregar.
- **Playground** (`#/playground`) y **Mi aprendizaje** (`#/mi-aprendizaje`).
- Tema claro y oscuro, buscador global (tecla `/`) y diseño adaptado a celular.

El progreso y el código de cada estudiante se guardan en su propio navegador (localStorage). En
«Mi aprendizaje» puede descargar un archivo `.md` y, en **Subir progreso** (`#/subir-progreso`), cargarlo para
continuar donde quedó. El archivo trae un resumen legible y un bloque de datos, que es lo único que lee la
página. Subirlo suma avance, nunca lo borra; si un ejercicio cambió en los dos equipos, queda el más nuevo.

## Cómo se ejecuta Python

Python corre en un *Web Worker* (en segundo plano): un bucle infinito no congela la página y el botón
**Detener** siempre funciona. Cada ejecución empieza limpia, como al correr un archivo `.py`.

Cuando un programa usa `input()`, se pausa, la página pide la respuesta y el programa se repite desde el
principio con las respuestas ya dadas. Es así porque GitHub Pages no permite las cabeceras necesarias para
dejar un worker esperando. Por eso, lo que el programa haga antes de un `input()` (por ejemplo, escribir en
un archivo) ocurre otra vez con cada respuesta.

## Corrección automática y pistas

Los ejercicios con comprobaciones muestran el botón **Comprobar**, y los que tienen pistas, **Dame una pista**.
Se escriben en `cursos/python/comprobaciones.js` (nivel Básico; el formato está explicado al inicio) y
en `comprobaciones-intermedio.js` y `comprobaciones-avanzado.js`. Cubren los 69 ejercicios de los tres niveles,
incluidos los 6 de los exámenes. Si alguien reporta una solución correcta que se rechaza, agrégala a
`pruebas/respuestas.mjs` y ajusta la comprobación.

En los exámenes, cada ejercicio vale lo mismo y cuenta solo si pasa todas sus comprobaciones. El peso está en
`PESO_PRACTICA` (`assets/js/examen.js`). Un ejercicio sin comprobaciones no cuenta; si ninguno las tiene, las
preguntas valen el 100%.

## Pruebas

```
node --test pruebas/curso.test.mjs
```

Necesita Node 22 o superior, sin instalar nada más. Ejecuta todos los ejemplos y soluciones del curso con el
mismo motor de la página y revisa exámenes, estructura y versión. GitHub las corre en cada `push`
(pestaña *Actions*).

## Estructura

```
plataforma-cursos/
├── index.html               Estructura base de la página
├── iniciar.bat / iniciar.sh Abren el servidor local
├── assets/
│   ├── css/plataforma.css   Todo el diseño (colores en la sección 1 «Variables»)
│   └── js/
│       ├── utilidades.js    Iconos, resaltado de código, progreso, tema
│       ├── ejecutor.js      Editor de código y control del motor
│       ├── copia.js         Descargar y subir el progreso (.md)
│       ├── python-worker.js Python en segundo plano
│       ├── motor-python.js  Cómo se ejecuta cada programa (input, asyncio, errores)
│       ├── plataforma.js    Registro y carga de cursos
│       ├── vistas.js        Inicio, catálogo, página de curso, playground…
│       ├── reproductor.js   El aula (vista de clase)
│       ├── examen.js        Exámenes interactivos
│       └── app.js           Rutas y cabecera
├── cursos/
│   ├── catalogo.js          ★ Lista de cursos y nombre de la plataforma
│   ├── _plantilla/curso.js  Plantilla para un curso nuevo
│   └── python/              Contenido del curso de Python
│       ├── curso.js         ★ Organización: niveles → secciones → clases
│       └── lessons-*.js, exams.js, final.js   Contenido de las clases
├── pruebas/                 Pruebas automáticas
├── document/                Guía del proyecto final (CRUD_FastAPI_Guia.docx)
└── vendor/pyodide/          Python para el navegador (v0.26.4 + sqlite3)
```

## Tareas comunes

**Cambiar el nombre de la plataforma:** edita `SITIO` al inicio de `cursos/catalogo.js`.

**Reordenar el curso de Python o renombrar secciones:** edita `cursos/python/curso.js`.

**Cambiar colores:** edita las variables de la sección 1 de `assets/css/plataforma.css`
(`--primary` es el color principal).

**Agregar un curso nuevo:**
1. Copia `cursos/_plantilla/` como `cursos/<id>/` (por ejemplo `cursos/java/`) y escribe el contenido.
2. En `cursos/catalogo.js` agrega un bloque al arreglo `CATALOGO` (copia el de Python como guía),
   con `estado: 'disponible'` y en `archivos` la ruta de tu `curso.js`.
3. Llena `enLocal` con las instrucciones para ejecutar el curso en VS Code u otro IDE.
4. Si quieres mostrarlo antes de terminarlo, usa `estado: 'proximamente'` y un `temario` con los módulos previstos.

Solo Python se ejecuta dentro del navegador. En cursos de otros lenguajes, los editores se pueden
leer y editar, pero el código se ejecuta en el IDE del estudiante.

**Después de editar archivos:** sube el número `VERSION` en `assets/js/utilidades.js` y los `?v=` de
`index.html`, para que los navegadores no sigan usando la versión anterior guardada en caché.

## Publicar en internet

La página está publicada con **GitHub Pages**: <https://arsciand.github.io/CURSOS_CAMILO/>
(repositorio <https://github.com/ARSCIAND/CURSOS_CAMILO>). Cada vez que subas cambios a la rama
`main`, la página se actualiza sola en uno o dos minutos:

```
git add .
git commit -m "Describe tu cambio"
git push
```

El archivo `.nojekyll` debe quedarse en la raíz: sin él, GitHub Pages ignora las carpetas que empiezan
por `_`. También funciona en cualquier otro hosting estático (Netlify, Vercel…) sin configuración.
