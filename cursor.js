/* ==========================================================================
   IRLEC STUDIO — Custom cursor
   Liquid glass ring + precision dot. Fine pointers only.
   ========================================================================== */

(() => {
  'use strict';

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!finePointer || reducedMotion) return;

  const root = document.documentElement;
  root.classList.add('has-cursor');

  const ring = document.createElement('div');
  ring.className = 'cursor';
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML = '<span class="cursor__label"></span>';

  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');

  document.body.append(ring, dot);

  const label = ring.querySelector('.cursor__label');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let active = false;
  let rafId = 0;
  let currentTarget = null;

  function setState(target) {
    if (target === currentTarget) return;
    currentTarget = target;

    const el = target && target.nodeType === 1 ? target : null;
    const field = el ? el.closest('input, textarea, select, option, label') : null;
    const view = el ? el.closest('[data-cursor="view"]') : null;
    const interactive = el
      ? el.closest('a, button, summary, [role="button"], [data-cursor="hover"], .service, .faq-item summary')
      : null;

    root.classList.toggle('is-cursor-hidden', Boolean(field));
    root.classList.toggle('is-cursor-view', Boolean(view) && !field);
    root.classList.toggle('is-cursor-hover', Boolean(interactive) && !view && !field);
    root.classList.toggle('is-cursor-down', false);

    if (view) {
      label.textContent = view.getAttribute('data-cursor-text') || 'VIEW';
    } else {
      label.textContent = '';
    }
  }

  function activate() {
    if (active) return;
    active = true;
    root.classList.add('is-cursor-active');
  }

  function deactivate() {
    active = false;
    root.classList.remove('is-cursor-active');
  }

  window.addEventListener(
    'pointermove',
    (event) => {
      if (event.pointerType === 'touch') return;
      mouseX = event.clientX;
      mouseY = event.clientY;
      activate();
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      setState(event.target);
    },
    { passive: true }
  );

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'touch') return;
    setState(event.target);
  });

  window.addEventListener('pointerdown', (event) => {
    if (event.pointerType === 'touch') return;
    mouseX = event.clientX;
    mouseY = event.clientY;
    activate();
    root.classList.add('is-cursor-down');
  });

  window.addEventListener('pointerup', () => {
    root.classList.remove('is-cursor-down');
  });

  document.addEventListener('pointerleave', deactivate);
  window.addEventListener('blur', deactivate);
  document.addEventListener('mouseleave', deactivate);

  window.addEventListener(
    'scroll',
    () => {
      if (!active) return;
      // Re-evaluate the hovered element after scroll settles.
      window.clearTimeout(window.__irlecCursorTimer);
      window.__irlecCursorTimer = window.setTimeout(() => {
        const hovered = document.elementFromPoint(mouseX, mouseY);
        if (hovered) setState(hovered);
      }, 90);
    },
    { passive: true }
  );

  function render() {
    // Smooth trailing motion for the glass ring, snappy for the dot.
    ringX += (mouseX - ringX) * 0.19;
    ringY += (mouseY - ringY) * 0.19;
    ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
    rafId = window.requestAnimationFrame(render);
  }

  rafId = window.requestAnimationFrame(render);

  window.addEventListener('pagehide', () => {
    window.cancelAnimationFrame(rafId);
  });
})();
