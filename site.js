// Tendine del menu, slideshow, comparsa allo scroll, schede giovanili, filtro notizie, modulo contatti.

// Menu a tendina su mobile (sotto i 960px): apre il pannello, blocca lo scroll della pagina, Esc lo chiude
const menuBtn = document.querySelector('.menu-toggle');
const menuPanel = document.getElementById('mobile-menu');
if (menuBtn && menuPanel) {
  const page = location.pathname.split('/').pop() || 'index.html';
  menuPanel.querySelectorAll('a').forEach((a) => { if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page'); });
  const setMenu = (open) => {
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    document.querySelector('.header').classList.toggle('menu-open', open);
    document.documentElement.classList.toggle('menu-locked', open);
    if (open) {
      menuPanel.hidden = false;
      requestAnimationFrame(() => requestAnimationFrame(() => menuPanel.classList.add('is-open')));
    } else {
      menuPanel.classList.remove('is-open');
      setTimeout(() => { if (menuBtn.getAttribute('aria-expanded') === 'false') menuPanel.hidden = true; }, 240);
    }
  };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menuPanel.querySelectorAll('.mobile-menu__toggle').forEach((t) => t.addEventListener('click', () => {
    const open = t.getAttribute('aria-expanded') !== 'true';
    t.setAttribute('aria-expanded', open);
    document.getElementById(t.getAttribute('aria-controls')).classList.toggle('is-open', open);
  }));
  menuPanel.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); } });
  matchMedia('(min-width: 961px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });
}

// Header: trasparente sopra l'hero, azzurro chiaro sfocato appena si scorre la pagina
const header = document.querySelector('.header');
if (header) {
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 10);
  onScroll();
  addEventListener('scroll', onScroll, { passive: true });
}

// Scritta che scorre nell'hero: velocità costante (circa 100px al secondo, come Club Brugge)
document.querySelectorAll('.marquee__track').forEach((track) => {
  const setSpeed = () => {
    const group = track.firstElementChild;
    if (group) track.style.setProperty('--marquee-duration', `${group.getBoundingClientRect().width / 100}s`);
  };
  setSpeed();
  addEventListener('resize', setSpeed);
  document.fonts?.ready.then(setSpeed);
});

// Slideshow della home: 4 secondi per immagine (la durata è nella barra di avanzamento in CSS)
const show = document.querySelector('.slideshow');
if (show && show.querySelectorAll(".slide").length > 1) { // con una sola immagine niente slideshow
  const slides = [...show.querySelectorAll('.slide')];
  const dots = [...show.querySelectorAll('.slide-dot')];
  const pause = show.querySelector('.slide-pause');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DURATION = 4000;
  let current = 0, timer, startedAt = 0, elapsed = 0;
  const paused = () => show.classList.contains('is-paused');
  // Avvia il conto alla rovescia per il tempo che resta sull'immagine corrente
  function schedule() {
    clearTimeout(timer);
    if (paused()) return;
    startedAt = performance.now();
    timer = setTimeout(() => go(current + 1), DURATION - elapsed);
  }
  function go(i) {
    current = (i + slides.length) % slides.length;
    elapsed = 0;
    slides.forEach((s, n) => s.classList.toggle('is-active', n === current));
    dots.forEach((d, n) => {
      d.classList.remove('is-active');
      if (n === current) { void d.offsetWidth; d.classList.add('is-active'); } // fa ripartire la barra
      d.setAttribute('aria-current', n === current ? 'true' : 'false');
    });
    show.dataset.current = current;
    header?.classList.toggle('on-light', slides[current].classList.contains('slide--logo'));
    schedule();
  }
  function setPaused(p) {
    if (p && !paused()) { clearTimeout(timer); elapsed += performance.now() - startedAt; }
    show.classList.toggle('is-paused', p);
    pause.setAttribute('aria-label', p ? 'Riprendi lo slideshow' : 'Metti in pausa lo slideshow');
    if (!p) schedule();
  }
  dots.forEach((d, n) => d.addEventListener('click', () => go(n)));
  pause.addEventListener('click', () => setPaused(!paused()));
  if (reduce) { // con movimento ridotto non scorre da solo
    show.classList.add('is-paused');
    pause.setAttribute('aria-label', 'Riprendi lo slideshow');
  }
  go(0);
  // Durante l'animazione d'ingresso lo slideshow aspetta; riparte da capo quando finisce
  if (document.documentElement.classList.contains('intro-on')) {
    clearTimeout(timer);
    dots[0]?.classList.remove('is-active');
    addEventListener('intro:fine', () => go(0), { once: true });
  }
}

