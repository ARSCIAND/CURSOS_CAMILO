/* ejecutor.js — Motor de Python (en segundo plano, ver python-worker.js) y los
   componentes de código: editor ejecutable, bloque de solo lectura y reto. */

const Motor = {
  estado: 'inactivo', // inactivo | cargando | listo | error
  _worker: null,
  _promesa: null,
  _actual: null,      // programa en marcha: { id, cancelado, alTexto, alPedir, cerrar }
  _id: 0,

  setEstado(e) {
    this.estado = e;
    document.querySelectorAll('[data-estado-motor]').forEach(pintarEstadoMotor);
  },

  cargar() {
    if (!this._promesa) {
      this.setEstado('cargando');
      this._promesa = new Promise((ok, falla) => {
        const w = new Worker('assets/js/python-worker.js?v=' + VERSION);
        this._worker = w;
        const fallar = (mensaje) => {
          if (this._worker !== w) return;
          this.reiniciar();
          this.setEstado('error');
          falla(new Error(mensaje));
        };
        w.onerror = (e) => fallar(e.message || 'No se pudo cargar Python');
        w.onmessage = ({ data }) => {
          if (data.tipo === 'listo') { this.setEstado('listo'); ok(); return; }
          if (data.tipo === 'fallo') { fallar(data.mensaje); return; }
          const a = this._actual;
          if (!a || a.id !== data.id) return;
          if (data.tipo === 'texto') a.alTexto(data.texto);
          else if (data.tipo === 'pide') a.alPedir();
          else if (data.tipo === 'corrige') a.alCorregir();
          else if (data.tipo === 'fin') a.cerrar(data.resultado);
        };
      });
    }
    return this._promesa;
  },

  /** Empieza a cargar Python en segundo plano (p. ej. al acercarse a un editor). */
  precargar() {
    if (this.estado === 'inactivo') this.cargar().catch(() => {});
  },

  /** Apaga el worker. El siguiente uso lo vuelve a crear. */
  reiniciar() {
    if (this._worker) this._worker.terminate();
    this._worker = null;
    this._promesa = null;
    this.setEstado('inactivo');
  },

  /** Detiene el programa en marcha, aunque esté en un bucle infinito. */
  detener() {
    const a = this._actual;
    if (!a) return;
    this._actual = null;
    a.cancelado = true;
    if (a.enMarcha) this.reiniciar();
    a.cerrar({ detenido: true });
  },

  /**
   * Ejecuta un programa (solo uno a la vez en toda la página).
   * alTexto(salidaCompleta) se llama a medida que el programa escribe.
   * pedir() → Promise<string>: respuesta del estudiante a input().
   * → { salida, error?, tipo?, linea?, detenido?, ms }
   */
  async ejecutar(codigo, { alTexto = () => {}, pedir }) {
    this.detener();
    const a = this._actual = { cancelado: false, enMarcha: false, cerrar() {} };
    const respuestas = [];
    const semilla = Math.floor(Math.random() * 1e9);
    let visible = '';
    try {
      for (;;) {
        await this.cargar();
        if (a.cancelado) return { salida: visible, detenido: true };
        let salida = '';
        const t0 = performance.now();
        const r = await new Promise((listo) => {
          let guardia;
          a.id = ++this._id;
          a.enMarcha = true;
          a.cerrar = (x) => { clearTimeout(guardia); a.enMarcha = false; listo(x); };
          a.alTexto = (t) => {
            salida += t;
            // Al repetir con una respuesta nueva, no se borra lo que ya se veía
            if (salida.length >= visible.length) { visible = salida; alTexto(visible); }
          };
          // Un "except: pass" puede tragarse la pausa de input() y seguir en bucle: se corta
          a.alPedir = () => { clearTimeout(guardia); guardia = setTimeout(() => { this.reiniciar(); a.cerrar({ falta: true }); }, 800); };
          this._worker.postMessage({ id: a.id, codigo, respuestas, semilla });
        });
        if (r.tipo === 'Fatal') this.reiniciar();
        if (!r.falta) return { salida: r.detenido ? visible : salida, ms: performance.now() - t0, ...r };
        const respuesta = await Promise.race([
          pedir(),
          new Promise((listo) => { a.cerrar = listo; }),
        ]);
        if (a.cancelado) return { salida: visible, detenido: true };
        respuestas.push(String(respuesta));
      }
    } catch (e) {
      if (a.cancelado) return { salida: visible, detenido: true };
      return { salida: visible, error: 'No se pudo cargar Python. Revisa tu conexión y vuelve a intentarlo.\n' + e.message };
    } finally {
      if (this._actual === a) this._actual = null;
    }
  },

  /** Corrige un ejercicio → { casos } | { tardo } | { detenido } | { error } */
  async comprobar(codigo, casos) {
    this.detener();
    const a = this._actual = { cancelado: false, enMarcha: false, cerrar() {}, alTexto() {}, alPedir() {} };
    try {
      await this.cargar();
      if (a.cancelado) return { detenido: true };
      const r = await new Promise((listo) => {
        let limite;
        const limitar = (ms) => { clearTimeout(limite); limite = setTimeout(() => { this.reiniciar(); a.cerrar({ tardo: true }); }, ms); };
        limitar(60000); // puede descargar sqlite3 antes de empezar
        a.alCorregir = () => limitar(8000);
        a.id = ++this._id;
        a.enMarcha = true;
        a.cerrar = (x) => { clearTimeout(limite); a.enMarcha = false; listo(x); };
        this._worker.postMessage({ id: a.id, codigo, casos });
      });
      if (r.tipo === 'Fatal') this.reiniciar();
      return r;
    } catch (e) {
      return a.cancelado ? { detenido: true } : { error: e.message };
    } finally {
      if (this._actual === a) this._actual = null;
    }
  },
};

