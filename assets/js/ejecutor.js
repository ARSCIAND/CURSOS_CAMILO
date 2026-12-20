/* ejecutor.js — Motor de Python (Pyodide, local en vendor/pyodide) y los
   componentes de código: editor ejecutable, bloque de solo lectura y reto. */

const Motor = {
  estado: 'inactivo', // inactivo | cargando | listo | error
  _promesa: null,

  setEstado(e) {
    this.estado = e;
    document.querySelectorAll('[data-estado-motor]').forEach(pintarEstadoMotor);
  },

  cargar() {
    if (!this._promesa) {
      this.setEstado('cargando');
      this._promesa = (async () => {
        if (!window.loadPyodide) await cargarScript('vendor/pyodide/pyodide.js');
        const py = await loadPyodide({ indexURL: new URL('vendor/pyodide/', location.href).href });
        // input() funciona con una ventana de diálogo del navegador
        py.globals.set('_web_prompt', (msg) => {
          const r = window.prompt(msg ?? '');
          return r === null ? '' : r;
        });
        await py.runPythonAsync('import builtins\nbuiltins.input = lambda msg="": _web_prompt(msg)');
        this.setEstado('listo');
        return py;
      })().catch((err) => {
        this._promesa = null;
        this.setEstado('error');
        throw err;
      });
    }
    return this._promesa;
  },

  /** Empieza a cargar Python en segundo plano (p. ej. al acercarse a un editor). */
  precargar() {
    if (this.estado === 'inactivo') this.cargar().catch(() => {});
  },

  async ejecutar(codigo, contexto) {
    let salida = '';
    try {
      const py = await this.cargar();
      py.setStdout({ batched: (s) => { salida += s + '\n'; } });
      py.setStderr({ batched: (s) => { salida += s + '\n'; } });
      // Carga paquetes que no vienen por defecto (p. ej. sqlite3)
      await py.loadPackagesFromImports(codigo);
      if (!contexto.ns) contexto.ns = py.toPy({});
      await py.runPythonAsync(codigo, { globals: contexto.ns });
      return { salida };
    } catch (err) {
      return { salida, error: formatearError(err) };
    }
  },
};

function formatearError(err) {
  const msg = (err && err.message) ? err.message : String(err);
  const lineas = msg.split('\n').filter(Boolean);
  const desde = lineas.map(l => l.trim().startsWith('File "<exec>"')).lastIndexOf(true);
  return (desde >= 0 ? lineas.slice(desde) : lineas.slice(-4)).join('\n');
}

function pintarEstadoMotor(el) {
  const textos = {
    inactivo: 'Python se carga al ejecutar',
    cargando: 'Cargando Python…',
    listo: 'Python listo',
    error: 'Error al cargar Python',
  };
  el.className = 'estado-motor estado-motor--' + Motor.estado;
  el.innerHTML = `<i></i>${textos[Motor.estado]}`;
}

/* ---------- Inserción de texto que respeta Ctrl+Z ---------- */
function insertarTexto(ta, texto) {
  ta.focus();
  if (!document.execCommand('insertText', false, texto)) {
    ta.setRangeText(texto, ta.selectionStart, ta.selectionEnd, 'end');
    ta.dispatchEvent(new Event('input'));
  }
}

/* Lenguajes que se pueden ejecutar dentro del navegador */
const EJECUTABLES = ['python'];

const LENGUAJES = { python: 'Python', javascript: 'JavaScript', java: 'Java', sql: 'SQL', texto: 'Texto' };

