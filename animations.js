/* ==========================================================================
   IRLEC STUDIO — Scroll animations
   Intersection Observer reveals, staged line masks and reduced-motion support.
   ========================================================================== */

(() => {
  'use strict';

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = document.querySelectorAll('[data-reveal], [data-reveal-lines], [data-reveal-words]');

  if (!targets.length) return;

  function showAll() {
    targets.forEach((el) => el.classList.add('is-visible'));
  }

  if (reducedMotion || !('IntersectionObserver' in window)) {
    showAll();
    return;
  }

  let started = false;

  function initObserver() {
    if (started) return;
    started = true;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        root: null,
        rootMargin: '0px 0px -7% 0px',
        threshold: 0.12,
      }
    );

    targets.forEach((el) => observer.observe(el));

    // Deep links (e.g. projects.html#project-002): anything already in view
    // above or at the anchor becomes visible immediately.
    function revealInView() {
      targets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) el.classList.add('is-visible');
      });
    }

    window.addEventListener('load', () => {
      if (window.location.hash) {
        window.setTimeout(revealInView, 60);
      }
    });

    window.addEventListener('hashchange', () => {
      if (window.location.hash) window.setTimeout(revealInView, 60);
    });
  }

  // Hold above-the-fold reveals until the preloader curtain lifts, so the
  // entrance sequence reads as one choreographed moment.
  if (root.classList.contains('is-ready') || root.classList.contains('skip-preloader')) {
    initObserver();
  } else {
    document.addEventListener('irlec:ready', initObserver, { once: true });
    // Fallback in case the main script fails to dispatch the event.
    window.setTimeout(() => {
      if (!root.classList.contains('is-ready')) initObserver();
    }, 3800);
  }
})();
