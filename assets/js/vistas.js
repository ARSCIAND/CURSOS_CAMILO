/* vistas.js — páginas del sitio: inicio, catálogo, página de curso,
   curso próximo, playground, mi aprendizaje y 404. */

const $vista = () => document.getElementById('vista');

/* ================= Componentes ================= */

/** "12 clases · 1 examen" a partir de una lista de items */
function describirItems(lista) {
  const n = (t) => lista.filter(i => i.tipo === t).length;
  const partes = [];
  if (n('leccion')) partes.push(plural(n('leccion'), 'clase', 'clases'));
  if (n('examen')) partes.push(plural(n('examen'), 'examen', 'exámenes'));
  if (n('proyecto')) partes.push(plural(n('proyecto'), 'proyecto', 'proyectos'));
  return partes.join(' · ');
}

function portada(meta, clase = '') {
  const [c1, c2] = meta.colores || ['#5b4cf5', '#9b8cff'];
  const esTexto = /^[A-Za-z]{1,3}$/.test(meta.icono);
  return `<div class="portada ${clase}" style="--c1:${c1};--c2:${c2}">
    <span class="portada-patron" aria-hidden="true"></span>
    <span class="portada-icono ${esTexto ? 'portada-icono--texto' : ''}" aria-hidden="true">${esc(meta.icono)}</span>
  </div>`;
}

function tarjetaCurso(meta, destacada = CATALOGO.length === 1) {
  const curso = Plataforma.cursos[meta.id];
  const disp = meta.estado === 'disponible' && curso;
  const pr = disp ? Plataforma.progreso(curso) : null;
  const empezado = disp && Progreso.empezado(meta.id);
  let metaTxt, cta;
  if (disp) {
    metaTxt = `<span>${icono('book')} ${curso.totalLecciones} clases</span><span>${icono('clock')} ${formatoDuracion(curso.minutos)}</span><span>${icono('target')} ${curso.totalRetos} retos</span>`;
    cta = pr.pct === 100 ? 'Repasar el curso' : empezado ? 'Continuar' : 'Empezar curso';
  } else {
    metaTxt = `<span>${icono('list')} ${(meta.temario || []).length} módulos previstos</span><span>${icono('layers')} ${esc(meta.nivel)}</span>`;
    cta = 'Ver temario previsto';
  }
  const extra = destacada && disp ? `<div class="tc-niveles">${curso.niveles.map(n =>
      `<span class="etq-nivel nivel--${n.indice}">${esc(n.titulo)} · ${describirItems(n.items)}</span>`).join('')}</div>
      <div class="tc-etiquetas">${(meta.etiquetas || []).map(e => `<span>${esc(e)}</span>`).join('')}</div>` : '';
  return `<a class="tarjeta-curso ${disp ? '' : 'es-proximo'} ${destacada ? 'tarjeta-curso--destacada' : ''}" href="#/curso/${meta.id}" data-categoria="${esc(meta.categoria)}"
      data-busqueda="${esc(normalizar([meta.titulo, meta.categoria, meta.descripcionCorta, ...(meta.etiquetas || [])].join(' ')))}">
    ${portada(meta)}
    <div class="tc-cuerpo">
      <div class="tc-chips">
        <span class="chip">${esc(meta.categoria)}</span>
        ${disp ? '<span class="chip chip--ok">Disponible</span>' : '<span class="chip chip--prox">Próximamente</span>'}
      </div>
      <h3>${esc(meta.titulo)}</h3>
      <p>${esc(destacada && meta.subtitulo ? meta.subtitulo : meta.descripcionCorta)}</p>
      ${extra}
      <div class="tc-meta">${metaTxt}</div>
      ${empezado ? `<div class="tc-progreso">${barra(pr.pct)}<span>${pr.pct}% completado</span></div>` : ''}
      <span class="tc-cta">${cta} ${icono('arrow-right')}</span>
    </div>
  </a>`;
}

function estadisticasGlobales() {
  const cursos = Object.values(Plataforma.cursos);
  return {
    disponibles: cursos.length,
    proximos: CATALOGO.filter(c => c.estado !== 'disponible').length,
    lecciones: cursos.reduce((a, c) => a + c.totalLecciones, 0),
    ejemplos: cursos.reduce((a, c) => a + c.totalEjemplos, 0),
    retos: cursos.reduce((a, c) => a + c.totalRetos, 0),
    examenes: cursos.reduce((a, c) => a + c.totalExamenes, 0),
  };
}

function tarjetaContinuar(curso) {
  const sig = Plataforma.continuar(curso);
  const pr = Plataforma.progreso(curso);
  return `<a class="continuar" href="#/curso/${curso.id}/${sig.id}">
    ${portada(curso, 'portada--mini')}
    <div class="continuar-txt">
      <span class="sobretitulo">${esc(curso.titulo)}</span>
      <strong>${esc(sig.titulo)}</strong>
      <span class="continuar-meta">Nivel ${esc(sig.nivel.titulo)} · ${esc(sig.seccion.titulo)}</span>
      <div class="tc-progreso">${barra(pr.pct)}<span>${pr.hechos} de ${pr.total} · ${pr.pct}%</span></div>
    </div>
    <span class="continuar-play">${icono('play')}</span>
  </a>`;
}

