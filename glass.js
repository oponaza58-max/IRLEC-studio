/* ==========================================================================
   IRLEC STUDIO — Liquid glass interactions
   Refractive lens, service spotlight, card glare and accordion behaviour.
   ========================================================================== */

(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ------------------------------------------------------------------------
     Hero liquid glass lens
     ------------------------------------------------------------------------ */

  function initLens() {
    const hero = document.querySelector('.hero');
    const lens = document.querySelector('[data-hero-lens]');
    if (!hero || !lens || !finePointer || reducedMotion) return;

    hero.classList.add('has-lens');

    let width = hero.clientWidth;
    let height = hero.clientHeight;
    let lensSize = lens.offsetWidth || 160;

    // Resting position: floating over the sculpture's left edge.
    let x = width * 0.64;
    let y = height * 0.43;
    let targetX = x;
    let targetY = y;
    let pointerInside = false;
    let rafId = 0;
    let heroVisible = true;
    let startTime = performance.now();

    function measure() {
      width = hero.clientWidth;
      height = hero.clientHeight;
      lensSize = lens.offsetWidth || 160;
      if (!pointerInside) {
        targetX = width * 0.64;
        targetY = height * 0.43;
      }
    }

    function render(now) {
      if (!heroVisible) {
        rafId = 0;
        return;
      }

      const idle = (now - startTime) / 1000;

      if (!pointerInside) {
        // Gentle breathing drift when idle
        targetX = width * 0.64 + Math.sin(idle * 0.45) * 14;
        targetY = height * 0.43 + Math.cos(idle * 0.38) * 12;
      }

      x += (targetX - x) * 0.06;
      y += (targetY - y) * 0.06;

      lens.style.transform = `translate3d(${(x - lensSize / 2).toFixed(2)}px, ${(y - lensSize / 2).toFixed(2)}px, 0)`;
      rafId = window.requestAnimationFrame(render);
    }

    hero.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType === 'touch') return;
        const rect = hero.getBoundingClientRect();
        pointerInside = true;
        targetX = event.clientX - rect.left;
        targetY = event.clientY - rect.top;
      },
      { passive: true }
    );

    hero.addEventListener('pointerleave', () => {
      pointerInside = false;
    });

    window.addEventListener('resize', measure);

    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0].isIntersecting;
          if (heroVisible && !rafId) {
            rafId = window.requestAnimationFrame(render);
          }
        },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }

    measure();
    rafId = window.requestAnimationFrame(render);
  }

  /* ------------------------------------------------------------------------
     Pointer-following glare on project cards
     ------------------------------------------------------------------------ */

  function initCardGlare() {
    if (!finePointer || reducedMotion) return;

    document.querySelectorAll('.project-card__link').forEach((link) => {
      const frame = link.querySelector('.project-card__frame');
      if (!frame) return;

      link.addEventListener(
        'pointermove',
        (event) => {
          const rect = frame.getBoundingClientRect();
          const mx = ((event.clientX - rect.left) / rect.width) * 100;
          const my = ((event.clientY - rect.top) / rect.height) * 100;
          frame.style.setProperty('--mx', `${mx.toFixed(1)}%`);
          frame.style.setProperty('--my', `${my.toFixed(1)}%`);
        },
        { passive: true }
      );
    });
  }

  /* ------------------------------------------------------------------------
     Service rows — spotlight, hover and accordion
     ------------------------------------------------------------------------ */

  function initServices() {
    document.querySelectorAll('[data-services]').forEach((list) => {
      const items = Array.from(list.querySelectorAll('[data-service]'));
      if (!items.length) return;

      function activate(item) {
        items.forEach((other) => {
          const isActive = other === item;
          other.classList.toggle('is-active', isActive);
          const trigger = other.querySelector('[data-service-trigger]');
          if (trigger) trigger.setAttribute('aria-expanded', isActive ? 'true' : 'false');
        });
      }

      items.forEach((item) => {
        const trigger = item.querySelector('[data-service-trigger]');
        if (!trigger) return;

        if (finePointer) {
          item.addEventListener(
            'pointermove',
            (event) => {
              const rect = item.getBoundingClientRect();
              item.style.setProperty('--mx', `${(event.clientX - rect.left).toFixed(0)}px`);
              item.style.setProperty('--my', `${(event.clientY - rect.top).toFixed(0)}px`);
            },
            { passive: true }
          );

          item.addEventListener('pointerenter', (event) => {
            if (event.pointerType === 'touch') return;
            activate(item);
          });
        }

        trigger.addEventListener('click', () => activate(item));
        trigger.addEventListener('focus', () => activate(item));
      });
    });
  }

  initLens();
  initCardGlare();
  initServices();
})();