// Animazione d'ingresso della home: NOI, SIAMO, TREVIGLIO uno alla volta su fondo azzurro,
// poi il fondo sparisce e la scritta che scorre parte con TREVIGLIO esattamente nello stesso punto.
const intro = document.querySelector('.intro');
if (intro && document.documentElement.classList.contains('intro-on')) {
  const root = document.documentElement;
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  scrollTo(0, 0);
  root.classList.add('menu-locked'); // niente scroll durante l'ingresso
  // Blocca anche rotella, trackpad, dita e tasti finché l'ingresso non è finito
  const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Spacebar'];
  const stopScroll = (e) => { if (root.classList.contains('intro-on')) e.preventDefault(); };
  const stopKeys = (e) => { if (root.classList.contains('intro-on') && SCROLL_KEYS.includes(e.key)) e.preventDefault(); };
  addEventListener('wheel', stopScroll, { passive: false });
  addEventListener('touchmove', stopScroll, { passive: false });
  addEventListener('keydown', stopKeys);
  addEventListener('intro:fine', () => {
    removeEventListener('wheel', stopScroll);
    removeEventListener('touchmove', stopScroll);
    removeEventListener('keydown', stopKeys);
  }, { once: true });
  const words = [...intro.querySelectorAll('.intro__word')];
  const bg = intro.querySelector('.intro__bg');
  const ease = 'cubic-bezier(.23, 1, .32, 1)';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const finish = () => {
    root.classList.add('intro-done');
    root.classList.remove('intro-on', 'menu-locked');
    try { sessionStorage.setItem('intro-vista', '1'); } catch (e) {}
    dispatchEvent(new Event('intro:fine'));
  };
  const stage = intro.querySelector('.intro__stage');
  const track = document.querySelector('.marquee__track');
  // Rettangolo delle lettere di una parola (senza lo spazio davanti), per allineare intro e scritta che scorre
  const glyphRect = (el) => {
    const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    const start = node.textContent.search(/\S/);
    const rg = document.createRange(); rg.setStart(node, start); rg.setEnd(node, node.textContent.trimEnd().length);
    return rg.getBoundingClientRect();
  };
  // 1) la riga dell'intro va alla stessa altezza della scritta che scorre
  const placeStage = () => {
    const item = track?.querySelector('.marquee__item');
    if (!item) return;
    stage.style.transform = 'none';
    stage.style.top = `${item.getBoundingClientRect().top}px`;
  };
  // 2) la scritta che scorre parte con "Treviglio" esattamente sotto la parola finale dell'intro
  const alignMarquee = () => {
    const item = track?.querySelector('.marquee__item');
    if (!item) return;
    track.style.animationPlayState = 'paused';
    track.style.animationDelay = '0s';
    const r = glyphRect(item);
    const w = glyphRect(words[2]);
    const shift = r.left - w.left;
    const group = track.firstElementChild.getBoundingClientRect().width;
    const dur = group / 100; // stessa velocità del resto del sito: 100px al secondo
    track.style.setProperty('--marquee-duration', `${dur}s`);
    const s = ((shift % group) + group) % group;
    track.style.animationDelay = `${-(s / group) * dur}s`;
  };
  // Ingresso di una parola: da zoom grande e sfocato alla dimensione giusta, con un piccolo rimbalzo
  const enter = (el) => el.animate([
    { opacity: 0, transform: 'translateX(-50%) scale(2.6)', filter: 'blur(28px)', easing: 'cubic-bezier(.2, .65, .25, 1)' },
    { opacity: 1, transform: 'translateX(-50%) scale(.965)', filter: 'blur(0px)', offset: .76, easing: 'cubic-bezier(.33, 0, .2, 1)' },
    { opacity: 1, transform: 'translateX(-50%) scale(1)', filter: 'blur(0px)' },
  ], { duration: 500, fill: 'forwards' }).finished;
  const leave = (el) => el.animate([
    { opacity: 1, transform: 'translateX(-50%) scale(1)', filter: 'blur(0px)' },
    { opacity: 0, transform: 'translateX(-50%) scale(.55)', filter: 'blur(16px)' },
  ], { duration: 170, easing: 'cubic-bezier(.55, 0, 1, .45)', fill: 'forwards' }).finished;
  (async () => {
    try { await document.fonts?.ready; } catch (e) {}
    placeStage();
    await wait(120);
    for (let i = 0; i < words.length; i++) {
      if (i > 0) await leave(words[i - 1]);
      await enter(words[i]);
      if (i < words.length - 1) await wait(90);
    }
    alignMarquee();
    await wait(180);
    words[2].animate([{ color: '#00445D' }, { color: '#FFFFFF' }], { duration: 450, easing: 'ease', fill: 'forwards' });
    await bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease', fill: 'forwards' }).finished;
    // scambio senza salto: la scritta che scorre appare ferma con solo "Treviglio" visibile,
    // le altre scritte (e header, comandi) entrano in dissolvenza, poi parte lo scorrimento
    const marquee = track?.closest('.marquee');
    const lead = track?.querySelector('.marquee__item');
    lead?.classList.add('marquee__lead');
    marquee?.classList.add('is-entering');
    finish();
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    intro.remove();
    marquee?.classList.remove('is-entering');
    await wait(450);
    lead?.classList.remove('marquee__lead');
    if (track) track.style.animationPlayState = 'running';
  })().catch(() => { finish(); intro.remove(); });
}

