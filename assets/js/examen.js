/* examen.js — examen interactivo: una pregunta a la vez con retroalimentación
   inmediata, parte práctica que se corrige sola y resultado con revisión. */

const APROBAR = 70;
const PESO_PRACTICA = 30; // el resto de la nota son las preguntas
const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F'];

/** Nota de 0 a 100. Sin ejercicios corregibles, las preguntas valen todo. */
function calcularNota(aciertos, preguntas, resueltos, ejercicios) {
  const peso = ejercicios ? PESO_PRACTICA : 0;
  return Math.round((100 - peso) * aciertos / preguntas + (ejercicios ? peso * resueltos / ejercicios : 0));
}

/** Además de la nota, hay que resolver al menos un ejercicio (si el examen los tiene). */
function apruebaExamen(nota, resueltos, ejercicios) {
  return nota >= APROBAR && (!ejercicios || resueltos > 0);
}

/** Rutas de los ejercicios que cuentan para la nota: los que se corrigen solos. */
function ejerciciosExamen(curso, item) {
  if (!EJECUTABLES.includes(curso.lenguaje)) return [];
  return (item.datos.practical || []).map((r, i) => (r.casos ? `${curso.id}/${item.id}/reto-${i + 1}` : null)).filter(Boolean);
}

function requisitoExamen(curso, item) {
  return `${APROBAR}% o más${ejerciciosExamen(curso, item).length ? ' y al menos 1 ejercicio resuelto' : ''}`;
}

