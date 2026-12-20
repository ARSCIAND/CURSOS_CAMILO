/* app.js — arranque, enrutado por hash, cabecera (menú, buscador, tema). */

/* Rutas:
   #/                         Inicio
   #/cursos                   Catálogo
   #/curso/<curso>            Página del curso
   #/curso/<curso>/<clase>    Aula (clase, examen o proyecto)
   #/playground               Consola libre
   #/mi-aprendizaje           Progreso del estudiante
   #/subir-progreso           Igual, directo al apartado para subir el archivo
   #<clase>                   Enlaces antiguos (p. ej. #b1-intro) → se redirigen */

async function enrutar() {
  let h = location.hash.slice(1);
  try { h = decodeURIComponent(h); } catch { /* enlace mal escrito: terminará en 404 */ }

  if (!h.startsWith('/')) {
    if (!h || h === 'home' || h === 'inicio') return mostrar(['']);
    if (h === 'playground') return location.replace('#/playground');
    const it = Plataforma.buscarItem(h);
    return location.replace(it ? `#/curso/${it.nivel && Object.values(Plataforma.cursos).find(c => c.porId.get(h) === it).id}/${h}` : '#/');
  }
  return mostrar(h.split('/').filter(Boolean));
}

let _visita = 0;

async function mostrar(partes) {
  const visita = ++_visita;
  Motor.detener(); // un programa no debe seguir corriendo al cambiar de página
  document.body.classList.remove('modo-aula');
  cerrarMenus();
  const [ruta, a, b] = partes;
  let seccionNav = '';

  if (!ruta) { renderInicio(); seccionNav = 'inicio'; }
  else if (ruta === 'cursos') { renderCatalogo(); seccionNav = 'cursos'; }
  else if (ruta === 'playground') { renderPlayground(); seccionNav = 'playground'; }
  else if (ruta === 'mi-aprendizaje' || ruta === 'subir-progreso') { renderMiAprendizaje(); seccionNav = 'mi-aprendizaje'; }
  else if (ruta === 'curso') {
    seccionNav = 'cursos';
    const meta = Plataforma.meta(a);
    if (!meta) render404();
    else if (meta.estado !== 'disponible') renderCursoProximo(meta);
    else {
      let curso;
      try { curso = await Plataforma.cargarCurso(meta.id); }
      catch (e) { console.error(e); if (visita === _visita) renderErrorCarga(); return; }
      if (visita !== _visita) return; // ya se abrió otra página mientras cargaba
      const item = b && curso.porId.get(b);
      if (b && !item) render404();
      else if (item) renderReproductor(curso, item);
      else renderCurso(curso);
    }
  } else render404();

  document.querySelectorAll('.nav-principal a').forEach(x => {
    x.classList.toggle('activo', x.dataset.nav === seccionNav);
    if (x.dataset.nav === seccionNav) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current');
  });
  actualizarTitulo(partes);
  window.scrollTo({ top: 0, behavior: 'instant' });
  // Lectores de pantalla y teclado: el foco pasa al título de la página nueva
  const h1 = visita > 1 && document.querySelector('#vista h1');
  if (h1) { h1.tabIndex = -1; h1.focus({ preventScroll: true }); }
  if (ruta === 'subir-progreso') {
    const s = document.querySelector('#subirProgreso h3');
    s.scrollIntoView({ block: 'center', behavior: 'instant' });
    s.focus({ preventScroll: true });
  }
}

function actualizarTitulo([ruta, a, b]) {
  let t = '';
  if (ruta === 'cursos') t = 'Cursos';
  else if (ruta === 'playground') t = 'Playground';
  else if (ruta === 'mi-aprendizaje') t = 'Mi aprendizaje';
  else if (ruta === 'subir-progreso') t = 'Subir progreso';
  else if (ruta === 'curso') {
    const c = Plataforma.cursos[a] || Plataforma.meta(a);
    const it = c && c.porId && b && c.porId.get(b);
    t = it ? `${it.titulo} · ${c.titulo}` : (c ? c.titulo : '');
  }
  document.title = t ? `${t} — ${SITIO.nombre}` : `${SITIO.nombre} — Cursos de programación`;
}

/* ---------- Cabecera ---------- */

function cerrarMenus() {
  document.getElementById('sitioHeader')?.classList.remove('menu-abierto');
  document.querySelector('[data-accion="menu"]')?.setAttribute('aria-expanded', 'false');
  const r = document.getElementById('resultadosBusqueda');
  if (r) r.hidden = true;
}