// Frecce delle strisce orizzontali (es. prossimi incontri): scorrono di un box alla volta
document.querySelectorAll('[data-scroll]').forEach((btn) => btn.addEventListener('click', () => {
  const box = document.getElementById(btn.dataset.scroll);
  const card = box.children[1] || box.children[0];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.scrollBy({ left: Number(btn.dataset.dir) * (card.getBoundingClientRect().width + 5), behavior: reduce ? 'auto' : 'smooth' });
}));

// Prossima partita: conto alla rovescia al calcio d'inizio (data e ora in data-kickoff)
const countdown = document.querySelector('.countdown');
if (countdown) {
  const kickoff = new Date(countdown.dataset.kickoff).getTime();
  const out = {};
  countdown.querySelectorAll('[data-unit]').forEach((el) => { out[el.dataset.unit] = el; });
  const pad = (n) => String(n).padStart(2, '0');
  let timer;
  function update() {
    const left = Math.max(0, kickoff - Date.now());
    const sec = Math.floor(left / 1000);
    out.d.textContent = pad(Math.floor(sec / 86400));
    out.h.textContent = pad(Math.floor(sec / 3600) % 24);
    out.m.textContent = pad(Math.floor(sec / 60) % 60);
    out.s.textContent = pad(sec % 60);
    if (left === 0) clearInterval(timer);
  }
  update();
  timer = setInterval(update, 1000);
}

// Comparsa allo scroll
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

