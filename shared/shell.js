/* ==========================================================================
   Toward Programmable World Models — Minimal English-Only Corner Shell
   No top horizontal bar, no announcement banner, no Chinese toggle.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const pageId = document.body.dataset.pwmPage || 'overview';
  const basePrefix = document.body.dataset.pwmBase || '.';

  const STORAGE_KEY = 'pwm-theme';

  function resolveInitialTheme() {
    try {
      const urlTheme = new URLSearchParams(window.location.search).get('theme');
      if (urlTheme === 'light' || urlTheme === 'dark') return urlTheme;
    } catch {
      // ignore URL parse issues
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // ignore storage issues
    }
    return 'dark';
  }

  const initialTheme = resolveInitialTheme();
  root.lang = 'en';

  function syncThemeDom(theme) {
    root.setAttribute('data-theme', theme);
    const metaTheme = document.getElementById('meta-theme-color');
    if (metaTheme) metaTheme.setAttribute('content', theme === 'light' ? '#ffffff' : '#000000');

    const btn = document.getElementById('pwmThemeToggle');
    if (btn) {
      const isLight = theme === 'light';
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      btn.setAttribute('title', isLight ? 'Switch to dark theme' : 'Switch to light theme');
      btn.dataset.mode = theme;
    }
  }

  const SHELL = {
    lang: 'en',
    theme: initialTheme,
    listeners: [],
    onChange(fn) {
      this.listeners.push(fn);
    },
    setLang() {
      // English-only site
    },
    setTheme(next) {
      const normalized = next === 'light' ? 'light' : 'dark';
      if (this.theme === normalized && root.getAttribute('data-theme') === normalized) return;
      this.theme = normalized;
      try {
        window.localStorage.setItem(STORAGE_KEY, normalized);
      } catch {
        // ignore storage issues
      }
      syncThemeDom(normalized);
      this.listeners.forEach((fn) => {
        try {
          fn(this);
        } catch {
          // isolate listener errors
        }
      });
    },
    toggleTheme() {
      this.setTheme(this.theme === 'dark' ? 'light' : 'dark');
    },
  };
  window.PWM_SHELL = SHELL;
  syncThemeDom(initialTheme);

  const ROUTES = [
    { id: 'overview', href: `${basePrefix}/`, label: 'Overview' },
    { id: 'survey', href: `${basePrefix}/survey/`, label: 'Survey & Atlas' },
    { id: 'arena', href: `${basePrefix}/arena/`, label: 'Benchmark' },
    { id: 'method', href: `${basePrefix}/method/`, label: 'Method' },
  ];

  function mountShell() {
    const headerMount = document.getElementById('pwm-shell-header');
    if (!headerMount) return;

    headerMount.innerHTML = `
      <nav class="pwm-corner-nav" aria-label="Site navigation">
        <a class="pwm-corner-nav__brand" href="${basePrefix}/" aria-label="Toward Programmable World Models Home">
          <span class="pwm-corner-nav__mark" aria-hidden="true"><span></span><span></span><span></span><span></span></span>
          <span>PWM</span>
        </a>
        <div class="pwm-corner-nav__links">
          ${ROUTES.map(
            (r) => `
            <a class="pwm-corner-nav__link ${r.id === pageId ? 'is-active' : ''}" href="${r.href}">
              ${r.label}
            </a>`
          ).join('')}
          <a
            class="pwm-corner-nav__link"
            href="https://github.com/FreedomIntelligence/Awesome-Code-World-Model"
            target="_blank"
            rel="noopener noreferrer"
          >GitHub<span class="pwm-corner-nav__ext" aria-hidden="true">↗</span></a>
          <button
            type="button"
            class="pwm-theme-toggle"
            id="pwmThemeToggle"
            aria-label="${SHELL.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}"
            title="${SHELL.theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}"
            aria-pressed="${SHELL.theme === 'light'}"
            data-mode="${SHELL.theme}"
          >
            <svg class="pwm-theme-toggle__icon pwm-theme-toggle__icon--sun" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" aria-hidden="true">
              <circle cx="8" cy="8" r="3.1" />
              <path d="M8 1.6v1.5M8 12.9v1.5M1.6 8h1.5M12.9 8h1.5M3.45 3.45l1.06 1.06M11.49 11.49l1.06 1.06M12.55 3.45l-1.06 1.06M4.51 11.49l-1.06 1.06" />
            </svg>
            <svg class="pwm-theme-toggle__icon pwm-theme-toggle__icon--moon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M13.2 9.8A5.4 5.4 0 0 1 6.2 2.8a5.5 5.5 0 1 0 7 7Z" />
            </svg>
          </button>
        </div>
      </nav>
    `;

    const toggleBtn = document.getElementById('pwmThemeToggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => SHELL.toggleTheme());
    }
    syncThemeDom(SHELL.theme);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountShell);
  } else {
    mountShell();
  }
})();
