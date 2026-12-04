/* ==========================================================================
   Toward Programmable World Models — Minimal English-Only Corner Shell
   No top horizontal bar, no announcement banner, no Chinese toggle.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const pageId = document.body.dataset.pwmPage || 'overview';
  const basePrefix = document.body.dataset.pwmBase || '.';

  // Enforce dark editorial aesthetic and English-only presentation
  root.setAttribute('data-theme', 'dark');
  root.lang = 'en';

  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) metaTheme.setAttribute('content', '#07080a');

  const SHELL = {
    lang: 'en',
    theme: 'dark',
    listeners: [],
    onChange(fn) {
      this.listeners.push(fn);
    },
    setLang() {
      // English-only site
    },
    setTheme() {
      // Unified dark editorial aesthetic
    },
  };
  window.PWM_SHELL = SHELL;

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
        </div>
      </nav>
    `;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountShell);
  } else {
    mountShell();
  }
})();