/* ================= Inicio ================= */

const CODIGO_HERO = `def saludar(nombre):
    return f"¡Hola, {nombre}! Bienvenido a Python"

for estudiante in ["Ana", "Luis", "Sofía"]:
    print(saludar(estudiante))`;

function renderInicio() {
  const st = estadisticasGlobales();
  const enCurso = Object.values(Plataforma.cursos).filter(c => Progreso.empezado(c.id) && Plataforma.progreso(c).pct < 100);
  const primero = Object.values(Plataforma.cursos)[0];

  $vista().innerHTML = `
  <section class="hero">
    <div class="hero-fondo" aria-hidden="true"></div>
    <div class="contenedor hero-grid">
      <div class="hero-texto">
        <span class="pildora">${icono('sparkles')} Aprende programación en español</span>
        <h1>Aprende a programar <span class="resalte">paso a paso</span>, practicando desde el primer minuto.</h1>
        <p class="hero-sub">${esc(SITIO.descripcion)}</p>
        <div class="hero-acciones">
          ${enCurso.length
            ? `<a class="btn btn--primario btn--lg" href="#/curso/${enCurso[0].id}/${Plataforma.continuar(enCurso[0]).id}">${icono('play')} Continuar aprendiendo</a>`
            : primero ? `<a class="btn btn--primario btn--lg" href="#/curso/${primero.id}">${icono('play')} Empezar con ${esc(primero.titulo.split(':')[0])}</a>` : ''}
          <a class="btn btn--borde btn--lg" href="#/cursos">Explorar cursos</a>
        </div>
        ${enCurso.length ? '' : '<p class="hero-subir">¿Ya habías empezado en otro equipo? <a href="#/subir-progreso">Sube tu progreso</a></p>'}
        <ul class="hero-puntos">
          <li>${icono('check')} Sin instalar nada</li>
          <li>${icono('check')} A tu ritmo</li>
          <li>${icono('check')} Gratis</li>
        </ul>
      </div>
      <div class="hero-visual" aria-hidden="true">
        <span class="hero-orbita"></span>
        <div class="ventana">
          <div class="ventana-barra"><span class="ed-puntos"><i></i><i></i><i></i></span><span>primer_programa.py</span></div>
          <pre class="ventana-codigo" id="heroCodigo"></pre>
          <div class="ventana-salida" id="heroSalida"><span class="ventana-prompt">Salida</span></div>
        </div>
        <div class="flotante flotante--1">${icono('trophy')}<div><strong>¡Examen aprobado!</strong><span>Nivel Básico · 90%</span></div></div>
        <div class="flotante flotante--2">${icono('check')}<div><strong>Clase completada</strong><span>Listas en Python</span></div></div>
      </div>
    </div>
  </section>

  <section class="contenedor cifras">
    <div class="cifra"><strong>${st.examenes}</strong><span>exámenes por nivel</span></div>
    <div class="cifra"><strong>${st.lecciones}</strong><span>clases disponibles</span></div>
    <div class="cifra"><strong>${st.ejemplos}</strong><span>ejemplos ejecutables</span></div>
    <div class="cifra"><strong>${st.retos}</strong><span>retos prácticos</span></div>
  </section>

  ${enCurso.length ? `
  <section class="contenedor bloque">
    <div class="bloque-cab"><div><span class="sobretitulo">Tu progreso</span><h2>Continúa donde lo dejaste</h2></div>
      <a class="enlace" href="#/mi-aprendizaje">Ver mi aprendizaje ${icono('arrow-right')}</a></div>
    <div class="continuar-lista">${enCurso.map(tarjetaContinuar).join('')}</div>
  </section>` : ''}

  <section class="contenedor bloque" id="catalogo">
    <div class="bloque-cab"><div><span class="sobretitulo">Catálogo</span><h2>Nuestros cursos</h2>
      <p class="bloque-desc">Elige un curso y empieza hoy mismo, a tu ritmo.</p></div>
      <a class="enlace" href="#/cursos">Ver todo el catálogo ${icono('arrow-right')}</a></div>
    <div class="rejilla-cursos">${CATALOGO.map(m => tarjetaCurso(m)).join('')}</div>
  </section>

  ${primero ? mosaicoInicio(primero) : ''}

  <section class="contenedor bloque">
    <div class="bloque-cab bloque-cab--centro"><div><span class="sobretitulo">Cómo funciona</span><h2>Aprender aquí es muy sencillo</h2></div></div>
    <div class="pasos">
      <div class="paso"><span class="paso-num" aria-hidden="true">1</span><span class="paso-ico">${icono('book')}</span><h3>Elige un curso</h3><p>Cada curso está organizado en niveles y secciones cortas, de lo más fácil a lo más avanzado.</p></div>
      <div class="paso"><span class="paso-num" aria-hidden="true">2</span><span class="paso-ico">${icono('play')}</span><h3>Aprende con clases breves</h3><p>Explicaciones claras con ejemplos reales que puedes modificar y ejecutar.</p></div>
      <div class="paso"><span class="paso-num" aria-hidden="true">3</span><span class="paso-ico">${icono('code')}</span><h3>Practica en el navegador</h3><p>Resuelve retos escribiendo código de verdad, sin instalar ningún programa.</p></div>
      <div class="paso"><span class="paso-num" aria-hidden="true">4</span><span class="paso-ico">${icono('trophy')}</span><h3>Mide tu avance</h3><p>Presenta los exámenes de cada nivel y sigue tu progreso clase a clase.</p></div>
    </div>
  </section>

  <section class="contenedor bloque">
    <div class="cta-final">
      <div><h2>¿Listo para escribir tu primera línea de código?</h2><p>Empieza ahora. Tu progreso se guarda automáticamente en este navegador.</p></div>
      ${primero ? `<a class="btn btn--blanco btn--lg" href="#/curso/${primero.id}">Comenzar ahora ${icono('arrow-right')}</a>` : ''}
    </div>
  </section>`;

  animarCodigoHero();
  if (primero) activarMosaico(primero);
  document.querySelectorAll('.cifra strong').forEach(contar);
  revelar('.cifra, .tarjeta-curso, .mz, .paso, .cta-final');
}

