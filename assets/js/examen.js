/* examen.js — examen interactivo: una pregunta a la vez, retroalimentación
   inmediata, resultado final con revisión y parte práctica. */

const APROBAR = 70;
const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];

function renderExamen(cont, curso, item) {
  const ex = item.datos;
  const preguntas = ex.questions || [];
  const st = { fase: 'intro', i: 0, respuestas: [], comprobada: false };

  cont.innerHTML = `
    <div class="examen">
      <div class="examen-tarjeta" id="examenTarjeta"></div>
    </div>
    ${ex.practical && ex.practical.length ? `
      <section class="examen-practica">
        <div class="examen-cab"><h2>${icono('code')} Parte práctica</h2>
        <p>Resuelve estos ejercicios de código para completar tu preparación. No se califican automáticamente:
        compara tu solución con la propuesta cuando termines.</p></div>
        <div id="examenRetos"></div>
      </section>` : ''}`;

  if (ex.practical) {
    const retos = cont.querySelector('#examenRetos');
    ex.practical.forEach((r, i) => retos.appendChild(crearReto(r, curso.lenguaje, i + 1, `${curso.id}/${item.id}/reto-${i + 1}`)));
  }
  const tarjeta = cont.querySelector('#examenTarjeta');

  function pintar() {
    if (st.fase === 'intro') pintarIntro();
    else if (st.fase === 'pregunta') pintarPregunta();
    else pintarResultado();
  }

  /** Al repintar se pierde el foco; se devuelve al lugar lógico para usar solo el teclado. */
  function enfocar(selector) { tarjeta.querySelector(selector)?.focus({ preventScroll: true }); }

  function pintarIntro() {
    const previo = Progreso.examen(curso.id, item.id);
    tarjeta.innerHTML = `
      <div class="ex-intro">
        <span class="ex-intro-ico">${icono('quiz')}</span>
        <h2>${esc(item.titulo)}</h2>
        <p>${esc(ex.intro || '')}</p>
        <div class="ex-reglas">
          <div><strong>${preguntas.length}</strong><span>preguntas</span></div>
          <div><strong>${APROBAR}%</strong><span>para aprobar</span></div>
          <div><strong>${previo ? previo.mejor + '%' : '—'}</strong><span>tu mejor resultado</span></div>
        </div>
        <ul class="ex-consejos">
          <li>${icono('check')} Verás si acertaste después de cada pregunta, con su explicación.</li>
          <li>${icono('check')} Puedes repetir el examen las veces que quieras.</li>
          <li>${icono('check')} Atajos: teclas <kbd>1</kbd>–<kbd>4</kbd> para elegir y <kbd>Enter</kbd> para avanzar.</li>
        </ul>
        <button class="btn btn--primario btn--lg" type="button" data-ex="empezar">${icono('play')} ${previo ? 'Intentar de nuevo' : 'Comenzar examen'}</button>
      </div>`;
  }

  function pintarPregunta() {
    const q = preguntas[st.i];
    const [enunciado, ...resto] = String(q.question).split('\n');
    const codigo = resto.join('\n');
    const elegida = st.respuestas[st.i];
    const correcta = q.correct;
    tarjeta.innerHTML = `
      <div class="ex-pregunta">
        <div class="ex-progreso">
          <span>Pregunta ${st.i + 1} de ${preguntas.length}</span>
          <div class="ex-puntos">${preguntas.map((_, j) => {
            let c = '';
            if (j < st.i || (j === st.i && st.comprobada)) c = st.respuestas[j] === preguntas[j].correct ? 'ok' : 'mal';
            else if (j === st.i) c = 'actual';
            return `<i class="${c}"></i>`; }).join('')}</div>
        </div>
        <h3 class="ex-enunciado" tabindex="-1">${esc(enunciado)}</h3>
        ${codigo ? `<pre class="ex-codigo">${resaltar(codigo, curso.lenguaje)}</pre>` : ''}
        <div class="ex-opciones" role="group" aria-label="Opciones de respuesta">
          ${q.options.map((o, j) => {
            let c = '';
            if (st.comprobada) { if (j === correcta) c = 'es-correcta'; else if (j === elegida) c = 'es-incorrecta'; else c = 'es-apagada'; }
            else if (j === elegida) c = 'es-elegida';
            return `<button type="button" class="ex-opcion ${c}" data-op="${j}" aria-pressed="${j === elegida}" ${st.comprobada ? 'disabled' : ''}>
              <span class="ex-letra">${st.comprobada && j === correcta ? icono('check') : st.comprobada && j === elegida ? icono('x') : LETRAS[j]}</span>
              <span>${esc(o)}</span></button>`; }).join('')}
        </div>
        ${st.comprobada ? `<div role="status" class="ex-retro ${elegida === correcta ? 'es-ok' : 'es-mal'}">
          ${icono(elegida === correcta ? 'check' : 'info')}
          <div><strong>${elegida === correcta ? '¡Correcto!' : 'No es correcto'}</strong> ${esc(q.explanation || '')}</div></div>` : ''}
        <div class="ex-acciones">
          <button class="btn btn--suave" type="button" data-ex="salir">Salir</button>
          ${st.comprobada
            ? `<button class="btn btn--primario" type="button" data-ex="siguiente">${st.i + 1 < preguntas.length ? 'Siguiente pregunta' : 'Ver resultado'} ${icono('arrow-right')}</button>`
            : `<button class="btn btn--primario" type="button" data-ex="comprobar" ${elegida == null ? 'disabled' : ''}>Comprobar</button>`}
        </div>
      </div>`;
  }

  function pintarResultado() {
    const aciertos = preguntas.filter((q, j) => st.respuestas[j] === q.correct).length;
    const pct = Math.round((aciertos / preguntas.length) * 100);
    const antes = estadoLogros(curso, item);
    const yaAprobado = Progreso.completada(curso.id, item.id);
    const reg = Progreso.registrarExamen(curso.id, item.id, pct);
    const aprobo = pct >= APROBAR;
    const hubo = (aprobo && !yaAprobado) ? celebrar(curso, item, antes) : false;
    if (aprobo && !hubo) confeti();
    refrescarAula(curso, item);

    tarjeta.innerHTML = `
      <div class="ex-resultado ${aprobo ? 'es-ok' : 'es-mal'}">
        ${anillo(pct, 132, 12)}
        <h2 tabindex="-1">${aprobo ? '¡Aprobaste el examen!' : 'Sigue practicando'}</h2>
        <p>${aprobo ? 'Excelente trabajo: dominas los temas de este nivel.' : `Necesitas ${APROBAR}% para aprobar. Repasa las clases del nivel y vuelve a intentarlo: ¡tú puedes!`}</p>
        <div class="ex-reglas">
          <div><strong>${aciertos}</strong><span>correctas</span></div>
          <div><strong>${preguntas.length - aciertos}</strong><span>incorrectas</span></div>
          <div><strong>${reg.mejor}%</strong><span>mejor resultado</span></div>
        </div>
        <div class="ex-acciones ex-acciones--centro">
          <button class="btn btn--borde" type="button" data-ex="repetir">${icono('reset')} Repetir examen</button>
          ${curso.items[item.indice + 1] ? `<a class="btn btn--primario" href="#/curso/${curso.id}/${curso.items[item.indice + 1].id}">Continuar el curso ${icono('arrow-right')}</a>` : ''}
        </div>
        <details class="ex-revision">
          <summary>${icono('list')} Revisar mis respuestas</summary>
          <ol>${preguntas.map((q, j) => {
            const ok = st.respuestas[j] === q.correct;
            return `<li class="${ok ? 'ok' : 'mal'}"><strong>${esc(q.question.split('\n')[0])}</strong>
              <span>Tu respuesta: ${esc(q.options[st.respuestas[j]] ?? 'Sin responder')} ${ok ? '✓' : '✗'}</span>
              ${ok ? '' : `<span>Respuesta correcta: <b>${esc(q.options[q.correct])}</b></span>`}
              <em>${esc(q.explanation || '')}</em></li>`; }).join('')}</ol>
        </details>
      </div>`;
  }

  tarjeta.addEventListener('click', (e) => {
    const op = e.target.closest('[data-op]');
    if (op && !st.comprobada) { st.respuestas[st.i] = +op.dataset.op; pintar(); enfocar(`[data-op="${op.dataset.op}"]`); return; }
    const b = e.target.closest('[data-ex]');
    if (!b) return;
    const a = b.dataset.ex;
    if (a === 'empezar' || a === 'repetir') { Object.assign(st, { fase: 'pregunta', i: 0, respuestas: [], comprobada: false }); pintar(); enfocar('.ex-enunciado'); tarjeta.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (a === 'comprobar') { st.comprobada = true; pintar(); enfocar('[data-ex="siguiente"]'); }
    else if (a === 'siguiente') {
      st.comprobada = false;
      if (st.i + 1 < preguntas.length) st.i++; else st.fase = 'resultado';
      pintar();
      enfocar('.ex-enunciado, .ex-resultado h2');
    } else if (a === 'salir') { st.fase = 'intro'; pintar(); enfocar('[data-ex="empezar"]'); }
  });

  const teclas = (e) => {
    if (!tarjeta.isConnected) { document.removeEventListener('keydown', teclas); return; }
    if (st.fase !== 'pregunta' || /INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return;
    const n = parseInt(e.key, 10);
    if (!st.comprobada && n >= 1 && n <= preguntas[st.i].options.length) { st.respuestas[st.i] = n - 1; pintar(); }
    else if (e.key === 'Enter' && !document.activeElement?.closest('.ex-acciones, a, summary')) {
      const b = tarjeta.querySelector('[data-ex="comprobar"]:not([disabled]), [data-ex="siguiente"]');
      if (b) { e.preventDefault(); b.click(); }
    }
  };
  document.addEventListener('keydown', teclas);

  pintar();
}
