/* reproductor.js — el "aula": temario lateral, contenido de la clase,
   índice de la clase, barra de navegación inferior y progreso. */

let _tocObserver = null;

function renderReproductor(curso, item) {
  document.body.classList.add('modo-aula');
  Progreso.visitar(curso.id, item.id);
  const prev = curso.items[item.indice - 1];
  const next = curso.items[item.indice + 1];

  $vista().innerHTML = `
  <div class="aula">
    <header class="aula-top">
      <button class="icono-btn aula-menu" type="button" data-accion="temario" aria-label="Mostrar el contenido del curso">${icono('list')}</button>
      <a class="aula-curso" href="#/curso/${curso.id}" title="Volver a la página del curso">
        ${icono('arrow-left')}
        ${portada(curso, 'portada--icono')}
        <span class="aula-curso-tit">${esc(curso.titulo)}</span>
      </a>
      <div class="aula-top-der">
        <span class="estado-motor" data-estado-motor></span>
        <div class="aula-prog" id="aulaProg"></div>
        <button class="icono-btn" type="button" data-accion="tema" aria-label="Cambiar tema"></button>
      </div>
      <span class="lectura" id="lectura" aria-hidden="true"></span>
    </header>

    <aside class="aula-lado" id="aulaLado" aria-label="Contenido del curso"></aside>
    <div class="aula-velo" data-accion="cerrar-temario"></div>

    <main class="aula-main">
      <article class="clase" id="clase">
        <header class="clase-cab">
          <nav class="migas migas--suave" aria-label="Ubicación">
            <span class="etq-nivel nivel--${item.nivel.indice}">Nivel ${esc(item.nivel.titulo)}</span>
            ${icono('chevron-right')}<span>Sección ${item.seccion.numero}: ${esc(item.seccion.titulo)}</span>
          </nav>
          <h1>${esc(item.titulo)}</h1>
          <div class="clase-datos">
            <span>${icono(TIPOS[item.tipo].icono)} ${TIPOS[item.tipo].nombre} ${item.indice + 1} de ${curso.items.length}</span>
            <span>${icono('clock')} ${formatoDuracion(item.minutos)}</span>
            ${item.ejemplos ? `<span>${icono('code')} ${plural(item.ejemplos, 'ejemplo', 'ejemplos')}</span>` : ''}
            ${item.retos ? `<span>${icono('target')} ${plural(item.retos, 'reto', 'retos')}</span>` : ''}
            ${item.preguntas ? `<span>${icono('quiz')} ${plural(item.preguntas, 'pregunta', 'preguntas')}</span>` : ''}
          </div>
        </header>
        <div class="clase-cuerpo" id="claseCuerpo"></div>
        <div id="claseFin"></div>
      </article>
      <nav class="clase-indice" id="claseIndice" aria-label="En esta clase"></nav>
    </main>

    <footer class="aula-pie">
      ${prev ? `<a class="btn btn--borde aula-ant" href="#/curso/${curso.id}/${prev.id}" title="${esc(prev.titulo)}">${icono('arrow-left')}<span>Anterior</span></a>` : '<span></span>'}
      <div class="aula-pie-centro"><span>${item.indice + 1} / ${curso.items.length}</span>${esc(item.titulo)}</div>
      <div id="aulaSig"></div>
    </footer>
  </div>`;

  const cuerpo = document.getElementById('claseCuerpo');
  if (item.tipo === 'examen') renderExamen(cuerpo, curso, item);
  else {
    if (item.tipo === 'proyecto') {
      cuerpo.insertAdjacentHTML('beforeend', `<div class="nota nota--info">${icono('rocket')}<div><strong>Proyecto integrador.</strong>
        Este proyecto se construye en tu computador: necesitas tener Python instalado. Al final encontrarás los enlaces para instalar las herramientas.</div></div>`);
    }
    renderBloques(cuerpo, item.datos.blocks || [], curso.lenguaje);
    insertarTemas(cuerpo, item);
  }

  pintarLado(curso, item);
  pintarProgresoAula(curso);
  pintarFinClase(curso, item);
  pintarBotonSiguiente(curso, item);
  construirIndice();
  document.querySelectorAll('[data-estado-motor]').forEach(pintarEstadoMotor);
  Tema.aplicar(Tema.actual());

  const aula = document.querySelector('.aula');
  aula.addEventListener('click', (e) => {
    const b = e.target.closest('[data-accion]');
    if (b) {
      const a = b.dataset.accion;
      if (a === 'temario') aula.classList.toggle('temario-abierto');
      else if (a === 'cerrar-temario') aula.classList.remove('temario-abierto');
      return;
    }
    const marcar = e.target.closest('[data-marcar]');
    if (marcar) {
      e.preventDefault();
      const id = marcar.dataset.marcar;
      const it = curso.porId.get(id);
      if (it.tipo === 'examen' && !Progreso.completada(curso.id, id)) {
        toast('Los exámenes se completan al aprobarlos con 70% o más.', 'info');
        return;
      }
      alternarCompletada(curso, it, item);
    }
  });
}

