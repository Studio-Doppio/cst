/* Avviso cookie (versione A "Fascia", scelta il 12-12-2026).
   - La scelta resta nel browser per 6 mesi (localStorage "trv-cookie"), poi si richiede (linee guida del Garante, 2021).
   - I contenuti esterni stanno in <iframe data-cookie-src> dentro un [data-cookie-box]: si caricano solo col consenso.
     Oggi è solo la classifica di Tuttocampo, in Prima squadra. Il suo pulsante [data-cookie-esterni] dà il consenso.
   - Il link "Preferenze cookie" del footer ([data-cookie-open]) riapre l'avviso con le scelte aperte.
   Curve e tempi sono quelli del sito (style.css e site.js), citati accanto a ciascuno. */
(() => {
  'use strict';

  const KEY = 'trv-cookie';
  const DURATA = 180 * 24 * 60 * 60 * 1000; // 6 mesi
  const EASE_OUT = 'cubic-bezier(.23, 1, .32, 1)';   // --ease-out di style.css
  const EASE_REVEAL = 'cubic-bezier(.16, 1, .3, 1)'; // .reveal di style.css
  const EASE_LEAVE = 'cubic-bezier(.55, 0, 1, .45)'; // uscita delle parole dell'intro (site.js)
  const UP = [{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }]; // .m-up della home
  const WIPE_IN = [{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }];          // .m-wipe della home
  const WIPE_OUT = [{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)' }];

  const read = () => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && typeof s.esterni === 'boolean' && Date.now() - s.data < DURATA) return s;
    } catch (e) {}
    return null;
  };
  const save = (esterni) => {
    const s = { esterni, data: Date.now() };
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {}
    return s;
  };

  // Carica o toglie i contenuti esterni secondo la scelta
  const apply = (s) => document.querySelectorAll('[data-cookie-box]').forEach((box) => {
    const frame = box.querySelector('iframe[data-cookie-src]');
    if (!frame) return;
    if (s?.esterni) {
      if (frame.getAttribute('src') !== frame.dataset.cookieSrc) frame.setAttribute('src', frame.dataset.cookieSrc);
    } else if (frame.getAttribute('src')) {
      frame.setAttribute('src', 'about:blank');
    }
    box.classList.toggle('is-on', Boolean(s?.esterni));
  });

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fade = (el, show) => el.animate([{ opacity: show ? 0 : 1 }, { opacity: show ? 1 : 0 }],
    { duration: 200, easing: 'ease', fill: show ? 'none' : 'forwards' });

  const TEMPLATE = `<div class="trv-cc__panel">
    <p class="trv-cc__label" id="trv-cc-title" data-m>Cookie</p>
    <p class="trv-cc__text" id="trv-cc-text" data-m>Usiamo i cookie tecnici, che servono a far funzionare il sito.
      La classifica di Tuttocampo usa anche i suoi: la carichiamo solo se accetti. <a href="cookie-policy.html">Cookie policy</a></p>
    <div class="trv-cc__actions" data-m>
      <button type="button" class="trv-cc__btn" data-scelta="rifiuta">Rifiuta</button>
      <button type="button" class="trv-cc__btn" data-scelta="accetta">Accetta</button>
      <button type="button" class="trv-cc__link" aria-expanded="false" aria-controls="trv-cc-prefs">Scegli tu</button>
    </div>
    <div class="trv-cc__prefs" id="trv-cc-prefs"><div>
      <div class="trv-cc__row"><span><b>Tecnici</b><small>Servono a far funzionare il sito.</small></span>
        <span class="trv-cc__fixed">Sempre attivi</span></div>
      <div class="trv-cc__row"><span id="trv-cc-ext"><b>Contenuti esterni</b><small>La classifica di Tuttocampo nella pagina Prima squadra.</small></span>
        <button type="button" class="trv-cc__switch" role="switch" aria-checked="false" aria-labelledby="trv-cc-ext"><span></span></button></div>
      <button type="button" class="trv-cc__btn trv-cc__save" data-scelta="scelte">Salva le scelte</button>
    </div></div>
  </div>`;

  let current = null;  // l'avviso aperto
  let returnTo = null; // dove rimettere il focus se l'avviso è stato aperto dal footer

  const setPrefs = (el, open) => {
    el.querySelector('[aria-controls="trv-cc-prefs"]').setAttribute('aria-expanded', String(open));
    el.querySelector('.trv-cc__prefs').classList.toggle('is-open', open);
  };

  function show({ prefs = false, from = null } = {}) {
    if (current) { if (prefs) setPrefs(current, true); return; }
    const el = document.createElement('div');
    el.className = 'trv-cc';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'false');
    el.setAttribute('aria-labelledby', 'trv-cc-title');
    el.setAttribute('aria-describedby', 'trv-cc-text');
    el.innerHTML = TEMPLATE;
    el.querySelector('.trv-cc__switch').setAttribute('aria-checked', String(Boolean(read()?.esterni)));
    el.addEventListener('click', onClick);
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape' && returnTo) close(); });
    document.body.prepend(el); // primo nell'ordine del tasto Tab
    current = el;
    returnTo = from;
    if (prefs) {
      const box = el.querySelector('.trv-cc__prefs');
      box.style.transition = 'none';
      setPrefs(el, true);
      requestAnimationFrame(() => { box.style.transition = ''; });
    }
    if (still()) fade(el, true);
    else {
      // Si apre dal basso come le foto della home, poi etichetta, testo e pulsanti salgono a scalare
      el.querySelector('.trv-cc__panel').animate(WIPE_IN, { duration: 700, easing: EASE_OUT });
      el.querySelectorAll('[data-m]').forEach((item, i) =>
        item.animate(UP, { duration: 700, delay: 120 + i * 70, easing: EASE_REVEAL, fill: 'backwards' }));
    }
    if (from) el.querySelector(prefs ? '.trv-cc__switch' : '.trv-cc__btn').focus({ preventScroll: true });
  }

  // Esce richiudendosi verso il basso
  function close() {
    const el = current;
    if (!el) return;
    current = null;
    const back = returnTo;
    returnTo = null;
    if (el.contains(document.activeElement)) (back || document.body).focus?.({ preventScroll: true });
    (still() ? fade(el, false) : el.querySelector('.trv-cc__panel').animate(WIPE_OUT, { duration: 320, easing: EASE_LEAVE, fill: 'forwards' }))
      .finished.then(() => el.remove(), () => el.remove());
  }

  function choose(scelta, esterni) {
    apply(save(esterni));
    dispatchEvent(new CustomEvent('trv-cookie:scelta', { detail: { scelta, esterni } }));
    close();
  }

  function onClick(e) {
    const target = e.target.closest('button');
    if (!target || !current) return;
    if (target.matches('.trv-cc__switch')) {
      target.setAttribute('aria-checked', String(target.getAttribute('aria-checked') !== 'true'));
    } else if (target.matches('[aria-controls="trv-cc-prefs"]')) {
      setPrefs(current, target.getAttribute('aria-expanded') !== 'true');
    } else if (target.dataset.scelta === 'scelte') {
      choose('scelte', current.querySelector('.trv-cc__switch').getAttribute('aria-checked') === 'true');
    } else if (target.dataset.scelta) {
      choose(target.dataset.scelta, target.dataset.scelta === 'accetta');
    }
  }

  document.addEventListener('click', (e) => {
    const open = e.target.closest('[data-cookie-open]');
    if (open) { e.preventDefault(); show({ prefs: true, from: open }); return; }
    const gate = e.target.closest('[data-cookie-esterni]');
    if (gate) {
      choose('esterni', true);
      gate.closest('[data-cookie-box]')?.querySelector('iframe')?.focus({ preventScroll: true }); // il pulsante sparisce
    }
  });

  const scelta = read();
  apply(scelta);
  if (!scelta) {
    // Sulla home aspetta la fine dell'animazione d'ingresso: l'avviso non le passa sopra
    if (document.documentElement.classList.contains('intro-on')) {
      addEventListener('intro:fine', () => setTimeout(show, 400), { once: true });
    } else {
      setTimeout(show, 600);
    }
  }

  window.TrvCookie = { show, close };
})();