function renderExamen(cont, curso, item) {
  const ex = item.datos;
  const preguntas = ex.questions || [];
  const st = { fase: 'intro', i: 0, respuestas: [], comprobada: false }; // fases: intro, pregunta, practica, resultado
  const ruta = (i) => `${curso.id}/${item.id}/reto-${i + 1}`;
  const practica = ejerciciosExamen(curso, item);
  const resueltos = () => practica.filter(r => Progreso.retoResuelto(r)).length;
  const aciertos = () => preguntas.filter((q, j) => st.respuestas[j] === q.correct).length;
  const puntos = (n) => String(Math.round(PESO_PRACTICA * n / practica.length * 10) / 10).replace('.', ',');

  // Preguntas ya respondidas a falta de la parte práctica: se puede salir y volver
  const guardadas = Progreso.preguntasListas(curso.id, item.id);
  if (practica.length && guardadas?.length === preguntas.length) Object.assign(st, { fase: 'practica', respuestas: guardadas });

  cont.innerHTML = `
    <div class="examen">
      <div class="examen-tarjeta" id="examenTarjeta"></div>
    </div>
    ${ex.practical && ex.practical.length ? `
      <section class="examen-practica">
        <div class="examen-cab"><h2>${icono('code')} Parte práctica</h2>
        <p>${practica.length
          ? `Vale el ${PESO_PRACTICA}% de la nota. Resuelve cada ejercicio y pulsa Comprobar. La solución aparece cuando entregas el examen.`
          : 'Resuelve estos ejercicios de código para completar tu preparación.'}</p></div>
        <div id="examenRetos"></div>
        <div class="ex-entrega" hidden></div>
      </section>` : ''}`;

  const retos = (ex.practical || []).map((r, i) => crearReto(r, curso.lenguaje, i + 1, ruta(i), () => { if (st.fase === 'practica') pintar(); }));
  cont.querySelector('#examenRetos')?.append(...retos);
  const tarjeta = cont.querySelector('#examenTarjeta');

  function pintar() {
    if (st.fase === 'intro') pintarIntro();
    else if (st.fase === 'pregunta') pintarPregunta();
    else if (st.fase === 'practica') pintarPractica();
    else pintarResultado();
    const verSolucion = !practica.length || st.fase === 'resultado' || Progreso.completada(curso.id, item.id);
    retos.forEach(r => r.permitirSolucion(verSolucion));
    const entrega = cont.querySelector('.ex-entrega');
    if (entrega) {
      entrega.hidden = st.fase !== 'practica';
      entrega.innerHTML = entrega.hidden ? '' : `<span>${estadoPractica()}</span>
        <button class="btn btn--primario" type="button" data-ex="entregar">Entregar examen ${icono('arrow-right')}</button>`;
    }
  }

  function estadoPractica() {
    const faltan = practica.length - resueltos();
    if (faltan === practica.length) return `Ejercicios resueltos: <strong>0 de ${practica.length}</strong>. Necesitas al menos 1 para aprobar.`;
    return faltan ? `Ejercicios resueltos: <strong>${resueltos()} de ${practica.length}</strong>. ${faltan === 1 ? 'El que falta vale' : 'Los que faltan valen'} ${puntos(faltan)} puntos.`
      : '¡Resolviste todos los ejercicios! Ya puedes entregar.';
  }

  function entregar() {
    Progreso.preguntasListas(curso.id, item.id, null);
    st.fase = 'resultado';
    pintar();
    enfocar('.ex-resultado h2');
    tarjeta.scrollIntoView({ behavior: 'smooth', block: 'start' });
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
          <div><strong>${preguntas.length}</strong><span>preguntas${practica.length ? ` (${100 - PESO_PRACTICA}%)` : ''}</span></div>
          ${practica.length ? `<div><strong>${practica.length}</strong><span>${practica.length === 1 ? 'ejercicio' : 'ejercicios'} (${PESO_PRACTICA}%)</span></div>` : ''}
          <div><strong>${APROBAR}%</strong><span>para aprobar</span></div>
          <div><strong>${previo ? previo.mejor + '%' : '—'}</strong><span>tu mejor resultado</span></div>
        </div>
        <ul class="ex-consejos">
          <li>${icono('check')} Verás si acertaste después de cada pregunta, con su explicación.</li>
          ${practica.length ? `<li>${icono('check')} Después de las preguntas resuelves los ejercicios de código y entregas. Necesitas al menos 1 para aprobar. Los que ya resolviste siguen contando.</li>` : ''}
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
            ? `<button class="btn btn--primario" type="button" data-ex="siguiente">${st.i + 1 < preguntas.length ? 'Siguiente pregunta' : practica.length ? 'Ir a la parte práctica' : 'Ver resultado'} ${icono('arrow-right')}</button>`
            : `<button class="btn btn--primario" type="button" data-ex="comprobar" ${elegida == null ? 'disabled' : ''}>Comprobar</button>`}
        </div>
      </div>`;
  }

  function pintarPractica() {
    tarjeta.innerHTML = `
      <div class="ex-intro">
        <span class="ex-intro-ico">${icono('code')}</span>
        <h2 tabindex="-1">Ahora, la parte práctica</h2>
        <p>Terminaste las preguntas: ${aciertos()} de ${preguntas.length} correctas. Resuelve los ejercicios de abajo y entrega el examen.
        Si sales, tus respuestas quedan guardadas.</p>
        <p class="ex-practica-estado" role="status">${estadoPractica()}</p>
        <div class="ex-acciones ex-acciones--centro">
          <button class="btn btn--borde" type="button" data-ex="repetir">${icono('reset')} Repetir las preguntas</button>
          <button class="btn btn--primario" type="button" data-ex="ejercicios">Ir a los ejercicios ${icono('arrow-right')}</button>
        </div>
      </div>`;
  }

  function pintarResultado() {
    const bien = aciertos(), hechos = resueltos();
    const pct = calcularNota(bien, preguntas.length, hechos, practica.length);
    const antes = estadoLogros(curso, item);
    const yaAprobado = Progreso.completada(curso.id, item.id);
    const aprobo = apruebaExamen(pct, hechos, practica.length);
    const reg = Progreso.registrarExamen(curso.id, item.id, pct, aprobo);
    const hubo = (aprobo && !yaAprobado) ? celebrar(curso, item, antes) : false;
    if (aprobo && !hubo) confeti();
    refrescarAula(curso, item);

    tarjeta.innerHTML = `
      <div class="ex-resultado ${aprobo ? 'es-ok' : 'es-mal'}">
        ${anillo(pct, 132, 12)}
        <h2 tabindex="-1">${aprobo ? '¡Aprobaste el examen!' : 'Sigue practicando'}</h2>
        <p>${aprobo ? 'Excelente trabajo: dominas los temas de este nivel.' : pct >= APROBAR ? 'Tu nota alcanza, pero falta resolver al menos 1 ejercicio de código. Complétalo y vuelve a intentarlo: ¡tú puedes!' : `Necesitas ${APROBAR}% para aprobar. ${hechos < practica.length ? 'Los ejercicios que faltan también suman: complétalos' : 'Repasa las clases del nivel'} y vuelve a intentarlo: ¡tú puedes!`}</p>
        <div class="ex-reglas">
          <div><strong>${bien} de ${preguntas.length}</strong><span>preguntas correctas</span></div>
          ${practica.length ? `<div><strong>${hechos} de ${practica.length}</strong><span>ejercicios resueltos</span></div>` : ''}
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
    if (a === 'empezar' || a === 'repetir') { Progreso.preguntasListas(curso.id, item.id, null); Object.assign(st, { fase: 'pregunta', i: 0, respuestas: [], comprobada: false }); pintar(); enfocar('.ex-enunciado'); tarjeta.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    else if (a === 'comprobar') { st.comprobada = true; pintar(); enfocar('[data-ex="siguiente"]'); }
    else if (a === 'siguiente') {
      st.comprobada = false;
      if (st.i + 1 < preguntas.length) st.i++;
      else if (!practica.length) { entregar(); return; }
      else { st.fase = 'practica'; Progreso.preguntasListas(curso.id, item.id, st.respuestas); }
      pintar();
      enfocar('.ex-enunciado, .ex-intro h2');
    } else if (a === 'ejercicios') {
      const destino = retos.find((_, i) => practica.includes(ruta(i)) && !Progreso.retoResuelto(ruta(i))) || cont.querySelector('.ex-entrega');
      destino.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (a === 'salir') { st.fase = 'intro'; pintar(); enfocar('[data-ex="empezar"]'); }
  });

  cont.querySelector('.ex-entrega')?.addEventListener('click', (e) => { if (e.target.closest('[data-ex="entregar"]')) entregar(); });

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
