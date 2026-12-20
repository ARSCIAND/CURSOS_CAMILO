/* =====================================================================
   PLANTILLA PARA UN CURSO NUEVO  (esta carpeta no se carga en la página)
   ---------------------------------------------------------------------
   1. Copia esta carpeta como cursos/<id-del-curso>/  (ej. cursos/java/)
   2. Escribe el contenido aquí abajo (o en varios archivos).
   3. Agrega el curso a cursos/catalogo.js con estado 'disponible' y, en
      "archivos", la ruta de este archivo: 'cursos/java/curso.js'.

   IMPORTANTE: no declares variables globales con nombres genéricos
   (const BASICO_LESSONS…), porque chocarían con las de otros cursos.
   Pon el contenido directamente dentro de registrarContenido, como aquí.

   Tipos de bloque disponibles dentro de "blocks":
     { type: 'html',     content: `<p>Texto con <strong>HTML</strong></p><h3>Subtema</h3>` }
     { type: 'example',  title: 'Título', code: `código ejecutable` }
     { type: 'code',     title: 'Título', code: `código de solo lectura` }
     { type: 'exercise', title: 'Ejercicio 1: Nombre', description: '…', starter: `…`, solution: `…` }
                                  (botón Comprobar y pistas: ver cursos/python/comprobaciones.js)
   Dentro de 'html' puedes usar: <div class="note tip">…</div>, <div class="note warn">…</div>
   y tablas <table class="info-table">.

   Los ejemplos solo se pueden EJECUTAR en lenguajes con motor en el
   navegador (hoy: Python). Para otros lenguajes usa bloques 'code' y
   explica en "enLocal" (catalogo.js) cómo ejecutarlos en VS Code u otro IDE.
   ===================================================================== */

Plataforma.registrarContenido('id-del-curso', {
  lecciones: [
    {
      id: 'n1-introduccion',
      title: 'Introducción',
      blocks: [
        { type: 'html', content: `<p>Bienvenido al curso.</p><h3>Primer tema</h3><p>…</p><h3>Segundo tema</h3><p>…</p>` },
        { type: 'code', title: 'Hola mundo', code: `// tu código aquí` },
        { type: 'exercise', title: 'Ejercicio 1: Tu primer programa',
          description: 'Escribe un programa que…', starter: `// empieza aquí`, solution: `// una posible solución` },
      ],
    },
  ],

  examenes: [
    {
      id: 'examen-nivel-1',
      title: 'Examen del nivel 1',
      intro: 'Comprueba lo aprendido. Necesitas 70% para aprobar.',
      questions: [
        { question: '¿Pregunta?', options: ['Opción A', 'Opción B', 'Opción C', 'Opción D'], correct: 1,
          explanation: 'Por qué la B es la correcta.' },
        // Si la pregunta incluye código, ponlo después de un salto de línea:
        // { question: '¿Qué imprime este código?\nfor i in range(3):\n    print(i)', ... }
      ],
      practical: [ /* ejercicios opcionales, mismo formato que 'exercise' */ ],
    },
  ],

  proyectos: [ /* { id: 'proyecto-final', title: 'Proyecto final', blocks: [ … ] } */ ],

  niveles: [
    {
      id: 'basico',
      titulo: 'Básico',
      descripcion: 'Qué aprenderá el estudiante en este nivel.',
      secciones: [
        { titulo: 'Primeros pasos', items: ['n1-introduccion'] },
        { titulo: 'Evaluación del nivel', items: [{ id: 'examen-nivel-1', titulo: 'Examen del nivel Básico' }] },
      ],
    },
  ],
});
