/* =====================================================================
   catalogo.js — EL ÚNICO ARCHIVO QUE HAY QUE TOCAR PARA AGREGAR CURSOS
   ---------------------------------------------------------------------
   Cada curso del catálogo es un objeto de la lista CATALOGO.
   - estado: 'disponible'   → se carga su contenido (archivos) y se puede cursar.
   - estado: 'proximamente' → aparece en el catálogo con su temario previsto.
   Para publicar un curso nuevo: crea su carpeta en cursos/<id>/ con el
   contenido (ver cursos/_plantilla/curso.js), llena "archivos" y cambia
   su estado a 'disponible'. Consulta LEEME.md para el paso a paso.
   ===================================================================== */

/* Datos generales de la plataforma (nombre, lema…) */
const SITIO = {
  nombre: 'Aula Código',
  lema: 'Aprende a programar paso a paso, practicando desde el primer minuto.',
  descripcion: 'Cursos de programación en español, organizados por niveles, con lecciones cortas, ' +
    'ejercicios que se ejecutan en el navegador y exámenes para medir tu avance.',
};

/* Categorías que se muestran como filtros en el catálogo */
const CATEGORIAS = ['Lenguajes', 'Bases de datos', 'Frameworks'];  // los filtros solo aparecen si hay cursos de 2+ categorías

const CATALOGO = [
  {
    id: 'python',
    estado: 'disponible',
    titulo: 'Python: de cero a avanzado',
    subtitulo: 'Aprende a programar con Python desde los fundamentos hasta la programación orientada a objetos, ' +
      'bases de datos, algoritmos y una API REST real con FastAPI.',
    descripcionCorta: 'El mejor primer lenguaje: claro, potente y usado en web, datos e inteligencia artificial.',
    categoria: 'Lenguajes',
    nivel: 'Principiante a avanzado',
    icono: '🐍',
    colores: ['#2b5b84', '#f2c230'],
    lenguaje: 'python',
    etiquetas: ['Fundamentos', 'POO', 'Archivos', 'SQLite', 'Algoritmos', 'FastAPI'],
    archivos: [
      'cursos/python/lessons-basico.js',
      'cursos/python/lessons-intermedio.js',
      'cursos/python/lessons-avanzado.js',
      'cursos/python/exams.js',
      'cursos/python/final.js',
      'cursos/python/comprobaciones.js',
      'cursos/python/comprobaciones-intermedio.js',
      'cursos/python/comprobaciones-avanzado.js',
      'cursos/python/curso.js',
    ],
    aprenderas: [
      'Escribir tus primeros programas: variables, operadores, entrada y salida de datos.',
      'Tomar decisiones y repetir tareas con condicionales y bucles.',
      'Organizar información con listas, tuplas, conjuntos, diccionarios y cadenas de texto.',
      'Crear funciones reutilizables y controlar errores con try / except.',
      'Programación orientada a objetos: clases, herencia y polimorfismo.',
      'Trabajar con archivos, módulos, generadores, decoradores y expresiones regulares.',
      'Técnicas avanzadas: programación funcional, context managers y concurrencia.',
      'Probar tu código con unittest y guardar datos en bases de datos SQLite.',
      'Algoritmos y estructuras de datos: recursión, búsqueda, ordenamiento, pilas y colas.',
      'Construir una API REST completa (CRUD) con FastAPI como proyecto final.',
    ],
    requisitos: [
      'No necesitas experiencia previa en programación.',
      'Un computador con un navegador moderno (Chrome, Edge o Firefox).',
      'Para el proyecto final: tener Python instalado (en el curso te explicamos cómo).',
    ],
    paraQuien: [
      'Personas que quieren aprender a programar desde cero.',
      'Estudiantes que necesitan reforzar las bases de la programación.',
      'Quienes ya programan en otro lenguaje y quieren dominar Python.',
    ],
    /* Cómo practicar el curso en el propio computador (se muestra en la página del curso) */
    enLocal: {
      titulo: 'Practica también en tu computador con VS Code',
      intro: 'Todo el curso funciona en el navegador, pero programar en tu propio equipo es el siguiente paso. ' +
        'Así puedes ejecutar los ejemplos y retos con Visual Studio Code (o el editor que prefieras):',
      pasos: [
        { titulo: 'Instala Python', texto: 'Descárgalo desde python.org. En Windows marca la casilla «Add python.exe to PATH» durante la instalación.', enlace: 'https://www.python.org/downloads/' },
        { titulo: 'Instala Visual Studio Code', texto: 'Ábrelo y, en la pestaña Extensiones, instala la extensión «Python» de Microsoft.', enlace: 'https://code.visualstudio.com/' },
        { titulo: 'Crea una carpeta y un archivo', texto: 'En VS Code: Archivo → Abrir carpeta. Crea un archivo nuevo terminado en .py, por ejemplo hola.py, y pega el código de la clase.' },
        { titulo: 'Ejecuta el programa', texto: 'Pulsa el botón ▶ (arriba a la derecha) o abre la terminal (Terminal → Nueva terminal) y escribe el comando de abajo.', comando: 'python hola.py' },
      ],
      notas: [
        'Comprueba tu instalación en una terminal con: python --version (en Windows también funciona: py --version).',
        'También puedes usar PyCharm, Thonny o cualquier otro editor: el código del curso es Python estándar.',
      ],
    },
  },

  /* Aquí se agregarán los próximos cursos (copia el bloque de Python como guía). */
];