/* ---------- Mosaico: lo que se puede hacer en la plataforma ---------- */

function mosaicoInicio(curso) {
  const pr = Plataforma.progreso(curso);
  const proyecto = curso.items.find(i => i.tipo === 'proyecto');
  return `<section class="contenedor bloque">
    <div class="bloque-cab bloque-cab--centro"><div><span class="sobretitulo">Pruébalo ahora</span><h2>Se aprende haciendo</h2>
      <p class="bloque-desc">Esto es lo que encontrarás en cada clase. Puedes tocarlo todo.</p></div></div>
    <div class="mosaico">
      <div class="mz mz--editor" id="mzEditor"><h3>Escribe código y ejecútalo aquí mismo</h3>
        <p>Cambia el nombre o los números y pulsa <strong>Ejecutar</strong>. No puedes dañar nada.</p></div>
      <div class="mz mz--examen" id="mzExamen"><h3>Ponte a prueba</h3>
        <p>¿Qué muestra <code>print(2 ** 3)</code>?</p>
        <div class="mini-opciones">${['6', '8', '9'].map(o => `<button type="button" data-op="${o}">${o}</button>`).join('')}</div>
        <p class="mini-retro" aria-live="polite">Elige una respuesta.</p></div>
      <a class="mz mz--avance" href="#/mi-aprendizaje">${anillo(pr.pct, 84, 8)}<div><h3>Sigue tu avance</h3>
        <p>${pr.hechos} de ${pr.total} partes completadas.</p></div></a>
      <a class="mz mz--local" href="#/curso/${curso.id}"><span class="paso-ico" style="margin-left:0">${icono('monitor')}</span><h3>También en tu computador</h3>
        <p>Instrucciones paso a paso para ejecutar todo en Visual Studio Code.</p></a>
      ${proyecto ? `<a class="mz mz--proyecto" href="#/curso/${curso.id}/${proyecto.id}">${icono('rocket')}<div><h3>${esc(proyecto.titulo)}</h3>
        <p>Cierra el curso construyendo una aplicación completa con lo que aprendiste.</p></div></a>` : ''}
    </div>
  </section>`;
}

function activarMosaico(curso) {
  document.getElementById('mzEditor').appendChild(crearEditor({
    titulo: 'pruebame.py', lenguaje: curso.lenguaje, precarga: false,
    codigo: 'nombre = "Camila"\nnotas = [4.5, 3.8, 5.0]\n\npromedio = sum(notas) / len(notas)\nprint(f"{nombre}, tu promedio es {promedio:.1f}")\n\nif promedio >= 3:\n    print("¡Aprobaste! 🎉")\nelse:\n    print("Sigue practicando")\n',
  }));
  const caja = document.getElementById('mzExamen');
  caja.addEventListener('click', (e) => {
    const b = e.target.closest('[data-op]');
    if (!b) return;
    const ok = b.dataset.op === '8';
    caja.querySelectorAll('[data-op]').forEach(x => x.classList.remove('es-ok', 'es-mal'));
    b.classList.add(ok ? 'es-ok' : 'es-mal');
    caja.querySelector('.mini-retro').textContent = ok
      ? '¡Correcto! ** eleva a una potencia: 2 × 2 × 2 = 8.'
      : 'Casi. ** no multiplica: eleva a una potencia. Intenta otra vez.';
  });
}

function animarCodigoHero() {
  const pre = document.getElementById('heroCodigo');
  const sal = document.getElementById('heroSalida');
  if (!pre) return;
  const salida = ['¡Hola, Ana! Bienvenido a Python', '¡Hola, Luis! Bienvenido a Python', '¡Hola, Sofía! Bienvenido a Python'];
  const mostrarSalida = () => {
    salida.forEach((l, i) => setTimeout(() => {
      if (!sal.isConnected) return;
      const d = document.createElement('div'); d.className = 'ventana-linea'; d.textContent = l; sal.appendChild(d);
    }, 250 + i * 280));
  };
  if (reducirMovimiento()) { pre.innerHTML = resaltar(CODIGO_HERO); mostrarSalida(); return; }
  let i = 0;
  const paso = () => {
    if (!pre.isConnected) return;
    i = Math.min(CODIGO_HERO.length, i + (CODIGO_HERO[i] === ' ' ? 4 : 1));
    pre.innerHTML = resaltar(CODIGO_HERO.slice(0, i)) + '<span class="cursor"></span>';
    if (i < CODIGO_HERO.length) setTimeout(paso, 28 + Math.random() * 40);
    else setTimeout(mostrarSalida, 350);
  };
  setTimeout(paso, 400);
}