// Scritta "Dal 1907": la prima riga entra da sinistra, la seconda da destra, legate allo scroll
const motto = document.querySelector('.motto');
if (motto && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  motto.classList.add('is-linked');
  let ticking = false;
  const update = () => {
    ticking = false;
    // misura la scritta, non la sezione: così si arriva prima alla pagina bianca e poi la scritta entra
    const r = motto.querySelector('.motto__text').getBoundingClientRect();
    const vh = innerHeight;
    // 0 quando la scritta è già salita al 75% dello schermo, 1 quando il suo centro arriva a metà schermo
    const start = vh * 0.75, end = vh * 0.5 - r.height / 2;
    const t = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
    const p = 1 - Math.pow(1 - t, 2); // rallenta sull'arrivo
    motto.style.setProperty('--p', p.toFixed(4));
  };
  const onMotto = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  addEventListener('scroll', onMotto, { passive: true });
  addEventListener('resize', onMotto);
  update();
}

// Piè di pagina (come Nude Project): fisso sotto la pagina, viene scoperto dal contenuto che scorre.
// Mentre si scopre sale dal 25% a 0 con curva quadratica; la salita finisce al 60% del footer visibile (90% sotto i 768px).
const footer = document.querySelector('.footer');
if (footer && document.querySelector('main')) {
  const root = document.documentElement;
  const spacer = document.createElement('div');
  spacer.className = 'footer-spacer';
  spacer.setAttribute('aria-hidden', 'true');
  footer.before(spacer);
  const reduceFooter = matchMedia('(prefers-reduced-motion: reduce)');
  let fTicking = false;
  const place = () => {
    fTicking = false;
    if (!root.classList.contains('footer-reveal')) { footer.style.transform = ''; return; }
    const r = spacer.getBoundingClientRect();
    const h = r.height || 1;
    const visible = Math.max(0, Math.min(h, innerHeight - r.top)) / h;
    const limit = innerWidth < 768 ? 0.9 : 0.6;
    let y = 0;
    if (!reduceFooter.matches && visible < limit) { const inv = (limit - visible) / limit; y = inv * inv * 25; }
    footer.style.transform = y ? `translate3d(0, ${y.toFixed(3)}%, 0)` : '';
  };
  const measure = () => {
    // Il footer va fisso solo se entra tutto nello schermo sotto l'header; altrimenti resta nel flusso normale
    root.classList.remove('footer-reveal');
    footer.style.transform = '';
    const h = footer.offsetHeight;
    const headerH = document.querySelector('.header')?.offsetHeight || 0;
    const fits = h <= innerHeight - headerH;
    root.classList.toggle('footer-reveal', fits);
    root.style.setProperty('--footer-h', fits ? h + 'px' : '0px');
    place();
  };
  const onFooter = () => { if (!fTicking) { fTicking = true; requestAnimationFrame(place); } };
  addEventListener('scroll', onFooter, { passive: true });
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  // Se si arriva ai link del footer con la tastiera, porta il footer in vista
  footer.addEventListener('focusin', () => {
    if (root.classList.contains('footer-reveal')) scrollTo({ top: root.scrollHeight, behavior: 'instant' });
  });
  measure();
}

// Schede del settore giovanile (anche da link #agonistica ecc.)
const tabs = [...document.querySelectorAll('[role="tab"]')];
function showTab(id) {
  tabs.forEach((t) => {
    const on = t.getAttribute('aria-controls') === id;
    t.setAttribute('aria-selected', on);
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}
tabs.forEach((t) => t.addEventListener('click', () => showTab(t.getAttribute('aria-controls'))));
function tabFromHash() {
  if (tabs.length && location.hash && document.getElementById(location.hash.slice(1))?.matches('[role="tabpanel"]')) {
    showTab(location.hash.slice(1));
  }
}
tabFromHash();
addEventListener('hashchange', tabFromHash);

// Filtro notizie per categoria (anche da link notizie.html?cat=...)
const filters = [...document.querySelectorAll('[data-filter]')];
function applyFilter(b) {
  filters.forEach((x) => x.setAttribute('aria-selected', x === b));
  const label = document.querySelector('[data-filter-label]');
  if (label) label.textContent = b.textContent;
  b.closest('details')?.removeAttribute('open');
  document.querySelectorAll('[data-cat]').forEach((c) => {
    c.hidden = b.dataset.filter !== 'tutte' && c.dataset.cat !== b.dataset.filter;
  });
}
filters.forEach((b) => b.addEventListener('click', () => applyFilter(b)));
const cat = new URLSearchParams(location.search).get('cat');
const preset = filters.find((b) => b.dataset.filter === cat);
if (preset) applyFilter(preset);

// Modulo: preseleziona il motivo da ?motivo=, nessun invio reale nella proposta
const form = document.getElementById('contact-form');
if (form) {
  const motivo = new URLSearchParams(location.search).get('motivo');
  if (motivo) form.motivo.value = motivo;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (form.reportValidity()) form.classList.add('sent');
  });
}

