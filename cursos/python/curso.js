/* =====================================================================
   cursos/python/curso.js — Estructura del curso de Python
   ---------------------------------------------------------------------
   El contenido (lecciones, exámenes y proyecto) vive en los otros archivos
   de esta carpeta. Aquí solo se ORGANIZA: niveles → secciones → clases.
   Para reordenar el curso o mover una clase de sección, edita esta lista.
   Cada elemento de "items" es el id de una lección / examen / proyecto,
   o un objeto { id, titulo } si quieres mostrarlo con otro título.
   ===================================================================== */

Plataforma.registrarContenido('python', {
  lecciones: [...BASICO_LESSONS, ...INTERMEDIO_LESSONS, ...AVANZADO_LESSONS],
  examenes: EXAMS,
  proyectos: [FINAL_PAGE],
  comprobaciones: COMPROBACIONES,

  niveles: [
    {
      id: 'basico',
      titulo: 'Básico',
      descripcion: 'Los fundamentos: escribe tus primeros programas, toma decisiones, repite tareas y organiza datos.',
      secciones: [
        { titulo: 'Primeros pasos', items: ['b1-intro', 'b2-variables', 'b3-operadores', 'b4-io'] },
        { titulo: 'Control de flujo', items: ['b5-condicionales', 'b6-bucles'] },
        { titulo: 'Estructuras de datos', items: ['b7-listas', 'b8-tuplas-sets', 'b9-diccionarios', 'b10-strings'] },
        { titulo: 'Funciones y errores', items: ['b11-funciones', 'b12-errores'] },
        { titulo: 'Evaluación del nivel', items: [{ id: 'examen-basico', titulo: 'Examen del nivel Básico' }] },
      ],
    },
    {
      id: 'intermedio',
      titulo: 'Intermedio',
      descripcion: 'Escribe código más expresivo y organizado: funciones avanzadas, objetos, archivos y herramientas idiomáticas.',
      secciones: [
        { titulo: 'Funciones y módulos', items: ['i1-funciones-avanzadas', 'i2-comprensiones', 'i3-modulos'] },
        { titulo: 'Programación orientada a objetos', items: ['i4-poo-basico', 'i5-herencia'] },
        { titulo: 'Archivos y excepciones', items: ['i6-archivos', 'i7-excepciones-avanzado'] },
        { titulo: 'Python idiomático', items: ['i8-iteradores-generadores', 'i9-decoradores', 'i10-regex'] },
        { titulo: 'Evaluación del nivel', items: [{ id: 'examen-intermedio', titulo: 'Examen del nivel Intermedio' }] },
      ],
    },
    {
      id: 'avanzado',
      titulo: 'Avanzado',
      descripcion: 'Técnicas profesionales: programación funcional, concurrencia, testing, bases de datos, APIs y algoritmos.',
      secciones: [
        { titulo: 'Técnicas avanzadas', items: ['a1-funcional', 'a2-context-managers', 'a3-concurrencia', 'a4-introspeccion'] },
        { titulo: 'Calidad, datos y APIs', items: ['a5-testing', 'a6-sqlite', 'a7-apis-web'] },
        { titulo: 'Algoritmos y buenas prácticas', items: ['a8-algoritmos-1', 'a9-algoritmos-2', 'a10-buenas-practicas'] },
        { titulo: 'Evaluación del nivel', items: [{ id: 'examen-avanzado', titulo: 'Examen del nivel Avanzado' }] },
      ],
    },
    {
      id: 'proyecto',
      titulo: 'Proyecto final',
      descripcion: 'Integra todo lo aprendido construyendo una API REST completa con FastAPI, con base de datos y despliegue.',
      secciones: [
        { titulo: 'Proyecto integrador', items: [{ id: 'proyecto-final', titulo: 'Proyecto CRUD con FastAPI' }] },
      ],
    },
  ],
});
