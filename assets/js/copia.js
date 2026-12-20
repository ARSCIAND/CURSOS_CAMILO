/* copia.js — Descargar y subir el progreso en un archivo .md.
   El archivo tiene un resumen para leer y, al final, un bloque de datos (JSON).
   Al subirlo solo se lee el bloque de datos: es exacto y se puede validar. */

const Copia = {
  hayDatos() {
    return Object.keys(Plataforma.cursos).some(id => Progreso.empezado(id)) || Object.keys(Borradores.datos()).length > 0;
  },

  /** Texto completo del archivo .md */
  crear(ahora = new Date()) {
    const fecha = (d) => new Date(d).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
    const l = [`# Mi progreso en ${SITIO.nombre}`, '', `Guardado el ${fecha(ahora)}.`, '',
      `Para continuar en otro equipo, abre ${SITIO.nombre}, entra en **Subir progreso** y elige este archivo.`, ''];

    Object.values(Plataforma.cursos).filter(c => Progreso.empezado(c.id)).forEach((curso) => {
      const p = Plataforma.progreso(curso);
      const sig = Plataforma.continuar(curso);
      l.push(`## ${curso.titulo}`, '', `- **Avance:** ${p.hechos} de ${p.total} partes (${p.pct}%)`);
      const retos = Object.keys(Progreso.curso(curso.id).retos || {}).length;
      if (retos) l.push(`- **Ejercicios resueltos:** ${retos}`);
      if (p.pct < 100) l.push(`- **Continuar en:** ${sig.titulo} (nivel ${sig.nivel.titulo})`);
      l.push('');
      curso.niveles.forEach((n) => {
        l.push(`### ${n.titulo}`, '');
        n.items.forEach((i) => {
          const ex = Progreso.examen(curso.id, i.id);
          l.push(`- [${Progreso.completada(curso.id, i.id) ? 'x' : ' '}] ${i.titulo}${ex ? ` (mejor nota: ${ex.mejor}%)` : ''}`);
        });
        l.push('');
      });
    });

    const datos = { app: 'aula-codigo', formato: 2, fecha: ahora.toISOString(), progreso: Progreso.datos(), codigo: Borradores.datos(), fechasCodigo: Borradores.fechas() };
    l.push('---', '', '## Datos para la página', '',
      'No modifiques este bloque: es lo que se usa para recuperar tu avance y tu código.', '',
      '```json', JSON.stringify(datos, null, 1), '```', '');
    return l.join('\n');
  },

  descargar() {
    const hoy = new Date();
    const dia = [hoy.getFullYear(), hoy.getMonth() + 1, hoy.getDate()].map(n => String(n).padStart(2, '0')).join('-');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([this.crear(hoy)], { type: 'text/markdown;charset=utf-8' }));
    a.download = `mi-progreso-${dia}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },

  /** Datos del archivo, o un error si no es un progreso de esta página. */
  leer(texto) {
    const bloque = texto.match(/^```json\s*\n([\s\S]*?)\n```/m);
    let d = null;
    try { d = JSON.parse(bloque ? bloque[1] : texto); } catch { /* se informa abajo */ } // también acepta las copias .json de la v1.3
    const esObjeto = (v) => v && typeof v === 'object' && !Array.isArray(v);
    if (!esObjeto(d) || d.app !== 'aula-codigo' || !esObjeto(d.progreso)) throw new Error('El archivo no es un progreso de Aula Código');
    return d;
  },

  /**
   * Suma el archivo a lo que ya hay: nunca quita avance. Solo acepta clases que existen.
   * → { nuevas, curso, item } con la clase donde hay que continuar (o null)
   */
  restaurar(texto) {
    const d = this.leer(texto);
    const num = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
    const ahora = Date.now();
    let nuevas = 0, reciente = null, visto = -1;

    Object.values(Plataforma.cursos).forEach((curso) => {
      const de = Object.hasOwn(d.progreso, curso.id) && d.progreso[curso.id];
      if (!de || typeof de !== 'object') return;
      const a = Progreso.curso(curso.id);
      const hechas = curso.items.filter(i => de.completadas?.[i.id]).length;
      const tenia = curso.items.filter(i => a.completadas[i.id]).length;
      curso.items.forEach(({ id }) => {
        if (de.completadas?.[id] && !a.completadas[id]) { a.completadas[id] = num(de.completadas[id], ahora) || ahora; nuevas++; }
        const ex = de.examenes?.[id];
        if (ex && typeof ex === 'object') {
          const previo = a.examenes[id] || { mejor: 0, intentos: 0, ultimo: 0 };
          const masNuevo = num(ex.intentos, 9999) > previo.intentos;
          a.examenes[id] = {
            mejor: Math.max(previo.mejor, num(ex.mejor, 100)),
            intentos: Math.max(previo.intentos, num(ex.intentos, 9999)),
            ultimo: masNuevo ? num(ex.ultimo, 100) : previo.ultimo,
          };
        }
      });
      Object.entries(de.retos || {}).forEach(([clave, f]) => {
        if (curso.comprobables.has(clave) && !a.retos?.[clave]) (a.retos ||= {})[clave] = num(f, ahora) || ahora;
      });
      // Se continúa donde dice el archivo, salvo que aquí ya se haya avanzado más
      if (curso.porId.has(de.ultima) && (!a.ultima || hechas >= tenia)) a.ultima = de.ultima;
      a.visitado = Math.max(a.visitado || 0, num(de.visitado, ahora));
      if (Progreso.empezado(curso.id) && num(de.visitado, ahora) > visto) { visto = num(de.visitado, ahora); reciente = curso; }
    });
    Progreso.guardar();

    // Si un ejercicio cambió en los dos equipos, queda la versión más nueva
    const propios = Borradores.datos(), fechas = Borradores.fechas();
    Object.entries(d.codigo || {}).forEach(([id, v]) => {
      const f = num(d.fechasCodigo?.[id], ahora);
      if (typeof v === 'string' && v.length < 50000 && (!Object.hasOwn(propios, id) || f > (fechas[id] || 0))) Borradores.guardar(id, v, f);
    });
    return { nuevas, curso: reciente, item: reciente && Plataforma.continuar(reciente) };
  },
};