/** Explica en español los errores más comunes de quien empieza. */
function explicarError({ error = '', tipo, linea }) {
  const ultima = error.trim().split('\n').pop();
  const nombre = (ultima.match(/'([^']+)'/) || [])[1];
  const textos = {
    NameError: `Python no conoce ${nombre ? `«${nombre}»` : 'ese nombre'}. Revisa que esté bien escrito, que lo hayas creado antes de usarlo o si le faltan comillas.`,
    SyntaxError: /never closed/.test(ultima) ? `Abriste ${nombre ? `«${nombre}»` : 'un paréntesis'} y no lo cerraste.`
      : /expected ':'/.test(ultima) ? 'Faltan los dos puntos (:) al final de la línea.'
      : /unterminated string/.test(ultima) ? 'Falta cerrar las comillas de un texto.'
      : 'Hay algo mal escrito. Revisa paréntesis, comillas y dos puntos en esa línea y en la anterior.',
    IndentationError: 'Los espacios al inicio de la línea no son correctos. Dentro de un if, for, while o def usa 4 espacios.',
    TabError: 'Mezclaste tabulaciones y espacios. Usa siempre 4 espacios.',
    TypeError: /can only concatenate str|unsupported operand/.test(ultima) ? 'Estás combinando tipos que no se pueden operar juntos. Convierte con int(), float() o str().'
      : 'Se usó un dato o una función de una forma que no corresponde a su tipo.',
    ValueError: /invalid literal|could not convert/.test(ultima) ? 'Ese texto no se puede convertir a número.' : 'El valor es del tipo correcto, pero no es válido para esa operación.',
    ZeroDivisionError: 'No se puede dividir entre cero. Comprueba el divisor antes de dividir.',
    IndexError: 'Pediste una posición que no existe. Recuerda que se cuenta desde 0.',
    KeyError: 'Esa clave no existe en el diccionario. Puedes usar .get() para evitar el error.',
    AttributeError: `Ese objeto no tiene ${/attribute '/.test(ultima) ? `«${ultima.match(/attribute '([^']+)'/)[1]}»` : 'el atributo o método que escribiste'}. Revisa que exista y que el nombre esté bien escrito.`,
    ModuleNotFoundError: `El módulo ${nombre ? `«${nombre}»` : ''} no está disponible en el navegador. Si el nombre es correcto, pruébalo en tu computador.`,
    RecursionError: 'La función se llama a sí misma sin parar. Le falta un caso que la detenga.',
    EOFError: 'El programa pide con input() más datos de los que necesita este ejercicio.',
    FileNotFoundError: 'El archivo no existe. Créalo antes de leerlo o revisa su nombre.',
  };
  return textos[tipo] ? `${linea ? `Línea ${linea}: ` : ''}${textos[tipo]}` : '';
}