/* ---------- Contenido ---------- */

function renderBloques(cont, bloques, lenguaje) {
  let reto = 0;
  bloques.forEach((b) => {
    if (b.type === 'html') {
      const d = document.createElement('div');
      d.className = 'prosa';
      d.innerHTML = b.content;
      mejorarProsa(d);
      cont.appendChild(d);
    } else if (b.type === 'example') {
      cont.appendChild(crearEditor({ codigo: b.code, titulo: b.title || 'Ejemplo', tipo: 'ejemplo', lenguaje }));
    } else if (b.type === 'code') {
      cont.appendChild(crearCodigo(b.title, b.code, lenguaje));
    } else if (b.type === 'exercise') {
      cont.appendChild(crearReto(b, lenguaje, ++reto));
    }
  });
}

/** Ajusta el HTML de las lecciones al diseño nuevo sin tocar los archivos originales. */
function mejorarProsa(d) {
  d.querySelectorAll('table').forEach(t => {
    const w = document.createElement('div'); w.className = 'tabla-scroll';
    t.parentNode.insertBefore(w, t); w.appendChild(t);
  });
  d.querySelectorAll('.note').forEach(n => {
    const tipo = n.classList.contains('warn') ? 'aviso' : 'tip';
    n.className = 'nota nota--' + tipo;
    n.innerHTML = `${icono(tipo === 'aviso' ? 'alert' : 'bulb')}<div>${n.innerHTML.replace(/^\s*(💡|⚠️|📄|🧪|ℹ️)\s*/u, '')}</div>`;
  });
  d.querySelectorAll('.level-cards').forEach(x => { x.className = 'mini-tarjetas'; });
  d.querySelectorAll('.level-card').forEach(x => { x.className = 'mini-tarjeta'; });
  d.querySelectorAll('a.btn').forEach(a => { a.className = a.classList.contains('primary') ? 'btn btn--primario btn--sm' : 'btn btn--borde btn--sm'; });
  d.querySelectorAll('a[href^="http"]').forEach(a => { a.target = '_blank'; a.rel = 'noopener'; });
}

/* ---------- Tarjeta "Temas de esta clase" (01 · 02 · 03…) ---------- */