/* ================= Catálogo ================= */

function categoriasUsadas() {
  return CATEGORIAS.filter(c => CATALOGO.some(m => m.categoria === c));
}

function renderCatalogo() {
  $vista().innerHTML = `
  <section class="cabecera-pagina">
    <div class="contenedor">
      <span class="sobretitulo">Catálogo</span>
      <h1>Todos los cursos</h1>
      <p>Explora los cursos disponibles y empieza el que más te interese.</p>
      <div class="filtros">
        <label class="buscador-local">${icono('search')}<input type="search" id="filtroTexto" placeholder="Buscar un curso, tema o tecnología…" aria-label="Buscar cursos"></label>
        ${categoriasUsadas().length > 1 ? `<div class="chips-filtro" role="group" aria-label="Filtrar por categoría">
          <button class="chip-filtro activo" data-cat="">Todos</button>
          ${categoriasUsadas().map(c => `<button class="chip-filtro" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
        </div>` : ''}
      </div>
    </div>
  </section>
  <section class="contenedor bloque bloque--pegado">
    <div class="rejilla-cursos" id="rejillaCatalogo">${CATALOGO.map(m => tarjetaCurso(m)).join('')}</div>
    <div class="vacio" id="catalogoVacio" hidden>${icono('search')}<p>No encontramos cursos con ese criterio.</p></div>
  </section>`;

  let cat = '';
  const input = document.getElementById('filtroTexto');
  const aplicar = () => {
    const t = normalizar(input.value.trim());
    let visibles = 0;
    document.querySelectorAll('#rejillaCatalogo .tarjeta-curso').forEach(el => {
      const ok = (!cat || el.dataset.categoria === cat) && (!t || el.dataset.busqueda.includes(t));
      el.hidden = !ok; if (ok) visibles++;
    });
    document.getElementById('catalogoVacio').hidden = visibles > 0;
  };
  input.addEventListener('input', aplicar);
  document.querySelectorAll('.chip-filtro').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('.chip-filtro').forEach(x => x.classList.remove('activo'));
    b.classList.add('activo'); cat = b.dataset.cat; aplicar();
  }));
}

/* ================= Página de un curso ================= */

function renderCurso(curso) {
  const pr = Plataforma.progreso(curso);
  const empezado = Progreso.empezado(curso.id);
  const sig = Plataforma.continuar(curso);
  const ctaTexto = pr.pct === 100 ? 'Repasar el curso' : empezado ? 'Continuar el curso' : 'Empezar el curso';
  const ctaHref = `#/curso/${curso.id}/${empezado ? sig.id : curso.items[0].id}`;

  $vista().innerHTML = `
  <section class="curso-hero" style="--c1:${curso.colores[0]};--c2:${curso.colores[1]}">
    <div class="contenedor curso-hero-grid">
      <div class="curso-hero-txt">
        <nav class="migas" aria-label="Ruta"><a href="#/cursos">Cursos</a>${icono('chevron-right')}<span>${esc(curso.categoria)}</span></nav>
        <h1>${esc(curso.titulo)}</h1>
        <p class="curso-sub">${esc(curso.subtitulo)}</p>
        <div class="curso-datos">
          <span>${icono('layers')} ${esc(curso.nivel)}</span>
          <span>${icono('book')} ${curso.totalLecciones} clases</span>
          <span>${icono('clock')} ${formatoDuracion(curso.minutos)} de contenido</span>
          <span>${icono('quiz')} ${curso.totalExamenes} exámenes</span>
        </div>
        <div class="curso-etiquetas">${(curso.etiquetas || []).map(e => `<span>${esc(e)}</span>`).join('')}</div>
      </div>
    </div>
  </section>

  <div class="contenedor curso-cuerpo">
    <aside class="curso-lateral">
      <div class="tarjeta-inscripcion">
        ${portada(curso, 'portada--grande')}
        <div class="ti-cuerpo">
          ${empezado ? `<div class="ti-progreso">${anillo(pr.pct, 68, 7)}<div><strong>Tu progreso</strong><span>${pr.hechos} de ${pr.total} completadas</span></div></div>` : ''}
          <a class="btn btn--primario btn--lg btn--bloque" href="${ctaHref}">${icono('play')} ${ctaTexto}</a>
          ${empezado && pr.pct < 100 ? `<p class="ti-siguiente">Siguiente: <strong>${esc(sig.titulo)}</strong></p>` : ''}
          <a class="btn btn--borde btn--bloque" href="#/playground">${icono('flask')} Abrir el playground</a>
          <h4>Este curso incluye</h4>
          <ul class="ti-lista">
            <li>${icono('play')} ${curso.totalLecciones} clases con ${formatoDuracion(curso.minutos)} de contenido</li>
            <li>${icono('code')} ${curso.totalEjemplos} ejemplos que puedes ejecutar</li>
            <li>${icono('target')} ${curso.totalRetos} retos prácticos con solución</li>
            <li>${icono('quiz')} ${curso.totalExamenes} exámenes de autoevaluación</li>
            ${curso.totalProyectos ? `<li>${icono('rocket')} Proyecto final integrador</li>` : ''}
            <li>${icono('monitor')} Práctica directa en el navegador</li>
          </ul>
        </div>
      </div>
    </aside>

    <div class="curso-principal">
      <section class="caja aprenderas">
        <h2>Lo que aprenderás</h2>
        <ul>${(curso.aprenderas || []).map(a => `<li>${icono('check')}<span>${esc(a)}</span></li>`).join('')}</ul>
      </section>

      <section class="bloque-curso">
        <h2>Ruta del curso</h2>
        <p class="bloque-desc">Avanza nivel por nivel. Cada nivel termina con un examen para comprobar lo aprendido.</p>
        <div class="niveles">
          ${curso.niveles.map((n, i) => { const p = Plataforma.progreso(curso, n.items);
            return `<a class="nivel-tarjeta nivel--${i}" href="#/curso/${curso.id}/${(n.items.find(x => !Progreso.completada(curso.id, x.id)) || n.items[0]).id}">
              <span class="nivel-num">${p.pct === 100 ? icono('check') : i + 1}</span>
              <div><strong>${esc(n.titulo)}</strong><span>${describirItems(n.items)} · ${formatoDuracion(n.minutos)}</span></div>
              <p>${esc(n.descripcion)}</p>
              ${barra(p.pct, 'barra--fina')}
            </a>`; }).join('')}
        </div>
      </section>

      <section class="bloque-curso">
        <div class="temario-cab">
          <div><h2>Contenido del curso</h2>
            <p class="bloque-desc">${curso.niveles.length} niveles · ${curso.secciones.length} secciones · ${describirItems(curso.items)} · ${formatoDuracion(curso.minutos)} en total</p></div>
          <button class="enlace" id="expandirTodo" type="button">Expandir todo</button>
        </div>
        <div class="temario">${curso.niveles.map(n => temarioNivel(curso, n, sig)).join('')}</div>
      </section>

      ${curso.enLocal ? seccionEnLocal(curso.enLocal) : ''}

      <section class="bloque-curso dos-col">
        <div><h2>Requisitos</h2><ul class="lista-puntos">${(curso.requisitos || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
        <div><h2>¿Para quién es este curso?</h2><ul class="lista-puntos">${(curso.paraQuien || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul></div>
      </section>

      ${empezado ? `<section class="bloque-curso"><button class="enlace enlace--peligro" id="reiniciarCurso" type="button">${icono('reset')} Reiniciar mi progreso en este curso</button></section>` : ''}
    </div>
  </div>`;

  revelar('.aprenderas, .nivel-tarjeta, .pasos-local li');

  const expandir = document.getElementById('expandirTodo');
  expandir.addEventListener('click', () => {
    const det = [...document.querySelectorAll('.temario details')];
    const abrir = det.some(d => !d.open);
    det.forEach(d => { d.open = abrir; });
    expandir.textContent = abrir ? 'Contraer todo' : 'Expandir todo';
  });
  const rein = document.getElementById('reiniciarCurso');
  if (rein) rein.addEventListener('click', () => {
    if (confirm('¿Seguro que quieres borrar tu progreso en este curso? Esta acción no se puede deshacer.')) {
      Progreso.reiniciar(curso.id); toast('Progreso reiniciado', 'info'); renderCurso(curso);
    }
  });
}

function seccionEnLocal(l) {
  return `<section class="bloque-curso en-local">
    <h2>${icono('monitor')} ${esc(l.titulo)}</h2>
    <p class="bloque-desc">${esc(l.intro)}</p>
    <ol class="pasos-local">${l.pasos.map((p, i) => `<li>
      <span class="pl-num">${i + 1}</span>
      <div><strong>${esc(p.titulo)}</strong><p>${esc(p.texto)}</p>
        ${p.comando ? `<code class="comando">${esc(p.comando)}</code>` : ''}
        ${p.enlace ? `<a class="enlace" href="${esc(p.enlace)}" target="_blank" rel="noopener">Ir a la descarga ${icono('arrow-right')}</a>` : ''}</div>
    </li>`).join('')}</ol>
    ${(l.notas || []).map(n => `<div class="nota nota--tip">${icono('bulb')}<div>${esc(n)}</div></div>`).join('')}
  </section>`;
}

function temarioNivel(curso, nivel, actual) {
  return `<div class="temario-nivel">
    <div class="temario-nivel-tit"><span class="etq-nivel nivel--${nivel.indice}">Nivel ${nivel.indice + 1}</span> ${esc(nivel.titulo)}</div>
    ${nivel.secciones.map(s => {
      const p = Plataforma.progreso(curso, s.items);
      const abierta = s.items.includes(actual);
      return `<details class="temario-sec" ${abierta ? 'open' : ''}>
        <summary>
          <span class="ts-flecha">${icono('chevron-down')}</span>
          <span class="ts-tit">Sección ${s.numero}: ${esc(s.titulo)}</span>
          <span class="ts-meta">${p.hechos}/${p.total} · ${formatoDuracion(s.minutos)}</span>
        </summary>
        <ul>${s.items.map(it => {
          const hecho = Progreso.completada(curso.id, it.id);
          const extras = [];
          if (it.ejemplos) extras.push(plural(it.ejemplos, 'ejemplo', 'ejemplos'));
          if (it.retos) extras.push(plural(it.retos, 'reto', 'retos'));
          if (it.preguntas) extras.push(plural(it.preguntas, 'pregunta', 'preguntas'));
          return `<li><a href="#/curso/${curso.id}/${it.id}" class="${hecho ? 'hecho' : ''}">
            <span class="ti-ico tipo--${it.tipo}">${icono(hecho ? 'check' : TIPOS[it.tipo].icono)}</span>
            <span class="ti-nombre">${it.indice + 1}. ${esc(it.titulo)}<small>${extras.join(' · ')}</small></span>
            <span class="ti-min">${formatoDuracion(it.minutos)}</span></a></li>`;
        }).join('')}</ul>
      </details>`;
    }).join('')}
  </div>`;
}

/* ================= Curso próximo ================= */

function renderCursoProximo(meta) {
  $vista().innerHTML = `
  <section class="curso-hero" style="--c1:${meta.colores[0]};--c2:${meta.colores[1]}">
    <div class="contenedor curso-hero-grid">
      <div class="curso-hero-txt">
        <nav class="migas" aria-label="Ruta"><a href="#/cursos">Cursos</a>${icono('chevron-right')}<span>${esc(meta.categoria)}</span></nav>
        <span class="chip chip--prox chip--claro">Próximamente</span>
        <h1>${esc(meta.titulo)}</h1>
        <p class="curso-sub">${esc(meta.subtitulo)}</p>
        <div class="curso-datos"><span>${icono('layers')} ${esc(meta.nivel)}</span><span>${icono('list')} ${(meta.temario || []).length} módulos previstos</span></div>
        <div class="curso-etiquetas">${(meta.etiquetas || []).map(e => `<span>${esc(e)}</span>`).join('')}</div>
      </div>
    </div>
  </section>
  <div class="contenedor curso-cuerpo">
    <aside class="curso-lateral">
      <div class="tarjeta-inscripcion">
        ${portada(meta, 'portada--grande')}
        <div class="ti-cuerpo">
          <div class="aviso-prox">${icono('clock')}<div><strong>Curso en preparación</strong><span>Estamos construyendo este curso. Mientras tanto, puedes avanzar con los cursos disponibles.</span></div></div>
          <a class="btn btn--primario btn--bloque" href="#/cursos">Ver cursos disponibles</a>
        </div>
      </div>
    </aside>
    <div class="curso-principal">
      <section class="caja">
        <h2>Temario previsto</h2>
        <ol class="temario-previsto">${(meta.temario || []).map((t, i) => `<li><span>${i + 1}</span>${esc(t)}</li>`).join('')}</ol>
      </section>
      ${meta.requisitos ? `<section class="bloque-curso"><h2>Requisitos</h2><ul class="lista-puntos">${meta.requisitos.map(r => `<li>${esc(r)}</li>`).join('')}</ul></section>` : ''}
    </div>
  </div>`;
}

/* ================= Playground ================= */

const FRAGMENTOS = [
  { nombre: 'Hola mundo', codigo: 'nombre = "estudiante"\nprint(f"¡Hola, {nombre}! 👋")\n' },
  { nombre: 'Bucle for', codigo: 'for i in range(1, 6):\n    print(f"{i} x 3 = {i * 3}")\n' },
  { nombre: 'Función', codigo: 'def area_rectangulo(base, altura):\n    return base * altura\n\nprint("Área:", area_rectangulo(4, 7))\n' },
  { nombre: 'Lista y diccionario', codigo: 'notas = {"Ana": 4.5, "Luis": 3.8, "Sofía": 4.9}\n\nfor nombre, nota in notas.items():\n    estado = "aprobó" if nota >= 3.0 else "reprobó"\n    print(f"{nombre}: {nota} → {estado}")\n\nprint("Promedio:", round(sum(notas.values()) / len(notas), 2))\n' },
  { nombre: 'Clase', codigo: 'class Mascota:\n    def __init__(self, nombre, especie):\n        self.nombre = nombre\n        self.especie = especie\n\n    def presentarse(self):\n        return f"Soy {self.nombre} y soy un {self.especie}"\n\nm = Mascota("Toby", "perro")\nprint(m.presentarse())\n' },
  { nombre: 'SQLite', codigo: 'import sqlite3\n\ncon = sqlite3.connect(":memory:")\ncon.execute("CREATE TABLE cursos (nombre TEXT, horas INTEGER)")\ncon.executemany("INSERT INTO cursos VALUES (?, ?)", [("Python", 20), ("Java", 25)])\n\nfor fila in con.execute("SELECT * FROM cursos ORDER BY horas"):\n    print(fila)\n' },
];

function renderPlayground() {
  $vista().innerHTML = `
  <section class="cabecera-pagina cabecera-pagina--compacta">
    <div class="contenedor">
      <span class="sobretitulo">${icono('flask')} Playground</span>
      <h1>Tu espacio libre para practicar</h1>
      <p>Escribe cualquier código Python y ejecútalo al instante. Ideal para experimentar, resolver dudas o ir más allá de los ejercicios.</p>
    </div>
  </section>
  <section class="contenedor bloque bloque--pegado playground">
    <div class="pg-barra">
      <span class="pg-etq">Cargar un ejemplo:</span>
      <div class="pg-fragmentos">${FRAGMENTOS.map((f, i) => `<button class="chip-filtro" data-f="${i}">${esc(f.nombre)}</button>`).join('')}</div>
      <span class="estado-motor" data-estado-motor></span>
    </div>
    <div id="pgEditor"></div>
    <div class="pg-tips">
      <div>${icono('bolt')}<span><strong>Ctrl + Enter</strong> ejecuta el código.</span></div>
      <div>${icono('code')}<span><strong>Tab</strong> agrega sangría. <strong>Esc</strong> y luego <strong>Tab</strong> sale del editor.</span></div>
      <div>${icono('info')}<span><code>input()</code> te pide la respuesta debajo de la salida.</span></div>
    </div>
  </section>`;
  const ed = crearEditor({ titulo: 'playground.py', tipo: 'playground', lineasMin: 14, borrador: 'playground',
    codigo: '# Escribe aquí tu código Python y pulsa "Ejecutar"\nfor i in range(3):\n    print("¡Hola desde el playground!", i)\n' });
  document.getElementById('pgEditor').appendChild(ed);
  document.querySelectorAll('[data-estado-motor]').forEach(pintarEstadoMotor);
  document.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
    ed.establecerCodigo(FRAGMENTOS[+b.dataset.f].codigo);
    ed.ejecutar();
  }));
  Motor.precargar();
}