/* ---------- Borradores: el código que el estudiante ha cambiado ---------- */
const Borradores = {
  clave: 'aula.codigo.v1',
  claveFechas: 'aula.codigo.fechas', // cuándo se cambió cada uno
  _leer(clave) { try { return JSON.parse(localStorage.getItem(clave)) || {}; } catch { return {}; } },
  datos() { return this._leer(this.clave); },
  fechas() { return this._leer(this.claveFechas); },
  leer(id) { const v = this.datos()[id]; return typeof v === 'string' ? v : null; },
  guardar(id, codigo, fecha = Date.now()) {
    const d = this.datos(), f = this.fechas();
    if (codigo == null) { delete d[id]; delete f[id]; } else { d[id] = codigo; f[id] = fecha; }
    try {
      localStorage.setItem(this.clave, JSON.stringify(d));
      localStorage.setItem(this.claveFechas, JSON.stringify(f));
      return true;
    } catch { return false; }
  },
};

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
function crearEditor({ codigo = '', titulo = 'Código', tipo = 'ejemplo', lenguaje = 'python', lineasMin = 3, precarga = true, borrador = null } = {}) {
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
      <pre class="ed-out" aria-live="polite"></pre>
      <form class="ed-entrada" hidden><input type="text" autocomplete="off" autocapitalize="off" aria-label="Respuesta para el programa" placeholder="Escribe tu respuesta…"><button type="submit" class="ed-run">Enviar</button></form>
      <p class="ed-pista" hidden>${icono('bulb')}<span></span></p>
    </div>
    <div class="ed-pie"><span class="ed-estado">${LENGUAJES[lenguaje] || lenguaje} · editable</span><span class="ed-atajo"><kbd>Ctrl</kbd> + <kbd>Enter</kbd> ejecuta</span></div>`;

  const ta = raiz.querySelector('textarea');
  const pre = raiz.querySelector('.ed-resaltado');
  const lineas = raiz.querySelector('.ed-lineas');
  const salida = raiz.querySelector('.ed-salida');
  const out = raiz.querySelector('.ed-out');
  const tiempo = raiz.querySelector('.ed-tiempo');
  const btnRun = raiz.querySelector('.ed-run');
  const entrada = raiz.querySelector('.ed-entrada');
  const pista = raiz.querySelector('.ed-pista');
  const estado = raiz.querySelector('.ed-estado');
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
    pintar();
  }
  const previo = borrador && Borradores.leer(borrador);
  establecer(previo ?? original);

  function pintarEstado(guardado) {
    if (borrador) estado.textContent = `${LENGUAJES[lenguaje] || lenguaje} · ${guardado ? 'tus cambios están guardados' : 'editable'}`;
  }
  pintarEstado(previo != null);
  let espera;
  function guardarBorrador() {
    if (!borrador) return;
    clearTimeout(espera);
    const codigo = ta.value;
    espera = setTimeout(() => {
      const cambio = codigo !== original;
      pintarEstado(Borradores.guardar(borrador, cambio ? codigo : null) && cambio);
    }, 400);
  }

  let corriendo = false;
  let enCurso = null;
  const correr = () => { if (!corriendo) enCurso = ejecutar(); };

  /** Muestra un campo bajo la salida y espera la respuesta para input(). */
  function pedirEntrada() {
    entrada.hidden = false;
    const campo = entrada.querySelector('input');
    campo.value = '';
    campo.focus({ preventScroll: true });
    tiempo.textContent = 'Esperando tu respuesta';
    return new Promise((listo) => {
      entrada.onsubmit = (e) => { e.preventDefault(); entrada.hidden = true; tiempo.textContent = ''; listo(campo.value); };
    });
  }

  async function ejecutar() {
    if (corriendo || btnRun.hidden) return;
    corriendo = true;
    raiz.classList.add('ejecutando');
    const etq = btnRun.querySelector('span');
    etq.textContent = 'Detener';
    salida.hidden = false;
    pista.hidden = true;
    tiempo.textContent = '';
    out.className = 'ed-out es-vacio';
    out.textContent = Motor.estado === 'listo' ? 'Ejecutando…' : 'Preparando Python por primera vez (solo tarda unos segundos)…';
    const aviso = setTimeout(() => { if (entrada.hidden) tiempo.textContent = 'Sigue en marcha… ¿será un bucle infinito?'; }, 15000);

    let pintado = null;
    let ultimoTexto = '';
    const r = await Motor.ejecutar(ta.value, {
      alTexto(texto) {
        ultimoTexto = texto;
        pintado ??= setTimeout(() => {
          pintado = null;
          out.className = 'ed-out'; out.textContent = ultimoTexto; out.scrollTop = out.scrollHeight;
        }, 30);
      },
      pedir: pedirEntrada,
    });

    clearTimeout(aviso);
    clearTimeout(pintado);
    let texto = r.salida.replace(/\n$/, '');
    if (r.error) texto = (texto ? texto + '\n\n' : '') + r.error;
    out.className = 'ed-out' + (r.error ? ' es-error' : '') + (texto ? '' : ' es-vacio');
    out.textContent = texto || (r.detenido ? '(Programa detenido)' : '(El programa se ejecutó sin mostrar nada en pantalla)');
    const explicacion = r.error ? explicarError(r) : '';
    pista.hidden = !explicacion;
    pista.querySelector('span').textContent = explicacion;
    tiempo.textContent = r.detenido ? 'Detenido' : r.error ? 'Error' : `✓ ${r.ms < 1000 ? Math.round(r.ms) + ' ms' : (r.ms / 1000).toFixed(1) + ' s'}`;
    tiempo.className = 'ed-tiempo ' + (r.error || r.detenido ? 'es-error' : 'es-ok');
    entrada.hidden = true;
    corriendo = false;
    raiz.classList.remove('ejecutando');
    etq.textContent = 'Ejecutar';
  }

  ta.addEventListener('input', () => { salirConTab = false; pintar(); guardarBorrador(); });
  let salirConTab = false; // Esc y luego Tab: salir del editor con el teclado
  ta.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); correr(); return; }
    if (e.key === 'Escape') { salirConTab = true; return; }
    if (e.key === 'Tab' && !e.shiftKey && !salirConTab) { e.preventDefault(); insertarTexto(ta, '    '); return; }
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
    if (a === 'ejecutar') { if (corriendo) Motor.detener(); else correr(); }
    else if (a === 'restaurar') { establecer(original); guardarBorrador(); salida.hidden = true; toast('Código restaurado', 'info', 1800); }
    else if (a === 'limpiar') { if (corriendo) Motor.detener(); salida.hidden = true; }
    else if (a === 'copiar') copiar(ta.value, b);
  });

  raiz.establecerCodigo = (v) => { establecer(String(v).replace(/\s+$/, '') + '\n'); }; // no toca el borrador guardado
  raiz.codigo = () => ta.value;
  raiz.ejecutar = async () => { if (corriendo) { Motor.detener(); await enCurso; } correr(); };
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
/** alResolver() se llama cuando la solución pasa todas las comprobaciones.
    raiz.permitirSolucion(false) esconde "Ver solución" (exámenes sin entregar). */
function crearReto(ej, lenguaje = 'python', numero = null, ruta = null, alResolver = () => {}) {
  const raiz = document.createElement('section');
  raiz.className = 'reto';
  const partes = String(ej.title || '').split(':');
  const etiqueta = partes.length > 1 ? partes[0].trim() : (numero ? `Ejercicio ${numero}` : 'Ejercicio');
  const nombre = partes.length > 1 ? partes.slice(1).join(':').trim() : ej.title;
  const pistas = ej.pistas || [];
  const comprobable = !!ej.casos && EJECUTABLES.includes(lenguaje);
  raiz.innerHTML = `
    <div class="reto-cab">
      <span class="reto-ico">${icono('target')}</span>
      <div>
        <span class="reto-etiqueta">Reto práctico · ${esc(etiqueta)}</span>
        <h4 class="reto-titulo">${esc(nombre)}</h4>
      </div>
      <span class="reto-hecho" hidden>${icono('check')} Resuelto</span>
    </div>
    <p class="reto-desc">${esc(ej.description || '')}</p>
    <div class="reto-acciones">
      ${comprobable ? `<button type="button" class="btn btn--primario btn--sm" data-r="comprobar">${icono('check')} <span>Comprobar</span></button>` : ''}
      ${pistas.length ? `<button type="button" class="btn btn--suave btn--sm" data-r="pista">${icono('bulb')} <span>Dame una pista</span></button>` : ''}
      ${ej.solution ? `<button type="button" class="btn btn--suave btn--sm" data-r="ver" aria-expanded="false">${icono('eye')} <span>Ver solución</span></button>` : ''}
    </div>
    <div class="reto-resultado" role="status"></div>
    <ol class="reto-pistas" aria-live="polite" hidden></ol>
    ${ej.solution ? `<div class="reto-sol-cuerpo" hidden>
      <p class="reto-sol-nota">${icono('info')} Es una de muchas formas correctas de hacerlo.</p>
      <div class="reto-sol-codigo"></div>
      <button type="button" class="btn btn--suave btn--sm" data-r="cargar">${icono('code')} Probar esta solución en el editor</button>
    </div>` : ''}`;
  const q = (s) => raiz.querySelector(s);
  const editor = crearEditor({ codigo: ej.starter || '', titulo: 'Tu solución', tipo: 'reto', lenguaje, borrador: ruta });
  q('.reto-desc').after(editor);
  if (ej.solution) q('.reto-sol-codigo').appendChild(crearCodigo('Solución propuesta', ej.solution, lenguaje));
  const marcar = () => { q('.reto-hecho').hidden = !(comprobable && ruta && Progreso.retoResuelto(ruta)); };
  marcar();

  let vistas = 0;
  function darPista(boton) {
    const li = document.createElement('li');
    li.textContent = pistas[vistas++];
    q('.reto-pistas').hidden = false;
    q('.reto-pistas').appendChild(li);
    if (vistas === pistas.length) { boton.disabled = true; boton.querySelector('span').textContent = 'No hay más pistas'; }
    else boton.querySelector('span').textContent = 'Otra pista';
  }

  async function comprobar(boton) {
    const caja = q('.reto-resultado');
    boton.disabled = true;
    boton.querySelector('span').textContent = Motor.estado === 'listo' ? 'Comprobando…' : 'Preparando Python…';
    const r = await Motor.comprobar(editor.codigo(), ej.casos);
    boton.disabled = false;
    boton.querySelector('span').textContent = 'Comprobar';
    if (r.detenido) { caja.innerHTML = ''; return; }
    caja.innerHTML = pintarComprobacion(r);
    if (r.casos && r.casos.length === ej.casos.length && r.casos.every(c => c.ok) && ruta) { Progreso.resolverReto(ruta); marcar(); alResolver(); }
  }

  function abrirSolucion(abrir) {
    const b = q('[data-r="ver"]');
    q('.reto-sol-cuerpo').hidden = !abrir;
    b.setAttribute('aria-expanded', abrir);
    b.querySelector('span').textContent = abrir ? 'Ocultar solución' : 'Ver solución';
  }
  raiz.permitirSolucion = (si) => {
    if (!ej.solution) return;
    q('[data-r="ver"]').hidden = !si;
    if (!si) abrirSolucion(false);
  };

  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-r]');
    if (!b) return;
    const a = b.dataset.r;
    if (a === 'comprobar') comprobar(b);
    else if (a === 'pista') darPista(b);
    else if (a === 'ver') abrirSolucion(q('.reto-sol-cuerpo').hidden);
    else if (a === 'cargar') {
      editor.establecerCodigo(ej.solution);
      editor.scrollIntoView({ behavior: 'smooth', block: 'center' });
      editor.ejecutar();
    }
  });
  return raiz;
}

/** Resultado de "Comprobar": qué pasó y, si algo falla, por qué. */
function pintarComprobacion(r) {
  const aviso = (tipo, titulo, detalle = '') => `<div class="comp comp--${tipo}">
    <strong>${icono(tipo === 'ok' ? 'check' : 'info')} ${titulo}</strong>${detalle}</div>`;
  if (r.tardo) return aviso('no', 'Tu programa no termina', '<p>Puede haber un bucle infinito. Revisa que la condición del bucle llegue a cumplirse.</p>');
  if (!r.casos || r.casos.some(c => c.interno)) {
    console.error(r);
    return aviso('no', 'No pudimos comprobarlo', '<p>Revisa tu conexión y vuelve a intentarlo.</p>');
  }
  const bien = r.casos.filter(c => c.ok).length;
  if (bien === r.casos.length) return aviso('ok', '¡Correcto! Tu solución cumple todo lo que pide el ejercicio.');
  const explicar = (c) => c.mensaje || [c.contexto && c.contexto + ', tu programa da error.', explicarError(c) || c.error.split('\n').pop()].filter(Boolean).join(' ');
  if (r.casos.length === 1 && r.casos[0].error && !r.casos[0].contexto) {
    return aviso('no', 'Tu programa tiene un error', `<p>${esc(explicar(r.casos[0]))}</p>`);
  }
  return aviso('no', bien ? 'Vas bien, pero falta algo' : 'Todavía no', `<ul>${r.casos.map(c => `
    <li class="${c.ok ? 'es-ok' : ''}">${icono(c.ok ? 'check' : 'x')}<div>${esc(c.nombre)}<span class="sr-only">: ${c.ok ? 'bien' : 'falta'}</span>${c.ok ? '' : `<p>${esc(explicar(c))}</p>`}</div></li>`).join('')}</ul>`);
}