// Filtro pagine squadre: su mobile due menu a tendina (uno aperto alla volta)
const pfGroups = [...document.querySelectorAll('.pf-group')];
const closePf = (except) => pfGroups.forEach((g) => {
  if (g === except) return;
  g.classList.remove('is-open');
  g.querySelector('.pf-toggle')?.setAttribute('aria-expanded', 'false');
});
pfGroups.forEach((g) => {
  const btn = g.querySelector('.pf-toggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const open = !g.classList.contains('is-open');
    closePf(g);
    g.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  });
});
if (pfGroups.length) {
  document.addEventListener('click', (e) => { if (!e.target.closest('.pf-group')) closePf(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePf(); });
}

// Schede della pagina Squadre: La rosa, Calendario e classifica, Girone (#rosa, #calendario, #girone)
const tabLinks = [...document.querySelectorAll('[data-tab]')];
const panels = [...document.querySelectorAll('[data-panel]')];
if (tabLinks.length && panels.length) {
  const showTab = (id, push) => {
    if (!panels.some((p) => p.dataset.panel === id)) id = panels[0].dataset.panel;
    panels.forEach((p) => { p.hidden = p.dataset.panel !== id; });
    tabLinks.forEach((a) => {
      const on = a.dataset.tab === id;
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      if (on) { const label = a.closest('.pf-group')?.querySelector('.pf-toggle__label'); if (label) { label.textContent = a.textContent; label.dataset.short = a.dataset.short || a.textContent; } }
    });
    if (push) history.replaceState(null, '', '#' + id);
  };
  tabLinks.forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    showTab(a.dataset.tab, true);
    closePf();
  }));
  showTab(location.hash.slice(1), false);
  window.addEventListener('hashchange', () => showTab(location.hash.slice(1), false));
}

