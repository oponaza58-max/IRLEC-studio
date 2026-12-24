/* ==========================================================================
   IRLEC STUDIO — Navigation
   Header state, scroll progress, full-screen menu and focus management.
   ========================================================================== */

(() => {
  'use strict';

  const root = document.documentElement;
  const header = document.querySelector('[data-header]');
  const progressBar = document.querySelector('[data-scroll-progress]');
  const toggle = document.querySelector('[data-menu-toggle]');
  const toggleLabel = toggle ? toggle.querySelector('[data-menu-label]') : null;
  const overlay = document.querySelector('[data-menu]');
  const main = document.querySelector('main');
  const footer = document.querySelector('.site-footer');

  /* ------------------------------------------------------------------------
     Header + scroll progress
     ------------------------------------------------------------------------ */

  let scrollTicking = false;

  function updateScrollUI() {
    const y = window.scrollY || window.pageYOffset || 0;
    if (header) header.classList.toggle('is-scrolled', y > 24);

    if (progressBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    }

    scrollTicking = false;
  }

  function requestScrollUI() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollUI);
  }

  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI);
  updateScrollUI();

  /* ------------------------------------------------------------------------
     Full-screen menu
     ------------------------------------------------------------------------ */

  if (!toggle || !overlay) return;

  let menuOpen = false;

  function getFocusable() {
    const items = [toggle, ...overlay.querySelectorAll('a[href], button:not([disabled])')];
    return items.filter((el) => el.offsetParent !== null || el === toggle);
  }

  function openMenu() {
    if (menuOpen) return;
    menuOpen = true;
    root.classList.add('menu-open');
    overlay.classList.add('is-open');
    overlay.removeAttribute('inert');
    overlay.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    if (toggleLabel) toggleLabel.textContent = 'CLOSE';
    if (main) main.setAttribute('inert', '');
    if (footer) footer.setAttribute('inert', '');

    window.setTimeout(() => {
      const firstLink = overlay.querySelector('.menu-link');
      if (firstLink) firstLink.focus({ preventScroll: true });
    }, 80);
  }

  function closeMenu(options = {}) {
    if (!menuOpen) return;
    const { restoreFocus = true } = options;
    menuOpen = false;
    root.classList.remove('menu-open');
    overlay.classList.remove('is-open');
    overlay.setAttribute('inert', '');
    overlay.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    if (toggleLabel) toggleLabel.textContent = 'MENU';
    if (main) main.removeAttribute('inert');
    if (footer) footer.removeAttribute('inert');
    if (restoreFocus) toggle.focus({ preventScroll: true });
  }

  toggle.addEventListener('click', () => {
    if (menuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  overlay.querySelectorAll('a[href]').forEach((link) => {
    link.addEventListener('click', () => closeMenu({ restoreFocus: false }));
  });

  document.addEventListener('keydown', (event) => {
    if (!menuOpen) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu();
      return;
    }

    if (event.key !== 'Tab') return;

    const focusable = getFocusable();
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;

    if (event.shiftKey) {
      if (active === first || !focusable.includes(active)) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  });

  /* ------------------------------------------------------------------------
     Back to top
     ------------------------------------------------------------------------ */

  document.querySelectorAll('[data-back-to-top]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      const brand = document.querySelector('.brand');
      if (brand) brand.focus({ preventScroll: true });
    });
  });
})();
