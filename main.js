/* ==========================================================================
   IRLEC STUDIO — Main behaviour
   Preloader sequence, contact form, copy-to-clipboard, Almaty clock and
   project filters. No dependencies.
   ========================================================================== */

(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     Preloader + page reveal
     ------------------------------------------------------------------------ */

  const preloader = document.querySelector('[data-preloader]');
  const hero = document.querySelector('.hero');
  let pageRevealed = false;

  function revealPage() {
    if (pageRevealed) return;
    pageRevealed = true;
    root.classList.add('is-loaded');

    // Let the curtain begin to lift before hero content animates in.
    window.setTimeout(
      () => {
        root.classList.add('is-ready');
        if (hero) hero.classList.add('is-ready');
        document.dispatchEvent(new CustomEvent('irlec:ready'));
      },
      reduceMotion ? 0 : 140
    );
  }

  function runPreloader() {
    if (!preloader || root.classList.contains('skip-preloader')) {
      if (preloader) preloader.setAttribute('hidden', '');
      revealPage();
      return;
    }

    const countEl = preloader.querySelector('[data-preloader-count]');
    const statusEl = preloader.querySelector('[data-preloader-status]');
    const MIN_MS = 1500;
    const MAX_MS = 2700;

    let loaded = document.readyState === 'complete';
    let startTime = 0;
    let finished = false;

    window.addEventListener(
      'load',
      () => {
        loaded = true;
      },
      { once: true }
    );

    function finish() {
      if (finished) return;
      finished = true;

      if (countEl) countEl.textContent = '100';
      preloader.style.setProperty('--load', '1');

      try {
        sessionStorage.setItem('irlec:visited', '1');
      } catch (error) {
        /* storage can be unavailable in private modes — ignore */
      }

      window.setTimeout(
        () => {
          preloader.setAttribute('hidden', '');
        },
        1150
      );

      revealPage();
    }

    function tick(now) {
      if (finished) return;
      if (!startTime) startTime = now;

      const elapsed = now - startTime;
      const raw = Math.min(1, elapsed / MIN_MS);
      const eased = 1 - Math.pow(1 - raw, 3);
      let value = Math.min(0.94, eased * 0.94);

      if (loaded && elapsed >= MIN_MS) value = 1;
      if (elapsed >= MAX_MS) value = 1;

      const pct = Math.round(value * 100);
      if (countEl) countEl.textContent = String(pct).padStart(2, '0');
      preloader.style.setProperty('--load', value.toFixed(3));

      if (statusEl) {
        let label = 'INITIALIZING STUDIO';
        if (pct > 18) label = 'LOADING TYPEFACES';
        if (pct > 42) label = 'COMPOSING INTERFACE';
        if (pct > 68) label = 'CALIBRATING LIQUID GLASS';
        if (pct > 90) label = loaded ? 'READY' : 'FINALIZING ASSETS';
        if (statusEl.textContent !== label) statusEl.textContent = label;
      }

      if (value >= 1) {
        window.setTimeout(finish, 170);
        return;
      }

      window.requestAnimationFrame(tick);
    }

    window.requestAnimationFrame(tick);

    // Safety net for throttled rAF (background tab, reduced frame rate).
    window.setTimeout(() => {
      if (!finished) finish();
    }, MAX_MS + 650);
  }

  /* ------------------------------------------------------------------------
     Contact form
     Honest handling: real POST when data-endpoint is configured (Formspree
     compatible), otherwise opens a pre-filled mailto draft and says so.
     ------------------------------------------------------------------------ */

  function initForms() {
    const forms = document.querySelectorAll('[data-contact-form]');
    if (!forms.length) return;

    forms.forEach((form) => {
      const statusEl = form.querySelector('[data-form-status]');
      const submitBtn = form.querySelector('[data-form-submit]');
      const submitLabel = form.querySelector('[data-form-submit-label]');
      const honeypot = form.querySelector('[data-honeypot]');
      const endpoint = (form.getAttribute('data-endpoint') || '').trim();
      const fallbackEmail = form.getAttribute('data-email') || 'oponaza58@gmail.com';
      const originalLabel = submitLabel ? submitLabel.textContent : '';

      const fields = {
        name: form.querySelector('[name="name"]'),
        email: form.querySelector('[name="email"]'),
        type: form.querySelector('[name="projectType"]'),
        message: form.querySelector('[name="message"]'),
      };

      const validators = {
        name: (value) =>
          value.trim().length >= 2 ? '' : 'Please enter your name (at least 2 characters).',
        email: (value) =>
          /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
            ? ''
            : 'Please enter a valid email address, like name@company.com.',
        type: (value) => (value ? '' : 'Please choose the type of project you have in mind.'),
        message: (value) =>
          value.trim().length >= 10 ? '' : 'Tell us a little more — at least 10 characters.',
      };

      let attempted = false;

      function errorElement(key) {
        const field = fields[key];
        if (!field) return null;
        const describedBy = field.getAttribute('aria-describedby');
        return describedBy ? document.getElementById(describedBy.split(' ')[0]) : null;
      }

      function validateField(key) {
        const field = fields[key];
        if (!field) return '';
        const message = validators[key](field.value);
        const errorEl = errorElement(key);

        if (message) {
          field.setAttribute('aria-invalid', 'true');
          if (errorEl) errorEl.textContent = message;
        } else {
          field.removeAttribute('aria-invalid');
          if (errorEl) errorEl.textContent = '';
        }
        return message;
      }

      function setStatus(text, state, link) {
        if (!statusEl) return;
        statusEl.textContent = '';
        statusEl.dataset.state = state || '';
        statusEl.append(document.createTextNode(text));
        if (link) {
          statusEl.append(document.createTextNode(' '));
          const anchor = document.createElement('a');
          anchor.href = link.href;
          anchor.textContent = link.label;
          statusEl.append(anchor);
        }
      }

      function setSending(sending) {
        if (submitBtn) submitBtn.disabled = sending;
        if (submitLabel) submitLabel.textContent = sending ? 'SENDING…' : originalLabel;
      }

      Object.keys(fields).forEach((key) => {
        const field = fields[key];
        if (!field) return;

        field.addEventListener('blur', () => {
          if (attempted || field.value.trim() !== '') validateField(key);
        });

        const liveEvent = field.tagName === 'SELECT' ? 'change' : 'input';
        field.addEventListener(liveEvent, () => {
          if (attempted || field.getAttribute('aria-invalid') === 'true') validateField(key);
        });
      });

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        attempted = true;

        let firstInvalid = null;
        Object.keys(fields).forEach((key) => {
          const message = validateField(key);
          if (message && !firstInvalid) firstInvalid = fields[key];
        });

        if (firstInvalid) {
          setStatus('Please check the highlighted fields and try again.', 'error');
          firstInvalid.focus();
          return;
        }

        // Honeypot: silently discard obvious bot submissions.
        if (honeypot && honeypot.value.trim() !== '') {
          setStatus('Thank you — your message has been received.', 'success');
          form.reset();
          return;
        }

        const data = {
          name: fields.name.value.trim(),
          email: fields.email.value.trim(),
          projectType: fields.type.value,
          message: fields.message.value.trim(),
        };

        if (endpoint) {
          setSending(true);
          setStatus('Sending your message…', 'info');

          try {
            const response = await fetch(endpoint, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify(data),
            });

            if (!response.ok) {
              throw new Error(`Request failed with status ${response.status}`);
            }

            setStatus(
              'Thank you — your message has been sent. We usually reply within two business days.',
              'success'
            );
            form.reset();
            attempted = false;
            Object.keys(fields).forEach((key) => {
              const errorEl = errorElement(key);
              if (errorEl) errorEl.textContent = '';
              if (fields[key]) fields[key].removeAttribute('aria-invalid');
            });
          } catch (error) {
            setStatus(
              'Something went wrong while sending. Please email us directly at',
              'error',
              { href: `mailto:${fallbackEmail}`, label: fallbackEmail }
            );
          } finally {
            setSending(false);
          }
          return;
        }

        // No endpoint configured: compose an honest email draft instead.
        const subject = `Project inquiry — ${data.projectType} — ${data.name}`;
        const body = [
          'Hi IRLEC STUDIO,',
          '',
          data.message,
          '',
          '—',
          `Name: ${data.name}`,
          `Email: ${data.email}`,
          `Project type: ${data.projectType}`,
        ].join('\n');

        const mailto = `mailto:${fallbackEmail}?subject=${encodeURIComponent(
          subject
        )}&body=${encodeURIComponent(body)}`;

        setStatus(
          'Your email app should now open with a pre-filled draft — nothing is sent until you press send there. If no draft appears, write to us directly at',
          'info',
          { href: `mailto:${fallbackEmail}`, label: fallbackEmail }
        );

        window.location.href = mailto;
      });
    });
  }

  /* ------------------------------------------------------------------------
     Copy to clipboard
     ------------------------------------------------------------------------ */

  function initCopy() {
    const buttons = document.querySelectorAll('[data-copy]');
    if (!buttons.length) return;

    async function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch (error) {
          /* fall through to legacy approach */
        }
      }

      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();

      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (error) {
        ok = false;
      }
      area.remove();
      return ok;
    }

    buttons.forEach((button) => {
      const labelEl = button.querySelector('[data-copy-label]');
      const originalLabel = labelEl ? labelEl.textContent : '';
      const originalAria = button.getAttribute('aria-label') || 'Copy';
      let timer = 0;

      button.addEventListener('click', async () => {
        const value = button.getAttribute('data-copy') || '';
        const ok = await copyText(value);

        window.clearTimeout(timer);
        if (labelEl) labelEl.textContent = ok ? 'COPIED' : 'COPY FAILED';
        button.classList.toggle('is-copied', ok);
        button.setAttribute(
          'aria-label',
          ok ? 'Email address copied to clipboard' : 'Copy email address to clipboard'
        );

        if (!ok) {
          window.prompt('Copy the email address:', value);
        }

        timer = window.setTimeout(() => {
          if (labelEl) labelEl.textContent = originalLabel;
          button.classList.remove('is-copied');
          button.setAttribute('aria-label', originalAria);
        }, 2200);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Almaty local time (UTC+5)
     ------------------------------------------------------------------------ */

  function initAlmatyTime() {
    const timeNodes = document.querySelectorAll('[data-almaty-time]');
    const dateNodes = document.querySelectorAll('[data-almaty-date]');
    if (!timeNodes.length && !dateNodes.length) return;

    let timeFmt;
    let dateFmt;
    try {
      timeFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Almaty',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      dateFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Almaty',
        weekday: 'short',
        day: '2-digit',
        month: 'short',
      });
    } catch (error) {
      return;
    }

    function update() {
      const now = new Date();
      const time = timeFmt.format(now);
      const date = dateFmt.format(now).toUpperCase();
      timeNodes.forEach((node) => {
        node.textContent = time;
      });
      dateNodes.forEach((node) => {
        node.textContent = date;
      });
    }

    update();
    window.setInterval(update, 15000);

    // Align an extra refresh to the top of each minute.
    window.setTimeout(update, 60000 - (Date.now() % 60000) + 60);
  }

  /* ------------------------------------------------------------------------
     Projects filter (projects page)
     ------------------------------------------------------------------------ */

  function initFilters() {
    const bar = document.querySelector('[data-filter-bar]');
    if (!bar) return;

    const buttons = Array.from(bar.querySelectorAll('[data-filter]'));
    const items = Array.from(document.querySelectorAll('[data-category]'));
    const countEl = document.querySelector('[data-filter-count]');
    if (!buttons.length || !items.length) return;

    const total = items.length;

    function apply(filter) {
      let shown = 0;
      items.forEach((item) => {
        const match = filter === 'all' || item.getAttribute('data-category') === filter;
        item.hidden = !match;
        if (match) shown += 1;
      });

      buttons.forEach((button) => {
        button.setAttribute(
          'aria-pressed',
          button.getAttribute('data-filter') === filter ? 'true' : 'false'
        );
      });

      if (countEl) {
        countEl.textContent = `SHOWING ${String(shown).padStart(2, '0')} / ${String(total).padStart(
          2,
          '0'
        )} CONCEPT PROJECTS`;
      }
    }

    const initial = buttons.find((button) => button.getAttribute('aria-pressed') === 'true');
    apply(initial ? initial.getAttribute('data-filter') || 'all' : 'all');

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const filter = button.getAttribute('data-filter') || 'all';
        apply(filter);

        // If a deep-linked project has just been hidden, clear the hash.
        if (window.location.hash) {
          const target = document.getElementById(window.location.hash.slice(1));
          if (target && target.hidden) {
            try {
              window.history.replaceState(null, '', window.location.pathname + window.location.search);
            } catch (error) {
              /* ignore */
            }
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  runPreloader();
  initForms();
  initCopy();
  initAlmatyTime();
  initFilters();
})();
