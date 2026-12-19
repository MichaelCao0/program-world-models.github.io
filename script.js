/* ==========================================================================
   Toward Programmable World Models — Homepage Interactions & Hero Field
   ========================================================================== */
(function () {
  'use strict';

  const BIBTEX = `@article{freedomai2026programmable,
  title   = {Toward Programmable World Models: State, Dynamics, and Rendering Beyond Video Generation},
  author  = {FreedomAI Team},
  year    = {2026},
  url     = {https://freedomintelligence.github.io/Awesome-Code-World-Model/}
}`;

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => {
      el.hidden = true;
    }, 2400);
  }

  async function copyBibTeX() {
    try {
      await navigator.clipboard.writeText(BIBTEX);
      showToast('BibTeX copied to clipboard');
    } catch {
      const ta = document.createElement('textarea');
      ta.value = BIBTEX;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('BibTeX copied to clipboard');
    }
  }

  ['copyBibBtn', 'sectionCopyBibBtn', 'footerCopyBibBtn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', copyBibTeX);
  });

  // Sync theme-dependent institution logos (dark white-text vs. light dark-text)
  function syncThemeLogos(theme) {
    const isLight = theme === 'light';
    document.querySelectorAll('.affil-logo[data-src-light]').forEach((img) => {
      const target = isLight ? img.dataset.srcLight : img.dataset.srcDark;
      if (target && img.getAttribute('src') !== target) {
        img.setAttribute('src', target);
      }
    });
  }

  const initialTheme =
    (window.PWM_SHELL && window.PWM_SHELL.theme) ||
    document.documentElement.getAttribute('data-theme') ||
    'dark';
  syncThemeLogos(initialTheme);

  // Click-to-toggle illumination on institution logos
  document.querySelectorAll('.affil-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const wasLit = btn.classList.contains('is-lit');
      document.querySelectorAll('.affil-btn').forEach((b) => b.classList.remove('is-lit'));
      if (!wasLit) btn.classList.add('is-lit');
    });
  });

  /* ------------------------------------------------------------------------
     1. Subtle Perspective World-State Lattice on Pure Black
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById('heroField');
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const nodes = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41 + 17) % 100) / 100,
      r: i % 5 === 0 ? 1.9 : 1.15,
      phase: i * 0.7,
      speed: 0.25 + (i % 7) * 0.06,
    }));

    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw(ts) {
      const t = ts * 0.00042;
      mouseX += (targetX - mouseX) * 0.04;
      mouseY += (targetY - mouseY) * 0.04;

      ctx.clearRect(0, 0, w, h);

      const horizonY = h * 0.52 + mouseY * 14;
      const vanishX = w * 0.5 + mouseX * 26;

      const isLight = document.documentElement.getAttribute('data-theme') === 'light';
      const strokeRgb = isLight ? '10, 10, 10' : '255, 255, 255';
      const gridAlphaScale = isLight ? 1.15 : 1;

      ctx.save();
      ctx.strokeStyle = `rgba(${strokeRgb}, ${(0.045 * gridAlphaScale).toFixed(3)})`;
      ctx.lineWidth = 1;

      const cols = 14;
      for (let i = -cols; i <= cols; i++) {
        const spread = i / cols;
        const bottomX = vanishX + spread * w * 1.35;
        ctx.beginPath();
        ctx.moveTo(vanishX + spread * 46, horizonY);
        ctx.lineTo(bottomX, h + 40);
        ctx.stroke();
      }

      const rows = 9;
      for (let r = 1; r <= rows; r++) {
        const p = Math.pow(r / rows, 2.05);
        const y = horizonY + p * (h - horizonY + 30);
        ctx.strokeStyle = `rgba(${strokeRgb}, ${((0.016 + p * 0.038) * gridAlphaScale).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      ctx.restore();

      const pts = nodes.map((n) => ({
        x: n.x * w + Math.sin(t * n.speed + n.phase) * 14 + mouseX * 16,
        y: n.y * h + Math.cos(t * n.speed + n.phase) * 10 + mouseY * 10,
        r: n.r,
        alpha: (0.14 + 0.14 * Math.sin(t * 1.3 + n.phase)) * (isLight ? 0.9 : 1),
      }));

      ctx.lineWidth = 0.7;
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dist = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
          if (dist < 145) {
            const a = (1 - dist / 145) * (isLight ? 0.08 : 0.075);
            ctx.strokeStyle = `rgba(${strokeRgb}, ${a.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }

      for (const p of pts) {
        ctx.fillStyle = `rgba(${strokeRgb}, ${p.alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced) requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      targetX = e.clientX / Math.max(1, window.innerWidth) - 0.5;
      targetY = e.clientY / Math.max(1, window.innerHeight) - 0.5;
    });

    if (prefersReduced) draw(0);
    else requestAnimationFrame(draw);

    if (window.PWM_SHELL && typeof window.PWM_SHELL.onChange === 'function') {
      window.PWM_SHELL.onChange((sh) => {
        syncThemeLogos(sh.theme);
        if (prefersReduced) draw(0);
      });
    }
  } else if (window.PWM_SHELL && typeof window.PWM_SHELL.onChange === 'function') {
    window.PWM_SHELL.onChange((sh) => syncThemeLogos(sh.theme));
  }

  /* ------------------------------------------------------------------------
     1B. Interactive Paper Figures Gallery (All 10 Survey Figures)
     ------------------------------------------------------------------------ */
  const PAPER_FIGURES = [
    {
      short: 'Fig. 1 · State & Families',
      badge: 'FIG. 1 · §1–§2',
      src: 'assets/figures/fig01-paradigm-evolution.png',
      title: 'Where interactive world models store the state that governs the next action',
      desc: 'Classical engines read an explicit lock flag after the door leaves view, while implicit video models must recover it from visual history or memory. Programmable world models decouple state, dynamics, rendering, and gated writeback—contrasting explicit runtime mechanisms with training-time distillation toward calibrated worlds.',
    },
    {
      short: 'Fig. 2 · Update Loops',
      badge: 'FIG. 2 · §2.3',
      src: 'assets/figures/fig02-operational-contract.png',
      title: 'Fast and slow update loops and the locked-door admission diagnostic',
      desc: 'Dynamics F_{k(t)} predict a provisional state s̃_{t+1}, compiler Π and renderer R_θ synthesize a frame, writeback gate Γ checks proposals from Φ before committing s_{t+1}, and optional slow loop M revises F_k. The locked door illustrates new-object admission, distinct from Case A pose correction.',
    },
    {
      short: 'Fig. 3 · Taxonomy',
      badge: 'FIG. 3 · §2.4',
      src: 'assets/figures/fig03-taxonomy.png',
      title: 'Representative systems grouped by interface (§3–§6) and application (§8)',
      desc: 'Maps representative systems and components onto the four interfaces—state substrates (s_t), dynamics & control (F_{k(t)}), rendering & appearance memory (Π, R_θ, r_t), and writeback & revision (Γ, M)—alongside downstream deployments (π).',
    },
    {
      short: 'Fig. 4 · State & Off-Screen',
      badge: 'FIG. 4 · §3',
      src: 'assets/figures/fig04-spatial-state-queries.png',
      title: 'State requirements and off-screen evolution',
      desc: '(a) Summarizes four state tiers and shows why two articulated joint poses can share the exact same bounding box while only one blocks a probe; (b) isolates Case B off-screen evolution between a resting and rolling boulder tested by a fixed-reach piston.',
    },
    {
      short: 'Fig. 5 · State Updates',
      badge: 'FIG. 5 · §4',
      src: 'assets/figures/fig05-state-transition-timeline.png',
      title: 'State updates across successive actions in code, learned, and hybrid engines',
      desc: '(a) Contrasts what is reused vs. recomputed per action across CWM/BoxWorld (rule F_k), PlayGen2 (direct local updates), PRIO (inferred deformation basis B), and PhysCoRe (substep grid corrections); (b) zooms into PhysCoRe\'s RfD velocity correction Δu_i inside a solver substep.',
    },
    {
      short: 'Fig. 6 · 3D Memory',
      badge: 'FIG. 6 · §5.1',
      src: 'assets/figures/fig06-revisit-memory.png',
      title: 'Visual history and appearance memory on a return visit',
      desc: 'Shows how persistent appearance memory r_t (Paintress, M2R, MemoRenderer, ContextRenderer) recovers surface textures after short visual history h_t evicts earlier views, while moving objects or lighting changes can leave stale entries in r_t.',
    },
    {
      short: 'Fig. 7 · Training & Inference',
      badge: 'FIG. 7 · §5.2',
      src: 'assets/figures/fig07-streaming-latency.png',
      title: 'Renderer supervision and inference routes',
      desc: 'Separates supervision provenance (engine logs, cross-domain adaptation, real RGB-D and box-track pairs including JiT-World) from inference routes (offline windows, teacher forcing, rollout forcing, and simulator-free distillation such as PhysOPSD).',
    },
    {
      short: 'Fig. 8 · Proxy Leakage',
      badge: 'FIG. 8 · §5.3',
      src: 'assets/figures/fig08-scaffolding-paradox.png',
      title: 'How proxy detail can help motion control and hinder appearance control',
      desc: 'Illustrates the scaffolding paradox across boxes, skeletons, and dense surfaces—highlighting SimPWM\'s frozen-cup prior override and WorldDraft color conflict—alongside anti-leakage remedies such as disentangled channels and real RGB-D pairing.',
    },
    {
      short: 'Fig. 9 · Closed Loop',
      badge: 'FIG. 9 · §6',
      src: 'assets/figures/fig09-closed-loop.png',
      title: 'Writeback, live steering, and checkpoint restoration',
      desc: '(a) Separates Channels 1–4 and isolates Case A wall-clip faults A1–A4; (b) outlines async slow-loop commit boundaries and WorldRuler checkpoint restoration results (Consistency 98.17%, RSR 54.36%, FCR 47.89%).',
    },
    {
      short: 'Fig. 10 · Evaluation',
      badge: 'FIG. 10 · §7',
      src: 'assets/figures/fig10-benchmark-coverage.png',
      title: 'Evidence channels and layer-level fault attribution across world-model benchmarks',
      desc: 'Maps benchmarks across Frames o_t, Runtime/Edit checks (including the proposed Case A paired pose-writeback test), and External trials, paired with the dWorldEval vs. WorldGym missed-grasp diagnostic for attributing faults across layers.',
    },
  ];

  let activeFigIdx = 0;
  const figPills = document.getElementById('figPills');
  const figImage = document.getElementById('figImage');
  const figBadge = document.getElementById('figBadge');
  const figCounter = document.getElementById('figCounter');
  const figTitle = document.getElementById('figTitle');
  const figDesc = document.getElementById('figDesc');
  const figPrevBtn = document.getElementById('figPrevBtn');
  const figNextBtn = document.getElementById('figNextBtn');
  const figZoomBtn = document.getElementById('figZoomBtn');
  const figLightbox = document.getElementById('figLightbox');
  const figLightboxImg = document.getElementById('figLightboxImg');
  const figLightboxCap = document.getElementById('figLightboxCap');
  const figLightboxClose = document.getElementById('figLightboxClose');

  function renderFigureGallery() {
    const f = PAPER_FIGURES[activeFigIdx];
    if (!f) return;
    if (figPills) {
      figPills.querySelectorAll('.fig-pill').forEach((btn, i) => {
        const active = i === activeFigIdx;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    }
    if (figImage) {
      figImage.src = f.src;
      figImage.alt = `${f.badge}: ${f.title}`;
    }
    if (figBadge) figBadge.textContent = f.badge;
    if (figCounter) figCounter.textContent = `${String(activeFigIdx + 1).padStart(2, '0')} / ${PAPER_FIGURES.length}`;
    if (figTitle) figTitle.textContent = f.title;
    if (figDesc) figDesc.textContent = f.desc;
  }

  if (figPills) {
    figPills.innerHTML = PAPER_FIGURES.map(
      (f, i) =>
        `<button type="button" class="fig-pill${i === 0 ? ' is-active' : ''}" role="tab" aria-selected="${i === 0}" data-fig="${i}">${f.short}</button>`,
    ).join('');
    figPills.querySelectorAll('.fig-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFigIdx = Number(btn.dataset.fig);
        renderFigureGallery();
      });
    });
  }

  if (figPrevBtn) {
    figPrevBtn.addEventListener('click', () => {
      activeFigIdx = (activeFigIdx - 1 + PAPER_FIGURES.length) % PAPER_FIGURES.length;
      renderFigureGallery();
    });
  }
  if (figNextBtn) {
    figNextBtn.addEventListener('click', () => {
      activeFigIdx = (activeFigIdx + 1) % PAPER_FIGURES.length;
      renderFigureGallery();
    });
  }
  if (figZoomBtn && figLightbox) {
    figZoomBtn.addEventListener('click', () => {
      const f = PAPER_FIGURES[activeFigIdx];
      if (!f) return;
      if (figLightboxImg) {
        figLightboxImg.src = f.src;
        figLightboxImg.alt = `${f.badge}: ${f.title}`;
      }
      if (figLightboxCap) figLightboxCap.textContent = `${f.badge} — ${f.title}. ${f.desc}`;
      figLightbox.hidden = false;
    });
  }
  function closeLightbox() {
    if (figLightbox) figLightbox.hidden = true;
  }
  if (figLightboxClose) figLightboxClose.addEventListener('click', closeLightbox);
  if (figLightbox) {
    figLightbox.addEventListener('click', (e) => {
      if (e.target === figLightbox) closeLightbox();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && figLightbox && !figLightbox.hidden) closeLightbox();
  });

  /* ------------------------------------------------------------------------
     2. Interactive Survey Blueprint (Sec 2–9 from main.tex)
     ------------------------------------------------------------------------ */
  const SECTIONS = {
    sec02: {
      meta: 'SECTION 2 · FOUNDATIONS & MODEL FAMILIES',
      title: 'World-model principles, four coexisting model families, fast and slow update loops, and scope.',
      subsecs: ['2.1 World-Model Principles', '2.2 Four Model Families & Self-Revision', '2.3 Fast & Slow Update Loops', '2.4 Scope & Taxonomy'],
      systems: ['Genie 4', 'V-JEPA 2-AC', 'CWM', 'PWM', 'PlayGen2', 'Agora-2'],
      href: './survey/?part=02#library',
      linkText: 'Explore Sec 2 in Survey Atlas →',
    },
    sec03: {
      meta: 'SECTION 3 · WORLD STATE SUBSTRATES',
      title: 'Action-sufficiency against state aliasing, five substrate tiers for discrete–continuous binding & shared state, and budgeted off-screen evolution.',
      subsecs: ['3.1 Action-Sufficiency, Aliasing & s_t–r_t', '3.2 Substrate Architectures & Shared State', '3.3 Off-Screen Persistence & Budgets'],
      systems: ['State World Models', 'WorldRuler', 'Marionette', 'PRIO', 'PlayGen2', 'MASS'],
      href: './survey/?part=03#library',
      linkText: 'Explore Sec 3 in Survey Atlas →',
    },
    sec04: {
      meta: 'SECTION 4 · WORLD DYNAMICS & CONTROL',
      title: 'Executable rules vs. learned dynamics at contact discontinuities, hybrid physics–neural solvers by cadence, control grounding, and state arbitration.',
      subsecs: ['4.1 Executable Rules vs. Learned Dynamics', '4.2 Hybrid Physics–Neural Solvers', '4.3 Control Grounding & Multi-Timescale', '4.4 State Authority & Arbitration'],
      systems: ['CWM 2.0', 'Agora-2', 'PRIO', 'PaletteSim', 'PhysCoRe', 'FastCWM'],
      href: './survey/?part=04#library',
      linkText: 'Explore Sec 4 in Survey Atlas →',
    },
    sec05: {
      meta: 'SECTION 5 · GENERATIVE NEURAL RENDERING',
      title: 'Projecting provisional state into streaming video with 3D appearance memory while curbing revisit drift and proxy color leakage.',
      subsecs: ['5.1 Conditioning & Geometric Memory', '5.2 Training & Causal Inference Routes', '5.3 Proxy Leakage & Invariance'],
      systems: ['M2R', 'MemoRenderer', 'ContextRenderer', 'Proxy2World', 'JiT-World', 'EdenLive'],
      href: './survey/?part=05#library',
      linkText: 'Explore Sec 5 in Survey Atlas →',
    },
    sec06: {
      meta: 'SECTION 6 · CLOSING THE LOOP',
      title: 'Writeback gating Γ, scoped editing with cache invalidation and save/load checkpoints, live steering, and slow-loop revision & reality calibration M.',
      subsecs: ['6.1 Writeback Gating Γ', '6.2 Editing, Caches & Checkpoints', '6.3 Live Steering & Two-Timescale', '6.4 Slow-Loop Revision & Calibration M'],
      systems: ['Oneira', 'WorldRuler', 'Mallea', 'Matrix-Game 4.0', 'JiT-World', 'RealSimLoop'],
      href: './survey/?part=06#library',
      linkText: 'Explore Sec 6 in Survey Atlas →',
    },
    sec07: {
      meta: 'SECTION 7 · EVALUATION & BENCHMARKS',
      title: 'Auditing layer-level correctness across three evidence channels, a fault-attribution rule, Case A/B probes, and a 6-item reporting checklist.',
      subsecs: ['7.1 Observation Bias & Attribution Rule', '7.2 Interface Coverage & Channels', '7.3 6-Item Reporting Checklist'],
      systems: ['WorldState-Bench', 'WBench-Long', 'dWorldEval', 'GameLogicBench', 'WorldDraft', 'SIMPLER'],
      href: './survey/?part=07#library',
      linkText: 'Explore Sec 7 Benchmarks →',
    },
    sec08: {
      meta: 'SECTIONS 8–9 · APPLICATIONS & FOUR SCIENTIFIC FRONTIERS',
      title: 'Cross-field deployment pressures, explicit–neural division, inverse world programs, shared editable living worlds (Table 12), and a falsifiable empirical agenda.',
      subsecs: ['8.1–8.4 Deployment Pressures', '9.1 Architectural Trade-offs', '9.2 Four Scientific Frontiers', '9.3 Falsifiable Empirical Agenda'],
      systems: ['SimPWM', 'RealSimLoop', 'WorldScape 3.0', 'TwinWM', 'PhysOPSD', 'SIMA 2'],
      href: './survey/#library',
      linkText: 'Browse Full Survey Atlas →',
    },
  };

  const bpTabs = document.querySelectorAll('.bp-tab');
  const bpMeta = document.getElementById('bpMeta');
  const bpTitle = document.getElementById('bpTitle');
  const bpSubsecs = document.getElementById('bpSubsecs');
  const bpSystems = document.getElementById('bpSystems');
  const bpLink = document.getElementById('bpLink');

  bpTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const data = SECTIONS[tab.dataset.sec];
      if (!data) return;

      bpTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      if (bpMeta) bpMeta.textContent = data.meta;
      if (bpTitle) bpTitle.textContent = data.title;
      if (bpSubsecs) bpSubsecs.innerHTML = data.subsecs.map((s) => `<span>${s}</span>`).join('');
      if (bpSystems) bpSystems.innerHTML = data.systems.map((s) => `<span>${s}</span>`).join('');
      if (bpLink) {
        bpLink.setAttribute('href', data.href);
        bpLink.textContent = data.linkText;
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. Interactive Behavioral Probes (Case A & Case B)
     ------------------------------------------------------------------------ */
  const PROBES = {
    caseA: {
      file: 'case_a_rule_edit.py',
      modes: [
        {
          btn: 'Switch to Edited Rule',
          code: `def on_interact(state, action="use_key"):
    if state.inventory.has("brass_key"):
        state.door.locked = False
        state.door.open = True`,
          state: 'inventory = ["brass_key"] · door.open = true',
          videoVerdict: 'Matches prior',
          videoDesc: 'Standard rule matches visual statistics—both models open the door.',
          pwmVerdict: 'Executes rule',
          pwmDesc: 'State updates deterministically before passing open-door geometry to the renderer.',
        },
        {
          btn: 'Restore Standard Rule',
          code: `def on_interact(state, action="use_key"):
    # Edited rule: key now jams the lock
    if state.inventory.has("brass_key"):
        state.door.locked = True
        state.alarm.triggered = True`,
          state: 'inventory = ["brass_key"] · door.locked = true · alarm = true',
          videoVerdict: 'Collapses to prior (32%)',
          videoDesc: 'Identical frames collapse back to opening the door, ignoring the edited rule.',
          pwmVerdict: 'Enforces edit (92%)',
          pwmDesc: 'Edited transition runs first: the door stays locked and the alarm propagates.',
        },
      ],
    },
    caseB: {
      file: 'case_b_offscreen.py',
      modes: [
        {
          btn: 'Pan Away 38 Ticks',
          code: `# Tick t = 04 · Camera on workbench
state.objects["red_cube"].pos = (1.2, 0.8, 0.0)
state.objects["lamp"].powered = False`,
          state: 'camera = "bench" · red_cube = (1.2, 0.8) · lamp = off',
          videoVerdict: 'Locally coherent',
          videoDesc: 'Inside the active frame window, both models preserve cube placement and lighting.',
          pwmVerdict: 'Committed to state',
          pwmDesc: 'Coordinates and lamp state persist outside the frame buffer.',
        },
        {
          btn: 'Reset Camera',
          code: `# Tick t = 42 · Return after 38 off-screen ticks
camera.pan_to("hallway", ticks=38)
camera.pan_to("bench")
assert state.objects["red_cube"].pos == (1.2, 0.8, 0.0)`,
          state: 'ticks_occluded = 38 · red_cube = intact · lamp = off',
          videoVerdict: 'Revisit drift',
          videoDesc: 'Once frames leave context, object placement and lighting drift on revisit.',
          pwmVerdict: 'Zero drift',
          pwmDesc: 'Re-projecting persistent state restores exact geometry and earlier edits.',
        },
      ],
    },
  };

  let activeProbe = 'caseA';
  let probeVariant = 0;

  const probeTabs = document.querySelectorAll('.probe-tab');
  const probeCodeTitle = document.getElementById('probeCodeTitle');
  const probeToggleBtn = document.getElementById('probeToggleBtn');
  const probeCode = document.getElementById('probeCode');
  const probeStateLine = document.getElementById('probeStateLine');
  const probeVideoVerdict = document.getElementById('probeVideoVerdict');
  const probeVideoDesc = document.getElementById('probeVideoDesc');
  const probePwmVerdict = document.getElementById('probePwmVerdict');
  const probePwmDesc = document.getElementById('probePwmDesc');

  function renderProbe() {
    const p = PROBES[activeProbe];
    if (!p) return;
    const m = p.modes[probeVariant];
    if (probeCodeTitle) probeCodeTitle.textContent = p.file;
    if (probeToggleBtn) probeToggleBtn.textContent = m.btn;
    if (probeCode) probeCode.textContent = m.code;
    if (probeStateLine) probeStateLine.textContent = m.state;
    if (probeVideoVerdict) probeVideoVerdict.textContent = m.videoVerdict;
    if (probeVideoDesc) probeVideoDesc.textContent = m.videoDesc;
    if (probePwmVerdict) probePwmVerdict.textContent = m.pwmVerdict;
    if (probePwmDesc) probePwmDesc.textContent = m.pwmDesc;
  }

  probeTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeProbe = tab.dataset.probe;
      probeVariant = 0;
      probeTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderProbe();
    });
  });

  if (probeToggleBtn) {
    probeToggleBtn.addEventListener('click', () => {
      probeVariant = probeVariant === 0 ? 1 : 0;
      renderProbe();
    });
  }

  renderProbe();

  // Render real LaTeX math equations with KaTeX once loaded
  function renderMath() {
    if (!window.katex) return;
    document.querySelectorAll('[data-tex]').forEach((el) => {
      try {
        window.katex.render(el.dataset.tex, el, { throwOnError: false, displayMode: false });
      } catch {}
    });
  }
  if (document.readyState === 'complete') renderMath();
  else window.addEventListener('load', renderMath);
})();