// Calendario: partite divise per mese, 6 alla volta con "Carica altro". Quelle già giocate (3 ore dopo il calcio d'inizio) si tolgono da sole
const cal = document.querySelector('[data-cal]');
function setupCalendar() {
  const btn = document.querySelector('[data-more]');
  const step = Number(btn?.dataset.more) || 6;
  const now = Date.now();
  cal.querySelectorAll('.cal-match').forEach((li) => { if (new Date(li.dataset.kickoff).getTime() + 3 * 3600e3 < now) li.remove(); });
  const months = () => cal.querySelectorAll('.cal-month').forEach((m) => { m.hidden = !m.querySelector('.cal-match:not([hidden])'); });
  const matches = [...cal.querySelectorAll('.cal-match')];
  matches.forEach((li, i) => { li.hidden = i >= step; li.classList.toggle('is-next', i === 0); });
  months();
  const update = () => { if (btn) btn.hidden = !cal.querySelector('.cal-match[hidden]'); };
  if (btn) btn.onclick = () => {
    [...cal.querySelectorAll('.cal-match[hidden]')].slice(0, step).forEach((li, i) => { li.hidden = false; li.style.setProperty('--n', i); li.classList.add('is-new'); });
    months(); update();
  };
  update();
}
// "Vai alla classifica": scorre senza cambiare la scheda attiva
document.querySelectorAll('[data-jump]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); document.getElementById(a.dataset.jump)?.scrollIntoView(); }));

// ===== Partite (partite.js): homepage "Prossimi incontri" e calendario pagina Squadre si aggiornano da soli =====
(() => {
  const all = window.TREVIGLIESE_PARTITE;
  if (!all) return;
  const MESI = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
  const GIORNI = ['Dom', 'Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab'];
  const STADIO = 'Stadio Mario Zanconti';
  const slug = (n) => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const now = Date.now();
  const next = all.filter((p) => new Date(p.ko).getTime() + 3 * 3600e3 > now);
  const info = (p) => {
    const d = new Date(p.ko);
    const ora = p.ko.slice(11, 16);
    const inCasa = p.casa === 'Trevigliese';
    return { d, ora, inCasa, data: `${d.getDate()} ${MESI[d.getMonth()]} ${d.getFullYear()}`, breve: `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}` };
  };

  // Homepage, sezione NEXT MATCH sotto l'hero: squadre, loghi, data e campo della prima partita non ancora giocata
  const nm = document.getElementById('prossima-partita');
  if (nm && next.length) {
    const p = next[0];
    const i = info(p);
    const GIORNI_LUNGHI = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato'];
    const set = (sel, v) => { const el = nm.querySelector(sel); if (el) el.textContent = v; };
    set('.nm-team--home', p.casa.toUpperCase());
    set('.nm-team--away', p.ospite.toUpperCase());
    const crests = nm.querySelector('.nm-crests');
    if (crests) crests.innerHTML = [p.casa, p.ospite].map((n) => `<span class="nm-crest"><img src="img/squadre/${slug(n)}.png" alt=""></span>`).join('');
    const where = i.inCasa ? 'STADIO MARIO ZANCONTI (TREVIGLIO)' : 'IN TRASFERTA';
    const infoEl = nm.querySelector('.nm-info');
    if (infoEl) infoEl.innerHTML = `${p.g}ª GIORNATA · ${GIORNI_LUNGHI[i.d.getDay()].toUpperCase()} ${i.data.toUpperCase()} · ORE ${i.ora}<br>${where}`;
  }

  // Homepage: la prima partita non ancora giocata va nella card grande "Next match", le 4 dopo nelle card piccole
  const track = document.getElementById('fx-track');
  if (track && next.length) {
    const crest = (n) => `<img src="img/squadre/${slug(n)}.png" alt="" width="90" height="60">`;
    const [first, ...rest] = next;
    const f = info(first);
    const bg = track.querySelector('.fx-card__bg');
    let html = `<article class="fx-card fx-card--next">${bg ? bg.outerHTML : ''}
      <div class="fx-card__top"><span>${first.g}ª giornata</span><span>Eccellenza</span></div>
      <h3 class="fx-card__date">${f.data}</h3><p class="fx-card__where">${f.ora} - ${f.inCasa ? STADIO : 'In trasferta'}</p>
      <div class="fx-card__bottom"><p class="fx-card__teams"><span>${esc(first.casa)}</span><span>${esc(first.ospite)}</span></p><div class="fx-card__crests" aria-hidden="true">${crest(first.casa)}<span class="fx-slash">/</span>${crest(first.ospite)}</div></div>
    </article>`;
    rest.slice(0, 4).forEach((p) => {
      const i = info(p);
      html += `<article class="fx-card">
      <div class="fx-card__top"><span>${p.g}ª giornata</span><span>Eccellenza</span></div>
      <h3 class="fx-card__date">${i.data}</h3><p class="fx-card__where">${i.ora} - ${i.inCasa ? STADIO : 'In trasferta'}</p>
      <p class="fx-card__teams"><span>${esc(p.casa)}</span><span>${esc(p.ospite)}</span></p>
      ${i.inCasa ? '<a class="fx-card__btn" href="https://www.clappit.com/biglietti-trevigliese/showProductList.html" target="_blank" rel="noopener">Acquista il biglietto</a>' : '<a class="fx-card__btn" href="contatti.html">Info trasferta</a>'}
    </article>`;
    });
    track.innerHTML = html;
  }

  // Pagina Squadre: il calendario si ricostruisce da partite.js, diviso per mese
  if (cal) {
    const team = (n, home) => `<span class="cal-team cal-team--${home ? 'home' : 'away'}${n === 'Trevigliese' ? ' is-us' : ''}"><img src="img/squadre/pari/${slug(n)}.webp" alt="" width="384" height="384" loading="lazy" decoding="async"><span>${esc(n)}</span></span>`;
    const byMonth = new Map();
    next.forEach((p) => { const k = p.ko.slice(0, 7); if (!byMonth.has(k)) byMonth.set(k, []); byMonth.get(k).push(p); });
    cal.innerHTML = [...byMonth].map(([k, list]) => {
      const mese = MESI[Number(k.slice(5)) - 1];
      return `<section class="cal-month"><div class="wrap"><h3 class="cal-month__name">${mese.charAt(0).toUpperCase() + mese.slice(1)}</h3><ol class="cal-list">${list.map((p) => {
        const i = info(p);
        const where = i.inCasa ? '<span>In casa</span><a class="link-more" href="https://www.clappit.com/biglietti-trevigliese/showProductList.html" target="_blank" rel="noopener">Biglietti</a>' : '<span>Trasferta</span>';
        return `<li class="cal-match" data-kickoff="${p.ko}"><p class="cal-match__date"><b>${GIORNI[i.d.getDay()]} ${i.d.getDate()}</b><span>${p.g}ª giornata</span></p><div class="cal-match__teams">${team(p.casa, true)}<time class="cal-match__time" datetime="${p.ko}">${i.ora}</time><span class="sr-only"> contro </span>${team(p.ospite, false)}</div><p class="cal-match__where">${where}</p></li>`;
      }).join('')}</ol></div></section>`;
    }).join('');
    setupCalendar();
  }
})();

// ===== Animazioni in scorrimento della homepage: blocchi che entrano quando arrivano nello schermo =====
(() => {
  if (!document.querySelector('.slideshow') || !('IntersectionObserver' in window)) return;
  const VARIANTS = ['m-up', 'm-left', 'm-right', 'm-pop', 'm-wipe'];
  const items = [];
  const mark = (el, variant, delay = 0) => {
    if (!el || el.classList.contains('reveal')) return; // .reveal ha già la sua comparsa
    el.classList.add('m', variant);
    if (delay) el.style.setProperty('--d', `${delay}ms`);
    items.push(el);
  };
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];

  // Next match: titolo dal basso, squadre dai lati, loghi che si ingrandiscono, data per ultima
  mark($('.next-match h2'), 'm-up');
  mark($('.nm-team--home'), 'm-left', 120);
  mark($('.nm-team--away'), 'm-right', 120);
  mark($('.nm-crests'), 'm-pop', 220);
  mark($('.nm-info'), 'm-up', 340);
  // Titoli di sezione con i link accanto
  $$('main .section-head, main .news-strip__head').forEach((h) => mark(h, 'm-up'));
  // News e prossimi incontri: le card si scoprono una dopo l'altra (solo le prime 4 aspettano)
  $$('.news-strip .news-card').forEach((c, i) => mark(c, 'm-wipe', Math.min(i, 3) * 90));
  $$('#fx-track .fx-card').forEach((c, i) => mark(c, 'm-up', Math.min(i, 3) * 80));
  // Le nostre squadre: i riquadri si scoprono dal basso uno dopo l'altro, poi sale la scritta
  $$('.teams-grid .tile').forEach((t, i) => {
    mark(t, 'm-wipe', i * 110);
    mark(t.querySelector('div'), 'm-up', i * 110 + 280);
  });
  // Campagna abbonamenti: testo dal basso a cascata, foto che si scopre
  $$('.campaign__text > *').forEach((el, i) => mark(el, 'm-up', i * 70));
  mark($('.campaign__photo'), 'm-wipe', 120);
  // Storia
  $$('.heritage .wrap > div:first-child > *').forEach((el, i) => mark(el, 'm-up', i * 70));

  const settle = (el) => {
    const d = parseFloat(el.style.getPropertyValue('--d')) || 0;
    setTimeout(() => { el.classList.remove('m', 'is-in', ...VARIANTS); el.style.removeProperty('--d'); }, d + 1300);
  };
  // Un elemento "a scoperta" è nascosto del tutto (clip-path) e non risulterebbe mai visibile:
  // per quelli si osserva il blocco che li contiene
  const watched = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      (watched.get(e.target) || []).forEach((el) => { el.classList.add('is-in'); settle(el); });
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
  const watch = (el) => {
    const t = el.classList.contains('m-wipe') ? el.parentElement : (el.closest('.m-wipe')?.parentElement || el);
    if (!watched.has(t)) { watched.set(t, []); io.observe(t); }
    watched.get(t).push(el);
  };
  // Le card delle strisce orizzontali partono quando entra la striscia, anche quelle fuori di lato
  const strips = [$('#fx-track')].filter(Boolean);
  const stripIo = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      stripIo.unobserve(e.target);
      e.target.querySelectorAll('.fx-card.m').forEach((el) => { el.classList.add('is-in'); settle(el); });
    });
  }, { threshold: 0.2 });
  const start = () => {
    items.forEach((el) => { if (!el.matches('.fx-card')) watch(el); });
    strips.forEach((s) => stripIo.observe(s));
  };
  if (document.documentElement.classList.contains('intro-on')) addEventListener('intro:fine', start, { once: true });
  else start();

  // Numeri della storia che contano fino al valore (solo gli interi piccoli, non gli anni)
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $$('.heritage .stat b').forEach((b) => {
    const target = Number(b.textContent.trim());
    if (!Number.isInteger(target) || target > 999) return;
    const countIo = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      countIo.disconnect();
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 1200);
        b.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    countIo.observe(b);
  });
})();

