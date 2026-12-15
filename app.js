(() => {
  const SVGNS = 'http://www.w3.org/2000/svg';
  // Dirección pública donde se aloja la web. Se usa para el QR cuando la página
  // se abre en local (file://) y no se puede deducir de la propia URL.
  const PUBLIC_URL = 'https://alvaromdx.github.io/nuestro-primer-viaje/';
  const N = STEPS.length;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel) => document.querySelector(sel);
  const svg = $('#map');
  const gBase = $('#base');
  const gStrings = $('#strings');
  const gGhosts = $('#ghosts');
  const gPins = $('#pins');
  const gXmas = $('#xmas');
  const card = $('#card');
  const prevBtn = $('#prev');
  const nextBtn = $('#next');
  const zoomBtn = $('#zoomOut');

  const state = {
    i: 0,
    choices: {},
    filters: { price: new Set(), type: new Set() },
    overview: false,
  };

  gBase.innerHTML = baseMapSvg();
  $('#stopCount').textContent = N;

  // ---------- Datos derivados ----------
  function resolve(k) {
    const s = STEPS[k];
    if (!s.choice) return s;
    return s.options.find((o) => o.id === state.choices[s.id]) || null;
  }

  function pointsUpTo(i) {
    const pts = [];
    for (let k = 0; k <= i; k++) {
      const loc = resolve(k);
      if (loc) pts.push({ k, n: k + 1, x: loc.x, y: loc.y, choice: !!STEPS[k].choice, key: `${k}@${loc.x},${loc.y}` });
    }
    return pts;
  }

  function visibleOptions(s) {
    if (!s.filters) return s.options;
    const { price, type } = state.filters;
    return s.options.filter((o) => state.choices[s.id] === o.id
      || ((!price.size || price.has(o.price)) && (!type.size || type.has(o.type))));
  }

  function siteUrl() {
    return location.protocol.startsWith('http') ? location.origin + location.pathname : PUBLIC_URL;
  }

  function summaryUrl() {
    const c = Object.entries(state.choices).map(([k, v]) => `${k}:${v}`).join(',');
    return `${siteUrl()}?resumen=1&c=${encodeURIComponent(c)}`;
  }

  // ---------- Cámara (viewBox animado) ----------
  let cam = { x: 0, y: 0, w: 1000, h: 1000 };
  let camRaf = 0;

  function applyCam(c) {
    svg.setAttribute('viewBox', `${c.x.toFixed(1)} ${c.y.toFixed(1)} ${c.w.toFixed(1)} ${c.h.toFixed(1)}`);
  }

  function aspect() {
    const r = svg.getBoundingClientRect();
    return r.width && r.height ? r.width / r.height : 1;
  }

  function fitBox(points, min = 380, pad = 80) {
    const xs = points.map((p) => p.x);
    const ys = points.flatMap((p) => [p.y, p.y - 45]);
    const minx = Math.min(...xs) - pad;
    const maxx = Math.max(...xs) + pad;
    const miny = Math.min(...ys) - pad;
    const maxy = Math.max(...ys) + pad;
    let w = Math.max(maxx - minx, min);
    let h = Math.max(maxy - miny, min);
    const ar = aspect();
    if (w / h < ar) w = h * ar; else h = w / ar;
    const cx = (minx + maxx) / 2;
    const cy = (miny + maxy) / 2;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }

  const overviewBox = () => fitBox([{ x: 0, y: 45 }, { x: 1000, y: 1000 }], 0, 0);

  function moveCam(target, dur = 1000) {
    cancelAnimationFrame(camRaf);
    if (reduceMotion || dur === 0) { cam = target; applyCam(cam); return; }
    const from = { ...cam };
    const t0 = performance.now();
    const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const e = ease(p);
      cam = {
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
        w: from.w + (target.w - from.w) * e,
        h: from.h + (target.h - from.h) * e,
      };
      applyCam(cam);
      if (p < 1) camRaf = requestAnimationFrame(tick);
    };
    camRaf = requestAnimationFrame(tick);
  }

  function cameraFor(i) {
    const s = STEPS[i];
    const pts = pointsUpTo(i);
    const prev = pts.filter((p) => p.k < i).slice(-1);
    if (s.choice && !state.choices[s.id]) {
      return fitBox([...prev, ...visibleOptions(s)], 360);
    }
    const cur = pts.find((p) => p.k === i);
    if (i === 0) return fitBox([cur], 520);
    return fitBox([...prev, cur], 380);
  }

  // ---------- Mapa: chinchetas, hilo y opciones ----------
  const shownPins = new Set();
  const shownStrings = new Set();

  function mk(tag, attrs) {
    const el = document.createElementNS(SVGNS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  function drawIn(el) {
    const len = el.getTotalLength();
    el.style.strokeDasharray = len;
    el.style.strokeDashoffset = len;
    el.getBoundingClientRect();
    el.style.transition = 'stroke-dashoffset .9s ease .35s';
    el.style.strokeDashoffset = '0';
  }

  function renderRoute(i, animate = true) {
    const pts = pointsUpTo(i);
    const pinKeys = new Set(pts.map((p) => p.key));
    for (const k of [...shownPins]) if (!pinKeys.has(k)) shownPins.delete(k);

    gPins.innerHTML = pts.map((p) => pinSvg(p, { drop: animate && !reduceMotion && !shownPins.has(p.key) })).join('');
    pts.forEach((p) => shownPins.add(p.key));

    gStrings.innerHTML = '';
    const stringKeys = new Set();
    for (let j = 1; j < pts.length; j++) {
      const key = `${pts[j - 1].key}>${pts[j].key}`;
      stringKeys.add(key);
      const d = stringPath(pts[j - 1], pts[j]);
      const shadow = mk('path', { d, class: 'thread-shadow', transform: 'translate(2 3)' });
      const thread = mk('path', { d, class: 'thread' });
      gStrings.append(shadow, thread);
      if (animate && !reduceMotion && !shownStrings.has(key)) { drawIn(shadow); drawIn(thread); }
    }
    for (const k of [...shownStrings]) if (!stringKeys.has(k)) shownStrings.delete(k);
    stringKeys.forEach((k) => shownStrings.add(k));
  }

  function ghostMark(o) {
    const src = o.logo || (o.photo && `img/fotos/${o.photo}.jpg?v=5`);
    if (src) return `<clipPath id="gc-${o.id}"><circle r="14.5"/></clipPath>
      <image href="${src}" x="-14.5" y="-14.5" width="29" height="29" preserveAspectRatio="xMidYMid slice" clip-path="url(#gc-${o.id})"/>`;
    if (o.badge) return `<circle r="14.5" fill="${o.badge.bg}"/><text y="4" text-anchor="middle" font-size="10" font-weight="800" fill="${o.badge.fg}" font-family="Figtree, sans-serif">${o.badge.text.replace(/<br>.*$/, '').replace(/&shy;/g, '')}</text>`;
    return `<text y="6.5" text-anchor="middle" font-size="18">${o.emoji}</text>`;
  }

  function renderGhosts(i) {
    gGhosts.innerHTML = '';
    const s = STEPS[i];
    if (!s || !s.choice) return;
    for (const o of visibleOptions(s)) {
      if (state.choices[s.id] === o.id) continue;
      const g = mk('g', {
        class: 'ghost', transform: `translate(${o.x} ${o.y})`,
        tabindex: '0', role: 'button', 'aria-label': `Elegir ${o.name}`,
      });
      g.innerHTML = `<title>${o.name}</title>
        <circle class="ring" r="18" fill="#fffaf0" stroke="#3b2a1a" stroke-width="2" stroke-dasharray="4 3"/>
        ${ghostMark(o)}`;
      g.addEventListener('click', () => choose(s, o.id));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(s, o.id); }
      });
      gGhosts.append(g);
    }
  }

  // ---------- Tarjeta ----------
  function photoHtml(key, short = false) {
    if (!key) return '';
    const c = PHOTO_CREDITS[key] || {};
    const caption = c.own ? 'Foto nuestra 📸'
      : `<a href="${c.url}" target="_blank" rel="noopener">Foto: ${c.author}${short ? '' : ` · ${c.license}`}</a>`;
    return `<figure class="snap"><img src="img/fotos/${key}.jpg?v=5" alt="" loading="lazy">
      <figcaption>${caption}</figcaption></figure>`;
  }

  // Logo, insignia o foto de cada opción; si no hay, el emoji de siempre.
  function optionMark(o) {
    if (o.logo) return `<span class="emoji mark"><img src="${o.logo}" alt=""></span>`;
    if (o.badge) return `<span class="emoji mark badge" style="background:${o.badge.bg};color:${o.badge.fg}">${o.badge.text}</span>`;
    if (o.photo) return `<span class="emoji mark"><img src="img/fotos/${o.photo}.jpg?v=5" alt=""></span>`;
    return `<span class="emoji" aria-hidden="true">${o.emoji}</span>`;
  }

  function stampHtml(s) {
    return `<div class="stamp" aria-hidden="true"><b>${s.time}</b><small>26 dic</small></div>`;
  }

  function cartaStrip(o) {
    if (!o.carta) return '';
    return `<span class="carta-strip" aria-hidden="true">${o.carta.map((c) => `<img src="img/carta/${c.src}.jpg" alt="" loading="lazy">`).join('')}</span>`;
  }

  function cartaGallery(o) {
    if (!o || !o.carta) return '';
    return `<div class="carta-gal"><p class="carta-title">De la carta</p><div class="carta-row">${o.carta.map((c) =>
      `<button type="button" class="carta-thumb" data-src="img/carta/${c.src}.jpg" data-cap="${c.cap}"><img src="img/carta/${c.src}.jpg" alt="">${c.cap}</button>`).join('')}</div></div>`;
  }

  function optionHtml(s, o) {
    const chosen = state.choices[s.id] === o.id;
    const meta = [o.price && `<span class="price">${o.price}</span>`, o.type, o.tag].filter(Boolean).join(' · ');
    return `<button type="button" class="option" data-opt="${o.id}" aria-pressed="${chosen}">
      ${optionMark(o)}
      <span class="name">${o.name}${chosen ? ' <span aria-hidden="true">📍</span>' : ''}</span>
      <span class="meta">${meta}${o.place ? ` · ${o.place}` : ''}</span>
      <span class="blurb">${o.blurb}</span>
      ${cartaStrip(o)}
      ${o.how ? `<span class="how">🚇 ${o.how}</span>` : ''}
    </button>`;
  }

  function filtersHtml(s) {
    const prices = [...new Set(s.options.map((o) => o.price))].sort((a, b) => a.length - b.length);
    const types = [...new Set(s.options.map((o) => o.type))];
    const chip = (group, v) => `<button type="button" class="chip" data-group="${group}" data-val="${v}" aria-pressed="${state.filters[group].has(v)}">${v}</button>`;
    return `<div class="filters" role="group" aria-label="Filtrar por precio">${prices.map((p) => chip('price', p)).join('')}</div>
      <div class="filters" role="group" aria-label="Filtrar por tipo de cocina">${types.map((t) => chip('type', t)).join('')}</div>`;
  }

  function renderCard(i, enter = true) {
    const s = STEPS[i];
    let html = `${stampHtml(s)}<p class="card-num">Parada ${i + 1} de ${N}</p>`;
    if (s.choice) {
      const chosen = resolve(i);
      html += `<h2>${s.emoji} ${chosen ? chosen.name : s.title}</h2>
        ${chosen && chosen.photo ? photoHtml(chosen.photo) : ''}
        ${cartaGallery(chosen)}
        <p class="question">${s.question}</p>
        ${s.filters ? filtersHtml(s) : ''}
        <div class="options">${visibleOptions(s).map((o) => optionHtml(s, o)).join('')}</div>
        ${visibleOptions(s).length === 0 ? '<p class="pick-hint">Ninguna opción con esos filtros.</p>' : ''}
        ${s.note ? `<p class="choice-note">${s.note}</p>` : ''}
        ${chosen ? '' : '<p class="pick-hint">Elige una opción aquí o tocando su marca en el mapa.</p>'}`;
    } else {
      html += `<h2>${s.emoji} ${s.title}</h2>
        ${s.photo2 ? `<div class="snaps">${photoHtml(s.photo, true)}${photoHtml(s.photo2, true)}</div>` : photoHtml(s.photo)}
        <p class="place">📍 ${s.place}</p>
        <p class="desc">${s.desc}</p>
        ${s.tips.length ? `<ul class="tips">${s.tips.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}`;
    }
    card.innerHTML = html;
    if (enter) {
      card.classList.remove('enter');
      void card.offsetWidth;
      card.classList.add('enter');
      card.scrollTop = 0;
    }

    card.querySelectorAll('.option').forEach((b) => b.addEventListener('click', () => choose(s, b.dataset.opt)));
    card.querySelectorAll('.snap img').forEach((img) => img.addEventListener('click', () =>
      openPhoto(img.src, s.choice ? (resolve(i)?.name || s.title) : s.title, '')));
    card.querySelectorAll('.carta-thumb').forEach((b) => b.addEventListener('click', () =>
      openPhoto(b.dataset.src, b.dataset.cap, resolve(i)?.name || '')));
    card.querySelectorAll('.chip').forEach((b) => b.addEventListener('click', () => {
      const set = state.filters[b.dataset.group];
      if (set.has(b.dataset.val)) set.delete(b.dataset.val); else set.add(b.dataset.val);
      renderCard(i, false);
      renderGhosts(i);
      if (!state.choices[s.id]) moveCam(cameraFor(i), 600);
      card.querySelector(`.chip[data-group="${b.dataset.group}"][data-val="${b.dataset.val}"]`)?.focus();
    }));
  }

  function renderNav() {
    const s = STEPS[state.i];
    prevBtn.disabled = state.i === 0;
    nextBtn.disabled = !!(s.choice && !state.choices[s.id]);
    nextBtn.textContent = state.i === N - 1 ? 'Terminar el viaje ♥' : 'Siguiente →';
    $('#stepCount').textContent = `${state.i + 1} / ${N}`;
    $('#barFill').style.width = `${((state.i + 1) / N) * 100}%`;
  }

  function go(i, { enter = true, camDur = 1100 } = {}) {
    state.i = i;
    state.overview = false;
    zoomBtn.textContent = '⤢ Ver todo';
    renderRoute(i);
    renderGhosts(i);
    renderCard(i, enter);
    renderNav();
    moveCam(cameraFor(i), camDur);
  }

  function choose(s, optId) {
    const idx = STEPS.indexOf(s);
    if (idx !== state.i) return;
    const focusedOpt = document.activeElement?.dataset?.opt;
    state.choices[s.id] = optId;
    go(idx, { enter: false, camDur: 900 });
    if (focusedOpt) card.querySelector(`.option[data-opt="${optId}"]`)?.focus({ preventScroll: true });
    // Sube la tarjeta para que se vea la foto o la carta de lo elegido.
    card.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  // ---------- Final, QR y PDF ----------
  function finish() {
    gGhosts.innerHTML = '';
    renderRoute(N - 1);
    moveCam(overviewBox(), 1400);
    state.overview = true;
    zoomBtn.textContent = '⤡ Volver a la parada';
    setTimeout(showFinale, reduceMotion ? 0 : 1500);
  }

  function showFinale() {
    const url = summaryUrl();
    const qr = qrcode(0, 'M');
    qr.addData(url);
    qr.make();
    $('#qr').innerHTML = qr.createSvgTag({ cellSize: 6, margin: 2, scalable: true });
    $('#summaryLink').href = url;
    $('#dedicationCard').hidden = false;
    $('#qrCard').hidden = true;
    $('#finale').hidden = false;
    throwHearts();
    $('#toQr').focus();
  }

  function showQrCard() {
    $('#dedicationCard').hidden = true;
    $('#qrCard').hidden = false;
    $('#pdfBtn').focus();
  }

  function throwHearts() {
    if (reduceMotion) return;
    const box = $('.hearts');
    box.innerHTML = '';
    const glyphs = ['♥', '❤', '✦', '♥'];
    for (let k = 0; k < 42; k++) {
      const h = document.createElement('span');
      h.textContent = glyphs[k % glyphs.length];
      h.style.left = `${Math.random() * 100}%`;
      h.style.fontSize = `${14 + Math.random() * 22}px`;
      h.style.animationDuration = `${3.5 + Math.random() * 3}s`;
      h.style.animationDelay = `${Math.random() * 2.5}s`;
      h.style.color = Math.random() > 0.3 ? '#d7263d' : '#ffd9a0';
      box.append(h);
    }
  }

  function legendItems() {
    return STEPS.map((s, k) => {
      const loc = resolve(k);
      const name = s.choice ? (loc ? loc.name : `${s.title} (sin elegir)`) : s.title;
      const sub = s.choice ? (loc ? (loc.place || loc.tag || '') : '') : s.place;
      return { n: k + 1, time: s.time, name, sub, choice: !!s.choice };
    });
  }

  function svgToJpeg(svgStr, size) {
    return new Promise((resolveImg, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#f7ecd0';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        resolveImg(c.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = reject;
      img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgStr)}`;
    });
  }

  // Las fuentes estándar de jsPDF no tienen flechas: se sustituyen por algo imprimible.
  const pdfText = (t) => t.replace(/→/g, '>');

  async function buildPdf(btn) {
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Preparando PDF…';
    try {
      const pts = pointsUpTo(N - 1);
      const img = await svgToJpeg(staticMapSvg(pts, 1800), 1800);
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

      doc.setFillColor(247, 236, 208);
      doc.rect(0, 0, 297, 210, 'F');

      doc.setFont('times', 'bolditalic');
      doc.setFontSize(24);
      doc.setTextColor(200, 16, 46);
      doc.text('Nuestro primer viaje', 10, 15);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(59, 42, 26);
      doc.text('Ainhoa & Álvaro · Madrid · sábado 26 de diciembre de 2026', 10, 21);

      doc.addImage(img, 'JPEG', 10, 25, 176, 176);
      doc.setDrawColor(59, 42, 26);
      doc.setLineWidth(0.6);
      doc.rect(10, 25, 176, 176);

      doc.setFont('times', 'bolditalic');
      doc.setFontSize(15);
      doc.setTextColor(200, 16, 46);
      doc.text('Itinerario', 194, 15);

      let y = 24;
      for (const it of legendItems()) {
        if (it.choice) doc.setFillColor(227, 163, 58); else doc.setFillColor(215, 38, 61);
        doc.circle(196.5, y - 1.3, 2.6, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(255, 255, 255);
        doc.text(String(it.n), 196.5, y - 0.2, { align: 'center' });

        doc.setTextColor(59, 42, 26);
        doc.setFontSize(8.5);
        doc.text(it.time, 201, y);
        const nameLines = doc.splitTextToSize(pdfText(it.name), 76);
        doc.text(nameLines, 212, y);
        y += nameLines.length * 3.6;
        if (it.sub) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(107, 86, 64);
          const subLines = doc.splitTextToSize(pdfText(it.sub), 76).slice(0, 2);
          doc.text(subLines, 212, y);
          y += subLines.length * 3.2;
        }
        y += 2.4;
      }

      doc.setDrawColor(200, 16, 46);
      doc.setLineWidth(0.3);
      doc.line(194, y + 1, 288, y + 1);
      doc.setFont('times', 'italic');
      doc.setFontSize(9.5);
      doc.setTextColor(59, 42, 26);
      const quote = doc.splitTextToSize(`«${TRIP.dedication}»`, 94);
      doc.text(quote, 194, y + 6);
      doc.setTextColor(200, 16, 46);
      doc.text(`${TRIP.signature}`, 288, y + 6 + quote.length * 4, { align: 'right' });

      doc.save('nuestro-primer-viaje.pdf');
    } catch (err) {
      console.error(err);
      alert('No se ha podido generar el PDF. Prueba de nuevo.');
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  // ---------- Modo resumen (lo que abre el QR) ----------
  function startSummary(params) {
    document.body.classList.add('summary');
    $('#intro').hidden = true;
    for (const pair of (params.get('c') || '').split(',')) {
      const [k, v] = pair.split(':');
      const s = STEPS.find((st) => st.id === k && st.choice);
      if (s && s.options.some((o) => o.id === v)) state.choices[k] = v;
    }
    state.i = N - 1;
    renderRoute(N - 1, false);
    requestAnimationFrame(() => moveCam(overviewBox(), 0));

    const items = legendItems().map((it) => `<li>
      <span class="n${it.choice ? ' c' : ''}">${it.n}</span>
      <span class="t">${it.time}</span>
      <span class="what"><b>${it.name}</b>${it.sub ? `<small>${it.sub}</small>` : ''}</span>
    </li>`).join('');
    card.innerHTML = `<figure class="polaroid" style="width:150px;float:right;transform:rotate(4deg);margin:0 0 10px 10px"><img src="foto.jpg" alt="Ainhoa y Álvaro"></figure>
      <p class="card-num">Madrid · sábado 26 de diciembre</p>
      <h2>Nuestro primer viaje</h2>
      <p class="place">Ainhoa &amp; Álvaro</p>
      <p class="dedication-quote">«${TRIP.dedication}»<br><span style="color:#c8102e">${TRIP.signature} ♥</span></p>
      <ol class="legend">${items}</ol>
      <div class="finale-actions">
        <button id="pdfBtn2" class="btn primary" type="button">Descargar PDF</button>
        <a class="btn ghost" href="${siteUrl()}">Ver la presentación</a>
      </div>`;
    $('#pdfBtn2').addEventListener('click', (e) => buildPdf(e.currentTarget));
  }

  // ---------- Portada ----------
  function countdownText() {
    const tripDay = new Date('2026-12-26T00:00:00');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((tripDay - today) / 86400000);
    if (days > 1) return `Faltan ${days} días ✦`;
    if (days === 1) return '¡Es mañana! ✦';
    if (days === 0) return '¡Es hoy! ✦';
    return 'Ya lo vivimos ♥';
  }

  function start() {
    state.choices = {};
    state.filters.price.clear();
    state.filters.type.clear();
    $('#intro').hidden = true;
    go(0);
    nextBtn.focus();
  }

  // ---------- Eventos ----------
  prevBtn.addEventListener('click', () => { if (state.i > 0) go(state.i - 1); });
  nextBtn.addEventListener('click', () => {
    if (nextBtn.disabled) return;
    if (state.i < N - 1) go(state.i + 1); else finish();
  });
  zoomBtn.addEventListener('click', () => {
    state.overview = !state.overview;
    zoomBtn.textContent = state.overview ? '⤡ Volver a la parada' : '⤢ Ver todo';
    moveCam(state.overview ? overviewBox() : cameraFor(state.i), 900);
  });
  $('#start').addEventListener('click', start);
  $('#pdfBtn').addEventListener('click', (e) => buildPdf(e.currentTarget));
  $('#again').addEventListener('click', () => { $('#finale').hidden = true; nextBtn.focus(); });
  $('#toQr').addEventListener('click', showQrCard);
  $('#dedicationText').textContent = TRIP.dedication;
  $('#dedicationSign').textContent = TRIP.signature;

  // ---------- Foto en grande ----------
  const photoBox = $('#photoBox');
  let photoReturn = null;
  function openPhoto(src, title, text) {
    photoReturn = document.activeElement;
    $('#pbImg').src = src;
    $('#pbTitle').textContent = title;
    $('#pbText').textContent = text;
    photoBox.hidden = false;
    $('#pbClose').focus();
  }
  function closePhoto() {
    photoBox.hidden = true;
    photoReturn?.focus?.();
  }
  $('#pbClose').addEventListener('click', closePhoto);
  photoBox.addEventListener('click', (e) => { if (e.target === photoBox) closePhoto(); });

  // ---------- Navidad en el mapa ----------
  gXmas.innerHTML = XMAS.map((x) => `<g class="xmas" data-id="${x.id}" transform="translate(${x.x} ${x.y})" tabindex="0" role="button" aria-label="${x.name}">
      <title>${x.name}</title><circle class="xmas-glow" r="18"/>
      <circle class="xmas-dot" r="13" fill="#1d5a3a" stroke="#f3c64a" stroke-width="2.5"/>
      <text y="5" text-anchor="middle" font-size="14">🎄</text></g>`).join('');
  const openXmas = (g) => {
    const x = XMAS.find((v) => v.id === g.dataset.id);
    openPhoto(`img/navidad/${x.id}.jpg`, x.name, x.text);
  };
  gXmas.addEventListener('click', (e) => { const g = e.target.closest('.xmas'); if (g) openXmas(g); });
  gXmas.addEventListener('keydown', (e) => {
    const g = e.target.closest('.xmas');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openXmas(g); }
  });

  document.addEventListener('keydown', (e) => {
    if (!photoBox.hidden) { if (e.key === 'Escape') closePhoto(); return; }
    if (!$('#lock').hidden) return;
    if (!$('#intro').hidden) { if (e.key === 'Enter') start(); return; }
    if (!$('#finale').hidden) { if (e.key === 'Escape') $('#finale').hidden = true; return; }
    if (document.body.classList.contains('summary')) return;
    const tag = document.activeElement?.tagName;
    if (e.key === 'ArrowRight' && tag !== 'INPUT') nextBtn.click();
    if (e.key === 'ArrowLeft' && tag !== 'INPUT') prevBtn.click();
  });

  window.addEventListener('resize', () => {
    const target = state.overview || document.body.classList.contains('summary') ? overviewBox() : cameraFor(state.i);
    moveCam(target, 0);
  });

  // ---------- Candado hasta el día de la presentación ----------
  // Quien abra la web con ?llave=hakuna-matata entra antes de tiempo, y el navegador
  // lo recuerda. No es seguridad de verdad: solo evita que se vea el plan por accidente.
  const SECRET_KEY = 'hakuna-matata';
  const KEY_STORAGE = 'npv-llave';

  function isLocked(params) {
    if (Date.now() >= new Date(TRIP.unlockAt).getTime()) return false;
    if (params.get('llave') === 'cerrar') {
      try { localStorage.removeItem(KEY_STORAGE); } catch (e) { /* nada que borrar */ }
      history.replaceState(null, '', location.pathname);
      return true;
    }
    if (params.get('llave') === SECRET_KEY) {
      try { localStorage.setItem(KEY_STORAGE, '1'); } catch (e) { /* sin almacenamiento: vale solo esta vez */ }
      history.replaceState(null, '', location.pathname);
      return false;
    }
    try { return localStorage.getItem(KEY_STORAGE) !== '1'; } catch (e) { return true; }
  }

  function showLock() {
    $('#intro').hidden = true;
    $('#lock').hidden = false;
    requestAnimationFrame(() => moveCam(overviewBox(), 0));
    const target = new Date(TRIP.unlockAt).getTime();
    const pad = (n) => String(n).padStart(2, '0');
    const tick = () => {
      const left = Math.max(0, target - Date.now());
      if (left === 0) { location.reload(); return; }
      const s = Math.floor(left / 1000);
      $('#cdD').textContent = pad(Math.floor(s / 86400));
      $('#cdH').textContent = pad(Math.floor((s % 86400) / 3600));
      $('#cdM').textContent = pad(Math.floor((s % 3600) / 60));
      $('#cdS').textContent = pad(s % 60);
    };
    tick();
    setInterval(tick, 1000);
    $('#peekBtn').addEventListener('click', peek);
    $('#pwForm').addEventListener('submit', tryPassword);
  }

  // Solo se guarda el hash: la contraseña no aparece en el código de la página.
  const PASSWORD_SHA256 = '0445c555d2fda2887f5d14ae3d1996be2b116373bb8a7652d760f39e57c2887a';

  async function sha256(text) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  async function tryPassword(e) {
    e.preventDefault();
    const form = $('#pwForm');
    const input = $('#pw');
    const ok = !!(window.crypto && crypto.subtle) && (await sha256(input.value.trim())) === PASSWORD_SHA256;
    if (!ok) {
      $('#pwMsg').textContent = input.value ? 'Esa no es… prueba otra vez' : 'Escribe la contraseña';
      form.classList.remove('wrong'); void form.offsetWidth; form.classList.add('wrong');
      input.select();
      return;
    }
    try { localStorage.setItem(KEY_STORAGE, '1'); } catch (err) { /* sin almacenamiento: vale solo esta vez */ }
    $('#pwMsg').textContent = '';
    const lock = $('#lock');
    lock.classList.add('opening');
    setTimeout(() => { lock.hidden = true; lock.classList.remove('opening'); startNormal(); }, reduceMotion ? 0 : 1100);
  }

  // Cada pista abre una ventana nítida a un trozo distinto de la web, elegido al
  // azar: una zona del mapa, la tarjeta de una parada, las opciones de comida,
  // el título o el principio de la ruta. Nada del teatro ni de la cena.
  const PEEK_MAP_SPOTS = [{ x: 690, y: 540 }, { x: 850, y: 640 }, { x: 268, y: 552 }, { x: 200, y: 398 }];
  const PEEK_STOPS = ['eci', 'mercadillo', 'palacio', 'cibeles', 'puerta', 'sol', 'fuencarral', 'granvia'];
  const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const PEEK_KINDS = {
    ticket() {
      // Una foto del billete, no el billete real: se ve pero no da acceso.
      const img = $('#peekTicket');
      img.hidden = false;
      const r = img.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: Math.hypot(r.width, r.height) / 2 + 12 };
    },
    map() {
      moveCam(fitBox([pickOne(PEEK_MAP_SPOTS)], 240), 0);
      return circleOver($('.paper').getBoundingClientRect(), 0.38);
    },
    stop() {
      const id = pickOne(PEEK_STOPS);
      renderCard(STEPS.findIndex((s) => s.id === id), false);
      return cardCircle();
    },
    comida() {
      renderCard(STEPS.findIndex((s) => s.id === 'comida'), false);
      return cardCircle(0.75);
    },
    title() {
      const r = $('.topbar').getBoundingClientRect();
      const brand = $('.brand').getBoundingClientRect();
      return { x: brand.left + brand.width / 2, y: r.top + r.height / 2, r: Math.max(brand.width * 0.62, 90) };
    },
    route() {
      renderRoute(2, false);
      moveCam(fitBox(pointsUpTo(2), 120), 0);
      return circleOver($('.paper').getBoundingClientRect(), 0.42);
    },
  };
  function circleOver(rect, k) {
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2, r: Math.min(rect.width, rect.height) * k };
  }
  function cardCircle(yShare = 0.5) {
    card.scrollTop = 0;
    const r = card.getBoundingClientRect();
    const cy = r.top + Math.min(r.height * yShare, 260);
    return { x: r.left + r.width / 2, y: cy, r: Math.min(r.width * 0.62, 300) };
  }
  // Tres pistas de tipos distintos en orden aleatorio; el billete siempre sale.
  const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((p) => p[1]);
  const peekPlan = shuffle(['ticket', ...shuffle(Object.keys(PEEK_KINDS).filter((k) => k !== 'ticket')).slice(0, 2)]);
  let peeksUsed = 0;
  let peeking = false;

  function resetBehindLock() {
    $('#peekTicket').hidden = true;
    card.innerHTML = '';
    gPins.innerHTML = '';
    gStrings.innerHTML = '';
    shownPins.clear();
    shownStrings.clear();
    moveCam(overviewBox(), 0);
  }

  function peek() {
    if (peeking || peeksUsed >= peekPlan.length) return;
    peeking = true;
    const lock = $('#lock');
    const spot = PEEK_KINDS[peekPlan[peeksUsed++]]();
    const maxR = spot.r;
    lock.style.setProperty('--px', `${spot.x}px`);
    lock.style.setProperty('--py', `${spot.y}px`);
    lock.style.setProperty('--pr', reduceMotion ? `${maxR}px` : '0px');
    lock.classList.add('peeking');

    const animateR = (from, to, dur) => new Promise((done) => {
      if (reduceMotion) { lock.style.setProperty('--pr', `${to}px`); done(); return; }
      const t0 = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const e = 1 - Math.pow(1 - p, 3);
        lock.style.setProperty('--pr', `${from + (to - from) * e}px`);
        if (p < 1) requestAnimationFrame(step); else done();
      };
      requestAnimationFrame(step);
    });

    animateR(0, maxR, 650)
      .then(() => new Promise((r) => setTimeout(r, 2600)))
      .then(() => animateR(maxR, 0, 450))
      .then(() => {
        lock.classList.remove('peeking');
        resetBehindLock();
        const left = peekPlan.length - peeksUsed;
        $('#peekLeft').textContent = left > 0
          ? `Te ${left === 1 ? 'queda 1 pista' : `quedan ${left} pistas`}.`
          : 'No quedan más pistas. Toca esperar ♥';
        $('#peekBtn').disabled = left === 0;
        peeking = false;
        $('#peekBtn').focus();
      });
  }

  // ---------- Arranque ----------
  const params = new URLSearchParams(location.search);
  if (params.has('resumen')) {
    startSummary(params);
  } else if (isLocked(params)) {
    showLock();
  } else {
    startNormal();
  }

  function startNormal() {
    resetBehindLock();
    $('#intro').hidden = false;
    $('#countdown').textContent = countdownText();
    renderCard(0, false);
    renderNav();
    requestAnimationFrame(() => moveCam(overviewBox(), 0));
  }
})();
