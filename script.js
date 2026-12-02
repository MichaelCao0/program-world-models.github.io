(() => {
  const root = document.documentElement;
  const DATA = window.CWM_DATA || {};

  // ---------------------------------------------------------------------------
  // 1. Cross-Site URL Params & Shell-Synced Language State
  // ---------------------------------------------------------------------------
  const urlParams = new URLSearchParams(window.location.search);
  let currentLang = window.PWM_SHELL
    ? window.PWM_SHELL.lang
    : urlParams.get('lang') === 'zh'
    ? 'zh'
    : urlParams.get('lang') === 'en'
    ? 'en'
    : localStorage.getItem('pwm-language') === 'zh' || localStorage.getItem('cwm_lang') === 'zh'
    ? 'zh'
    : 'en';

  const VALID_PARTS = ['02', '03', '04', '05', '06', '07'];
  const rawPart = (urlParams.get('part') || urlParams.get('sec') || '').replace(/^sec/i, '');
  let currentLevel = VALID_PARTS.includes(rawPart) ? rawPart : '04';
  let currentArenaMode = 'default';
  let currentHeroScene = 0;
  let heroAutoplayTimer = null;

  // ---------------------------------------------------------------------------
  // 2. Hero 3-Scenario Interactive World Showcase + Dock
  // ---------------------------------------------------------------------------
  const HERO_SCENES = [
    {
      tag_en: 'SEC 3 · OFF-SCREEN STATE PERSISTENCE',
      tag_zh: 'SEC 3 · 视野外状态持久性',
      formula: 's_{t+18} = s_t (camera occluded · explicit store intact)',
      left_badge_en: 'Persistent Ledger',
      left_badge_zh: '持久状态表',
      right_badge_en: 'Revisit Aligned',
      right_badge_zh: '重访严格一致',
      code: `state.entities["chest_01"] = {\n  "items": ["emerald", "emerald", "emerald"],\n  "visibility": "off_screen",\n  "ticks_unseen": 18\n}`,
      rows_en: [
        ['t = 04 · Deposit', '3 emeralds stored in s_t'],
        ['t = 05..22 · Pan 180°', 'Hidden from pixels; ledger preserved'],
        ['t = 23 · Revisit', 'Π(s_23) renders exact 3 emeralds ✓'],
      ],
      rows_zh: [
        ['t = 04 · 存入容器', '3 颗绿宝石写入显式状态 s_t'],
        ['t = 05..22 · 转身离开', '离开画面视野，底层状态零损耗保留'],
        ['t = 23 · 重访开箱', 'Π(s_23) 准确渲染 3 颗绿宝石 ✓'],
      ],
    },
    {
      tag_en: 'SEC 4 · AUTHORITATIVE RULE EXECUTION',
      tag_zh: 'SEC 4 · 权威规则与引擎执行',
      formula: 's_{t+1} = Program.step(s_t, action_t)',
      left_badge_en: 'Runtime Authority',
      left_badge_zh: '运行时决定权',
      right_badge_en: 'Proxy Conditioned',
      right_badge_zh: '结构代理受控',
      code: `def on_interact(state, actor, target="iron_door"):\n  if "brass_key" in state.inventory[actor]:\n    state.doors[target].open = True\n  return compile_proxy(state)`,
      rows_en: [
        ['Precondition check', 'has_key == True verified in 0.2ms'],
        ['State transition', 'door.open: False → True committed'],
        ['Sec 5 Renderer', '3D proxy / G-buffer streams open door ✓'],
      ],
      rows_zh: [
        ['前置条件检查', '运行时验证 has_key == True 通过'],
        ['状态转移提交', 'door.open: False → True 权威更新'],
        ['Sec 5 神经渲染', '几何/白模 Proxy 驱动视频流开门 ✓'],
      ],
    },
    {
      tag_en: 'SEC 6 · GATED WRITEBACK & LIVE EDIT',
      tag_zh: 'SEC 6 · 门控观测回写与在线编辑',
      formula: 's_{t+1} = Gate(s_{t+1}^{rule}, Readout(o_{t+1}))',
      left_badge_en: 'Writeback Gate',
      left_badge_zh: '回写门控',
      right_badge_en: 'Zero Rule Drift',
      right_badge_zh: '禁止幻觉覆写',
      code: `live_edit: rebind("lever_north", target="trapdoor")\n# Accept novel visual detail, reject rule violation\nif compatible_with_rules(obs_update, state):\n  state.register_appearance(obs_update)`,
      rows_en: [
        ['Live rule edit', 'Lever rebound from oak_door → trapdoor'],
        ['Visual writeback', 'New lighting/texture registered safely'],
        ['Invariant guard', 'Conflicting pixel drift rejected ✓'],
      ],
      rows_zh: [
        ['运行时规则编辑', '拉杆重绑定：木门 → 活板门立即生效'],
        ['门控感知回写', '允许兼容的新外观/新实体注册入库'],
        ['规则不变量保护', '拒绝违背已提交规则的视觉幻觉 ✓'],
      ],
    },
  ];

  const renderHeroScene = (idx, animateBar = true) => {
    currentHeroScene = ((idx % HERO_SCENES.length) + HERO_SCENES.length) % HERO_SCENES.length;
    const sc = HERO_SCENES[currentHeroScene];
    const zh = currentLang === 'zh';

    const tagEl = document.getElementById('hero-shot-tag');
    const formEl = document.getElementById('hero-shot-formula');
    const lBadge = document.getElementById('hero-left-badge');
    const rBadge = document.getElementById('hero-right-badge');
    const codeEl = document.getElementById('hero-left-code');
    const visEl = document.getElementById('hero-right-visual');

    if (tagEl) tagEl.textContent = zh ? sc.tag_zh : sc.tag_en;
    if (formEl) formEl.textContent = sc.formula;
    if (lBadge) lBadge.textContent = zh ? sc.left_badge_zh : sc.left_badge_en;
    if (rBadge) rBadge.textContent = zh ? sc.right_badge_zh : sc.right_badge_en;
    if (codeEl) codeEl.textContent = sc.code;
    if (visEl) {
      const rows = zh ? sc.rows_zh : sc.rows_en;
      visEl.innerHTML = rows
        .map(([k, v]) => `<div class="hv-row"><code>${k}</code><span>${v}</span></div>`)
        .join('');
    }

    document.querySelectorAll('.hero-dock__btn[data-hero-scene]').forEach((btn) => {
      const active = Number(btn.dataset.heroScene) === currentHeroScene;
      btn.classList.remove('is-playing');
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      if (active && animateBar) {
        void btn.offsetWidth;
        btn.classList.add('is-playing');
      }
    });
  };

  const startHeroAutoplay = () => {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      renderHeroScene(0, false);
      return;
    }
    renderHeroScene(currentHeroScene, true);
    clearInterval(heroAutoplayTimer);
    heroAutoplayTimer = setInterval(() => {
      renderHeroScene(currentHeroScene + 1, true);
    }, 4800);
  };

  document.querySelectorAll('.hero-dock__btn[data-hero-scene]').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearInterval(heroAutoplayTimer);
      heroAutoplayTimer = null;
      renderHeroScene(Number(btn.dataset.heroScene), false);
    });
  });

  // ---------------------------------------------------------------------------
  // 3. Sec 2 – Sec 7 Architecture Data & Animated SVG Loop (#frame)
  // ---------------------------------------------------------------------------
  const PART_DATA = {
    '02': {
      count: 39,
      en: {
        badge: 'Sec 2 · Foundations & Evolution (39 Sources)',
        title: 'Foundations and Paradigm Evolution',
        activeNode: 'Active: Sec 2 · Three-Stage Evolution',
        authority:
          'How do end-to-end video world models (Stage 1), executable Code World Models (Stage 2), and emerging decoupled 3D/4D + neural components (Stage 3) relate under a two-timescale engine formulation?',
        subsecs: [
          ['2.1', 'Problem Formulation, Behavioral Probes & Scope', '21'],
          ['2.2', 'From End-to-End Video to Code WMs & Beyond', '13'],
          ['2.3', 'Two-Timescale Engine Formulation', '6'],
        ],
        systems: ['World Models', 'DreamerV3', 'Sora', 'Genie', 'GameWM', 'WorldCoder', 'Twin'],
      },
      zh: {
        badge: 'Sec 2 · 基础与三阶段演化（39 篇）',
        title: '基础与范式演化（Foundations & Evolution）',
        activeNode: '当前高亮：Sec 2 · 三阶段演化与形式化',
        authority:
          '端到端视频世界模型（Stage 1）、代码世界模型（Stage 2）与新型原生 3D/4D 解耦组件（Stage 3）如何在双时间尺度引擎形式化下相互衔接？',
        subsecs: [
          ['2.1', '问题定义、行为探针与纳入边界', '21'],
          ['2.2', '从端到端视频到 Code WM 及后续方向', '13'],
          ['2.3', '双时间尺度引擎形式化', '6'],
        ],
        systems: ['World Models', 'DreamerV3', 'Sora', 'Genie', 'GameWM', 'WorldCoder', 'Twin'],
      },
    },
    '03': {
      count: 44,
      en: {
        badge: 'Sec 3 · Technical Core (44 Sources)',
        title: 'World State Substrates',
        activeNode: 'Active: Sec 3 · World State Substrate s_t',
        authority:
          'What facts persist beyond the current visual frame — symbolic entity tables, 3D bounding boxes, whitebox meshes, or 3D/4D fields — and at what commitment granularity?',
        subsecs: [
          ['3.1', 'Symbolic Tables, Bounding Boxes & Whitebox Proxies', '17'],
          ['3.2', 'Native 3D, 4D & Multimodal Spatial Representations', '15'],
          ['3.3', 'Commitment Granularity & Off-Screen Persistence', '24'],
        ],
        systems: ['CWM', 'PWM', 'State World Models', 'Oneira', 'WorldRuler', 'Web World Models', 'M2R'],
      },
      zh: {
        badge: 'Sec 3 · 核心技术主体（44 篇）',
        title: '世界状态载体（World State Substrates）',
        activeNode: '当前高亮：Sec 3 · 世界状态载体 s_t',
        authority:
          '哪些世界事实能够跨帧持久留存——符号状态表、3D 包围盒、白模网格还是原生 3D/4D 空间场？以什么承诺粒度抵御视野外遗忘？',
        subsecs: [
          ['3.1', '符号表、包围盒与白模代理', '17'],
          ['3.2', '原生 3D、4D 与多模态空间表示', '15'],
          ['3.3', '状态承诺粒度与视野外持久性', '24'],
        ],
        systems: ['CWM', 'PWM', 'State World Models', 'Oneira', 'WorldRuler', 'Web World Models', 'M2R'],
      },
    },
    '04': {
      count: 51,
      en: {
        badge: 'Sec 4 · Technical Core (51 Sources)',
        title: 'World Dynamics and Control',
        activeNode: 'Active: Sec 4 · Execution & State Authority',
        authority:
          'Who computes action consequences, how are world programs synthesized or adapted from engines, and which state holds final authority when modules conflict?',
        subsecs: [
          ['4.1', 'Programmatic & Engine Execution in Code WMs', '30'],
          ['4.2', 'Learned 3D and 4D Physical Dynamics', '14'],
          ['4.3', 'MLLM Controllers & Hierarchical Control', '13'],
          ['4.4', 'Authoritative State Ownership', '16'],
        ],
        systems: ['CWM', 'PWM', 'State World Models', 'Matrix-Game 4.0', 'WorldCoder', 'GIF-MCTS', 'PlaySmith'],
      },
      zh: {
        badge: 'Sec 4 · 核心技术主体（51 篇）',
        title: '世界动力学与控制（World Dynamics & Control）',
        activeNode: '当前高亮：Sec 4 · 程序执行与状态决定权',
        authority:
          '谁负责计算动作后果？世界程序如何由智能体归纳或从既有引擎扩展？当程序结果与视觉预测冲突时谁拥有最终决定权？',
        subsecs: [
          ['4.1', 'Code WM 中的程序与引擎执行', '30'],
          ['4.2', '学习型 3D 与 4D 物理动力学', '14'],
          ['4.3', 'MLLM 控制器与分层控制', '13'],
          ['4.4', '权威状态的决定权归属', '16'],
        ],
        systems: ['CWM', 'PWM', 'State World Models', 'Matrix-Game 4.0', 'WorldCoder', 'GIF-MCTS', 'PlaySmith'],
      },
    },
    '05': {
      count: 53,
      en: {
        badge: 'Sec 5 · Technical Core (53 Sources)',
        title: 'Generative Neural Rendering',
        activeNode: 'Active: Sec 5 · Conditioned Neural Rendering',
        authority:
          'How does explicit upstream world state constrain visual appearance over long horizons through proxy conditioning, geometric memory, and real-time causal streaming without proxy leakage?',
        subsecs: [
          ['5.1', 'Conditioning Interfaces & Geometric Memory', '37'],
          ['5.2', 'Sim-to-Real Training & Real-Time Streaming', '19'],
          ['5.3', 'Proxy Leakage & Cross-Proxy Invariance', '12'],
        ],
        systems: ['CWM', 'PWM', 'Matrix-Game 4.0', 'ContextRenderer', 'M2R', 'Oneira'],
      },
      zh: {
        badge: 'Sec 5 · 核心技术主体（53 篇）',
        title: '生成式神经渲染（Generative Neural Rendering）',
        activeNode: '当前高亮：Sec 5 · 条件接口与实时流式渲染',
        authority:
          '上游世界状态如何通过条件编译、几何对齐外观记忆与因果流式生成持续约束视觉画面，并避免白模伪影（Proxy 泄漏）？',
        subsecs: [
          ['5.1', '条件接口与几何记忆', '37'],
          ['5.2', 'Sim-to-Real 训练与实时流式生成', '19'],
          ['5.3', 'Proxy 泄漏与跨 Proxy 不变性', '12'],
        ],
        systems: ['CWM', 'PWM', 'Matrix-Game 4.0', 'ContextRenderer', 'M2R', 'Oneira'],
      },
    },
    '06': {
      count: 35,
      en: {
        badge: 'Sec 6 · Technical Core (35 Sources)',
        title: 'Closing the Loop',
        activeNode: 'Active: Sec 6 · Gated Feedback & Live Editing',
        authority:
          'What can visual observations and live user/agent edits safely write back into a running world without overwriting authoritative rule outcomes?',
        subsecs: [
          ['6.1', 'Observation Feedback & Writeback Gating', '13'],
          ['6.2', 'World Editing & Save-Load Consistency', '16'],
          ['6.3', 'Live Steering & Two-Timescale Execution', '14'],
        ],
        systems: ['Oneira', 'State World Models', 'WorldRuler', 'PWM', 'Matrix-Game 4.0', 'M2R'],
      },
      zh: {
        badge: 'Sec 6 · 核心技术主体（35 篇）',
        title: '运行时闭环（Closing the Loop）',
        activeNode: '当前高亮：Sec 6 · 门控回写与在线世界编辑',
        authority:
          '视觉观察反馈与在线规则编辑可以修改运行中世界的哪些变量？如何通过门控机制在不推翻已确定规则结果的前提下实现闭环更新？',
        subsecs: [
          ['6.1', '观测反馈与回写门控', '13'],
          ['6.2', '世界编辑与存取档一致性', '16'],
          ['6.3', '实时操控与双时间尺度执行', '14'],
        ],
        systems: ['Oneira', 'State World Models', 'WorldRuler', 'PWM', 'Matrix-Game 4.0', 'M2R'],
      },
    },
    '07': {
      count: 52,
      en: {
        badge: 'Sec 7 · B1–B4 Evaluation (52 Sources)',
        title: 'Evaluation and Benchmarks',
        activeNode: 'Active: Sec 7 · B1–B4 Functional Hierarchy',
        authority:
          'Which architectural layer does a benchmark actually test — code construction (B1), structure-to-video fidelity (B2), causal persistence (B3), or embodied utility (B4)?',
        subsecs: [
          ['B1 · 16', 'Executable 3D / Code Construction & Editing', '16'],
          ['B2 · 9', 'Structure-to-Video Fidelity', '9'],
          ['B3 · 21', 'Persistence, Revisit & Causal Dynamics', '21'],
          ['B4 · 3', 'Downstream Embodied Utility (+ Sec 7.2 Pitfalls)', '10'],
        ],
        systems: ['GameLogicBench', 'WorldState-Bench', 'PROWBench', 'Text2World', 'ByteSized32-SP', 'CWMB'],
      },
      zh: {
        badge: 'Sec 7 · B1–B4 评测体系（52 篇）',
        title: '评测与基准（Evaluation & Benchmarks）',
        activeNode: '当前高亮：Sec 7 · B1–B4 功能评测层级',
        authority:
          '一项基准究竟测试哪个环节——可执行代码/3D 构建（B1）、结构到视频保真度（B2）、重访一致性与因果动力学（B3），还是具身下游效用（B4）？',
        subsecs: [
          ['B1 · 16', '可执行 3D／代码构建与编辑', '16'],
          ['B2 · 9', '结构到视频保真度', '9'],
          ['B3 · 21', '持久性、重访一致性与因果动力学', '21'],
          ['B4 · 3', '下游具身效用（含 7.2 评测陷阱分析）', '10'],
        ],
        systems: ['GameLogicBench', 'WorldState-Bench', 'PROWBench', 'Text2World', 'ByteSized32-SP', 'CWMB'],
      },
    },
  };

  const syncAtlasLinks = () => {
    const specLink = document.getElementById('spec-atlas-link');
    const specLabel = document.getElementById('spec-atlas-label');
    const meta = PART_DATA[currentLevel];
    if (!meta) return;
    if (specLink) {
      specLink.href = `./survey/?part=${currentLevel}#library`;
    }
    if (specLabel) {
      specLabel.textContent =
        currentLang === 'zh'
          ? `在 01 · 综述子页检索 Sec ${Number(currentLevel)}（${meta.count} 篇） →`
          : `Browse Sec ${Number(currentLevel)} in 01 · Survey (${meta.count}) →`;
    }
  };

  const renderSpectrumDetail = () => {
    const meta = PART_DATA[currentLevel];
    if (!meta) return;
    const entry = meta[currentLang];
    const badgeEl = document.getElementById('spec-detail-badge');
    const titleEl = document.getElementById('spec-detail-title');
    const authEl = document.getElementById('spec-detail-authority');
    const subWrap = document.getElementById('spec-detail-subsecs');
    const sysWrap = document.getElementById('spec-detail-systems');
    const activeLbl = document.getElementById('arch-active-node-label');

    if (badgeEl) badgeEl.textContent = entry.badge;
    if (titleEl) titleEl.textContent = entry.title;
    if (authEl) authEl.textContent = entry.authority;
    if (activeLbl) activeLbl.textContent = entry.activeNode;

    if (subWrap) {
      subWrap.innerHTML = entry.subsecs
        .map(
          ([k, name, cnt]) =>
            `<div class="subsec-item"><span><code>${k}</code>${name}</span><span class="mono-muted">${cnt}</span></div>`
        )
        .join('');
    }
    if (sysWrap) {
      sysWrap.innerHTML = entry.systems
        .map((s) => `<a class="mini-tag" href="./survey/?q=${encodeURIComponent(s)}#library">${s} ↗</a>`)
        .join('');
    }

    document.querySelectorAll('[data-arch-node]').forEach((node) => {
      node.classList.toggle('is-highlight', node.getAttribute('data-arch-node') === currentLevel);
    });

    syncAtlasLinks();
  };

  // Click SVG nodes directly to switch Sec 2-7
  document.querySelectorAll('[data-arch-node]').forEach((node) => {
    node.style.cursor = 'pointer';
    node.addEventListener('click', () => {
      const targetLvl = node.getAttribute('data-arch-node');
      const card = document.querySelector(`.spec-card[data-level="${targetLvl}"]`);
      if (card) card.click();
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Render 2025–2026 Monthly Publication Surge Stacked Chart
  // ---------------------------------------------------------------------------
  const renderSurgeChart = () => {
    const wrap = document.getElementById('surge-bars');
    if (!wrap) return;
    const series = Array.isArray(DATA.monthly_series) ? DATA.monthly_series : [];
    if (!series.length) return;
    const maxTot = Math.max(1, ...series.map((b) => b.total));
    const partOrder = ['02', '03', '04', '05', '06', '07'];

    wrap.innerHTML = series
      .map((b) => {
        const [yr, mo] = b.ym.split('-');
        const showLbl = mo === '01' || mo === '04' || mo === '07' || mo === '10' || b.ym === '2026-11';
        const shortLbl = mo === '01' ? `'${yr.slice(2)}.01` : `${mo}`;
        const totalH = Math.max(b.total > 0 ? 6 : 2, Math.round((b.total / maxTot) * 92));
        const segs = partOrder
          .map((pid) => {
            const c = (b.by_part && b.by_part[pid]) || 0;
            if (!c) return '';
            const h = Math.max(2, Math.round((c / b.total) * totalH));
            return `<i class="s-seg--${pid}" style="display:block;height:${h}px;width:100%"></i>`;
          })
          .join('');
        return `
          <a class="surge-col" href="./survey/?q=${b.ym}#library" title="${b.ym}: ${b.total} sources">
            <span class="surge-col__cnt">${b.total || ''}</span>
            <span class="surge-col__stack" style="height:${totalH}px">${segs || '<i style="display:block;height:2px;background:var(--border)"></i>'}</span>
            <span class="surge-col__lbl">${showLbl ? shortLbl : '·'}</span>
          </a>
        `;
      })
      .join('');
  };

  // ---------------------------------------------------------------------------
  // 5. Counterfactual A/B Mode & Runnable Program Loop (#inspector)
  // ---------------------------------------------------------------------------
  const renderArenaMode = () => {
    const isEdited = currentArenaMode === 'edited';
    const zh = currentLang === 'zh';
    const statusEl = document.getElementById('arena-branch-status');
    const codeEl = document.getElementById('arena-rule-code');
    const priorEl = document.getElementById('arena-prior-verdict');
    const pwmEl = document.getElementById('arena-pwm-verdict');
    const noteEl = document.getElementById('arena-pair-note');

    if (!statusEl || !codeEl) return;

    if (!isEdited) {
      statusEl.textContent = zh ? '分支 B · 默认绑定' : 'Branch B · Standard';
      statusEl.className = 'status-chip status-chip--blue';
      codeEl.innerHTML = `<code><span class="cm"># Standard binding (Control Branch B)</span>
on_event(<span class="str">"pull_lever_north"</span>):
    set_state(<span class="str">"oak_door"</span>, open=<span class="bool">True</span>)
    set_state(<span class="str">"trapdoor"</span>, open=<span class="bool">False</span>)</code>`;
      priorEl.textContent = zh ? '命中默认先验 ✓' : 'Matches Control ✓';
      priorEl.className = 'status-chip status-chip--green';
      pwmEl.textContent = zh ? '按规则执行 ✓' : 'Executes Rule ✓';
      pwmEl.className = 'status-chip status-chip--green';
      noteEl.textContent = zh
        ? '切换到「分支 A · 规则重绑定」，查看非可执行先验为何失效。'
        : 'Switch to Branch A (Rule Edited) to see where non-executable priors fail.';
    } else {
      statusEl.textContent = zh ? '分支 A · 运行时重绑定' : 'Branch A · Rebound Rule';
      statusEl.className = 'status-chip status-chip--green';
      codeEl.innerHTML = `<code><span class="cm"># Counterfactual edit (Branch A: revoke &amp; rebind)</span>
revoke_rule(<span class="str">"pull_lever_north -> oak_door"</span>)
on_event(<span class="str">"pull_lever_north"</span>):
    set_state(<span class="str">"oak_door"</span>, open=<span class="bool">False</span>)
    set_state(<span class="str">"trapdoor"</span>, open=<span class="bool">True</span>)</code>`;
      priorEl.textContent = zh ? '仍画成木门打开 ✕ (Strict Pair = 0)' : 'Still opens oak_door ✕ (Pair = 0)';
      priorEl.className = 'status-chip status-chip--danger';
      pwmEl.textContent = zh ? '执行新规则打开活板门 ✓ (Pair = 1)' : 'Opens trapdoor per edit ✓ (Pair = 1)';
      pwmEl.className = 'status-chip status-chip--green';
      noteEl.textContent = zh
        ? '仅靠视觉共现的模型忽略规则撤销，唯有真正执行规则契约的系统能同时通过 A 与 B。'
        : 'Models relying on static priors ignore the rule revocation; executable models pass both A and B.';
    }
  };

  const simState = {
    tick: 0,
    has_key: false,
    door_open: false,
    lamp_on: false,
    camera_occluded: false,
    status: 'ready',
  };

  const SIM_STATUS_META = {
    ready: {
      cls: 'status-chip status-chip--green',
      en: 'Ready · Deterministic',
      zh: '就绪 · 确定性执行',
    },
    executed: {
      cls: 'status-chip status-chip--green',
      en: 'Executed · Trace Verified',
      zh: '已执行 · 状态更新',
    },
    blocked: {
      cls: 'status-chip status-chip--danger',
      en: 'Gate Blocked · No Key',
      zh: '规则拦截 · 缺钥匙',
    },
  };

  const renderSimRoom = () => {
    const zh = currentLang === 'zh';
    const roomEl = document.getElementById('sim-room');
    const keyEl = document.getElementById('sim-room-key');
    const doorEl = document.getElementById('sim-room-door');
    const lampEl = document.getElementById('sim-room-lamp');
    const camEl = document.getElementById('sim-room-cam');
    const occBanner = document.getElementById('sim-occluded-banner');
    const jsonEl = document.getElementById('sim-json-state');
    const tickEl = document.getElementById('sim-tick');
    const statusEl = document.getElementById('sim-status-pill');

    if (!roomEl) return;

    if (statusEl) {
      const st = SIM_STATUS_META[simState.status] || SIM_STATUS_META.ready;
      statusEl.className = st.cls;
      statusEl.dataset.en = st.en;
      statusEl.dataset.zh = st.zh;
      statusEl.textContent = zh ? st.zh : st.en;
    }

    tickEl.textContent = `tick = ${String(simState.tick).padStart(2, '0')}`;
    roomEl.classList.toggle('is-lit', simState.lamp_on);
    roomEl.classList.toggle('is-occluded', simState.camera_occluded);
    occBanner.hidden = !simState.camera_occluded;

    camEl.textContent = simState.camera_occluded ? 'camera: hallway_wall (occluded)' : 'camera: room_view';

    keyEl.classList.toggle('is-active', simState.has_key);
    keyEl.innerHTML = `<span class="room-obj__icon">${simState.has_key ? '🗝️' : '🔑'}</span><small>${
      simState.has_key ? (zh ? '钥匙：已持有' : 'Key: held') : zh ? '钥匙：地面' : 'Key: floor'
    }</small>`;

    doorEl.classList.toggle('is-active', simState.door_open);
    doorEl.innerHTML = `<span class="room-obj__icon">${simState.door_open ? '🔓' : '🚪'}</span><small>${
      simState.door_open ? (zh ? '铁门：已开启' : 'Door: open') : zh ? '铁门：关闭' : 'Door: closed'
    }</small>`;

    lampEl.classList.toggle('is-active', simState.lamp_on);
    lampEl.innerHTML = `<span class="room-obj__icon">${simState.lamp_on ? '✨' : '💡'}</span><small>${
      simState.lamp_on ? (zh ? '红石灯：亮' : 'Lamp: on') : zh ? '红石灯：灭' : 'Lamp: off'
    }</small>`;

    jsonEl.textContent = JSON.stringify(
      {
        tick: simState.tick,
        has_key: simState.has_key,
        door_open: simState.door_open,
        lamp_on: simState.lamp_on,
        camera: simState.camera_occluded ? 'occluded' : 'room_view',
      },
      null,
      2
    );
  };

  const setLanguage = (lang) => {
    currentLang = lang === 'zh' ? 'zh' : 'en';
    const isZh = currentLang === 'zh';
    root.classList.toggle('zh', isZh);
    root.lang = isZh ? 'zh-CN' : 'en';

    document.querySelectorAll('[data-en][data-zh]').forEach((el) => {
      el.innerHTML = isZh ? el.dataset.zh : el.dataset.en;
    });

    document.title = isZh
      ? 'Program World Model｜可执行世界模型开放研究计划'
      : 'Program World Model · Executable Worlds & Open Research';
    if (!window.PWM_SHELL) {
      localStorage.setItem('pwm-language', currentLang);
    }

    renderHeroScene(currentHeroScene, Boolean(heroAutoplayTimer));
    renderSpectrumDetail();
    renderArenaMode();
    renderSimRoom();
    syncAtlasLinks();
  };

  renderSurgeChart();
  startHeroAutoplay();
  setLanguage(window.PWM_SHELL ? window.PWM_SHELL.lang : currentLang);

  if (window.PWM_SHELL) {
    window.PWM_SHELL.onChange((sh) => {
      if (sh.lang !== currentLang) {
        setLanguage(sh.lang);
      } else {
        syncAtlasLinks();
      }
    });
  }

  // Clickable work cards open their sub-page directly
  document.querySelectorAll('.work-card').forEach((card) => {
    const link = card.querySelector('.aui-card__action');
    if (link) {
      card.style.cursor = 'pointer';
      card.addEventListener('click', (e) => {
        if (e.target.closest('a, button')) return;
        window.location.href = link.getAttribute('href');
      });
    }
  });

  // Works Filter Tabs (#work)
  const filterTabs = document.querySelectorAll('.lp-tab[data-filter]');
  const workCards = document.querySelectorAll('.work-card[data-category]');
  const ledgerRows = document.querySelectorAll('.ledger-row[data-category]');

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const filter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      workCards.forEach((card) => {
        card.hidden = filter !== 'all' && card.dataset.category !== filter;
      });
      ledgerRows.forEach((row) => {
        row.hidden = filter !== 'all' && row.dataset.category !== filter;
      });
    });
  });

  // Executable World Inspector Tabs
  const screenTabs = document.querySelectorAll('.screen-tab[data-screen]');
  const screenPanels = document.querySelectorAll('.screen-panel[data-screen-panel]');

  screenTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.screen;
      screenTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      screenPanels.forEach((panel) => {
        const show = panel.dataset.screenPanel === target;
        panel.classList.toggle('is-active', show);
        panel.hidden = !show;
      });
    });
  });

  const simCallEl = document.getElementById('sim-code-call');
  const simTraceEl = document.getElementById('sim-trace-list');
  const simStatusEl = document.getElementById('sim-status-pill');

  const pushTrace = (enMsg, zhMsg, blocked = false) => {
    if (!simTraceEl) return;
    const entry = document.createElement('div');
    entry.className = 'trace-entry';
    const tickSpan = document.createElement('span');
    tickSpan.className = 'trace-tick';
    tickSpan.textContent = `t=${String(simState.tick).padStart(2, '0')}`;
    const msgSpan = document.createElement('span');
    msgSpan.setAttribute('data-en', enMsg);
    msgSpan.setAttribute('data-zh', zhMsg);
    msgSpan.textContent = currentLang === 'zh' ? zhMsg : enMsg;
    entry.appendChild(tickSpan);
    entry.appendChild(msgSpan);
    simTraceEl.prepend(entry);
    while (simTraceEl.children.length > 5) {
      simTraceEl.removeChild(simTraceEl.lastChild);
    }
    simState.status = blocked ? 'blocked' : 'executed';
    if (simStatusEl) {
      const st = SIM_STATUS_META[simState.status];
      simStatusEl.className = st.cls;
      simStatusEl.dataset.en = st.en;
      simStatusEl.dataset.zh = st.zh;
      simStatusEl.textContent = currentLang === 'zh' ? st.zh : st.en;
    }
  };

  document.querySelectorAll('.sim-action-btn[data-sim-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const action = btn.dataset.simAction;
      if (action === 'reset') {
        simState.tick = 0;
        simState.has_key = false;
        simState.door_open = false;
        simState.lamp_on = false;
        simState.camera_occluded = false;
        if (simCallEl) simCallEl.textContent = 's_0 = world.reset()';
        pushTrace('World reset to initial state s_0.', '已重置回初始显式状态 s_0。');
      } else if (action === 'take_key') {
        simState.tick += 1;
        simState.has_key = true;
        if (simCallEl) simCallEl.textContent = `s_${simState.tick}, o_${simState.tick} = world.step("pickup(brass_key)")`;
        pushTrace('has_key -> true (persists in explicit inventory).', 'has_key -> true（已写入显式背包状态）。');
      } else if (action === 'unlock_door') {
        simState.tick += 1;
        if (simCallEl) simCallEl.textContent = `s_${simState.tick}, o_${simState.tick} = world.step("activate(iron_door)")`;
        if (!simState.has_key) {
          pushTrace(
            'Precondition failed (has_key == false): iron_door stays closed.',
            '门控前置条件未满足 (has_key == false)：铁门保持关闭。',
            true
          );
        } else {
          simState.door_open = !simState.door_open;
          pushTrace(
            `Gate rule satisfied -> door_open = ${simState.door_open}.`,
            `门控规则通过 -> door_open = ${simState.door_open}。`
          );
        }
      } else if (action === 'toggle_lamp') {
        simState.tick += 1;
        simState.lamp_on = !simState.lamp_on;
        if (simCallEl) simCallEl.textContent = `s_${simState.tick}, o_${simState.tick} = world.step("toggle(redstone_lamp)")`;
        pushTrace(`Illumination updated -> lamp_on = ${simState.lamp_on}.`, `光照规则更新 -> lamp_on = ${simState.lamp_on}。`);
      } else if (action === 'pan_away') {
        simState.tick += 1;
        simState.camera_occluded = !simState.camera_occluded;
        if (simCallEl) simCallEl.textContent = `s_${simState.tick}, o_${simState.tick} = world.step("camera.pan(away)")`;
        pushTrace(
          simState.camera_occluded
            ? 'Camera panned away — room occluded, all state fields preserved.'
            : 'Camera returned — rendered view aligns with preserved s_t.',
          simState.camera_occluded
            ? '相机移开 — 画面进入遮挡，底层全部状态字段原样保持。'
            : '相机转回房间 — 渲染画面与持久保存的 s_t 精确对齐。'
        );
      }
      renderSimRoom();
    });
  });

  const arenaBtns = document.querySelectorAll('.arena-mode-btn[data-arena-mode]');
  arenaBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      currentArenaMode = btn.dataset.arenaMode;
      arenaBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderArenaMode();
    });
  });

  // Sec 2–7 Interactive Architecture Cards (#frame)
  const specCards = document.querySelectorAll('.spec-card[data-level]');
  specCards.forEach((c) => {
    const selected = c.dataset.level === currentLevel;
    c.classList.toggle('is-selected', selected);
    c.setAttribute('aria-selected', String(selected));
  });
  specCards.forEach((card) => {
    card.addEventListener('click', () => {
      currentLevel = card.dataset.level;
      specCards.forEach((c) => {
        const selected = c === card;
        c.classList.toggle('is-selected', selected);
        c.setAttribute('aria-selected', String(selected));
      });
      renderSpectrumDetail();
    });
  });

  // Draggable Before / After Split Slider (#idea)
  const baStage = document.getElementById('ba-stage');
  const baRange = document.getElementById('ba-range');
  if (baStage && baRange) {
    const updateSplit = () => {
      baStage.style.setProperty('--split', `${baRange.value}%`);
    };
    baRange.addEventListener('input', updateSplit);
    updateSplit();
  }

  // Copy Clone Command Pill (#closing)
  const copyBtn = document.getElementById('copy-cmd-btn');
  const copyText = document.getElementById('copy-cmd-text');
  const copyLabel = document.getElementById('copy-cmd-label');
  if (copyBtn && copyText && copyLabel) {
    copyBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(copyText.textContent.trim());
        copyLabel.textContent = currentLang === 'zh' ? '已复制 ✓' : 'Copied ✓';
        setTimeout(() => {
          copyLabel.textContent = currentLang === 'zh' ? '复制' : 'Copy';
        }, 1800);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(copyText);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  }

  // Animated Tabular Count-Up on Stats Strip + Calm Scroll-Reveal Observer
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    document.querySelectorAll('.lp-section, .aui-card, .bento-tile').forEach((el) => {
      el.classList.add('reveal');
      observer.observe(el);
    });

    const statsStrip = document.getElementById('stats-strip');
    if (statsStrip && !reducedMotion) {
      const countObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            countObserver.unobserve(statsStrip);
            statsStrip.querySelectorAll('[data-count-to]').forEach((el) => {
              const target = Number(el.dataset.countTo) || 0;
              const start = performance.now();
              const dur = 680;
              const step = (now) => {
                const p = Math.min(1, (now - start) / dur);
                const eased = 1 - Math.pow(1 - p, 3);
                el.textContent = String(Math.round(target * eased));
                if (p < 1) requestAnimationFrame(step);
              };
              requestAnimationFrame(step);
            });
          });
        },
        { threshold: 0.25 }
      );
      countObserver.observe(statsStrip);
    }
  }

  document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
    tablist.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      const tabs = Array.from(tablist.querySelectorAll('[role="tab"]:not([disabled])'));
      if (!tabs.length) return;
      const currentTab = e.target.closest('[role="tab"]');
      const currentIdx = tabs.indexOf(currentTab);
      if (currentIdx === -1) return;
      e.preventDefault();
      let nextIdx = currentIdx;
      if (e.key === 'ArrowRight') nextIdx = (currentIdx + 1) % tabs.length;
      else if (e.key === 'ArrowLeft') nextIdx = (currentIdx - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = tabs.length - 1;
      const nextTab = tabs[nextIdx];
      if (nextTab) {
        nextTab.click();
        nextTab.focus();
      }
    });
  });
})();