/* ================= Mi aprendizaje ================= */

function renderMiAprendizaje() {
  const cursos = Object.values(Plataforma.cursos);
  const empezados = cursos.filter(c => Progreso.empezado(c.id));
  let clases = 0, examenes = 0, terminados = 0;
  empezados.forEach(c => {
    const p = Plataforma.progreso(c);
    clases += c.items.filter(i => i.tipo !== 'examen' && Progreso.completada(c.id, i.id)).length;
    examenes += c.items.filter(i => i.tipo === 'examen' && Progreso.completada(c.id, i.id)).length;
    if (p.pct === 100) terminados++;
  });

  $vista().innerHTML = `
  <section class="cabecera-pagina cabecera-pagina--compacta">
    <div class="contenedor"><span class="sobretitulo">${icono('user')} Mi aprendizaje</span><h1>Tu progreso</h1>
      <p>Todo tu avance se guarda automáticamente en este navegador.</p></div>
  </section>
  <section class="contenedor bloque bloque--pegado">
    <div class="metricas">
      <div class="metrica"><span class="metrica-ico">${icono('book')}</span><strong>${empezados.length}</strong><span>cursos en progreso</span></div>
      <div class="metrica"><span class="metrica-ico">${icono('check')}</span><strong>${clases}</strong><span>clases completadas</span></div>
      <div class="metrica"><span class="metrica-ico">${icono('quiz')}</span><strong>${examenes}</strong><span>exámenes aprobados</span></div>
      <div class="metrica"><span class="metrica-ico">${icono('trophy')}</span><strong>${terminados}</strong><span>cursos terminados</span></div>
    </div>
    ${empezados.length ? `
      <h2 class="titulo-seccion">Mis cursos</h2>
      <div class="mis-cursos">${empezados.map(c => {
        const p = Plataforma.progreso(c);
        const sig = Plataforma.continuar(c);
        return `<div class="mi-curso">
          ${portada(c, 'portada--mini')}
          <div class="mi-curso-txt">
            <h3><a href="#/curso/${c.id}">${esc(c.titulo)}</a></h3>
            <div class="tc-progreso">${barra(p.pct)}<span>${p.hechos} de ${p.total} · ${p.pct}%</span></div>
          </div>
          <a class="btn btn--primario" href="#/curso/${c.id}/${sig.id}">${p.pct === 100 ? 'Repasar' : 'Continuar'} ${icono('arrow-right')}</a>
        </div>${tablaProgreso(c)}`; }).join('')}</div>`
    : `<div class="vacio vacio--grande">${icono('sparkles')}<h3>Todavía no has empezado ningún curso</h3>
        <p>Elige tu primer curso y da el primer paso. ¡Es más fácil de lo que crees!</p>
        <a class="btn btn--primario" href="#/cursos">Explorar cursos</a></div>`}
    <h2 class="titulo-seccion">Lleva tu progreso a otro equipo</h2>
    <div class="copias">
      <div class="copia">
        <h3>${icono('file')} Descargar progreso</h3>
        <p>Guarda un archivo <code>.md</code> con tus clases completadas, tus notas y el código que escribiste.</p>
        <button class="btn btn--borde" type="button" id="copiaBajar" ${Copia.hayDatos() ? '' : 'disabled'}>${Copia.hayDatos() ? 'Descargar archivo' : 'Aún no hay progreso'}</button>
      </div>
      <div class="copia" id="subirProgreso">
        <h3 tabindex="-1">${icono('reset')} Subir progreso</h3>
        <p>Elige tu archivo <code>.md</code> o arrástralo aquí para continuar donde quedaste. No se borra lo que ya tengas.</p>
        <label class="btn btn--primario">Elegir archivo<input type="file" id="copiaSubir"${matchMedia('(pointer: fine)').matches ? ' accept=".md,.json"' : ''}></label>
      </div>
    </div>
    <div id="copiaResultado" role="status"></div>
  </section>`;

  document.getElementById('copiaBajar').addEventListener('click', () => {
    Copia.descargar();
    toast('Progreso descargado. Guarda el archivo en un lugar seguro.', 'ok');
  });
  const zona = document.getElementById('subirProgreso');
  document.getElementById('copiaSubir').addEventListener('change', (e) => { subirProgreso(e.target.files[0]); e.target.value = ''; });
  zona.addEventListener('dragover', (e) => { e.preventDefault(); zona.classList.add('es-destino'); });
  zona.addEventListener('dragleave', (e) => { if (!zona.contains(e.relatedTarget)) zona.classList.remove('es-destino'); });
  zona.addEventListener('drop', (e) => { e.preventDefault(); zona.classList.remove('es-destino'); subirProgreso(e.dataTransfer.files[0]); });
}