// Schede giocatore su touch: un tocco apre, un altro tocco (o un tocco fuori) chiude. Col mouse basta il passaggio sopra (CSS).
(() => {
  const schede = document.querySelectorAll('.player');
  if (!schede.length) return;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  document.addEventListener('click', (e) => {
    if (mouse.matches) return;
    const toccata = e.target.closest('.player');
    schede.forEach((s) => s.classList.toggle('is-open', s === toccata && !s.classList.contains('is-open')));
  });
})();

// Galleria: foto ingrandita a tutto schermo, con frecce, Esc e tocco fuori per chiudere
(() => {
  const voci = [...document.querySelectorAll('[data-lightbox]')];
  if (!voci.length) return;
  const d = document.createElement('dialog');
  d.className = 'lightbox';
  d.setAttribute('aria-label', 'Foto ingrandita');
  d.innerHTML = '<img class="lightbox__img" alt=""><button class="lightbox__btn lightbox__close" type="button" aria-label="Chiudi">&#x2715;</button><button class="lightbox__btn lightbox__prev" type="button" aria-label="Foto precedente">&#x2039;</button><button class="lightbox__btn lightbox__next" type="button" aria-label="Foto successiva">&#x203A;</button><p class="lightbox__count" aria-live="polite"></p>';
  document.body.appendChild(d);
  const img = d.querySelector('.lightbox__img'), conta = d.querySelector('.lightbox__count');
  let i = 0;
  const mostra = (n) => {
    i = (n + voci.length) % voci.length;
    img.src = voci[i].href;
    img.alt = voci[i].querySelector('img')?.alt || '';
    conta.textContent = (i + 1) + ' / ' + voci.length;
  };
  voci.forEach((a, n) => a.addEventListener('click', (e) => { e.preventDefault(); mostra(n); d.showModal(); }));
  d.querySelector('.lightbox__close').addEventListener('click', () => d.close());
  d.querySelector('.lightbox__prev').addEventListener('click', () => mostra(i - 1));
  d.querySelector('.lightbox__next').addEventListener('click', () => mostra(i + 1));
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') mostra(i - 1); if (e.key === 'ArrowRight') mostra(i + 1); });
})();
