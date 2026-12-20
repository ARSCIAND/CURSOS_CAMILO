/* utilidades.js — piezas compartidas: iconos, resaltado de código, progreso,
   tema claro/oscuro, notificaciones y pequeñas animaciones. */

const VERSION = '1.3.0';  // súbelo al publicar cambios (evita que el navegador use archivos viejos)

/* ---------- Texto ---------- */
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Quita emojis/números iniciales: "📝 Examen: X" → "Examen: X", "3. Operadores" → "Operadores" */
function limpiarTitulo(t) {
  return String(t || '').replace(/^[^\p{L}\p{N}¿¡]+/u, '').replace(/^\d+\.\s*/, '').trim();
}

function normalizar(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function formatoDuracion(min) {
  min = Math.round(min);
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

function plural(n, uno, varios) { return `${n} ${n === 1 ? uno : varios}`; }

/* ---------- Iconos (SVG en línea, sin dependencias) ---------- */
const ICONOS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  book: '<path d="M3 5.5h6a3 3 0 0 1 3 3V20a2.5 2.5 0 0 0-2.5-2.5H3zM21 5.5h-6a3 3 0 0 0-3 3V20a2.5 2.5 0 0 1 2.5-2.5H21z"/>',
  code: '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-right': '<path d="m9 6 6 6-6 6"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.5 13.5A8.5 8.5 0 1 1 10.5 3.5a6.5 6.5 0 0 0 10 10z"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  quiz: '<rect x="5" y="3.5" width="14" height="18" rx="2"/><path d="M9 3.5V2.5h6v1M8.5 9.5l1.5 1.5 3-3M8.5 15.5h7"/>',
  flask: '<path d="M9 3h6M10 3v6l-5.6 9.4A2 2 0 0 0 6.1 21h11.8a2 2 0 0 0 1.7-2.6L14 9V3"/><path d="M7.5 15h9"/>',
  rocket: '<path d="M12 15l-3-3c1.3-4.6 4.6-8 10-9 0 0 .3 6.2-7 12z"/><path d="M9 12l-3.5.5L4 15l4 1M12 15l-.5 3.5L9 20l-1-4"/><circle cx="15" cy="8.5" r="1.4"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
  reset: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
  home: '<path d="M3 11 12 4l9 7M5.5 9.5V20h13V9.5"/>',
  chart: '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
  terminal: '<path d="m5 8 4 4-4 4M12 17h7"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  grad: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.4 1 1.1 1 1.8V16h5v-.3c0-.7.4-1.4 1-1.8A6 6 0 0 0 12 3z"/>',
};

function icono(nombre, clase = '') {
  return `<svg class="ico ${clase}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ` +
    `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[nombre] || ''}</svg>`;
}

/* ---------- Resaltado de sintaxis (Python) ---------- */
const PY_KW = new Set(('and as assert async await break class continue def del elif else except finally for from ' +
  'global if import in is lambda nonlocal not or pass raise return try while with yield match case').split(' '));
const PY_CONST = new Set(['True', 'False', 'None']);
const PY_BI = new Set(('print len range input int float str bool list dict set tuple type isinstance enumerate zip ' +
  'map filter sum min max abs round sorted reversed open super object any all iter next format repr hasattr ' +
  'getattr setattr id dir vars staticmethod classmethod property frozenset bytes chr ord divmod pow hash callable ' +
  'Exception ValueError TypeError KeyError IndexError ZeroDivisionError AttributeError NameError RuntimeError ' +
  'FileNotFoundError StopIteration NotImplementedError ImportError OSError ArithmeticError LookupError').split(' '));
const PY_RE = /(#[^\n]*)|((?:\b[rRbBuUfF]{1,2})?(?:"""[\s\S]*?(?:"""|$)|'''[\s\S]*?(?:'''|$)|"(?:\\.|[^"\\\n])*"?|'(?:\\.|[^'\\\n])*'?))|(@[A-Za-z_][\w.]*)|(\b\d[\d_]*(?:\.\d*)?(?:[eE][+-]?\d+)?j?\b)|([A-Za-z_]\w*)/g;

function resaltar(codigo, lenguaje = 'python') {
  codigo = String(codigo ?? '');
  if (lenguaje !== 'python') return esc(codigo);
  let out = '', ultimo = 0, m, previo = '';
  PY_RE.lastIndex = 0;
  while ((m = PY_RE.exec(codigo))) {
    if (!m[0]) { PY_RE.lastIndex++; continue; }
    out += esc(codigo.slice(ultimo, m.index));
    const t = m[0];
    let cls = '';
    if (m[1]) cls = 'c';
    else if (m[2]) cls = 's';
    else if (m[3]) cls = 'd';
    else if (m[4]) cls = 'n';
    else {
      if (PY_KW.has(t)) cls = 'k';
      else if (PY_CONST.has(t)) cls = 'n';
      else if (previo === 'def') cls = 'f';
      else if (previo === 'class') cls = 'y';
      else if (t === 'self' || t === 'cls') cls = 'v';
      else if (PY_BI.has(t)) cls = 'b';
      else if (/^\s*\(/.test(codigo.slice(m.index + t.length, m.index + t.length + 3))) cls = 'f';
    }
    previo = m[5] ? t : '';
    out += cls ? `<span class="t-${cls}">${esc(t)}</span>` : esc(t);
    ultimo = m.index + t.length;
  }
  return out + esc(codigo.slice(ultimo));
}

/* ---------- Carga de scripts ---------- */
function cargarScript(src) {
  return new Promise((ok, falla) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false; // se descargan a la vez, pero se ejecutan en orden
    s.onload = ok;
    s.onerror = () => { s.remove(); falla(new Error('No se pudo cargar ' + src)); };
    document.head.appendChild(s);
  });
}

/* ---------- Progreso del estudiante (se guarda en este navegador) ---------- */
const Progreso = {
  clave: 'aula.progreso.v1',
  _d: null,
  datos() {
    if (!this._d) {
      try { this._d = JSON.parse(localStorage.getItem(this.clave)); } catch { /* dato dañado */ }
      if (!this._d || typeof this._d !== 'object' || Array.isArray(this._d)) this._d = {};
    }
    return this._d;
  },
  guardar() { try { localStorage.setItem(this.clave, JSON.stringify(this._d)); } catch { /* sin almacenamiento */ } },
  curso(id) {
    const d = this.datos();
    if (!d[id]) d[id] = { completadas: {}, examenes: {}, ultima: null, visitado: null };
    return d[id];
  },
  completada(curso, item) { return !!this.curso(curso).completadas[item]; },
  marcar(curso, item, valor = true) {
    const c = this.curso(curso);
    if (valor) c.completadas[item] = Date.now(); else delete c.completadas[item];
    this.guardar();
  },
  visitar(curso, item) {
    const c = this.curso(curso);
    c.ultima = item; c.visitado = Date.now();
    this.guardar();
  },
  registrarExamen(curso, item, pct) {
    const c = this.curso(curso);
    const e = c.examenes[item] || (c.examenes[item] = { mejor: 0, intentos: 0 });
    e.intentos++; e.mejor = Math.max(e.mejor, pct); e.ultimo = pct;
    if (pct >= 70) c.completadas[item] = c.completadas[item] || Date.now();
    this.guardar();
    return e;
  },
  examen(curso, item) { return this.curso(curso).examenes[item] || null; },
  reiniciar(curso) { delete this.datos()[curso]; this.guardar(); },
  empezado(curso) {
    const c = this.datos()[curso];
    return !!(c && (c.ultima || Object.keys(c.completadas).length));
  },
};

/* ---------- Tema claro / oscuro ---------- */
// Si el estudiante avanza en otra pestaña, esta vuelve a leer los datos antes de guardar
window.addEventListener('storage', (e) => { if (e.key === Progreso.clave || e.key === null) Progreso._d = null; });

/* ---------- Copia de seguridad (progreso + código del estudiante) ---------- */
const Copia = {
  descargar() {
    const datos = { app: 'aula-codigo', formato: 1, fecha: new Date().toISOString(), progreso: Progreso.datos(), codigo: Borradores.datos() };
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' }));
    a.download = `aula-codigo-progreso-${datos.fecha.slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  },

  /** Suma la copia a lo que ya hay: nunca borra avance. Solo acepta datos conocidos. */
  restaurar(texto) {
    const d = JSON.parse(texto);
    if (!d || d.app !== 'aula-codigo' || typeof d.progreso !== 'object') throw new Error('El archivo no es una copia de Aula Código');
    let partes = 0;
    Object.values(Plataforma.cursos).forEach((curso) => {
      const de = d.progreso?.[curso.id];
      if (!de || typeof de !== 'object') return;
      const a = Progreso.curso(curso.id);
      curso.items.forEach(({ id }) => {
        if (de.completadas?.[id] && !a.completadas[id]) { a.completadas[id] = Number(de.completadas[id]) || Date.now(); partes++; }
        const ex = de.examenes?.[id];
        if (ex) {
          const num = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));
          const previo = a.examenes[id] || { mejor: 0, intentos: 0, ultimo: 0 };
          a.examenes[id] = { mejor: Math.max(previo.mejor, num(ex.mejor, 100)), intentos: Math.max(previo.intentos, num(ex.intentos, 9999)), ultimo: previo.ultimo || num(ex.ultimo, 100) };
        }
      });
      if (!a.ultima && curso.porId.has(de.ultima)) a.ultima = de.ultima;
    });
    Progreso.guardar();
    const propios = Borradores.datos();
    Object.entries(d.codigo || {}).forEach(([id, v]) => {
      if (typeof v === 'string' && v.length < 50000 && !(id in propios)) Borradores.guardar(id, v);
    });
    return partes;
  },
};

const Tema = {
  actual() { return document.documentElement.dataset.tema || 'claro'; },
  aplicar(t) {
    document.documentElement.dataset.tema = t;
    try { localStorage.setItem('aula.tema', t); } catch { /* */ }
    document.querySelectorAll('[data-accion="tema"]').forEach(b => {
      b.innerHTML = icono(t === 'oscuro' ? 'sun' : 'moon');
      b.title = t === 'oscuro' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro';
    });
  },
  alternar() { this.aplicar(this.actual() === 'oscuro' ? 'claro' : 'oscuro'); },
};

/* ---------- Notificaciones ---------- */
function toast(html, tipo = 'info', ms = 3400) {
  const cont = document.getElementById('toasts');
  if (!cont) return;
  const t = document.createElement('div');
  t.className = 'toast toast--' + tipo;
  t.setAttribute('role', 'status');
  const ic = { ok: 'check', info: 'info', logro: 'trophy', error: 'alert' }[tipo] || 'info';
  t.innerHTML = `<span class="toast-ico">${icono(ic)}</span><div>${html}</div>`;
  cont.appendChild(t);
  requestAnimationFrame(() => t.classList.add('visible'));
  setTimeout(() => { t.classList.remove('visible'); setTimeout(() => t.remove(), 350); }, ms);
}

const reducirMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Muestra los elementos con una entrada suave cuando llegan a la pantalla.
    Los que ya se ven, o si se pidió menos movimiento, no se tocan. */
function revelar(selector) {
  if (reducirMovimiento()) return;
  const obs = new IntersectionObserver((entradas) => {
    entradas.filter(e => e.isIntersecting).forEach((e, i) => {
      e.target.style.setProperty('--orden', i);
      e.target.classList.replace('por-revelar', 'revelado');
      obs.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll(selector).forEach((el) => {
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.classList.add('por-revelar');
    obs.observe(el);
  });
}

/** Cuenta desde 0 hasta el número que contiene el elemento. */
function contar(el) {
  const fin = parseInt(el.textContent, 10);
  if (reducirMovimiento() || !fin) return;
  const obs = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    const t0 = performance.now();
    const paso = (t) => {
      const x = Math.min(1, Math.max(0, (t - t0) / 1100));
      el.textContent = Math.round(fin * (1 - (1 - x) ** 3));
      if (x < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  });
  obs.observe(el);
}

function confeti() {
  if (reducirMovimiento()) return;
  const capa = document.createElement('div');
  capa.className = 'confeti';
  const colores = ['#6d5efc', '#12b981', '#f59e0b', '#ef4565', '#3b82f6', '#f2c230'];
  for (let i = 0; i < 90; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + 'vw';
    p.style.background = colores[i % colores.length];
    p.style.setProperty('--dx', (Math.random() * 200 - 100) + 'px');
    p.style.setProperty('--giro', (Math.random() * 900 - 450) + 'deg');
    p.style.animationDelay = (Math.random() * 0.4) + 's';
    p.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
    if (i % 3 === 0) p.style.borderRadius = '50%';
    capa.appendChild(p);
  }
  document.body.appendChild(capa);
  setTimeout(() => capa.remove(), 3800);
}

/** Anillo de progreso SVG */
function anillo(pct, tam = 64, grosor = 6) {
  const r = (tam - grosor) / 2, c = 2 * Math.PI * r;
  return `<svg class="anillo" width="${tam}" height="${tam}" viewBox="0 0 ${tam} ${tam}" role="img" aria-label="${pct}% completado">
    <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" stroke-width="${grosor}" class="anillo-fondo"/>
    <circle cx="${tam / 2}" cy="${tam / 2}" r="${r}" stroke-width="${grosor}" class="anillo-valor"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}" transform="rotate(-90 ${tam / 2} ${tam / 2})"/>
    <text x="50%" y="50%" dominant-baseline="central" text-anchor="middle">${pct}%</text></svg>`;
}

function barra(pct, clase = '') {
  return `<div class="barra ${clase}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">` +
    `<span style="width:${pct}%"></span></div>`;
}