async function subirProgreso(archivo) {
  if (!archivo) return;
  let r;
  try {
    if (archivo.size > 5e6) throw new Error('Archivo demasiado grande');
    r = Copia.restaurar(await archivo.text());
  } catch {
    document.getElementById('copiaResultado').innerHTML = `<div class="copia-aviso copia-aviso--error">${icono('alert')}
      <div><strong>No pudimos leer ese archivo</strong><p>Elige el archivo <code>mi-progreso-….md</code> que descargaste de esta página, sin modificar su bloque de datos.</p></div></div>`;
    return;
  }
  renderMiAprendizaje();
  const caja = document.getElementById('copiaResultado');
  caja.innerHTML = `<div class="copia-aviso">${icono('check')}
    <div><strong>Progreso cargado</strong><p>${r.nuevas ? `Se ${r.nuevas === 1 ? 'agregó' : 'agregaron'} ${plural(r.nuevas, 'parte completada', 'partes completadas')}. ` : 'Ya tenías todas las partes de este archivo. '}${r.item ? `Continúas en «${esc(r.item.titulo)}».` : ''}</p></div>
    ${r.item ? `<a class="btn btn--primario" href="#/curso/${r.curso.id}/${r.item.id}">Continuar ${icono('arrow-right')}</a>` : ''}</div>`;
  caja.scrollIntoView({ block: 'center' });
  caja.querySelector('a')?.focus({ preventScroll: true });
}

