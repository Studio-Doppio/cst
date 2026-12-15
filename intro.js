/* Animazione d'ingresso: solo alla prima visita della sessione e senza "riduci movimento".
   Gira nell'<head> della home prima che la pagina si veda; sta in un file e non inline per la Content-Security-Policy. */
try { if (!sessionStorage.getItem('intro-vista') && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('intro-on'); } catch (e) {}
