/* plataforma.js — registro de cursos: carga el contenido de cada curso del
   catálogo, arma su estructura (niveles → secciones → clases) y calcula
   duración, estadísticas y progreso. */

const Plataforma = {
  cursos: {},     // id → curso armado (solo los disponibles y ya cargados)
  _cargas: {},

  meta(id) { return CATALOGO.find(c => c.id === id) || null; },

  cargarCurso(id) {
    if (this.cursos[id]) return Promise.resolve(this.cursos[id]);
    const meta = this.meta(id);
    if (!meta || meta.estado !== 'disponible') return Promise.resolve(null);
    if (!this._cargas[id]) {
      this._cargas[id] = (async () => {
        await Promise.all((meta.archivos || []).map(src => cargarScript(src + '?v=' + VERSION)));
        if (!this.cursos[id]) throw new Error(`El curso "${id}" no llamó a Plataforma.registrarContenido()`);
        return this.cursos[id];
      })().catch((e) => { delete this._cargas[id]; throw e; }); // permite reintentar
    }
    return this._cargas[id];
  },

  cargarDisponibles() {
    return Promise.all(CATALOGO.filter(c => c.estado === 'disponible')
      .map(c => this.cargarCurso(c.id).catch(err => { console.error(err); return null; })));
  },

  /**
   * Lo llama el archivo curso.js de cada curso.
   * contenido = { lecciones:[], examenes:[], proyectos:[], niveles:[{id,titulo,descripcion,secciones:[{titulo,items:[]}]}] }
   */
  registrarContenido(id, contenido) {
    const meta = this.meta(id);
    if (!meta) { console.error(`Curso "${id}" no está en catalogo.js`); return; }
    const fuentes = new Map();
    (contenido.lecciones || []).forEach(d => fuentes.set(d.id, { tipo: 'leccion', datos: d }));
    (contenido.examenes || []).forEach(d => fuentes.set(d.id, { tipo: 'examen', datos: d }));
    (contenido.proyectos || []).forEach(d => fuentes.set(d.id, { tipo: 'proyecto', datos: d }));

    // Comprobaciones y pistas: "<clase>/reto-<n>" → { pistas, casos }
    const retos = new Set(Object.keys(contenido.comprobaciones || {}));
    fuentes.forEach(({ datos }, item) => {
      [...(datos.blocks || []).filter(b => b.type === 'exercise'), ...(datos.practical || [])].forEach((ej, i) => {
        const clave = `${item}/reto-${i + 1}`;
        if (retos.delete(clave)) Object.assign(ej, contenido.comprobaciones[clave]);
      });
    });
    retos.forEach(c => console.warn(`[${id}] Comprobación sin ejercicio: "${c}"`));

    const items = [];
    let numSeccion = 0;
    const niveles = contenido.niveles.map((n, ni) => {
      const nivel = { id: n.id, titulo: n.titulo, descripcion: n.descripcion || '', indice: ni, secciones: [] };
      nivel.secciones = n.secciones.map((s) => {
        const seccion = { titulo: s.titulo, numero: ++numSeccion, nivel, items: [] };
        s.items.forEach((ref) => {
          const r = typeof ref === 'string' ? { id: ref } : ref;
          const f = fuentes.get(r.id);
          if (!f) { console.warn(`[${id}] No existe el contenido "${r.id}"`); return; }
          const item = {
            id: r.id, tipo: f.tipo, datos: f.datos,
            titulo: r.titulo || limpiarTitulo(f.datos.title),
            nivel, seccion, indice: items.length,
            ...contarBloques(f.tipo, f.datos),
          };
          item.minutos = estimarMinutos(item);
          seccion.items.push(item);
          items.push(item);
        });
        seccion.minutos = seccion.items.reduce((a, i) => a + i.minutos, 0);
        return seccion;
      });
      nivel.items = nivel.secciones.flatMap(s => s.items);
      nivel.minutos = nivel.items.reduce((a, i) => a + i.minutos, 0);
      return nivel;
    });

    const curso = {
      ...meta,
      niveles, items,
      porId: new Map(items.map(i => [i.id, i])),
      secciones: niveles.flatMap(n => n.secciones),
      minutos: items.reduce((a, i) => a + i.minutos, 0),
      totalLecciones: items.filter(i => i.tipo === 'leccion').length,
      totalExamenes: items.filter(i => i.tipo === 'examen').length,
      totalProyectos: items.filter(i => i.tipo === 'proyecto').length,
      totalEjemplos: items.reduce((a, i) => a + i.ejemplos, 0),
      totalRetos: items.reduce((a, i) => a + i.retos, 0),
      comprobables: new Set(Object.keys(contenido.comprobaciones || {})),
    };
    this.cursos[id] = curso;
  },

  progreso(curso, lista = curso.items) {
    const hechos = lista.filter(i => Progreso.completada(curso.id, i.id)).length;
    const total = lista.length;
    return { hechos, total, pct: total ? Math.round((hechos / total) * 100) : 0 };
  },

  /** La clase con la que el estudiante debería continuar. */
  continuar(curso) {
    const p = Progreso.curso(curso.id);
    const ult = p.ultima && curso.porId.get(p.ultima);
    const pendiente = (i) => !Progreso.completada(curso.id, i.id);
    if (ult && pendiente(ult)) return ult;
    const desde = ult ? ult.indice : 0;
    return curso.items.slice(desde).find(pendiente) || curso.items.find(pendiente) || curso.items[0];
  },

  /** Busca un id de clase en cualquier curso cargado (para enlaces antiguos tipo #b1-intro). */
  buscarItem(itemId) {
    for (const c of Object.values(this.cursos)) if (c.porId.has(itemId)) return c.porId.get(itemId);
    return null;
  },
};

function contarBloques(tipo, d) {
  if (tipo === 'examen') return { ejemplos: 0, retos: (d.practical || []).length, preguntas: (d.questions || []).length };
  let ejemplos = 0, retos = 0, palabras = 0, codigos = 0;
  (d.blocks || []).forEach(b => {
    if (b.type === 'example') ejemplos++;
    else if (b.type === 'exercise') retos++;
    else if (b.type === 'code') codigos++;
    else if (b.type === 'html') palabras += b.content.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  });
  return { ejemplos, retos, palabras, codigos, preguntas: 0 };
}

function estimarMinutos(item) {
  if (item.tipo === 'examen') return Math.max(10, item.preguntas + item.retos * 8);
  return Math.max(5, Math.round(item.palabras / 130 + item.ejemplos * 2 + item.retos * 6 + item.codigos * 1.5));
}

const TIPOS = {
  leccion: { nombre: 'Clase', icono: 'play' },
  examen: { nombre: 'Examen', icono: 'quiz' },
  proyecto: { nombre: 'Proyecto', icono: 'rocket' },
};