/* ---------- Editor ejecutable ---------- */
function crearEditor({ codigo = '', titulo = 'Código', tipo = 'ejemplo', lenguaje = 'python', lineasMin = 3, precarga = true } = {}) {
  const raiz = document.createElement('div');
  raiz.className = 'ed ed--' + tipo;
  raiz.innerHTML = `
    <div class="ed-barra">
      <div class="ed-titulo">
        <span class="ed-puntos" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="ed-nombre">${esc(titulo)}</span>
      </div>
      <div class="ed-acciones">
        <button type="button" class="ed-btn" data-a="copiar" title="Copiar código">${icono('copy')}<span>Copiar</span></button>
        <button type="button" class="ed-btn" data-a="restaurar" title="Volver al código original">${icono('reset')}<span>Restaurar</span></button>
        <button type="button" class="ed-run" data-a="ejecutar">${icono('play')}<span>Ejecutar</span></button>
      </div>
    </div>
    <div class="ed-cuerpo">
      <pre class="ed-lineas" aria-hidden="true"></pre>
      <div class="ed-scroll"><div class="ed-capa">
        <pre class="ed-resaltado" aria-hidden="true"></pre>
        <textarea class="ed-texto" spellcheck="false" autocomplete="off" autocapitalize="off" autocorrect="off"
          wrap="off" aria-label="Editor de código: ${esc(titulo)}"></textarea>
      </div></div>
    </div>
    <div class="ed-salida" hidden>
      <div class="ed-salida-barra">
        <span class="ed-salida-tit">${icono('terminal')} Salida</span>
        <span class="ed-tiempo"></span>
        <button type="button" class="ed-btn ed-btn--mini" data-a="limpiar">${icono('x')}<span>Cerrar</span></button>
      </div>
      <pre class="ed-out"></pre>
    </div>
    <div class="ed-pie"><span>${LENGUAJES[lenguaje] || lenguaje} · editable</span><span class="ed-atajo"><kbd>Ctrl</kbd> + <kbd>Enter</kbd> ejecuta</span></div>`;

  const ta = raiz.querySelector('textarea');
  const pre = raiz.querySelector('.ed-resaltado');
  const lineas = raiz.querySelector('.ed-lineas');
  const salida = raiz.querySelector('.ed-salida');
  const out = raiz.querySelector('.ed-out');
  const tiempo = raiz.querySelector('.ed-tiempo');
  const btnRun = raiz.querySelector('.ed-run');
  const contexto = { ns: null };
  if (!EJECUTABLES.includes(lenguaje)) {
    btnRun.hidden = true;
    raiz.querySelector('.ed-pie').innerHTML = `<span>${LENGUAJES[lenguaje] || lenguaje} · editable</span><span>Ejecútalo en tu IDE (VS Code u otro)</span>`;
  }
  let original = String(codigo).replace(/\s+$/, '') + '\n';

  function pintar() {
    const v = ta.value;
    pre.innerHTML = resaltar(v, lenguaje) + '\n';
    const n = Math.max(lineasMin, v.split('\n').length);
    let nums = '';
    for (let i = 1; i <= n; i++) nums += i + '\n';
    lineas.textContent = nums;
  }

  function establecer(v) {
    ta.value = v;
    contexto.ns = null;
    pintar();
  }
  establecer(original);

  async function ejecutar() {
    if (btnRun.disabled || btnRun.hidden) return;
    btnRun.disabled = true;
    raiz.classList.add('ejecutando');
    btnRun.querySelector('span').textContent = Motor.estado === 'listo' ? 'Ejecutando…' : 'Cargando Python…';
    salida.hidden = false;
    out.className = 'ed-out es-vacio';
    out.textContent = Motor.estado === 'listo' ? 'Ejecutando…' : 'Preparando Python por primera vez (solo tarda unos segundos)…';
    if (lenguaje === 'python') { try { await Motor.cargar(); } catch { /* el error se muestra abajo */ } }
    btnRun.querySelector('span').textContent = 'Ejecutando…';
    const t0 = performance.now();
    const r = await Motor.ejecutar(ta.value, contexto);
    const ms = performance.now() - t0;
    let texto = r.salida.replace(/\n$/, '');
    if (r.error) texto = (texto ? texto + '\n\n' : '') + r.error;
    out.className = 'ed-out' + (r.error ? ' es-error' : '') + (texto ? '' : ' es-vacio');
    out.textContent = texto || '(El programa se ejecutó sin mostrar nada en pantalla)';
    tiempo.textContent = r.error ? 'Error' : `✓ ${ms < 1000 ? Math.round(ms) + ' ms' : (ms / 1000).toFixed(1) + ' s'}`;
    tiempo.className = 'ed-tiempo ' + (r.error ? 'es-error' : 'es-ok');
    btnRun.disabled = false;
    raiz.classList.remove('ejecutando');
    btnRun.querySelector('span').textContent = 'Ejecutar';
  }

  ta.addEventListener('input', pintar);
  ta.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); ejecutar(); return; }
    if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); insertarTexto(ta, '    '); return; }
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey) {
      const inicio = ta.value.lastIndexOf('\n', ta.selectionStart - 1) + 1;
      const linea = ta.value.slice(inicio, ta.selectionStart);
      let sangria = (linea.match(/^\s*/) || [''])[0];
      if (/:\s*(#.*)?$/.test(linea)) sangria += '    ';
      if (sangria) { e.preventDefault(); insertarTexto(ta, '\n' + sangria); }
    }
  });
  raiz.addEventListener('pointerenter', () => { if (precarga && lenguaje === 'python') Motor.precargar(); }, { once: true });
  ta.addEventListener('focus', () => { if (lenguaje === 'python') Motor.precargar(); }, { once: true });

  raiz.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-a]');
    if (!b) return;
    const a = b.dataset.a;
    if (a === 'ejecutar') ejecutar();
    else if (a === 'restaurar') { establecer(original); salida.hidden = true; toast('Código restaurado', 'info', 1800); }
    else if (a === 'limpiar') salida.hidden = true;
    else if (a === 'copiar') copiar(ta.value, b);
  });

  raiz.establecerCodigo = (v) => { establecer(String(v).replace(/\s+$/, '') + '\n'); };
  raiz.ejecutar = ejecutar;
  return raiz;
}