function iniciarCabecera() {
  document.querySelectorAll('[data-nombre-sitio]').forEach(el => { el.textContent = SITIO.nombre; });
  document.querySelectorAll('[data-lema-sitio]').forEach(el => { el.textContent = SITIO.lema; });
  document.querySelectorAll('[data-anio]').forEach(el => { el.textContent = new Date().getFullYear(); });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-accion]');
    if (b && b.dataset.accion === 'tema') Tema.alternar();
    if (b && b.dataset.accion === 'menu') b.setAttribute('aria-expanded', document.getElementById('sitioHeader').classList.toggle('menu-abierto'));
    if (b && b.dataset.accion === 'saltar') { const v = document.getElementById('vista'); v.focus(); v.scrollIntoView(); }
    if (!e.target.closest('.buscador')) { const r = document.getElementById('resultadosBusqueda'); if (r) r.hidden = true; }
  });

  const header = document.getElementById('sitioHeader');
  const sombra = () => header.classList.toggle('con-sombra', window.scrollY > 8);
  window.addEventListener('scroll', sombra, { passive: true });
  // Barra de lectura del aula: qué parte de la clase se ha recorrido
  window.addEventListener('scroll', () => {
    const total = document.documentElement.scrollHeight - window.innerHeight;
    document.getElementById('lectura')?.style.setProperty('--leido', total > 0 ? Math.min(1, window.scrollY / total) : 0);
  }, { passive: true });

  iniciarBuscador();
}

/* ---------- Buscador global ---------- */

function buscar(termino) {
  const t = normalizar(termino.trim());
  if (t.length < 2) return [];
  const res = [];
  CATALOGO.forEach(m => {
    if (normalizar([m.titulo, m.categoria, ...(m.etiquetas || [])].join(' ')).includes(t)) {
      res.push({ tipo: 'curso', titulo: m.titulo, sub: m.estado === 'disponible' ? m.categoria : 'Próximamente', href: `#/curso/${m.id}`, meta: m });
    }
  });
  Object.values(Plataforma.cursos).forEach(c => c.items.forEach(it => {
    if (normalizar(it.titulo + ' ' + it.seccion.titulo).includes(t)) {
      res.push({ tipo: it.tipo, titulo: it.titulo, sub: `${c.titulo.split(':')[0]} · Nivel ${it.nivel.titulo} · ${it.seccion.titulo}`, href: `#/curso/${c.id}/${it.id}` });
    }
  }));
  return res.slice(0, 9);
}

function iniciarBuscador() {
  const input = document.getElementById('buscadorGlobal');
  const caja = document.getElementById('resultadosBusqueda');
  if (!input) return;
  let sel = -1;

  const pintar = () => {
    const r = buscar(input.value);
    sel = -1;
    if (input.value.trim().length < 2) { caja.hidden = true; return; }
    caja.hidden = false;
    caja.innerHTML = r.length
      ? r.map((x, i) => `<a class="res" href="${x.href}" data-i="${i}">
          ${x.tipo === 'curso' ? portada(x.meta, 'portada--icono') : `<span class="res-ico tipo--${x.tipo}">${icono(TIPOS[x.tipo].icono)}</span>`}
          <span><strong>${esc(x.titulo)}</strong><small>${esc(x.sub)}</small></span></a>`).join('')
      : `<div class="res-vacio">Sin resultados para “${esc(input.value.trim())}”</div>`;
  };

  input.addEventListener('input', pintar);
  input.addEventListener('focus', pintar);
  input.addEventListener('keydown', (e) => {
    const enlaces = [...caja.querySelectorAll('a.res')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!enlaces.length) return;
      sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + enlaces.length) % enlaces.length;
      enlaces.forEach((a, i) => a.classList.toggle('sel', i === sel));
    } else if (e.key === 'Enter') {
      const a = enlaces[sel >= 0 ? sel : 0];
      if (a) { location.hash = a.getAttribute('href'); input.value = ''; input.blur(); caja.hidden = true; }
    } else if (e.key === 'Escape') { input.blur(); caja.hidden = true; }
  });
  caja.addEventListener('click', () => { input.value = ''; caja.hidden = true; });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { cerrarMenus(); document.querySelector('.aula')?.classList.remove('temario-abierto'); }
    if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName) && !document.body.classList.contains('modo-aula')) {
      e.preventDefault(); input.focus();
    }
  });
}

/* ---------- Arranque ---------- */

window.addEventListener('hashchange', enrutar);
window.addEventListener('DOMContentLoaded', async () => {
  Tema.aplicar(Tema.actual());
  iniciarCabecera();
  await Plataforma.cargarDisponibles();
  document.body.classList.remove('cargando');
  enrutar();
});