/** Panel de progreso del estudiante: una fila por nivel */
function tablaProgreso(curso) {
  return `<div class="tabla-scroll"><table class="tabla">
    <thead><tr><th scope="col">Nivel</th><th scope="col">Estado</th><th scope="col">Avance</th><th scope="col">Examen</th></tr></thead>
    <tbody>${curso.niveles.map(n => {
      const p = Plataforma.progreso(curso, n.items);
      const ex = n.items.find(i => i.tipo === 'examen');
      const nota = ex && Progreso.examen(curso.id, ex.id);
      const [clase, texto] = p.pct === 100 ? ['estado--ok', 'Completado'] : p.hechos ? ['estado--curso', 'En proceso'] : ['', 'Por empezar'];
      return `<tr><th scope="row">${esc(n.titulo)}</th>
        <td><span class="estado ${clase}">${texto}</span></td>
        <td><div class="tc-progreso">${barra(p.pct)}<span>${p.hechos}/${p.total}</span></div></td>
        <td>${!ex ? 'No tiene' : nota ? `Mejor nota: ${nota.mejor}%` : 'Sin presentar'}</td></tr>`;
    }).join('')}</tbody></table></div>`;
}

/* ================= Error de carga ================= */

function renderErrorCarga() {
  $vista().innerHTML = `<section class="contenedor bloque"><div class="vacio vacio--grande">${icono('alert')}
    <h1>No pudimos cargar el curso</h1><p>Revisa tu conexión a internet y vuelve a intentarlo. Tu progreso está a salvo.</p>
    <button class="btn btn--primario" type="button" onclick="location.reload()">Reintentar</button></div></section>`;
}

/* ================= 404 ================= */

function render404() {
  $vista().innerHTML = `<section class="contenedor bloque"><div class="vacio vacio--grande">${icono('search')}
    <h1>No encontramos esta página</h1><p>Puede que el enlace esté incompleto o que el contenido se haya movido.</p>
    <a class="btn btn--primario" href="#/">Volver al inicio</a></div></section>`;
}