async function copiar(texto, boton) {
  try { await navigator.clipboard.writeText(texto); }
  catch {
    const t = document.createElement('textarea');
    t.value = texto; document.body.appendChild(t); t.select();
    document.execCommand('copy'); t.remove();
  }
  if (boton) {
    const span = boton.querySelector('span');
    const antes = span ? span.textContent : '';
    if (span) span.textContent = '¡Copiado!';
    boton.classList.add('es-ok');
    setTimeout(() => { if (span) span.textContent = antes; boton.classList.remove('es-ok'); }, 1500);
  }
}

/* ---------- Bloque de código de solo lectura ---------- */
function detectarLenguaje(titulo, porDefecto) {
  if (/\.py\b/i.test(titulo)) return 'python';
  if (/terminal|entorno|estructura|ejecutar el servidor|despliegue|html|javascript/i.test(titulo)) return 'texto';
  return porDefecto;
}

function crearCodigo(titulo, codigo, lenguaje = 'python') {
  const leng = detectarLenguaje(titulo || '', lenguaje);
  const raiz = document.createElement('div');
  raiz.className = 'ed ed--lectura';
  const n = String(codigo).replace(/\s+$/, '').split('\n').length;
  raiz.innerHTML = `
    <div class="ed-barra">
      <div class="ed-titulo">
        <span class="ed-puntos" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="ed-nombre">${esc(titulo || 'Referencia')}</span>
      </div>
      <div class="ed-acciones">
        <span class="ed-etiqueta">${icono('eye')} Solo lectura</span>
        <button type="button" class="ed-btn" data-a="copiar">${icono('copy')}<span>Copiar</span></button>
      </div>
    </div>
    <div class="ed-cuerpo">
      <pre class="ed-lineas" aria-hidden="true">${Array.from({ length: n }, (_, i) => i + 1).join('\n')}</pre>
      <div class="ed-scroll"><pre class="ed-resaltado ed-resaltado--estatico">${resaltar(String(codigo).replace(/\s+$/, ''), leng)}</pre></div>
    </div>`;
  raiz.querySelector('[data-a="copiar"]').addEventListener('click', (e) => copiar(codigo, e.currentTarget));
  return raiz;
}

/* ---------- Reto práctico (ejercicio) ---------- */
function crearReto(ej, lenguaje = 'python', numero = null) {
  const raiz = document.createElement('section');
  raiz.className = 'reto';
  const partes = String(ej.title || '').split(':');
  const etiqueta = partes.length > 1 ? partes[0].trim() : (numero ? `Ejercicio ${numero}` : 'Ejercicio');
  const nombre = partes.length > 1 ? partes.slice(1).join(':').trim() : ej.title;
  raiz.innerHTML = `
    <div class="reto-cab">
      <span class="reto-ico">${icono('target')}</span>
      <div>
        <span class="reto-etiqueta">Reto práctico · ${esc(etiqueta)}</span>
        <h4 class="reto-titulo">${esc(nombre)}</h4>
      </div>
    </div>
    <p class="reto-desc">${esc(ej.description || '')}</p>`;
  const editor = crearEditor({ codigo: ej.starter || '', titulo: 'Tu solución', tipo: 'reto', lenguaje });
  raiz.appendChild(editor);

  if (ej.solution) {
    const sol = document.createElement('div');
    sol.className = 'reto-sol';
    sol.innerHTML = `
      <button type="button" class="btn btn--suave btn--sm" data-a="ver">${icono('bulb')} Ver una posible solución</button>
      <div class="reto-sol-cuerpo" hidden>
        <p class="reto-sol-nota">${icono('info')} Intenta resolverlo por tu cuenta primero. Hay muchas formas correctas de hacerlo.</p>
        <div class="reto-sol-codigo"></div>
        <button type="button" class="btn btn--suave btn--sm" data-a="cargar">${icono('code')} Probar esta solución en el editor</button>
      </div>`;
    sol.querySelector('.reto-sol-codigo').appendChild(crearCodigo('Solución propuesta', ej.solution, lenguaje));
    const cuerpo = sol.querySelector('.reto-sol-cuerpo');
    const ver = sol.querySelector('[data-a="ver"]');
    ver.addEventListener('click', () => {
      cuerpo.hidden = !cuerpo.hidden;
      ver.innerHTML = cuerpo.hidden ? `${icono('bulb')} Ver una posible solución` : `${icono('x')} Ocultar solución`;
    });
    sol.querySelector('[data-a="cargar"]').addEventListener('click', () => {
      editor.establecerCodigo(ej.solution);
      editor.scrollIntoView({ behavior: 'smooth', block: 'center' });
      editor.ejecutar();
    });
    raiz.appendChild(sol);
  }
  return raiz;
}