function insertarTemas(cuerpo, item) {
  const temas = [...cuerpo.querySelectorAll('.prosa h3')];
  if (temas.length < 2) return;
  const tarjeta = document.createElement('section');
  tarjeta.className = 'temas-clase';
  const practica = [];
  if (item.ejemplos) practica.push(plural(item.ejemplos, 'ejemplo ejecutable', 'ejemplos ejecutables'));
  if (item.retos) practica.push(plural(item.retos, 'reto práctico', 'retos prácticos'));
  tarjeta.innerHTML = `
    <div class="tc-cabeza"><span class="sobretitulo">${icono('target')} Temas de esta clase</span>
      ${practica.length ? `<span class="tc-practica">Practicarás con ${practica.join(' y ')}</span>` : ''}</div>
    <ol>${temas.map((h, i) => `<li><button type="button" data-tema="${i}"><span>${String(i + 1).padStart(2, '0')}</span>${esc(h.textContent.trim())}</button></li>`).join('')}</ol>`;
  tarjeta.addEventListener('click', (e) => {
    const b = e.target.closest('[data-tema]');
    if (b) temas[+b.dataset.tema].scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  cuerpo.prepend(tarjeta);
}

/* ---------- Índice "En esta clase" ---------- */

function construirIndice() {
  const nav = document.getElementById('claseIndice');
  const titulos = [...document.querySelectorAll('#claseCuerpo .prosa h2, #claseCuerpo .prosa h3, #claseCuerpo .reto-titulo, #claseCuerpo .examen-cab h2')];
  if (_tocObserver) _tocObserver.disconnect();
  if (titulos.length < 2) { nav.hidden = true; return; }
  titulos.forEach((h, i) => { h.id = 'parte-' + i; });
  nav.innerHTML = `<span class="ci-tit">En esta clase</span><ol>${titulos.map((h, i) =>
    `<li><button type="button" data-ir="${i}" class="${h.classList.contains('reto-titulo') ? 'es-reto' : ''}">${esc(h.textContent.trim())}</button></li>`).join('')}</ol>`;
  nav.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ir]');
    if (b) titulos[+b.dataset.ir].scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  _tocObserver = new IntersectionObserver((entradas) => {
    entradas.forEach(en => {
      if (en.isIntersecting) {
        nav.querySelectorAll('button').forEach(b => b.classList.toggle('activo', b.dataset.ir === en.target.id.split('-')[1]));
      }
    });
  }, { rootMargin: '-80px 0px -70% 0px' });
  titulos.forEach(h => _tocObserver.observe(h));
}

/* ---------- Temario lateral ---------- */

function pintarLado(curso, actual) {
  const lado = document.getElementById('aulaLado');
  if (!lado) return;
  const scroll = lado.querySelector('.lado-lista')?.scrollTop;
  const abiertas = new Set([...lado.querySelectorAll('details[open]')].map(d => d.dataset.sec));
  const pr = Plataforma.progreso(curso);
  lado.innerHTML = `
    <div class="lado-cab">
      <div><strong>Contenido del curso</strong><span>${pr.hechos} de ${pr.total} completadas</span></div>
      <button class="icono-btn lado-cerrar" type="button" data-accion="cerrar-temario" aria-label="Cerrar">${icono('x')}</button>
    </div>
    ${barra(pr.pct, 'barra--fina')}
    <div class="lado-lista">
      ${curso.niveles.map(n => `
        <div class="lado-nivel"><span class="etq-nivel nivel--${n.indice}">Nivel ${n.indice + 1}</span>${esc(n.titulo)}
          <span class="lado-nivel-pct">${Plataforma.progreso(curso, n.items).pct}%</span></div>
        ${n.secciones.map(s => {
          const p = Plataforma.progreso(curso, s.items);
          const abrir = s.items.includes(actual) || abiertas.has(String(s.numero));
          return `<details class="lado-sec" data-sec="${s.numero}" ${abrir ? 'open' : ''}>
            <summary><span class="ls-tit">Sección ${s.numero}: ${esc(s.titulo)}</span>
              <span class="ls-meta">${p.hechos}/${p.total} · ${formatoDuracion(s.minutos)}</span>${icono('chevron-down', 'ls-flecha')}</summary>
            ${s.items.map(it => {
              const hecho = Progreso.completada(curso.id, it.id);
              return `<div class="lado-item ${hecho ? 'hecho' : ''} ${it === actual ? 'actual' : ''}">
                <button type="button" class="lado-check" data-marcar="${it.id}"
                  aria-label="${hecho ? 'Desmarcar' : 'Marcar'} «${esc(it.titulo)}» como completada" title="${hecho ? 'Completada' : 'Marcar como completada'}">${icono('check')}</button>
                <a href="#/curso/${curso.id}/${it.id}" ${it === actual ? 'aria-current="page"' : ''}>
                  <span class="li-tit">${it.indice + 1}. ${esc(it.titulo)}</span>
                  <span class="li-meta">${icono(TIPOS[it.tipo].icono)} ${TIPOS[it.tipo].nombre} · ${formatoDuracion(it.minutos)}</span>
                </a></div>`;
            }).join('')}
          </details>`;
        }).join('')}`).join('')}
    </div>`;
  const lista = lado.querySelector('.lado-lista');
  if (scroll != null) lista.scrollTop = scroll;
  else {
    const act = lado.querySelector('.lado-item.actual');
    if (act) lista.scrollTop = act.offsetTop - lista.clientHeight / 3;
  }
}

function pintarProgresoAula(curso) {
  const el = document.getElementById('aulaProg');
  if (!el) return;
  const pr = Plataforma.progreso(curso);
  el.innerHTML = `${anillo(pr.pct, 38, 4)}<div class="aula-prog-txt"><strong>Tu progreso</strong><span>${pr.hechos} de ${pr.total} completadas</span></div>`;
}

/* ---------- Final de la clase ---------- */

function pintarFinClase(curso, item) {
  const fin = document.getElementById('claseFin');
  if (!fin) return;
  const next = curso.items[item.indice + 1];
  const hecho = Progreso.completada(curso.id, item.id);
  let estado = '';
  if (item.tipo === 'examen') {
    const ex = Progreso.examen(curso.id, item.id);
    estado = hecho
      ? `<div class="fin-estado es-ok">${icono('trophy')}<div><strong>¡Examen aprobado!</strong><span>Tu mejor resultado: ${ex.mejor}%</span></div></div>`
      : `<div class="fin-estado">${icono('quiz')}<div><strong>Aprueba el examen para completar el nivel</strong><span>Necesitas 70% o más.${ex ? ` Tu mejor resultado: ${ex.mejor}%.` : ''}</span></div></div>`;
  } else {
    estado = hecho
      ? `<div class="fin-estado es-ok">${icono('check')}<div><strong>Clase completada</strong><span>¡Buen trabajo! Sigue así.</span></div>
          <button class="btn btn--suave btn--sm" type="button" data-marcar="${item.id}">Desmarcar</button></div>`
      : `<div class="fin-estado">${icono('target')}<div><strong>¿Terminaste esta clase?</strong><span>Márcala como completada para llevar tu progreso.</span></div>
          <button class="btn btn--exito btn--sm" type="button" data-marcar="${item.id}">${icono('check')} Marcar como completada</button></div>`;
  }
  fin.innerHTML = `<div class="clase-fin">${estado}
    ${next ? `<a class="siguiente-tarjeta" href="#/curso/${curso.id}/${next.id}">
        <span class="st-etq">A continuación</span>
        <span class="st-ico tipo--${next.tipo}">${icono(TIPOS[next.tipo].icono)}</span>
        <span class="st-txt"><strong>${esc(next.titulo)}</strong><span>${TIPOS[next.tipo].nombre} · ${formatoDuracion(next.minutos)} · Sección ${next.seccion.numero}: ${esc(next.seccion.titulo)}</span></span>
        ${icono('arrow-right', 'st-flecha')}</a>`
      : `<a class="siguiente-tarjeta" href="#/curso/${curso.id}"><span class="st-ico">${icono('grad')}</span>
        <span class="st-txt"><strong>Has llegado al final del curso</strong><span>Vuelve a la página del curso para ver tu progreso.</span></span>${icono('arrow-right', 'st-flecha')}</a>`}
  </div>`;
}

function pintarBotonSiguiente(curso, item) {
  const cont = document.getElementById('aulaSig');
  if (!cont) return;
  const next = curso.items[item.indice + 1];
  const hecho = Progreso.completada(curso.id, item.id);
  const destino = next ? `#/curso/${curso.id}/${next.id}` : `#/curso/${curso.id}`;
  const completar = item.tipo !== 'examen' && !hecho;
  cont.innerHTML = `<a class="btn btn--primario aula-sig" href="${destino}" ${completar ? 'data-completar' : ''}>
    <span>${completar ? (next ? 'Completar y continuar' : 'Completar curso') : (next ? 'Siguiente' : 'Ir al curso')}</span>${icono('arrow-right')}</a>`;
  const a = cont.querySelector('[data-completar]');
  if (a) a.addEventListener('click', () => {
    const antes = estadoLogros(curso, item);
    Progreso.marcar(curso.id, item.id, true);
    celebrar(curso, item, antes);
  });
}

/* ---------- Completar / logros ---------- */

function estadoLogros(curso, item) {
  return {
    nivel: Plataforma.progreso(curso, item.nivel.items).pct === 100,
    curso: Plataforma.progreso(curso).pct === 100,
  };
}

function celebrar(curso, item, antes) {
  const ahora = estadoLogros(curso, item);
  if (ahora.curso && !antes.curso) {
    confeti();
    toast(`<strong>¡Felicitaciones! Terminaste el curso completo.</strong><br>${esc(curso.titulo)}`, 'logro', 6000);
    return true;
  }
  if (ahora.nivel && !antes.nivel) {
    confeti();
    toast(`<strong>¡Completaste el nivel ${esc(item.nivel.titulo)}!</strong><br>Sigue avanzando, vas muy bien.`, 'logro', 5000);
    return true;
  }
  if (Progreso.completada(curso.id, item.id)) {
    toast(`<strong>${item.tipo === 'examen' ? 'Examen aprobado' : 'Clase completada'}</strong> · ${esc(item.titulo)}`, 'ok', 2200);
  }
  return false;
}

function alternarCompletada(curso, it, actual) {
  const antes = estadoLogros(curso, it);
  const nuevo = !Progreso.completada(curso.id, it.id);
  Progreso.marcar(curso.id, it.id, nuevo);
  if (nuevo) celebrar(curso, it, antes);
  refrescarAula(curso, actual);
}

function refrescarAula(curso, actual) {
  pintarLado(curso, actual);
  pintarProgresoAula(curso);
  pintarFinClase(curso, actual);
  pintarBotonSiguiente(curso, actual);
}
