/* Interactive Logic & Survey Data for Code World Models Survey (Three-Stage Evolution & Sec 2–7 Architecture) */
(function () {
  'use strict';

  const DATA = window.CWM_DATA || {
    total_sources: 0,
    repo_organized_count: 0,
    literature_cutoff: '',
    sections: [],
    papers: [],
    section_counts: {},
    group_counts: {},
    part_counts: {},
    eval_tier_counts: {},
    survey_parts: [],
    mechanism_systems: [],
  };
  const EXTRA = window.CWM_EXTRA || { extra_refs: [], system_matrix: [] };
  const SYSTEM_MATRIX = Array.isArray(EXTRA.system_matrix) ? EXTRA.system_matrix : [];

  // Deduplicate any optional extra_refs against DATA.papers
  const existingIds = new Set((DATA.papers || []).map((p) => p.id));
  const EXTRA_REFS = (Array.isArray(EXTRA.extra_refs) ? EXTRA.extra_refs : []).filter((r) => !existingIds.has(r.id));
  const ALL_PAPERS = [...(DATA.papers || []), ...EXTRA_REFS];
  const ORGANIZED_PAPERS = ALL_PAPERS.filter((p) => p.in_repo_parts);
  const TOTAL_SOURCES = ALL_PAPERS.length;
  const ORGANIZED_COUNT = DATA.repo_organized_count || ORGANIZED_PAPERS.length;
  const PART_COUNTS = DATA.part_counts || {};
  const EVAL_TIER_COUNTS = DATA.eval_tier_counts || {};
  const SEC7_COUNT = PART_COUNTS['07'] || 98;
  const B1_COUNT = EVAL_TIER_COUNTS.B1 || 28;
  const B2_COUNT = EVAL_TIER_COUNTS.B2 || 14;
  const B3_COUNT = EVAL_TIER_COUNTS.B3 || 36;
  const B4_COUNT = EVAL_TIER_COUNTS.B4 || 17;
  const PAPERS_BY_ID = Object.fromEntries(ALL_PAPERS.map((p) => [p.id, p]));
  const SURVEY_PARTS_BY_ID = Object.fromEntries((DATA.survey_parts || []).map((sp) => [sp.id, sp]));
  const SHELL = window.PWM_SHELL || null;

  function normalizePartParam(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return null;
    const m = s.match(/^(?:sec[-_]?)?0?([2-7])$/);
    return m ? `0${m[1]}` : null;
  }

  function normalizeStageParam(raw) {
    const s = String(raw || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
    const map = {
      all: 'all',
      stage1: 'Stage 1',
      stage2: 'Stage 2',
      stage3: 'Stage 3',
      evaluation: 'Evaluation',
      eval: 'Evaluation',
      survey: 'Survey',
    };
    return map[s] || null;
  }

  function normalizeTierParam(raw) {
    const s = String(raw || '').trim().toUpperCase();
    return ['B1', 'B2', 'B3', 'B4'].includes(s) ? s : null;
  }

  const URL_PARAMS = new URLSearchParams(window.location.search);
  const VALID_SECTIONS = new Set(['all', 'worldcoder', 'code_as_world', 'vibeworlding', 'gui', 'benchmark', 'comparator', 'survey']);
  const RAW_PART = normalizePartParam(URL_PARAMS.get('part')) || normalizePartParam(URL_PARAMS.get('layer')) || normalizePartParam(URL_PARAMS.get('sec'));
  const RAW_SEC = (URL_PARAMS.get('sec') || '').trim().toLowerCase();
  const RAW_STAGE = normalizeStageParam(URL_PARAMS.get('stage')) || normalizeStageParam(URL_PARAMS.get('par'));
  const RAW_TIER = normalizeTierParam(URL_PARAMS.get('tier'));
  const RAW_SCOPE = (URL_PARAMS.get('scope') || '').trim().toLowerCase();

  const STATE = {
    lang: 'en',
    theme: SHELL
      ? SHELL.theme
      : (URL_PARAMS.get('theme') === 'dark' ? 'dark' : URL_PARAMS.get('theme') === 'light' ? 'light' : (localStorage.getItem('pwm-theme') || localStorage.getItem('cwm_theme') || 'light')),
    style: localStorage.getItem('cwm_style') === 'classic' ? 'classic' : 'clean',
    activeLayer: RAW_PART || '04',
    activeCase: 'caseA',
    activeFrameworkTab: 'obs',
    openChapter: 1,
    matrixFilter: 'all',
    matrixQuery: '',
    corpusScope: (RAW_SCOPE === 'organized' || RAW_SCOPE === 'mapped') ? 'organized' : 'all',
    viewMode: 'cards',
    sort: 'newest',
    search: URL_PARAMS.get('q') || '',
    partFilter: RAW_TIER ? '07' : (URL_PARAMS.has('part') || normalizePartParam(RAW_SEC) ? (RAW_PART || 'all') : 'all'),
    evalTierFilter: RAW_TIER || 'all',
    stageFilter: RAW_STAGE || 'all',
    sectionFilter: VALID_SECTIONS.has(RAW_SEC) ? RAW_SEC : 'all',
    benchmarkSubFilter: 'all',
    roleFilter: 'all',
    depthFilter: 'all',
    yearFilter: 'all',
    pageLimit: 16,
    cmdIndex: 0,
  };

  const I18N = {
    en: {
      search_short: 'Search...',
      style_prefix: 'Style:',
      download_bib: 'BibTeX ↓',
      atlas_by_family: 'By Family',
      atlas_by_paradigm: 'By Sec 2–7',
      atlas_replay: 'Replay',
      heroPillText: 'Toward Programmable World Models · Sec 2–7',
      heroTitle: 'Survey & Atlas.',
      heroSub: `${TOTAL_SOURCES} curated sources across Sec 2–7.`,
      heroPrimaryCta: `Browse ${TOTAL_SOURCES} sources`,
      heroSecondaryCta: 'Mechanism Matrix',
      stat_sources: 'Shared library sources',
      stat_paradigms: `6 parts · ${ORGANIZED_COUNT} mapped`,
      stat_families: 'Evolution framework',
      stat_cutoff: 'Literature cutoff',
      pEyebrow: '',
      pTitle: 'Six technical parts',
      pDesc: '',
      axisLeft: '← Sec 2–4',
      axisRight: 'Sec 5–7 →',
      cEyebrow: '',
      cTitle: 'State vs. Pixels',
      cDesc: 'Drag to compare observation-only video against executable state.',
      cmpLeftBadge: 'Stage 1 · Video WM',
      cmpHint: '← Drag to compare →',
      cmpRightBadge: 'Stage 2 · Code WM',
      fEyebrow: '',
      fTitle: 'Substrate families',
      fDesc: '',
      oEyebrow: '',
      oTitle: 'Interfaces & evaluation',
      oDesc: '',
      mEyebrow: '',
      mTitle: 'Mechanism matrix',
      mDesc: 'Click any system to inspect its record and BibTeX.',
      matrixSearchPlaceholder: 'Search systems...',
      libEyebrow: '',
      libTitle: `${TOTAL_SOURCES} verified sources`,
      libDesc: '',
      masterSearchPlaceholder: `Search ${TOTAL_SOURCES} sources, authors, arXiv IDs, tags...`,
      scopeCoreLabel: `Full Library (${TOTAL_SOURCES})`,
      scopeAllLabel: `Sec 2–7 Mapped (${ORGANIZED_COUNT})`,
      reset_filters: 'Reset filters',
      export_bibtex: 'Export filtered BibTeX',
      sort_newest: 'Newest first',
      sort_oldest: 'Oldest first',
      sort_title: 'Title A–Z',
      view_cards: 'Cards',
      view_table: 'Table',
      searchPlaceholder: 'Filter title, alias, author, tag...',
      cmdPlaceholder: `Jump to Sec 2–7 part, mechanism matrix, or search ${TOTAL_SOURCES} sources...`,
    },
    zh: {
      search_short: '检索...',
      style_prefix: '风格:',
      download_bib: 'BibTeX ↓',
      atlas_by_family: '按载体主线',
      atlas_by_paradigm: '按 Sec 2–7',
      atlas_replay: '重播',
      heroPillText: '可执行状态载体 · 权威动力学推进 · 条件神经渲染 →',
      heroTitle: '以可执行代码构建交互世界。',
      heroSub: `沿着“端到端视频预测（Stage 1）→ 代码世界模型（Stage 2 核心聚焦）→ 原生 3D/4D 与神经协同（Stage 3 目标方向）”三阶段演化脉络，按 Sec 2–7 六大技术模块系统组织 ${TOTAL_SOURCES} 篇核实文献（其中 ${ORGANIZED_COUNT} 篇纳入正文模块对比）。`,
      heroPrimaryCta: `浏览 ${TOTAL_SOURCES} 篇文献`,
      heroSecondaryCta: '机制矩阵',
      stat_sources: '统一文献库来源',
      stat_paradigms: `六大模块 · ${ORGANIZED_COUNT} 篇归档`,
      stat_families: '三阶段演化框架',
      stat_cutoff: '文献截止日期',
      pEyebrow: '综述主框架 · 三阶段演化与 Sec 2–7 六大技术模块',
      pTitle: '六个核心问题拆解交互式世界引擎',
      pDesc: 'Sec 2 建立三阶段演化叙事与双时间尺度引擎形式化；Sec 3–6 逐层剖析持久状态载体、权威动力学执行、生成式神经渲染与闭环回写门控；Sec 7 按 B1–B4 审视评测体系。',
      axisLeft: '← Sec 2–4 · 基础形式化、持久状态载体与权威规则执行',
      axisRight: 'Sec 5–7 · 条件神经渲染、闭环回写门控与 B1–B4 评测 →',
      cEyebrow: 'Sec 2.1 行为探针 · Stage 1 与 Stage 2 对照',
      cTitle: '同一交互干预，可执行的本质差异',
      cDesc: '拖动中间滑块，直观对比依赖帧历史的视频世界模型（Stage 1）与“权威程序状态 + 条件神经渲染”（Stage 2 代码世界模型）在碰撞不变量、跨视野持久性与在线规则编辑上的差异。',
      cmpLeftBadge: 'Stage 1 · 帧历史视频世界模型',
      cmpHint: '← 左右拖动滑块对比 →',
      cmpRightBadge: 'Stage 2 · 代码世界模型',
      fEyebrow: `辅助文献分面 · ${TOTAL_SOURCES} 篇共享书目的代码承载轴`,
      fTitle: '可执行代码承担了世界的多少部分',
      fDesc: `除 Sec 2–7 功能模块组织外，全部 ${TOTAL_SOURCES} 篇文献同时按代码承载角色建立互斥索引——涵盖三类代码世界主线及 GUI 世界、评测基准、跨阶段对照与相邻综述。`,
      oEyebrow: '技术专题对照 · Sec 5–6 接口回写、Sec 7 B1–B4 层级与 Sec 1–10 全文蓝图',
      oTitle: '渲染回写契约、B1–B4 评测层级与十章结构',
      oDesc: '深入查看上游世界状态如何编译为视觉渲染条件与门控回写（Sec 5–6）、评测基准如何按 B1–B4 与五项证据义务分层（Sec 7），以及十章综述全文蓝图。',
      mEyebrow: '机制深读对照 · Sec 3–6 代表系统矩阵',
      mTitle: '跨 Sec 3–6 四层机制与三阶段代表系统总表',
      mDesc: '并列展示经定向正文核查的 6 个 Code WM 核心样例（CWM、PWM、State World Models、Oneira、WorldRuler、Matrix-Game 4.0）、Stage 2/3 关键系统与 Stage 1 对照基线；点击任意系统即可查看记录与复制 BibTeX。',
      matrixSearchPlaceholder: '检索系统名、Sec 3 状态载体、Sec 4 执行机制、Sec 5 渲染接口或 Sec 6 闭环...',
      libEyebrow: `统一共享文献库 · Sec 2–7 模块归档 + ${TOTAL_SOURCES} 篇全量检索`,
      libTitle: `交互式检索全部 ${TOTAL_SOURCES} 篇核实来源（Sec 2–7 归档 ${ORGANIZED_COUNT} 篇）`,
      libDesc: '支持按 Sec 2–7 仓库模块、B1–B4 评测层级、Stage 1–3 演化阶段、三类代码载体与核查深度联合筛选并导出 BibTeX。',
      masterSearchPlaceholder: `总检索：输入系统名、标题、别名、作者、arXiv 编号或标签（共 ${TOTAL_SOURCES} 篇核实文献）...`,
      scopeCoreLabel: `全量文献库 (${TOTAL_SOURCES})`,
      scopeAllLabel: `Sec 2–7 归档 (${ORGANIZED_COUNT})`,
      reset_filters: '重置筛选',
      export_bibtex: '导出当前筛选 BibTeX',
      sort_newest: '按日期最新排序',
      sort_oldest: '按日期最早排序',
      sort_title: '按标题字母排序',
      view_cards: '卡片视图',
      view_table: '紧凑表格',
      searchPlaceholder: '搜索标题、方法别名、作者、标签...',
      cmdPlaceholder: `跳转 Sec 2–7 模块、系统机制矩阵或检索 ${TOTAL_SOURCES} 篇文献...`,
    },
  };

  const STAGE_EVOLUTION = [
    {
      id: 'Stage 1',
      badge: 'Stage 1 · Background & Comparisons',
      badge_zh: 'Stage 1 · 背景与对照基线',
      focus: false,
      title_en: 'End-to-End Video World Models',
      title_zh: '端到端视频世界模型',
      desc_en: 'What can observation history alone preserve and predict? Strong open-domain visual priors, but fragile off-screen persistence and uneditable latent rules.',
      desc_zh: '仅凭帧历史与潜状态能保留和预测什么？具备强开放视觉生成先验，但视野外实体易漂移、离散规则难以精确审计或局部编辑。',
    },
    {
      id: 'Stage 2',
      badge: 'Stage 2 · Primary Survey Focus',
      badge_zh: 'Stage 2 · 本综述核心聚焦',
      focus: true,
      title_en: 'Code World Models',
      title_zh: '代码世界模型（Code World Models）',
      desc_en: 'How do executable state substrates and rule runtimes connect to generative neural rendering and gated closed-loop feedback across Sec 3–6?',
      desc_zh: '可执行状态载体与规则运行时如何连接生成式神经渲染与门控回写闭环（Sec 3–6 四大技术模块核心研究对象）？',
    },
    {
      id: 'Stage 3',
      badge: 'Stage 3 · Target Direction',
      badge_zh: 'Stage 3 · 目标演进方向',
      focus: false,
      title_en: 'Native 3D/4D + Neural Cooperation',
      title_zh: '原生 3D/4D 表示与神经协同架构',
      desc_en: 'How can native 3D/4D spatial memory, learned physical dynamics, neural rendering, and semantic controllers cooperate? Tracks maturing components without overclaiming solved integration.',
      desc_zh: '原生 3D/4D 空间记忆、学习型物理动力学、神经渲染与高层语义控制如何协同？追踪日趋成熟的组件与早期原型，不夸大端到端完备性。',
    },
  ];

  // Canonical Sec 2 – Sec 7 Technical Parts (aligned 1-to-1 with Awesome-Code-World-Model reading-view.json)
  const PARTS_META = [
    {
      id: '02',
      code: 'Sec 2',
      core: false,
      name_en: 'Foundations & Paradigm Evolution',
      name_zh: '基础与范式演化',
      mini_en: 'Behavioral probes, Stage 1→2→3 & two-timescale loop',
      mini_zh: '行为探针、三阶段演化与双时间尺度形式化',
      summary_en: 'Defines state sₜ, transition F, projection Π, and behavioral probes under a fast-tick / slow-edit two-timescale formulation.',
      summary_zh: '界定世界状态、转移执行、条件投影与行为探针（碰撞不变量、跨视野重访、反事实规则干预），在双时间尺度引擎形式化下串联 Stage 1 端到端视频模型、Stage 2 代码世界模型与 Stage 3 原生空间—神经协同组件。',
      pipe: ['Behavioral Probes', 'Stage 1 Video', 'Stage 2 Code WM', 'Stage 3 3D/4D', 'Fast/Slow Loop'],
      highlightIdx: 2,
      metrics: [88, 92, 80, 84, 78],
      probe_en: 'Establishes why single-shot clip realism does not imply persistent state ownership or lawful counterfactual intervention.',
      probe_zh: '阐明为何单段视频逼真度不等于跨视野持久状态持有能力或反事实规则可控性。',
      anchors: [
        { label: 'Code World Model (CWM)', id: '2608.25927' },
        { label: 'Programmable WM', id: '2609.10540' },
        { label: 'State World Models', id: '2610.26811' },
        { label: 'WorldCoder', id: '2402.12275' },
        { label: 'Matrix-Game 4.0', id: '2610.27999' },
        { label: 'GameNGen (Stage 1)', id: '2408.14837' },
        { label: 'Genie (Stage 1)', id: '2402.15391' },
      ],
    },
    {
      id: '03',
      code: 'Sec 3',
      core: true,
      name_en: 'World State Substrates',
      name_zh: '世界状态载体',
      mini_en: 'What persists beyond the frame, and at what granularity?',
      mini_zh: '哪些事实跨帧持久存在，以什么粒度承诺？',
      summary_en: 'Compares symbolic state tables, 3D oriented bounding boxes (OBBs), executable whitebox/scene-graph proxies, and native 3D/4D spatial memories—separating authoritative world facts and off-screen simulation from surface appearance caches.',
      summary_zh: '系统比较符号状态账本、三维有向包围盒（3D OBB）、可执行白模/场景图代理与原生 3D/4D 空间表示，严格区分跨视野持久事实、后台持续仿真与表观纹理缓存。',
      pipe: ['Entity Ledger', '3D OBB / Whitebox', 'Spatial Memory', 'Commitment Scope', 'Off-Screen State'],
      highlightIdx: 1,
      metrics: [95, 86, 96, 82, 84],
      probe_en: 'Boulder Probe: When the camera turns 180° away for 20s, an explicit 3D OBB or entity ledger preserves exact coordinates and path-blocking constraints.',
      probe_zh: '推石重访探针：相机转开 20 秒再回看时，显式三维包围盒或实体账本能精确保持坐标并持续阻断该处通行。',
      anchors: [
        { label: 'PWM (3D OBBs)', id: '2609.10540' },
        { label: 'Mundo', id: 'mundo' },
        { label: 'Oneira', id: '2610.01614' },
        { label: 'WorldRuler', id: '2611.24869' },
        { label: 'M2R', id: '2611.32445' },
        { label: 'VibeWorlding', id: '2608.15265' },
        { label: 'Marble (Stage 3)', id: 'marble' },
      ],
    },
    {
      id: '04',
      code: 'Sec 4',
      core: true,
      name_en: 'World Dynamics and Control',
      name_zh: '世界动力学与控制',
      mini_en: 'Who computes consequences, and which state is authoritative?',
      mini_zh: '谁计算动作后果，冲突时哪个状态具有权威性？',
      summary_en: 'Examines how world programs are synthesized from specs or induced from interaction, how engines and scripts execute high-frequency state updates alongside MLLM semantic controllers, how learned 3D/4D dynamics compare, and how authoritative state ownership resolves visual conflicts.',
      summary_zh: '剖析世界程序如何从规格合成或从轨迹归纳、轻量引擎与代码运行时如何配合高层 MLLM 控制器推进逐步状态、与学习型 3D/4D 动力学的边界对照，以及视觉与程序冲突时的权威状态裁决准则。',
      pipe: ['(sₜ, aₜ)', 'Code / Engine Step', 'MLLM Controller', 'Conflict Check', 'Authoritative sₜ₊₁'],
      highlightIdx: 1,
      metrics: [98, 84, 94, 78, 92],
      probe_en: 'Wall & Lock Probes: Deterministic guard checks enforce collision invariants and discrete state locks across hundreds of steps with zero drift.',
      probe_zh: '穿墙与离散锁探针：可执行前置条件检查在数百步连续交互中保持零几何漂移与严格因果门控。',
      anchors: [
        { label: 'WorldCoder', id: '2402.12275' },
        { label: 'PoE-World', id: '2505.10819' },
        { label: 'Twin', id: '2608.14490' },
        { label: 'State World Models', id: '2610.26811' },
        { label: 'CWM', id: '2608.25927' },
        { label: 'GameWM', id: '2611.19247' },
        { label: 'PlayGen2 (Comp.)', id: '2611.07867' },
        { label: 'MASS (Comp.)', id: '2608.06257' },
      ],
    },
    {
      id: '05',
      code: 'Sec 5',
      core: true,
      name_en: 'Generative Neural Rendering',
      name_zh: '生成式神经渲染',
      mini_en: 'How does world state constrain appearance over time?',
      mini_zh: '世界状态如何跨时间步约束生成外观？',
      summary_en: 'Analyzes conditioning interfaces cₜ = Π(sₜ, vₜ), sim-to-real paired training, streaming video, and proxy appearance leakage.',
      summary_zh: '深入分析条件投影接口 Π(s_t, v_t)（粗粒度白模视频、深度/法线、语义身份图、几何对齐外观记忆）、Sim-to-Real 训练配对、少步因果实时流式生成，以及结构遵循度与白模外观泄漏（Proxy Leakage）之间的张力。',
      pipe: ['Committed sₜ₊₁', 'Projection Π(s, v)', '3D Appearance Mem', 'Causal DiT R_θ', 'Streamed oₜ₊₁'],
      highlightIdx: 3,
      metrics: [84, 88, 86, 96, 90],
      probe_en: 'Cross-Proxy Invariance: Renderer must obey proxy motion and geometry without copying flat whitebox textures into photorealistic frames.',
      probe_zh: '跨代理不变性：神经渲染器必须严格服从几何与运动轨迹，同时避免将粗糙白模材质泄漏进生成画面。',
      anchors: [
        { label: 'ContextRenderer', id: '2611.25838' },
        { label: 'CWM 2.0 (18 FPS)', id: '2611.22925' },
        { label: 'AgentGarten (36.5 FPS)', id: '2610.12374' },
        { label: 'MemoRenderer', id: '2611.37359' },
        { label: 'M2R', id: '2611.32445' },
        { label: 'CoDeR', id: '2609.26458' },
        { label: 'WorldDraft', id: '2611.16217' },
      ],
    },
    {
      id: '06',
      code: 'Sec 6',
      core: true,
      name_en: 'Closing the Loop',
      name_zh: '闭环反馈与在线编辑',
      mini_en: 'What can observations and live edits change in a running world?',
      mini_zh: '观测回写与在线编辑能改变运行中世界的哪些部分？',
      summary_en: 'Separates passive visual history, coordinate-indexed appearance caches, gated entity/state writeback (accepting new visual facts without overturning authoritative rules), surgical world editing with save-load serialization, and two-timescale live steering.',
      summary_zh: '严格区分视觉历史缓冲、坐标索引外观缓存与门控状态回写（允许注册新涌现视觉事实但不推翻既定权威规则），并梳理局部规则热补丁、存取档序列化一致性与双时间尺度在线操控。',
      pipe: ['Rendered o_{t+1}', 'Writeback Gate Γ', 'State / Cache Sync', 'Surgical Rule Edit', 'Save / Load Resume'],
      highlightIdx: 1,
      metrics: [86, 85, 92, 90, 80],
      probe_en: 'Gated Writeback & Save/Load: Newly generated objects register once settled, while rule patches modify target mechanics without corrupting unaffected state.',
      probe_zh: '门控回写与存取档：新涌现物体经校验后注册入表，局部规则补丁仅更新目标逻辑而不破坏其余持久状态。',
      anchors: [
        { label: 'Oneira (Entity Reg.)', id: '2610.01614' },
        { label: 'WorldRuler', id: '2611.24869' },
        { label: 'State World Models', id: '2610.26811' },
        { label: 'Matrix-Game 4.0', id: '2610.27999' },
        { label: 'Zing-1.0', id: '2611.27336' },
        { label: 'UniState (Stage 3)', id: '2610.25414' },
        { label: 'PersistWorld', id: '2611.30573' },
      ],
    },
    {
      id: '07',
      code: 'Sec 7',
      core: false,
      name_en: 'Evaluation and Benchmarks',
      name_zh: '评测体系与基准（B1–B4）',
      mini_en: 'Which layer does a benchmark test, under what protocol?',
      mini_zh: '基准测试哪一层能力，使用什么实验条件与指标？',
      summary_en: `Organizes ${SEC7_COUNT} evaluation sources across the four-level functional hierarchy—B1 executable 3D/code construction (${B1_COUNT}), B2 structure-to-video fidelity (${B2_COUNT}), B3 persistence, revisit consistency & causal dynamics (${B3_COUNT}), and B4 downstream embodied utility (${B4_COUNT})—while auditing VLM judge bias, matched budgets, and changed-field metrics.`,
      summary_zh: `将 ${SEC7_COUNT} 篇评测与诊断工作纳入 B1–B4 四级功能评测体系：B1 可执行 3D/代码构建与编辑（${B1_COUNT}）、B2 结构到视频保真度（${B2_COUNT}）、B3 持久性、重访一致性与因果动力学（${B3_COUNT}）、B4 下游具身决策收益（${B4_COUNT}），并审视裁判偏差与等预算公平比较。`,
      pipe: ['B1 Code/3D Exec', 'B2 Proxy→Video', 'B3 Persistence/Causal', 'B4 Embodied Utility', 'Protocol Audit'],
      highlightIdx: 2,
      metrics: [96, 82, 92, 76, 88],
      probe_en: 'Audit Rule: Tick-level changed-field assertions and counterfactual pairs separate genuine state tracking from static-frame copy bias.',
      probe_zh: '评测铁律：用变化字段（changed-field）逐帧断言与反事实配对，剔除未变化静态字段带来的虚高准确率。',
      anchors: [
        { label: 'ExeWorldBench (B1)', id: '2610.15166' },
        { label: 'WorldDraft (B2)', id: '2611.16217' },
        { label: 'GameLogicBench (B3)', id: '2609.21562' },
        { label: 'WRBench (B3)', id: '2606.20545' },
        { label: 'FlipTest (B3)', id: '2611.19822' },
        { label: 'StateAliasBench (B3)', id: '2609.32679' },
        { label: 'CodeMemBench (B3)', id: '2611.37359' },
      ],
    },
  ];

  const TELEMETRY_LABELS = {
    en: ['Rule & State Auditability', 'Agentic Programmability', 'Off-Screen Persistence', 'Open Visual Richness', 'Interactive Throughput'],
    zh: ['状态与规则可审计性', '智能体可编程度', '跨视野持久一致性', '开放视觉表现力', '交互运行效率'],
  };

  const GUARDRAILS = [
    {
      badge: 'Guardrail 01 · Sec 4 vs. Sec 6',
      title_en: 'One-Way Neural Rendering ≠ State Writeback',
      title_zh: '“代码驱动视频渲染”不等于状态双向回写',
      desc_en: 'Pairing executable state with a video renderer keeps state authority strictly in code unless observations pass a writeback gate (Sec 6.1) that mutates future persistent world facts.',
      desc_zh: '将可执行代码与视频生成模型串联时，只要程序单独决定下一状态且渲染画面仅作单向输出，就不构成感知状态回写；Sec 6 专门按字段审计回写门控。',
    },
    {
      badge: 'Guardrail 02 · Stage 2 vs. Stage 3',
      title_en: 'Explicit Spatial State ≠ Executable Program',
      title_zh: '“显式三维/类型化状态”不等于可执行程序',
      desc_en: 'Systems like PlayGen2 (3D voxel grids), MASS (shared typed tensors), and Marble (3D worlds) hold explicit spatial state updated or reconstructed neurally—recorded as Stage 3 components / comparisons rather than Code WMs.',
      desc_zh: 'PlayGen2（三维占据网格）、MASS（多人类型化张量）与 Marble 虽持有显式空间状态，但由神经网络更新或重建，故作为 Stage 3 组件与机制对照收录。',
    },
    {
      badge: 'Guardrail 03 · Epistemic Discipline',
      title_en: 'Stage 3 Component Scope & Closed Systems',
      title_zh: '不夸大 Stage 3 完备性，不对闭源内部做猜测',
      desc_en: 'Placement in Stage 3 records a component contribution rather than a solved unified system; closed project releases (e.g., Genie 4) are cited strictly by disclosed behavior without guessing internal state.',
      desc_zh: '归入 Stage 3 代表贡献了某层关键组件而非已建成完备统一系统；对未公开内部架构的项目发布（如 Genie 4），严格按官方已披露能力著录，绝不猜测内部表征。',
    },
  ];

  // Interactive Split-Comparison Cases (Sec 2.1 Behavioral Probes: Stage 1 vs Stage 2)
  const CASES = {
    caseA: {
      tab_en: 'Probe A · Wall Collision Invariant',
      tab_zh: '探针 A · 墙壁碰撞硬约束',
      url: 'sim://behavioral-probe/case-a-wall-collision',
      left_title_en: 'Stage 1 Video World Model (t = 24)',
      left_title_zh: 'Stage 1 帧历史视频世界模型（第 24 步）',
      left_status_en: 'Constraint Violation · Wall Clipping',
      left_status_zh: '几何不变量失效 · 持续前推穿墙',
      left_desc_en: 'When pressing FORWARD repeatedly against a solid wall, observation-history diffusion lacks an authoritative collision check: local textures blur and hallucinate through into an invented corridor.',
      left_desc_zh: '对着实心墙壁连续输入前进动作时，纯帧历史扩散模型缺少显式碰撞不变量：局部墙面在重绘中模糊融化，角色穿模进入幻觉走廊。',
      left_code: `// Stage 1: observation-history rollout\naction = "MOVE_FORWARD" (x12)\nlatent_drift = 0.41  // high!\n// No authoritative collision guard:\nframe_24 = VideoDiffusion(h_23, action)\n// Result: wall dissolves, pose aliased`,
      right_title_en: 'Stage 2 Code World Model (t = 24)',
      right_title_zh: 'Stage 2 代码世界模型（第 24 步）',
      right_status_en: 'Sec 4 Invariant Preserved · Zero Drift',
      right_status_zh: 'Sec 4 权威碰撞校验 · 零累积漂移',
      right_desc_en: 'The Sec 4 runtime checks mesh/OBB occupancy before committing player_pos. Even after 100 blocked inputs, Sec 3 state stays exact while Π(sₜ) anchors neural rendering.',
      right_desc_zh: 'Sec 4 执行器在提交坐标前运行确定性碰撞检测；即使连续 100 次撞墙输入，Sec 3 权威状态零漂移，导出的 Π(s_t) 稳稳锚定神经渲染。',
      right_code: `state.tick = 24\ncandidate = state.pos + Vec3(0, 0, 1)\nif not world.collides(candidate):\n    state.pos = candidate  # blocked!\nproxy = emit_depth_obb(state, cam)\nframe_24 = Renderer(proxy, mem_bank)  # crisp ✓`,
    },
    caseB: {
      tab_en: 'Probe B · Off-Screen Persistence & Revisit',
      tab_zh: '探针 B · 推石出视野与重访一致性',
      url: 'sim://behavioral-probe/case-b-offscreen-revisit',
      left_title_en: 'Stage 1 Video World Model (t = 40)',
      left_title_zh: 'Stage 1 帧历史视频世界模型（第 40 步回看）',
      left_status_en: 'Off-Screen Eviction on Camera Return',
      left_status_zh: '超出上下文窗口 · 转头回看实体消失',
      left_desc_en: 'After pushing a boulder to (x=6.2, z=-3.0), panning the camera 180° away evicts it from the recent frame window; turning back yields empty ground or an altered rock.',
      left_desc_zh: '将巨石推至新坐标后相机转开 180° 持续十余秒，超出帧上下文窗口的巨石被遗忘；再转回时地面空空如也或物体尺寸突变。',
      left_code: `// Context window = 16 recent frames\n// Boulder left frustum at t = 19\ncam_yaw = +180° -> -180° (t = 40)\n// Absent from recent observation window:\nframe_40 = VideoDiffusion(recent_frames)\n// Result: displaced boulder forgotten!`,
      right_title_en: 'Stage 2 Code World Model (t = 40)',
      right_title_zh: 'Stage 2 代码世界模型（第 40 步回看）',
      right_status_en: 'Sec 3 OBB Ledger + Sec 5 Geo-Memory',
      right_status_zh: 'Sec 3 持久账本 + Sec 5 几何记忆重投影',
      right_desc_en: 'The displaced boulder pose (6.2, 0.0, -3.0) persists in the Sec 3 entity ledger regardless of frustum visibility, blocking paths there and re-projecting cleanly on revisit.',
      right_desc_zh: '巨石位移后的三维位姿持久保存在 Sec 3 实体状态表中，既在视野外持续阻断路径，也能在任意时刻回看时结合几何外观记忆精确重现。',
      right_code: `state.entities["boulder_01"] = {\n  "pos": (6.20, 0.00, -3.00),\n  "obb": (1.4, 1.2, 1.4), "blocking": True\n}\n# At t = 40, camera turns back:\nproxy = project_obb(state.entities, cam_40)\nframe_40 = Renderer(proxy, mesh_mem)  # exact ✓`,
    },
    caseC: {
      tab_en: 'Probe C · Two-Timescale Live Rule Edit',
      tab_zh: '探针 C · 双时间尺度在线规则编辑',
      url: 'sim://behavioral-probe/case-c-live-rule-edit',
      left_title_en: 'Stage 1 Prompted Video Steering',
      left_title_zh: 'Stage 1 文本提示改规则',
      left_status_en: 'Visual Prior Overrides Discrete Rule',
      left_status_zh: '预训练视觉先验压制反事实规则',
      left_desc_en: 'Prompting “the vault door opens only on the second lever pull” fails to override visual training priors: hidden counters are unrepresented and the door opens prematurely.',
      left_desc_zh: '用自然语言提示要求“拉杆拉满两次才开门”时，像素空间缺乏隐藏计数器表征，视频先验往往在第一次拉动时便提前开门。',
      left_code: `prompt = "Door opens only on 2nd pull"\npull_count = ??? // unrepresented in pixels\n// Video prior sees lever pulled -> opens door\n// Counterfactual A/B pair: FAILS`,
      right_title_en: 'Stage 2 Staged Semantic Patch (Sec 6.2–6.3)',
      right_title_zh: 'Stage 2 分阶段规则热补丁（Sec 6.2–6.3）',
      right_status_en: 'Surgical Rule Commit · State Preserved',
      right_status_zh: '精准提交规则补丁 · 未受影响状态完整保留',
      right_desc_en: 'Under the two-timescale loop (Sec 2.3 & Sec 6.3), the coding agent stages and validates a rule patch on step() while fast ticks and unaffected entities continue seamlessly.',
      right_desc_zh: '在双时间尺度机制（Sec 2.3 / Sec 6.3）下，编码智能体对 step() 校验并提交局部规则补丁，未受影响的场景布局与外观记忆完整保留。',
      right_code: `commit_patch(world.rules, "door_unlock"):\n-  if state.lever_pulls >= 1:\n+  if state.lever_pulls >= 2:\n       state.door_open = True\n# Unaffected entities & save-state intact ✓`,
    },
  };

  // Conditioning & Feedback Regimes (Sec 5 & Sec 6 — synced with Tables 6–8)
  const OBS_REGIMES = [
    {
      group_en: 'I. Authoritative Code / Engine State → One-Way Conditioning & 3D Appearance Memory (Sec 5)',
      group_zh: 'I. 权威程序/引擎状态 → 条件投影接口与 3D 外观记忆（Sec 5）',
      rows: [
        { method: 'Code World Model (CWM)', id: '2608.25927', upstream: 'Executable state (Sec 3.1)', cond: 'Coarse RGB proxy + text', role: 'Appearance & motion synthesis', fb: 'Frequency-split loop' },
        { method: 'Programmable WM (PWM)', id: '2609.10540', upstream: '3D OBBs & rule engine', cond: 'Projected ID/semantic/motion', role: 'Motion & appearance completion', fb: 'Geo-aligned memory' },
        { method: 'MemoRenderer', id: '2611.37359', upstream: 'Code-driven 3D scene', cond: 'Geometric proxy + 3D cache', role: 'Long-horizon shadow/texture', fb: '3D appearance cache' },
        { method: 'ContextRenderer', id: '2611.25838', upstream: 'Upstream game engine', cond: 'Dynamic multi-view context', role: 'Long-horizon game video', fb: 'Context retrieval' },
        { method: 'CWM 2.0 (Invoker-Render)', id: '2611.22925', upstream: 'Multi-scale scene state', cond: 'Multi-scale structural proxy', role: '4-step causal DiT (18 FPS)', fb: 'Self-gen history' },
        { method: 'AgentGarten', id: '2610.12374', upstream: 'Code sim backends', cond: 'Depth + surface normals', role: 'Real-time render (36.5 FPS)', fb: 'Action-mediated' },
        { method: 'GameWM', id: '2611.19247', upstream: 'Game rule engine', cond: 'Depth/semantic + ref sheet', role: 'Fine-grained motion', fb: 'Engine-authoritative' },
      ],
    },
    {
      group_en: 'II. Closed-Loop Gated Writeback, Surgical Editing & Live Two-Timescale Steering (Sec 6)',
      group_zh: 'II. 闭环回写门控 Γ、局部世界编辑与双时间尺度在线操控 M（Sec 6）',
      rows: [
        { method: 'State World Models', id: '2610.26811', upstream: 'Typed rule runtime', cond: 'Rule-constrained anchor', role: 'Frozen video renderer', fb: 'Rule-compatible gate' },
        { method: 'Oneira', id: '2610.01614', upstream: 'Agent world-state table', cond: 'Coarse box-edit proxy', role: 'Motion & emergent entities', fb: 'Entity registration' },
        { method: 'WorldRuler', id: '2611.24869', upstream: '3D rule dependency graph', cond: 'Geometry, masks & attrs', role: 'Rule-linked video gen', fb: 'Binding & save/load' },
        { method: 'Mallea', id: '2610.21283', upstream: 'Executable object/rule code', cond: 'State + object texture mem', role: 'Non-destructive edit render', fb: 'Localized rule edits' },
        { method: 'Matrix-Game 4.0', id: '2610.27999', upstream: 'Editable game engine', cond: 'Low-poly proxy + semantics', role: 'Real-time AR stream', fb: 'Live agent scene edits' },
        { method: 'FastCWM', id: '2612.01144', upstream: 'Streaming code world engine', cond: 'Proxy + distilled render repairs', role: 'Chunk-boundary streaming', fb: 'Restart-free steering' },
        { method: 'M2R (Mesh to Remember)', id: '2611.32445', upstream: '3D scene mesh', cond: 'Mesh-projected cache', role: 'View-consistent video', fb: '3D mesh color bake' },
        { method: 'CoDeR', id: '2609.26458', upstream: 'Three.js whitebox code', cond: 'Whitebox RGB + depth', role: 'Appearance painting', fb: 'Surface texture mem' },
      ],
    },
    {
      group_en: 'III. Stage 3 Learnable Spatial State & Calibrated Dynamics Comparisons (Sec 3.2 & Sec 4.2)',
      group_zh: 'III. Stage 3 可学习显式空间状态与校准动力学对照（Sec 3.2 / Sec 4.2）',
      rows: [
        { method: 'UniState', id: '2610.25414', upstream: '3D spatial latent memory', cond: '3D latents + 6-DoF edits', role: 'Contact & motion response', fb: '3D geometry writeback' },
        { method: 'PlayGen2', id: '2611.07867', upstream: 'Learned 3D voxel grid', cond: 'Ray-cast depth & semantics', role: 'Playable world render', fb: 'Neural 3D (one-way)' },
        { method: 'MASS', id: '2608.06257', upstream: 'Multiplayer typed tensor', cond: 'Camera-local state tensor', role: 'Feed-forward RGB view', fb: 'Zero RGB history' },
      ],
    },
  ];

  // Evaluation Tiers B1-B4 (Exact counts & definitions from Awesome-Code-World-Model reading-view.json)
  const EVAL_TIERS = [
    {
      tier: 'B1',
      badgeClass: 'blue',
      count: B1_COUNT,
      title_en: 'Executable 3D/Code Construction & Editing',
      title_zh: '可执行 3D/代码构建与编辑',
      desc_en: 'Tests whether generated scene programs, assets, and edits compile, execute cleanly, and satisfy geometric/runtime contracts (ExeWorldBench, VibePrevisBench, OCTAVE, UnityBench-Mini3D).',
      desc_zh: '检验生成的三维场景代码、物理资产与编辑指令能否无错运行并满足几何与契约检查（如 ExeWorldBench、VibePrevisBench、OCTAVE）。',
    },
    {
      tier: 'B2',
      badgeClass: 'teal',
      count: B2_COUNT,
      title_en: 'Structure-to-Video Fidelity',
      title_zh: '结构条件到视频保真度',
      desc_en: 'Measures whether neural renderers obey upstream trajectories, camera paths, and events without proxy appearance leakage (WorldDraft, PROWBench).',
      desc_zh: '评测神经渲染器是否忠实遵循上游代理几何、相机轨迹与事件时序，并抑制白模外观泄漏（如 WorldDraft、PROWBench）。',
    },
    {
      tier: 'B3',
      badgeClass: 'sand',
      count: B3_COUNT,
      title_en: 'Persistence, Revisit Consistency & Causal Dynamics',
      title_zh: '持久性、重访一致性与因果动力学',
      desc_en: 'Audits changed-field tick assertions, off-screen object retention, state aliasing, and counterfactual boundary flips (GameLogicBench, WRBench, FlipTest, StateAliasBench, CodeMemBench).',
      desc_zh: '采用变化字段逐帧断言、视野外重访与反事实边界翻转检验持久状态与因果规则（如 GameLogicBench、WRBench、FlipTest、CodeMemBench）。',
    },
    {
      tier: 'B4',
      badgeClass: 'purple',
      count: B4_COUNT,
      title_en: 'Downstream Embodied & Planning Utility',
      title_zh: '下游具身控制与规划决策收益',
      desc_en: 'Evaluates whether using the induced or executable world model improves agent planning, adaptation, or policy learning under matched interaction budgets (WorldTest / AutumnBench).',
      desc_zh: '在同等交互与算力预算下，检验引入世界模型是否真正提升下游智能体规划、探索适应或策略学习表现（如 WorldTest / AutumnBench）。',
    },
  ];

  const EVAL_OBLIGATIONS = [
    {
      name_en: '1. Executable & structural validity (B1)',
      name_zh: '1. 可执行与结构合法性（对应 B1）',
      proves_en: 'Does the synthesized scene/world program execute in sandbox and satisfy schema, collision, and layout invariants?',
      proves_zh: '生成的世界或三维场景代码能否在沙箱中无错运行并满足接口、布局与几何不变量？',
      not_en: 'Correspondence to unknown empirical environment dynamics or photorealistic rendering fidelity.',
      not_zh: '未观测外部环境的动力学归纳能力，或生成式渲染器的视觉保真度。',
      tier: 'B1',
    },
    {
      name_en: '2. Conditioning adherence vs. proxy leakage (B2)',
      name_zh: '2. 结构遵循度与抗代理泄漏（对应 B2）',
      proves_en: 'Does rendered video follow proxy kinematics and events across clean vs. appearance-conflicted proxies?',
      proves_zh: '在精细或粗糙/冲突外观白模下，渲染视频是否忠实呈现指定运动与事件且不泄漏白模纹理？',
      not_en: 'Upstream state persistence or rule correctness when the engine itself is flawed.',
      not_zh: '上游引擎自身的状态持久性或规则推演正确性。',
      tier: 'B2',
    },
    {
      name_en: '3. Persistence & causal mechanism fidelity (B3)',
      name_zh: '3. 跨视野持久性与因果机制保真度（对应 B3）',
      proves_en: 'Do off-screen entities survive camera revisits, and do counterfactual action/rule flips produce exact state deltas on changed fields?',
      proves_zh: '视野外实体重访是否保持一致？反事实动作/规则干预下变化字段（changed-field）是否精确吻合？',
      not_en: 'Unqueried state variables or end-to-end latency suitability for 24+ FPS play.',
      not_zh: '未探测状态字段的完备性或端到端实时流式交互延迟。',
      tier: 'B3',
    },
    {
      name_en: '4. Matched-budget downstream utility (B4)',
      name_zh: '4. 等预算下游决策与具身收益（对应 B4）',
      proves_en: 'Does planning or training inside the world model beat model-free / direct-LLM baselines under equal environment steps and compute?',
      proves_zh: '在严格对齐环境交互步数与总算力预算下，引入该世界模型是否显著优于基线智能体？',
      not_en: 'Global simulation fidelity outside task-relevant state variables.',
      not_zh: '任务无关维度上的全局物理仿真精度。',
      tier: 'B4',
    },
    {
      name_en: '5. Surgical edit & save-load reliability (Sec 6 & 7.2)',
      name_zh: '5. 局部编辑无退化与存取档一致性（Sec 6 / 7.2）',
      proves_en: 'Does a live rule/scene patch satisfy the new specification while preserving unaffected entities and serialized state?',
      proves_zh: '在线规则/场景热补丁在满足新指令的同时，是否完整保留未受影响实体及存取档恢复一致性？',
      not_en: 'Robustness under arbitrary unbounded structural rewrites.',
      not_zh: '无界结构重构下的普适零冲突保证。',
      tier: 'B1',
    },
  ];

  // Sec 7 Three Evidence Channels & 6-Item Minimal Reporting Checklist (Tables 9–10)
  const REPORTING_CHECKLIST = [
    {
      num: '01',
      axis_en: 'Task & disclosed info',
      axis_zh: '任务与已披露信息',
      scope: 'Initial s₀, history, hidden fields',
      req_en: 'Specify initial state, visible observation history, hidden state variables, and whether task rules are disclosed or learned.',
      req_zh: '明确初始状态、可见历史观测、隐藏状态变量，以及规则是由提示/引擎提供还是通过交互归纳。',
    },
    {
      num: '02',
      axis_en: 'Active modules & provenance',
      axis_zh: '活跃模块与规则来源',
      scope: 'F_{k(t)}, Π, R_θ, Γ, M',
      req_en: 'State which modules run at inference vs. training supervision only, where rules originate, and whether judges share backbones with the generator.',
      req_zh: '区分推理期运行模块与训练期监督信号，标明规则出处及自动评判器是否与生成器共享主干。',
    },
    {
      num: '03',
      axis_en: 'Paired diagnostic controls',
      axis_zh: '配对诊断控制探针',
      scope: 'sₜ, F_k, Γ, M',
      req_en: 'Include first-step execution checks before memory tests, explicit off-screen horizons K, paired valid/invalid writeback probes, and pre/post edit regressions.',
      req_zh: '在记忆测试前先测首步执行，标明视野外时长 K，加入有效/穿墙配对回写探针与编辑回归测试。',
    },
    {
      num: '04',
      axis_en: 'Reference & readout split',
      axis_zh: '参考真值与读出通道拆分',
      scope: 'sₜ, c_{t+1}, o_{t+1}, external truth',
      req_en: 'Report state traces, logged conditioning cues, frame readouts, automated judge scores, and external physical outcomes separately alongside judge disagreement rates.',
      req_zh: '分别报告状态轨迹、条件信号日志、帧读出、自动评分与外部物理实测结果及裁判分歧率。',
    },
    {
      num: '05',
      axis_en: 'Decision unit & uncertainty',
      axis_zh: '决策单元与不确定性',
      scope: 'Downstream policy π',
      req_en: 'State exact trial denominators (false successes on reference failures; false failures on reference successes), confidence intervals, and policy-ranking reversals.',
      req_zh: '报告准确试次分母（假阳性成功与假阴性失败）、置信区间以及仿真与真机策略排序翻转率（MMRV）。',
    },
    {
      num: '06',
      axis_en: 'Operating point & timing',
      axis_zh: '运行工况与双时间尺度时延',
      scope: 'Fast tick t vs. slow edit k(t)',
      req_en: 'Report hardware, resolution, concurrency, headless ticks/s, output FPS, input-to-pixel latency, and edit commit-to-visible delay; mark missing items explicitly.',
      req_zh: '披露硬件、分辨率、并发、无头仿真 ticks/s、输出 FPS、动作到像素延迟与编辑提交到可见延迟。',
    },
  ];

  // 10-Chapter Manuscript Blueprint (Synced with overleaf-collab sections/01..10.tex & Tables 1–12)
  const CHAPTERS = [
    { num: '01', en: 'Introduction — Action Consequences Beyond Visual Plausibility', zh: '第 1 章 · 引言：超越视觉逼真度的动作后果与状态保持', desc_en: 'Motivates why interactive worlds require persistent consequences beyond pixel prediction, introduces programmable world models (Fig. 1), and frames fast and slow update loops across four interfaces.', desc_zh: '阐明交互式世界为何不能仅依赖像素预测，引入可编程世界模型（Fig. 1），并以快/慢双更新环与四个核心接口组织全文。' },
    { num: '02', en: 'Foundations and Model Families (Figs. 1–3 · Tables 1–3)', zh: '第 2 章 · 基础原则与四类模型家族（Figs. 1–3 · Tables 1–3）', desc_en: 'Covers classical world-model principles & behavioral requirements (2.1), four coexisting model families and self-revision (2.2, Table 1), fast and slow update loops with Case A/B probes (2.3, Fig. 2, Table 2), and scope/taxonomy (2.4, Table 3, Fig. 3).', desc_zh: '梳理经典世界模型原则与行为需求（2.1）、四类并存模型家族与自我修订（2.2，Table 1）、快/慢更新环与 Case A/B 诊断探针（2.3，Fig. 2，Table 2）及范围与分类全景（2.4，Table 3，Fig. 3）。' },
    { num: '03', en: 'World State Substrates (Fig. 4 · Table 4)', zh: '第 3 章 · 世界状态载体（Fig. 4 · Table 4）', desc_en: 'Analyzes action-sufficiency, state aliasing, and the s_t–r_t boundary (3.1), five substrate tiers across discrete–continuous binding, schema extensibility, and shared state (3.2, Table 4, Fig. 4), and viewport-decoupled off-screen evolution & compute budgets (3.3).', desc_zh: '剖析动作充分性、状态混叠与 s_t–r_t 边界（3.1）、五层状态载体的离散—连续绑定、schema 扩展与共享状态（3.2，Table 4，Fig. 4）以及视口解耦的视野外演化与算力预算（3.3）。' },
    { num: '04', en: 'World Dynamics and Control (Fig. 5 · Table 5)', zh: '第 4 章 · 世界动力学与控制（Fig. 5 · Table 5）', desc_en: 'Contrasts executable rules vs. learned dynamics and their shared contact-discontinuity breaking point (4.1), hybrid physics–neural solvers by coupling depth & cadence (4.2, Fig. 5, Table 5), typed control grounding across timescales (4.3), and state authority & arbitration (4.4).', desc_zh: '对比可执行规则与学习型动力学及其在接触不连续处的共同瓶颈（4.1）、按耦合深度与节拍划分的物理—神经混合求解器（4.2，Fig. 5，Table 5）、多时间尺度控制目标消歧（4.3）及状态写权限与仲裁（4.4）。' },
    { num: '05', en: 'Generative Neural Rendering (Figs. 6–8 · Tables 6–7)', zh: '第 5 章 · 生成式神经渲染（Figs. 6–8 · Tables 6–7）', desc_en: 'Covers conditioning interfaces Π(s̃ₜ₊₁, vₜ₊₁) and 3D geometric appearance memory (5.1, Table 6, Fig. 6), renderer supervision and causal streaming inference routes including JiT-World (5.2, Fig. 7, Table 7), and proxy leakage / cross-proxy invariance (5.3, Fig. 8).', desc_zh: '涵盖条件接口 Π(s̃ₜ₊₁, vₜ₊₁) 与 3D 几何外观记忆（5.1，Table 6，Fig. 6）、渲染器监督与因果流式推理路线（含 JiT-World；5.2，Fig. 7，Table 7）以及代理泄漏与跨代理不变性（5.3，Fig. 8）。' },
    { num: '06', en: 'Closing the Loop (Fig. 9 · Table 8)', zh: '第 6 章 · 闭环：回写、编辑、在线操控与慢环修订（Fig. 9 · Table 8）', desc_en: 'Dissects observation feedback and writeback gating Γ (6.1, Fig. 9), scoped editing, dirty-cache invalidation, and checkpoint restoration (6.2), live steering & two-timescale execution (6.3), and slow-loop mechanism revision & reality calibration M (6.4, Table 8).', desc_zh: '拆解观测反馈与回写门控 Γ（6.1，Fig. 9）、局部世界编辑、脏缓存失效与存取档恢复（6.2）、双时间尺度在线操控（6.3）以及慢环机制修订与现实校准 M（6.4，Table 8）。' },
    { num: '07', en: 'Evaluation and Benchmarks (Fig. 10 · Tables 9–10)', zh: '第 7 章 · 评测体系、证据通道与汇报协议（Fig. 10 · Tables 9–10）', desc_en: 'Establishes the observation-side bias and fault-attribution rule (7.1), maps benchmarks across three evidence channels plus proposed Case A/B probes (7.2, Fig. 10, Table 9), and defines a 6-item reporting checklist across all four model families (7.3, Table 10).', desc_zh: '阐明观测侧偏差与层间故障归因法则（7.1），按三类证据通道梳理基准并纳入 Case A/B 诊断探针（7.2，Fig. 10，Table 9），给出覆盖四类模型家族的六项最小汇报清单（7.3，Table 10）。' },
    { num: '08', en: 'Downstream Applications and Cross-Field Demands (Table 11)', zh: '第 8 章 · 下游应用与跨领域架构压力矩阵（Table 11）', desc_en: 'Organizes deployment around four operational pressures: choosing actions under physical uncertainty (8.1), generating executable experience (8.2), acting under a shared clock & editing live worlds (8.3), and reality calibration / scientific testing (8.4, Table 11).', desc_zh: '围绕四类运营需求展开：物理不确定性下的决策规划（8.1）、可执行训练经验生成（8.2）、共享时钟实时交互与在线编辑（8.3）、现实校准与科学假设验证（8.4，Table 11）。' },
    { num: '09', en: 'Open Challenges and Future Directions (Table 12)', zh: '第 9 章 · 开放挑战、四大前沿与可证伪实证议程（Table 12）', desc_en: 'Synthesizes core architectural trade-offs (9.1), four scientific frontiers—explicit–neural division, inverse world programs, shared editable living worlds with real-time serving bottlenecks (Table 12), and bidirectional agent–world model co-evolution (9.2)—and a falsifiable empirical agenda for next-generation world models (9.3).', desc_zh: '凝练核心架构权衡（9.1）、迈向下一代世界模型的四大前沿——显式结构与神经学习分工、逆向世界程序、共享可编辑活体世界与实时基础设施栈（Table 12）、智能体与世界模型双向协同演化与认识论锚定（9.2），以及可证伪实证议程（9.3）。' },
    { num: '10', en: 'Conclusion', zh: '第 10 章 · 结语', desc_en: 'Synthesizes design takeaways for coupling persistent state authority, causal neural rendering, reality-calibrated verification, and agent–world co-evolution.', desc_zh: '凝练融合持久状态权威、因果神经渲染、现实校准验证与智能体—世界模型协同演化的系统构建准则。' },
  ];

  function t(key) {
    const dict = I18N[STATE.lang];
    if (dict && Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    if (I18N.en && Object.prototype.hasOwnProperty.call(I18N.en, key)) return I18N.en[key];
    return key;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => el.classList.remove('show'), 2100);
  }

  function fallbackCopyText(text, label) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast(STATE.lang === 'zh' ? `已复制 ${label}` : `Copied ${label}`);
    } catch (err) {
      showToast(STATE.lang === 'zh' ? `复制失败: ${label}` : `Copy failed: ${label}`);
    }
  }

  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(STATE.lang === 'zh' ? `已复制 ${label}` : `Copied ${label}`);
      }).catch(() => fallbackCopyText(text, label));
    } else {
      fallbackCopyText(text, label);
    }
  }

  function downloadTextFile(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function syncLangFromInternal(lang) {
    const next = lang === 'zh' ? 'zh' : 'en';
    if (window.PWM_SHELL && window.PWM_SHELL.lang !== next) {
      window.PWM_SHELL.setLang(next);
      return;
    }
    if (STATE.lang !== next) {
      STATE.lang = next;
      localStorage.setItem('pwm-language', next);
      localStorage.setItem('cwm_lang', next);
      renderAll();
    }
  }

  function syncThemeFromInternal(theme) {
    const next = theme === 'dark' ? 'dark' : 'light';
    if (window.PWM_SHELL && window.PWM_SHELL.theme !== next) {
      window.PWM_SHELL.setTheme(next);
      return;
    }
    if (STATE.theme !== next) {
      STATE.theme = next;
      localStorage.setItem('pwm-theme', next);
      localStorage.setItem('cwm_theme', next);
      applyRootPrefs();
      if (ATLAS.redraw) ATLAS.redraw();
    }
  }

  function mountExtraNavControls() {
    const slot = document.getElementById('pwmExtraNavSlot');
    if (!slot) return;
    slot.innerHTML = `
      <button type="button" class="pwm-pill pill-btn nav-cmd-btn" id="openCmdBtn" title="Quick search (⌘K)">
        <span class="cmd-label" style="color:var(--aui-muted)" data-i18n="search_short">Search...</span>
        <span class="kbd">⌘K</span>
      </button>
      <button type="button" class="pwm-pill pill-btn nav-style-btn" id="styleToggleBtn" title="Switch Clean / Classic UI geometry">
        <span class="style-prefix" style="color:var(--aui-muted)" data-i18n="style_prefix">Style:</span>
        <strong id="styleLabel">Clean</strong>
      </button>
    `;
  }

  function applyRootPrefs() {
    document.documentElement.setAttribute('data-theme', STATE.theme);
    document.documentElement.setAttribute('data-style', STATE.style);
    document.documentElement.classList.toggle('zh', STATE.lang === 'zh');
    document.documentElement.lang = STATE.lang === 'zh' ? 'zh-CN' : 'en';
    document.title = STATE.lang === 'zh'
      ? '01 · 文献综述与点阵图谱 — Program World Model'
      : '01 · Survey & Dot Atlas — Program World Model';

    const styleLabelEl = document.getElementById('styleLabel');
    if (styleLabelEl) {
      styleLabelEl.textContent = STATE.style === 'clean' ? 'Clean' : 'Classic';
    }

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const k = el.getAttribute('data-i18n');
      if (I18N[STATE.lang][k]) el.textContent = I18N[STATE.lang][k];
    });

    const ids = [
      'heroPillText', 'heroTitle', 'heroSub',
      'heroPrimaryCta', 'heroSecondaryCta', 'pEyebrow', 'pTitle', 'pDesc',
      'axisLeft', 'axisRight', 'cEyebrow', 'cTitle', 'cDesc',
      'cmpLeftBadge', 'cmpHint', 'cmpRightBadge', 'fEyebrow', 'fTitle', 'fDesc',
      'oEyebrow', 'oTitle', 'oDesc', 'mEyebrow', 'mTitle', 'mDesc',
      'libEyebrow', 'libTitle', 'libDesc',
    ];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.textContent = t(id);
    });

    const searchInputEl = document.getElementById('searchInput');
    if (searchInputEl) searchInputEl.placeholder = t('searchPlaceholder');

    const masterSearchEl = document.getElementById('masterSearchInput');
    if (masterSearchEl) masterSearchEl.placeholder = t('masterSearchPlaceholder');

    const matrixSearchEl = document.getElementById('matrixSearchInput');
    if (matrixSearchEl) matrixSearchEl.placeholder = t('matrixSearchPlaceholder');

    const scopeCoreBtn = document.getElementById('scopeCoreBtn');
    if (scopeCoreBtn) scopeCoreBtn.textContent = t('scopeCoreLabel');

    const scopeAllBtn = document.getElementById('scopeAllBtn');
    if (scopeAllBtn) scopeAllBtn.textContent = t('scopeAllLabel');

    const cmdInputEl = document.getElementById('cmdInput');
    if (cmdInputEl) cmdInputEl.placeholder = t('cmdPlaceholder');

    const statTotalEl = document.getElementById('statTotal');
    if (statTotalEl) statTotalEl.textContent = TOTAL_SOURCES;

    const statCutoffEl = document.getElementById('statCutoff');
    if (statCutoffEl) statCutoffEl.textContent = DATA.literature_cutoff;
  }

  // Render Section 1: Three-Stage Evolution + Sec 2–7 Explorer
  function renderParadigms() {
    const zh = STATE.lang === 'zh';

    const trioEl = document.getElementById('stageTrioGrid');
    if (trioEl) {
      trioEl.innerHTML = STAGE_EVOLUTION.map((st) => `
        <div class="stage-trio-card ${st.focus ? 'is-focus' : ''}">
          <div class="stage-trio-top">
            <span class="badge ${st.focus ? 'sand' : 'blue'} mono">${escapeHtml(zh ? st.badge_zh : st.badge)}</span>
            <button type="button" class="pill-btn" style="height:22px;padding:0 8px;font-size:11px;" data-filter-stage="${escapeHtml(st.id)}">
              ${zh ? '筛选文献 →' : 'Filter →'}
            </button>
          </div>
          <div class="stage-trio-title">${escapeHtml(zh ? st.title_zh : st.title_en)}</div>
          <p class="stage-trio-desc">${escapeHtml(zh ? st.desc_zh : st.desc_en)}</p>
        </div>
      `).join('');

      trioEl.querySelectorAll('[data-filter-stage]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const stVal = btn.getAttribute('data-filter-stage');
          clearFilterState();
          STATE.stageFilter = stVal;
          renderLibrary();
          document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    const rail = document.getElementById('spectrumRail');
    rail.innerHTML = PARTS_META.map((p) => {
      const sp = SURVEY_PARTS_BY_ID[p.id];
      const cnt = sp ? sp.count : ((DATA.part_counts && DATA.part_counts[p.id]) || 0);
      const active = p.id === STATE.activeLayer ? 'active' : '';
      const coreClass = p.core ? 'is-core' : '';
      const cntBadge = `<span class="badge ${p.core ? 'sand' : ''} mono tabular">${cnt} ${zh ? '篇' : 'src'}</span>`;
      return `
        <button type="button" role="tab" aria-selected="${p.id === STATE.activeLayer}" class="layer-tab ${active} ${coreClass}" data-layer="${p.id}">
          <div class="layer-tab-top">
            <span class="layer-code">${escapeHtml(p.code)}</span>
            ${cntBadge}
          </div>
          <div class="layer-name">${escapeHtml(zh ? p.name_zh : p.name_en)}</div>
          <div class="layer-mini">${escapeHtml(zh ? p.mini_zh : p.mini_en)}</div>
        </button>
      `;
    }).join('');

    rail.querySelectorAll('[data-layer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.activeLayer = btn.getAttribute('data-layer');
        renderParadigms();
      });
    });

    const cur = PARTS_META.find((p) => p.id === STATE.activeLayer) || PARTS_META[2];
    const spData = SURVEY_PARTS_BY_ID[cur.id] || {
      count: (DATA.part_counts && DATA.part_counts[cur.id]) || 0,
      primary_count: 0,
      comparison_count: 0,
      question_en: cur.mini_en,
      question_zh: cur.mini_zh,
      subsections: [],
    };
    const labels = TELEMETRY_LABELS[STATE.lang];
    const stage = document.getElementById('inspectorStage');

    const subsecsHtml = (spData.subsections || []).map((sub) => `
      <div class="subsec-row">
        <div class="subsec-row-head">
          <span class="subsec-row-title"><span class="mono" style="color:var(--aui-sand);margin-right:6px;">§${escapeHtml(sub.key)}</span>${escapeHtml(zh ? sub.title_zh : sub.title_en)}</span>
          <span class="badge mono tabular">${sub.primary_count}${sub.comparison_count ? ` + ${sub.comparison_count} comp` : ''}</span>
        </div>
        <div class="subsec-row-focus">${escapeHtml(zh ? sub.focus_zh : sub.focus_en)}</div>
      </div>
    `).join('');

    const anchorsHtml = cur.anchors.map((a) => {
      if (a.id && PAPERS_BY_ID[a.id]) {
        return `<button type="button" class="anchor-chip clickable" data-open-paper="${escapeHtml(a.id)}"><span>${escapeHtml(a.label)}</span><span style="opacity:0.55">↗</span></button>`;
      }
      return `<span class="anchor-chip">${escapeHtml(a.label)}</span>`;
    }).join('');

    const pipeHtml = cur.pipe.map((step, i) => {
      const node = `
        <div class="pipe-node ${i === cur.highlightIdx ? 'highlight' : ''}">
          <div class="pipe-node-lbl">0${i + 1}</div>
          <div class="pipe-node-val">${escapeHtml(step)}</div>
        </div>
      `;
      return i < cur.pipe.length - 1 ? node + '<span class="pipe-arrow">→</span>' : node;
    }).join('');

    const loopSvgHtml = `
      <div class="survey-loop-box">
        <svg class="survey-loop-svg" viewBox="0 0 460 198" fill="none" aria-label="Sec 2-7 Closed-Loop Architecture">
          <path d="M144 76 H172" stroke="currentColor" stroke-opacity="0.26" stroke-width="1.5"/>
          <path d="M294 76 H322" stroke="currentColor" stroke-opacity="0.26" stroke-width="1.5"/>
          <path d="M385 108 V158 H294" stroke="currentColor" stroke-opacity="0.26" stroke-width="1.5" stroke-dasharray="4 3"/>
          <path d="M172 158 H80 V108" stroke="currentColor" stroke-opacity="0.26" stroke-width="1.5" stroke-dasharray="4 3"/>
          <circle r="3.2" fill="#0190fe">
            <animateMotion dur="2.8s" repeatCount="indefinite" path="M80,76 L233,76 L385,76 L385,158 L233,158 L80,158 Z" />
          </circle>

          <g class="s-loop-node ${cur.id === '02' ? 'is-active' : ''}" data-snode="02">
            <rect x="14" y="8" width="208" height="22" rx="5"/>
            <text x="22" y="22.5" class="s-loop-sub">Sec 2 · Stage 1 → 2 → 3 Evolution</text>
          </g>
          <g class="s-loop-node ${cur.id === '07' ? 'is-active' : ''}" data-snode="07">
            <rect x="238" y="8" width="208" height="22" rx="5"/>
            <text x="246" y="22.5" class="s-loop-sub">Sec 7 · B1–B4 Evaluation Hierarchy</text>
          </g>

          <g class="s-loop-node ${cur.id === '03' ? 'is-active' : ''}" data-snode="03">
            <rect x="14" y="44" width="130" height="64" rx="8"/>
            <text x="24" y="61" class="s-loop-kicker">SEC 3 · STATE</text>
            <text x="24" y="78" class="s-loop-title">State Substrate</text>
            <text x="24" y="94" class="s-loop-sub">Tables · 3D OBB</text>
          </g>

          <g class="s-loop-node ${cur.id === '04' ? 'is-active' : ''}" data-snode="04">
            <rect x="172" y="44" width="122" height="64" rx="8"/>
            <text x="182" y="61" class="s-loop-kicker">SEC 4 · DYNAMICS</text>
            <text x="182" y="78" class="s-loop-title">Rule &amp; Engine</text>
            <text x="182" y="94" class="s-loop-sub">F(sₜ, aₜ) → sₜ₊₁</text>
          </g>

          <g class="s-loop-node ${cur.id === '05' ? 'is-active' : ''}" data-snode="05">
            <rect x="322" y="44" width="124" height="64" rx="8"/>
            <text x="332" y="61" class="s-loop-kicker">SEC 5 · RENDER</text>
            <text x="332" y="78" class="s-loop-title">Neural Video</text>
            <text x="332" y="94" class="s-loop-sub">Π(sₜ) → Rθ</text>
          </g>

          <g class="s-loop-node ${cur.id === '06' ? 'is-active' : ''}" data-snode="06">
            <rect x="156" y="128" width="154" height="58" rx="8"/>
            <text x="166" y="145" class="s-loop-kicker">SEC 6 · LOOP</text>
            <text x="166" y="162" class="s-loop-title">Gated Writeback &amp; Edit</text>
            <text x="166" y="176" class="s-loop-sub">Feedback · Live Patch</text>
          </g>
        </svg>
      </div>
    `;

    const jumpBtn = `<div style="display:flex;gap:8px;flex-wrap:wrap;">
      <button type="button" class="pill-btn primary" data-filter-part="${cur.id}">${zh ? `在文献库筛选 ${cur.code}（${spData.count} 篇）→` : `Filter ${cur.code} (${spData.count} sources) in library →`}</button>
      <button type="button" class="pill-btn" data-jump-matrix="all">${zh ? '对照系统机制矩阵 →' : 'Compare in Mechanism Matrix →'}</button>
    </div>`;

    stage.innerHTML = `
      <div>
        <div class="stage-title-row">
          <span class="badge ${cur.core ? 'sand' : 'blue'} mono">${escapeHtml(cur.code)}</span>
          <h3 class="stage-h3">${escapeHtml(zh ? cur.name_zh : cur.name_en)}</h3>
          <span class="badge mono tabular">${spData.primary_count} ${zh ? '主条目' : 'primary'}${spData.comparison_count ? ` · ${spData.comparison_count} ${zh ? '对照' : 'comparisons'}` : ''}</span>
        </div>
        <div style="font-size:12.5px;font-weight:600;color:var(--aui-sand);margin-bottom:6px;">
          ${escapeHtml(zh ? spData.question_zh : spData.question_en)}
        </div>
        <p class="stage-summary">${escapeHtml(zh ? cur.summary_zh : cur.summary_en)}</p>
        <div class="subsec-stack">${subsecsHtml}</div>
        <div style="margin-bottom:12px;">
          <div style="font-size:11.5px;color:var(--aui-muted);margin-bottom:6px;">${zh ? '代表性系统与基准（点击条目查看文献详情与 BibTeX）：' : 'Representative systems & benchmarks (click entries to inspect record & BibTeX):'}</div>
          <div class="anchor-row">${anchorsHtml}</div>
        </div>
        ${jumpBtn}
      </div>

      <div class="stage-right">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
            <span style="font-size:11px;font-weight:600;color:var(--aui-muted);text-transform:uppercase;letter-spacing:0.04em;">
              ${zh ? '双时间尺度引擎闭环（点击节点切换章节）' : 'Interactive Engine Loop (Click Node)'}
            </span>
            <span class="mono" style="font-size:10.5px;color:var(--aui-sand);">${escapeHtml(cur.code)}</span>
          </div>
          ${loopSvgHtml}
        </div>

        <div>
          <div style="font-size:11px;font-weight:600;color:var(--aui-muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:0.04em;">
            ${zh ? '模块关键机制链路' : 'Section Mechanism Pipeline'}
          </div>
          <div class="pipeline-diagram">${pipeHtml}</div>
        </div>

        <div class="case-callout">
          <strong style="color:var(--aui-ink)">${zh ? '行为探针与审校要点：' : 'Diagnostic Probe Takeaway: '}</strong>
          ${escapeHtml(zh ? cur.probe_zh : cur.probe_en)}
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-snode]').forEach((node) => {
      node.addEventListener('click', () => {
        STATE.activeLayer = node.getAttribute('data-snode');
        renderParadigms();
      });
    });

    stage.querySelectorAll('[data-open-paper]').forEach((btn) => {
      btn.addEventListener('click', () => openPaperModal(btn.getAttribute('data-open-paper')));
    });
    stage.querySelectorAll('[data-filter-part]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.getAttribute('data-filter-part');
        clearFilterState();
        STATE.partFilter = val;
        renderLibrary();
        document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
      });
    });
    stage.querySelectorAll('[data-jump-matrix]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.matrixFilter = cur.id === '06' ? 'loop' : 'all';
        renderSystemMatrix();
        const mEl = document.getElementById('matrix');
        if (mEl) mEl.scrollIntoView({ behavior: 'smooth' });
      });
    });

    const pitfallsGrid = document.getElementById('pitfallsGrid');
    pitfallsGrid.innerHTML = GUARDRAILS.map((pf) => `
      <div class="bento-card">
        <div><span class="badge mono">${escapeHtml(pf.badge)}</span></div>
        <h4>${escapeHtml(zh ? pf.title_zh : pf.title_en)}</h4>
        <p>${escapeHtml(zh ? pf.desc_zh : pf.desc_en)}</p>
      </div>
    `).join('');
  }

  // Render Section 2: Split Comparison (Stage 1 vs Stage 2)
  function renderComparison() {
    const zh = STATE.lang === 'zh';
    const tabsEl = document.getElementById('caseTabs');
    tabsEl.innerHTML = Object.entries(CASES).map(([key, c]) => `
      <button type="button" class="utab ${STATE.activeCase === key ? 'active' : ''}" data-case="${key}">
        ${escapeHtml(zh ? c.tab_zh : c.tab_en)}
      </button>
    `).join('');

    tabsEl.querySelectorAll('[data-case]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.activeCase = btn.getAttribute('data-case');
        renderComparison();
      });
    });

    const cur = CASES[STATE.activeCase];
    document.getElementById('cmpUrl').textContent = cur.url;

    const svgLeft = STATE.activeCase === 'caseA'
      ? `<svg width="100%" height="132" viewBox="0 0 820 132" fill="none">
          <path d="M24 106 H796 M24 26 H796" stroke="rgba(255,255,255,0.06)"/>
          <line x1="70" y1="68" x2="620" y2="68" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="7 5"/>
          <rect x="404" y="18" width="18" height="96" rx="3" fill="rgba(240,68,56,0.22)" stroke="#f04438" stroke-dasharray="4 3"/>
          <circle cx="110" cy="68" r="10" fill="#f59e0b"/>
          <circle cx="570" cy="68" r="10" fill="#f04438" opacity="0.72"/>
          <text x="28" y="44" fill="#ffb35c" font-size="10.5" font-family="monospace">STAGE 1 · PIXELS</text>
          <text x="28" y="98" fill="#ff8a7a" font-size="10.5" font-family="monospace">✗ ghost clips wall</text>
        </svg>`
      : STATE.activeCase === 'caseB'
      ? `<svg width="100%" height="132" viewBox="0 0 820 132" fill="none">
          <path d="M24 106 H796 M24 26 H796" stroke="rgba(255,255,255,0.06)"/>
          <rect x="86" y="54" width="38" height="28" rx="4" fill="#f59e0b"/>
          <line x1="132" y1="68" x2="480" y2="68" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 4"/>
          <circle cx="520" cy="68" r="17" stroke="#f04438" stroke-width="1.8" stroke-dasharray="4 4"/>
          <text x="28" y="40" fill="#ffb35c" font-size="10.5" font-family="monospace">STAGE 1 · KV WINDOW</text>
          <text x="28" y="102" fill="#ff8a7a" font-size="10.5" font-family="monospace">✗ boulder evicted</text>
        </svg>`
      : `<svg width="100%" height="132" viewBox="0 0 820 132" fill="none">
          <path d="M24 106 H796 M24 26 H796" stroke="rgba(255,255,255,0.06)"/>
          <rect x="86" y="46" width="136" height="42" rx="6" stroke="#f59e0b" stroke-width="1.5"/>
          <text x="106" y="71" fill="#ffb35c" font-size="11" font-family="monospace">pull #1</text>
          <line x1="230" y1="67" x2="460" y2="67" stroke="#f04438" stroke-width="2.2"/>
          <rect x="470" y="42" width="220" height="50" rx="6" fill="rgba(240,68,56,0.16)" stroke="#f04438"/>
          <text x="28" y="34" fill="#ffb35c" font-size="10.5" font-family="monospace">STAGE 1 · PROMPT</text>
          <text x="28" y="106" fill="#ff8a7a" font-size="10.5" font-family="monospace">✗ opens early</text>
        </svg>`;

    const svgRight = STATE.activeCase === 'caseA'
      ? `<svg width="100%" height="132" viewBox="0 0 820 132" fill="none">
          <path d="M24 106 H796 M24 26 H796" stroke="rgba(255,255,255,0.06)"/>
          <line x1="70" y1="68" x2="386" y2="68" stroke="#4fc3b4" stroke-width="2.8"/>
          <rect x="404" y="18" width="18" height="96" rx="3" fill="#1e8a4f" stroke="#7dcf9f"/>
          <circle cx="110" cy="68" r="10" fill="#4fb0fe"/>
          <circle cx="386" cy="68" r="10" fill="#7dcf9f"/>
          <text x="792" y="44" text-anchor="end" fill="#d8ceb4" font-size="10.5" font-family="monospace">STAGE 2 · CODE ENGINE</text>
          <text x="792" y="98" text-anchor="end" fill="#7dcf9f" font-size="10.5" font-family="monospace">✓ exact stop · Π(sₜ) crisp</text>
        </svg>`
      : STATE.activeCase === 'caseB'
      ? `<svg width="100%" height="132" viewBox="0 0 820 132" fill="none">
          <path d="M24 106 H796 M24 26 H796" stroke="rgba(255,255,255,0.06)"/>
          <rect x="86" y="54" width="38" height="28" rx="4" fill="#4fb0fe"/>
          <line x1="132" y1="68" x2="494" y2="68" stroke="#4fc3b4" stroke-width="2.6"/>
          <circle cx="520" cy="68" r="17" fill="rgba(30,138,79,0.28)" stroke="#7dcf9f" stroke-width="2.2"/>
          <text x="792" y="40" text-anchor="end" fill="#d8ceb4" font-size="10.5" font-family="monospace">STAGE 2 · OBB LEDGER</text>
          <text x="792" y="102" text-anchor="end" fill="#7dcf9f" font-size="10.5" font-family="monospace">✓ OBB persisted &amp; re-projected</text>
        </svg>`
      : `<svg width="100%" height="132" viewBox="0 0 820 132" fill="none">
          <path d="M24 106 H796 M24 26 H796" stroke="rgba(255,255,255,0.06)"/>
          <rect x="86" y="46" width="136" height="42" rx="6" stroke="#4fb0fe" stroke-width="1.6"/>
          <text x="102" y="71" fill="#64b8ff" font-size="11" font-family="monospace">pulls == 1 &lt; 2</text>
          <line x1="230" y1="67" x2="460" y2="67" stroke="#4fc3b4" stroke-width="2.2"/>
          <rect x="470" y="42" width="206" height="50" rx="6" fill="rgba(30,138,79,0.20)" stroke="#7dcf9f"/>
          <text x="488" y="71" fill="#7dcf9f" font-size="11" font-family="monospace">✓ locked</text>
          <text x="792" y="34" text-anchor="end" fill="#d8ceb4" font-size="10.5" font-family="monospace">STAGE 2 · RULE PATCH</text>
          <text x="792" y="106" text-anchor="end" fill="#7dcf9f" font-size="10.5" font-family="monospace">✓ 2-pull gate enforced</text>
        </svg>`;

    document.getElementById('splitLeftContent').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:flex-start;gap:8px;">
        <span class="badge amber">${escapeHtml(zh ? cur.left_status_zh : cur.left_status_en)}</span>
      </div>
      <div class="split-scene-viz">${svgLeft}</div>
    `;

    document.getElementById('splitRightContent').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:flex-end;gap:8px;">
        <span class="badge green">${escapeHtml(zh ? cur.right_status_zh : cur.right_status_en)}</span>
      </div>
      <div class="split-scene-viz" style="border-color:var(--aui-sand-border);">${svgRight}</div>
    `;

    const deckEl = document.getElementById('splitDeckGrid');
    if (deckEl) {
      deckEl.innerHTML = `
        <div class="split-deck-col">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong>${escapeHtml(zh ? cur.left_title_zh : cur.left_title_en)}</strong>
            <span class="badge amber">${escapeHtml(zh ? cur.left_status_zh : cur.left_status_en)}</span>
          </div>
          <p style="margin:0;font-size:12.5px;line-height:1.55;color:var(--aui-secondary);">
            ${escapeHtml(zh ? cur.left_desc_zh : cur.left_desc_en)}
          </p>
          <pre class="sim-code" style="margin:0;padding:9px 12px;font-size:11px;line-height:1.45;">${escapeHtml(cur.left_code)}</pre>
        </div>
        <div class="split-deck-col">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <strong style="color:var(--aui-sand)">${escapeHtml(zh ? cur.right_title_zh : cur.right_title_en)}</strong>
            <span class="badge green">${escapeHtml(zh ? cur.right_status_zh : cur.right_status_en)}</span>
          </div>
          <p style="margin:0;font-size:12.5px;line-height:1.55;color:var(--aui-secondary);">
            ${escapeHtml(zh ? cur.right_desc_zh : cur.right_desc_en)}
          </p>
          <pre class="sim-code" style="margin:0;padding:9px 12px;font-size:11px;line-height:1.45;border-color:var(--aui-sand-border);">${escapeHtml(cur.right_code)}</pre>
        </div>
      `;
    }
  }

  // Render Section 3: 3-Family Showcase + 4 Peripheral Library Groups
  function renderFamilies() {
    const zh = STATE.lang === 'zh';
    const meta = {
      worldcoder: {
        num: '01',
        paradigm: 'Sec 4 · State-Only Dynamics',
        badgeClass: 'blue',
        diagram: `
          <div class="flank-code" style="font-size:10.5px;">
            <i>s</i><sub>t+1</sub>, <i>r</i><sub>t</sub> = prog.step(<i>s</i><sub>t</sub>, <i>a</i><sub>t</sub>)<br>
            <span style="color:var(--aui-muted)"># Program induction, planning &amp; repair · Symbolic state</span>
          </div>`,
        anchors: ['WorldCoder', 'GIF-MCTS', 'PoE-World', 'Twin', 'OneLife'],
      },
      code_as_world: {
        num: '02',
        paradigm: 'Sec 3–6 · Proxy + Neural Render',
        badgeClass: 'sand',
        diagram: `
          <div class="flank-code" style="font-size:10.5px;">
            <i>s</i><sub>t+1</sub> = engine.step(<i>s</i><sub>t</sub>, <i>a</i><sub>t</sub>)<br>
            <i>o</i><sub>t+1</sub> = <i>R</i><sub>&theta;</sub>(&Pi;(<i>s</i><sub>t+1</sub>, <i>v</i><sub>t</sub>), mem)
          </div>`,
        anchors: ['CWM', 'PWM', 'State World Models', 'Oneira', 'Matrix-Game 4.0'],
      },
      vibeworlding: {
        num: '03',
        paradigm: 'Sec 3–4 · Full 3D Scene Code',
        badgeClass: 'teal',
        diagram: `
          <div class="flank-code" style="font-size:10.5px;">
            scene = agent.build_3d(spec, assets)<br>
            <span style="color:var(--aui-muted)"># Blender / USD / MuJoCo / Unreal execution</span>
          </div>`,
        anchors: ['VibeWorlding', 'WorldClaw', 'USDCraft', 'SceneRig', 'MeshAxiom'],
      },
    };

    const grid = document.getElementById('familyGrid');
    grid.innerHTML = (DATA.sections || []).map((sec) => {
      const m = meta[sec.id];
      return `
        <article class="family-card">
          <div class="family-preview">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span class="badge ${m.badgeClass} mono">${m.num} · ${escapeHtml(m.paradigm)}</span>
              <span class="badge mono tabular">${sec.count} ${zh ? '篇' : 'sources'}</span>
            </div>
            ${m.diagram}
            <div class="tag-list">
              ${m.anchors.map((a) => `<span class="tag-chip">${escapeHtml(a)}</span>`).join('')}
            </div>
          </div>
          <div class="family-body">
            <h3>${escapeHtml(zh ? sec.title_zh : sec.title_en)}</h3>
            <p>${escapeHtml(zh ? sec.description_zh : sec.description_en)}</p>
            <div class="family-footer">
              <span style="font-size:11.5px;color:var(--aui-muted)">${zh ? '主库代码承载分面' : 'Primary code-substrate facet'}</span>
              <button type="button" class="pill-btn" data-jump-section="${sec.id}">${zh ? '浏览该类 →' : 'Filter family →'}</button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    const others = [
      {
        key: 'gui',
        badge: 'Group · GUI',
        count: DATA.group_counts.gui || 26,
        title_en: 'GUI & Software World Models',
        title_zh: 'GUI 与软件交互世界模型',
        desc_en: 'Screen, web, and renderable HTML/DOM state predictors (Web World Models, Code2World, gWorld) plus synthesized tool sandboxes.',
        desc_zh: '网页、桌面与可渲染 HTML/DOM 状态预测（如 Web World Models、Code2World、gWorld）及合成软件交互沙箱。',
      },
      {
        key: 'benchmark',
        badge: 'Group · Benchmarks',
        count: DATA.group_counts.benchmark || 91,
        title_en: 'Benchmarks & Behavioral Probes',
        title_zh: '评测基准与行为探针（Sec 7）',
        desc_en: 'Dedicated evaluation suites across B1–B4: executable 3D worlds (ExeWorldBench), proxy-to-video (WorldDraft), and causal persistence (GameLogicBench, WRBench).',
        desc_zh: '覆盖 B1–B4 四级评测基准与探针：可执行 3D 构建、结构到视频保真度及状态持久性与反事实动力学诊断。',
      },
      {
        key: 'comparator',
        badge: 'Group · Comparators',
        count: DATA.group_counts.comparator || 120,
        title_en: 'Stage 1 & Stage 3 Comparators',
        title_zh: 'Stage 1 / Stage 3 跨阶段对照',
        desc_en: 'End-to-end video world models (Sora, Genie, GameNGen, WorldMem) and native 3D/4D + learned-dynamics systems (Marble, PlayGen2, MASS, UniState).',
        desc_zh: '收录端到端视频世界模型（Sora、Genie、GameNGen、WorldMem）与原生空间/神经动力学代表工作（Marble、PlayGen2、MASS、UniState）。',
      },
      {
        key: 'survey',
        badge: 'Related Surveys',
        count: DATA.group_counts.survey || 24,
        title_en: 'Adjacent Surveys & Scope Contrasts',
        title_zh: '相邻综述与边界说明',
        desc_en: `${DATA.group_counts.survey || 24} adjacent surveys on video world models, 3D scene generation, game AI, and LLM planning—each paired with an explicit scope contrast.`,
        desc_zh: `收录 ${DATA.group_counts.survey || 24} 篇围绕视频世界模型、三维场景生成、游戏 AI 与规划形式化的相邻综述，逐篇附有边界差异说明。`,
      },
    ];

    const otherGrid = document.getElementById('otherGroupsGrid');
    otherGrid.innerHTML = others.map((o) => `
      <div class="bento-card">
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span class="badge mono">${escapeHtml(o.badge)}</span>
          <span class="badge mono tabular">${o.count}</span>
        </div>
        <h4>${escapeHtml(zh ? o.title_zh : o.title_en)}</h4>
        <p style="flex:1;">${escapeHtml(zh ? o.desc_zh : o.desc_en)}</p>
        <div>
          <button type="button" class="pill-btn" data-jump-section="${o.key}">${zh ? '筛选查看 →' : 'View records →'}</button>
        </div>
      </div>
    `).join('');

    document.querySelectorAll('[data-jump-section]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetSec = btn.getAttribute('data-jump-section');
        clearFilterState();
        STATE.sectionFilter = targetSec;
        renderLibrary();
        document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
      });
    });

    const surgeEl = document.getElementById('surveySurgeCard');
    if (surgeEl && Array.isArray(DATA.monthly_series) && DATA.monthly_series.length) {
      const series = DATA.monthly_series;
      const maxTot = Math.max(1, ...series.map((m) => m.total || 0));
      const startYear = series[0].ym.slice(0, 4);
      const endYear = series[series.length - 1].ym.slice(0, 4);
      const monthNamesEn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const recentActive = series.filter((m) => (m.total || 0) > 0).slice(-3);
      const recentEn = recentActive
        .map((m) => `${monthNamesEn[Number(m.ym.slice(5, 7)) - 1] || m.ym.slice(5, 7)} ${m.ym.slice(0, 4)}: ${m.total}`)
        .join(' · ');
      const recentZh = recentActive
        .map((m) => `${m.ym.slice(0, 4)} 年 ${Number(m.ym.slice(5, 7))} 月 ${m.total} 篇`)
        .join(' · ');
      const bars = series.map((m) => {
        const shortYm = `'${m.ym.slice(2, 4)}.${m.ym.slice(5)}`;
        const stackPx = m.total > 0 ? Math.max(5, Math.round((m.total / maxTot) * 84)) : 2;
        const segs = ['02', '03', '04', '05', '06', '07'].map((pid) => {
          const c = (m.by_part && m.by_part[pid]) || 0;
          if (!c || !m.total) return '';
          const h = Math.max(2, Math.round((c / m.total) * stackPx));
          return `<span class="ss-seg-${pid}" style="height:${h}px;width:100%;display:block;"></span>`;
        }).join('');
        return `
          <button type="button" class="ss-col" data-surge-ym="${escapeHtml(m.ym)}" title="${escapeHtml(m.ym)}: ${m.total} ${zh ? '篇文献' : 'sources'}">
            <span class="ss-cnt">${m.total || ''}</span>
            <span class="ss-stack" style="height:${stackPx}px;${m.total === 0 ? 'background:var(--aui-border);' : ''}">${segs}</span>
            <span class="ss-lbl">${escapeHtml(shortYm)}</span>
          </button>
        `;
      }).join('');

      surgeEl.innerHTML = `
        <div class="survey-surge-head">
          <div>
            <strong style="font-size:14px;">${zh ? `${startYear}–${endYear} 月度文献激增趋势（点击柱条按月份筛选）` : `${startYear}–${endYear} Monthly Publication Surge (Click any month to filter)`}</strong>
            <div style="font-size:12px;color:var(--aui-muted);margin-top:2px;">
              ${zh ? `近期爆发趋势（${recentZh}），截止 ${escapeHtml(DATA.literature_cutoff || '')}；色块对应 Sec 2–7 主归属模块。` : `Recent surge (${recentEn}; cutoff ${escapeHtml(DATA.literature_cutoff || '')}), stacked by primary Sec 2–7 part.`}
            </div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:10.5px;color:var(--aui-muted);" class="mono">
            <span><i class="ss-seg-03" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;"></i>Sec 3</span>
            <span><i class="ss-seg-04" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;"></i>Sec 4</span>
            <span><i class="ss-seg-05" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;"></i>Sec 5</span>
            <span><i class="ss-seg-06" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;"></i>Sec 6</span>
            <span><i class="ss-seg-07" style="display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;"></i>Sec 7</span>
          </div>
        </div>
        <div class="survey-surge-bars" style="--surge-cols:${series.length};">${bars}</div>
      `;

      surgeEl.querySelectorAll('[data-surge-ym]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ym = btn.getAttribute('data-surge-ym');
          clearFilterState();
          STATE.search = ym;
          const s1 = document.getElementById('searchInput');
          const s2 = document.getElementById('masterSearchInput');
          if (s1) s1.value = ym;
          if (s2) s2.value = ym;
          renderLibrary();
          document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }
  }

  // Render Section 4: Conditioning Interfaces, B1–B4 Evaluation Hierarchy, 10-Chapter Blueprint
  function renderFrameworkSection() {
    const zh = STATE.lang === 'zh';
    const tabs = [
      { id: 'obs', en: 'Sec 5–6 Conditioning & Writeback Regimes', zh: 'Sec 5–6 渲染条件接口与回写门控' },
      { id: 'eval', en: 'Sec 7 Evidence Channels, B1–B4 & 6-Item Protocol', zh: 'Sec 7 三类证据通道、B1–B4 与六项汇报协议' },
      { id: 'outline', en: '10-Chapter Manuscript Blueprint (§1–§10)', zh: '综述十章全文蓝图（§1–§10）' },
    ];
    const tabsEl = document.getElementById('frameworkTabs');
    tabsEl.innerHTML = tabs.map((tab) => `
      <button type="button" class="utab ${STATE.activeFrameworkTab === tab.id ? 'active' : ''}" data-ftab="${tab.id}">
        ${escapeHtml(zh ? tab.zh : tab.en)}
      </button>
    `).join('');

    tabsEl.querySelectorAll('[data-ftab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        STATE.activeFrameworkTab = btn.getAttribute('data-ftab');
        renderFrameworkSection();
      });
    });

    const stage = document.getElementById('frameworkStage');
    if (STATE.activeFrameworkTab === 'obs') {
      const rowsHtml = OBS_REGIMES.map((reg) => {
        const header = `<tr class="group-row"><td colspan="5">${escapeHtml(zh ? reg.group_zh : reg.group_en)}</td></tr>`;
        const body = reg.rows.map((r) => {
          const nameCell = r.id && PAPERS_BY_ID[r.id]
            ? `<button type="button" class="anchor-chip clickable" data-open-paper="${escapeHtml(r.id)}"><strong>${escapeHtml(r.method)}</strong> ↗</button>`
            : `<strong>${escapeHtml(r.method)}</strong>`;
          return `
            <tr>
              <td>${nameCell}</td>
              <td>${escapeHtml(r.upstream)}</td>
              <td class="mono" style="font-size:11.5px;">${escapeHtml(r.cond)}</td>
              <td>${escapeHtml(r.role)}</td>
              <td><span class="badge ${/writeback|registration|gate|edits|bake/i.test(r.fb) ? 'sand' : ''}">${escapeHtml(r.fb)}</span></td>
            </tr>
          `;
        }).join('');
        return header + body;
      }).join('');

      stage.innerHTML = `
        <div class="table-wrap">
          <table class="aui-table">
            <thead>
              <tr>
                <th>${zh ? '代表系统' : 'System'}</th>
                <th>${zh ? '上游状态载体（Sec 3–4）' : 'Upstream State (Sec 3–4)'}</th>
                <th>${zh ? '条件投影接口 Π(s̃ₜ₊₁, vₜ₊₁)' : 'Condition Interface Π(s̃ₜ₊₁, vₜ₊₁)'}</th>
                <th>${zh ? '生成式渲染职责 R_θ' : 'Generator Role R_θ'}</th>
                <th>${zh ? '闭环与回写机制（Sec 6）' : 'Loop & Feedback (Sec 6)'}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
      `;
      stage.querySelectorAll('[data-open-paper]').forEach((btn) => {
        btn.addEventListener('click', () => openPaperModal(btn.getAttribute('data-open-paper')));
      });
    } else if (STATE.activeFrameworkTab === 'eval') {
      const cardsHtml = EVAL_TIERS.map((et) => `
        <div class="bento-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
            <span class="badge ${et.badgeClass} mono">${et.tier}</span>
            <span class="badge mono tabular">${et.count} ${zh ? '篇基准' : 'benchmarks'}</span>
          </div>
          <h4>${escapeHtml(zh ? et.title_zh : et.title_en)}</h4>
          <p style="flex:1;">${escapeHtml(zh ? et.desc_zh : et.desc_en)}</p>
          <div>
            <button type="button" class="pill-btn" data-jump-etier="${et.tier}">
              ${zh ? `筛选 ${et.tier} (${et.count}) →` : `Filter ${et.tier} (${et.count}) →`}
            </button>
          </div>
        </div>
      `).join('');

      const rowsHtml = EVAL_OBLIGATIONS.map((ob) => `
        <tr>
          <td><strong>${escapeHtml(zh ? ob.name_zh : ob.name_en)}</strong></td>
          <td>${escapeHtml(zh ? ob.proves_zh : ob.proves_en)}</td>
          <td style="color:var(--aui-muted)">${escapeHtml(zh ? ob.not_zh : ob.not_en)}</td>
          <td>
            <button type="button" class="pill-btn" data-jump-etier="${ob.tier}">
              ${zh ? `${ob.tier} 基准 →` : `${ob.tier} Benches →`}
            </button>
          </td>
        </tr>
      `).join('');

      const checklistRowsHtml = REPORTING_CHECKLIST.map((item) => `
        <tr>
          <td><span class="badge mono">${item.num}</span> <strong>${escapeHtml(zh ? item.axis_zh : item.axis_en)}</strong></td>
          <td class="mono" style="font-size:11.5px;">${escapeHtml(item.scope)}</td>
          <td>${escapeHtml(zh ? item.req_zh : item.req_en)}</td>
        </tr>
      `).join('');

      stage.innerHTML = `
        <div class="bento-4">${cardsHtml}</div>
        <div class="table-wrap">
          <table class="aui-table">
            <thead>
              <tr>
                <th>${zh ? '证据义务（Obligation）' : 'Evidence Obligation'}</th>
                <th>${zh ? '核心检验问题与所需证据' : 'Question & Required Evidence'}</th>
                <th>${zh ? '该指标不能证明什么（防止过度外推）' : 'What It Does NOT Establish'}</th>
                <th>${zh ? '检索基准' : 'Explore'}</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div style="margin-top:26px;">
          <h3 style="margin:0 0 12px;font-size:15px;font-weight:600;color:var(--aui-ink);">${zh ? 'Table 10 · 跨阶段可复现评测六项最小汇报清单（Sec 7.3）' : 'Table 10 · 6-Item Minimal Cross-Stage Reporting Checklist (Sec 7.3)'}</h3>
          <div class="table-wrap">
            <table class="aui-table">
              <thead>
                <tr>
                  <th>${zh ? '汇报维度' : 'Reporting Axis'}</th>
                  <th>${zh ? '契约范围' : 'Contract Scope'}</th>
                  <th>${zh ? '最小必需披露项' : 'Minimal Disclosure per (System, Task, Operating Point)'}</th>
                </tr>
              </thead>
              <tbody>${checklistRowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;
      stage.querySelectorAll('[data-jump-etier]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetTier = btn.getAttribute('data-jump-etier');
          clearFilterState();
          STATE.partFilter = '07';
          STATE.evalTierFilter = targetTier;
          renderLibrary();
          document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
        });
      });
    } else {
      stage.innerHTML = `
        <div class="accordion">
          ${CHAPTERS.map((ch, idx) => {
            const open = STATE.openChapter === idx;
            return `
              <div class="acc-item">
                <button type="button" class="acc-trigger" data-ch="${idx}" aria-expanded="${open}">
                  <span><span class="mono" style="color:var(--aui-sand);margin-right:8px;">§${ch.num}</span>${escapeHtml(zh ? ch.zh : ch.en)}</span>
                  <span class="mono" style="color:var(--aui-muted)">${open ? '−' : '+'}</span>
                </button>
                ${open ? `<div class="acc-panel">${escapeHtml(zh ? ch.desc_zh : ch.desc_en)}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;
      stage.querySelectorAll('[data-ch]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-ch'));
          STATE.openChapter = STATE.openChapter === idx ? -1 : idx;
          renderFrameworkSection();
        });
      });
    }
  }

  // Render Section 4.5: Code World Model & Cross-Stage Mechanism Matrix
  function renderSystemMatrix() {
    const pillsEl = document.getElementById('matrixPills');
    const theadEl = document.getElementById('matrixThead');
    const tbodyEl = document.getElementById('matrixTbody');
    const cntEl = document.getElementById('matrixCounter');
    if (!pillsEl || !theadEl || !tbodyEl) return;

    const zh = STATE.lang === 'zh';
    const counts = { all: SYSTEM_MATRIX.length, audited: 0, loop: 0, rt: 0, 'Stage 2': 0, 'Stage 3': 0, 'Stage 1': 0 };
    SYSTEM_MATRIX.forEach((s) => {
      counts[s.stage] = (counts[s.stage] || 0) + 1;
      if (s.audited) counts.audited += 1;
      if (s.closed_loop) counts.loop += 1;
      if (s.realtime) counts.rt += 1;
    });

    const pillDefs = [
      { id: 'all', label: zh ? '全部代表系统' : 'All Systems', cnt: counts.all },
      { id: 'audited', label: zh ? '机制矩阵深读样例' : 'Audited Core', cnt: counts.audited },
      { id: 'Stage 2', label: zh ? 'Stage 2 · 代码世界模型' : 'Stage 2 · Code WM', cnt: counts['Stage 2'] || 0 },
      { id: 'Stage 3', label: zh ? 'Stage 3 · 3D/4D 与神经协同' : 'Stage 3 · 3D/4D + Neural', cnt: counts['Stage 3'] || 0 },
      { id: 'Stage 1', label: zh ? 'Stage 1 · 视频模型对照' : 'Stage 1 · Video / Ref', cnt: counts['Stage 1'] || 0 },
      { id: 'loop', label: zh ? 'Sec 6 · 闭环回写/编辑' : 'Sec 6 · Closed-Loop', cnt: counts.loop },
      { id: 'rt', label: zh ? '⚡ 实时 / 流式' : '⚡ Real-Time / Stream', cnt: counts.rt },
    ];

    pillsEl.innerHTML = pillDefs.map((p) => `
      <button type="button" class="mpill ${STATE.matrixFilter === p.id ? 'active' : ''}" data-mfilter="${escapeHtml(p.id)}">
        <span>${escapeHtml(p.label)}</span>
        <span class="mpill-cnt">${p.cnt}</span>
      </button>
    `).join('');

    pillsEl.querySelectorAll('[data-mfilter]').forEach((b) => {
      b.addEventListener('click', () => {
        STATE.matrixFilter = b.getAttribute('data-mfilter');
        renderSystemMatrix();
      });
    });

    theadEl.innerHTML = `
      <tr>
        <th>${zh ? '代表系统' : 'System'}</th>
        <th>${zh ? '阶段 / 模块' : 'Stage & Parts'}</th>
        <th>${zh ? 'Sec 3 · 持久状态载体' : 'Sec 3 · Persistent State'}</th>
        <th>${zh ? 'Sec 4 · 程序获取与执行' : 'Sec 4 · Dynamics & Control'}</th>
        <th>${zh ? 'Sec 5 · 神经渲染条件' : 'Sec 5 · Rendering Interface'}</th>
        <th>${zh ? 'Sec 6 · 闭环回写与编辑' : 'Sec 6 · Loop & Writeback'}</th>
        <th>${zh ? '运行模式' : 'Runtime Mode'}</th>
      </tr>
    `;

    const mq = STATE.matrixQuery.trim().toLowerCase();
    const rows = SYSTEM_MATRIX.filter((s) => {
      if (STATE.matrixFilter === 'audited') {
        if (!s.audited) return false;
      } else if (STATE.matrixFilter === 'loop') {
        if (!s.closed_loop) return false;
      } else if (STATE.matrixFilter === 'rt') {
        if (!s.realtime) return false;
      } else if (STATE.matrixFilter !== 'all' && s.stage !== STATE.matrixFilter) {
        return false;
      }
      if (mq) {
        const pRec = PAPERS_BY_ID[s.id];
        const hay = [
          s.name, s.id, s.stage, s.parts, s.executor_en, s.executor_zh,
          s.state_en, s.state_zh, s.cond_en, s.cond_zh, s.fb_en, s.fb_zh, s.speed,
          pRec ? `${pRec.title} ${pRec.authors.join(' ')} ${pRec.tags.join(' ')}` : '',
        ].join(' ').toLowerCase();
        if (!hay.includes(mq)) return false;
      }
      return true;
    });

    if (cntEl) {
      cntEl.textContent = `${rows.length} / ${SYSTEM_MATRIX.length}`;
    }

    if (!rows.length) {
      tbodyEl.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center;padding:24px;color:var(--aui-muted);">
            ${zh ? '无匹配系统，请清空矩阵检索词或切换上方筛选标签。' : 'No matching systems in matrix. Try clearing the matrix filter.'}
          </td>
        </tr>
      `;
      return;
    }

    const stageBadgeClass = (st) => {
      if (st === 'Stage 2') return 'sand';
      if (st === 'Stage 3') return 'teal';
      if (st === 'Stage 1') return 'blue';
      return '';
    };

    tbodyEl.innerHTML = rows.map((s) => {
      const hasRec = Boolean(PAPERS_BY_ID[s.id]);
      const auditMark = s.audited ? `<span class="badge sand mono" style="height:17px;font-size:10px;margin-left:4px;">FT</span>` : '';
      const sysCell = hasRec
        ? `<button type="button" class="matrix-sys-btn" data-open-paper="${escapeHtml(s.id)}"><span>${escapeHtml(s.name)}</span><span style="font-size:10.5px;opacity:0.55;">↗</span></button>${auditMark}`
        : `<strong>${escapeHtml(s.name)}</strong>${auditMark}`;
      return `
        <tr class="${s.audited ? 'is-audited-row' : ''}">
          <td style="white-space:nowrap;">${sysCell}</td>
          <td style="white-space:nowrap;">
            <span class="badge ${stageBadgeClass(s.stage)} mono">${escapeHtml(s.stage)}</span>
            <span class="mono" style="font-size:10.5px;color:var(--aui-muted);margin-left:4px;">${escapeHtml(s.parts)}</span>
          </td>
          <td>${escapeHtml(zh ? s.state_zh : s.state_en)}</td>
          <td>${escapeHtml(zh ? s.executor_zh : s.executor_en)}</td>
          <td class="mono" style="font-size:11.5px;">${escapeHtml(zh ? s.cond_zh : s.cond_en)}</td>
          <td>${escapeHtml(zh ? s.fb_zh : s.fb_en)}</td>
          <td><span class="rt-chip ${s.realtime ? 'is-rt' : ''}">${escapeHtml(s.speed)}</span></td>
        </tr>
      `;
    }).join('');

    tbodyEl.querySelectorAll('[data-open-paper]').forEach((b) => {
      b.addEventListener('click', () => openPaperModal(b.getAttribute('data-open-paper')));
    });
  }

  // Filter & Sort Papers
  function getActivePool() {
    return STATE.corpusScope === 'organized' ? ORGANIZED_PAPERS : ALL_PAPERS;
  }

  function filterPaperPool(pool) {
    const q = STATE.search.trim().toLowerCase();
    return pool.filter((p) => {
      if (STATE.partFilter !== 'all') {
        if (!Array.isArray(p.repo_secs) || !p.repo_secs.includes(STATE.partFilter)) return false;
      }
      if (STATE.evalTierFilter !== 'all') {
        if (p.eval_tier !== STATE.evalTierFilter) return false;
      }
      if (STATE.stageFilter !== 'all') {
        if (p.stage !== STATE.stageFilter) return false;
      }
      if (STATE.sectionFilter !== 'all') {
        if (['worldcoder', 'code_as_world', 'vibeworlding'].includes(STATE.sectionFilter)) {
          if (p.section !== STATE.sectionFilter) return false;
        } else if (p.unassigned_group !== STATE.sectionFilter) {
          return false;
        }
      }
      if (STATE.sectionFilter === 'benchmark' && STATE.benchmarkSubFilter !== 'all') {
        if (p.benchmark_target !== STATE.benchmarkSubFilter) return false;
      }
      if (STATE.roleFilter !== 'all') {
        if (STATE.roleFilter === 'both') {
          if (!(p.code_roles.includes('transition') && p.code_roles.includes('observation'))) return false;
        } else if (!p.code_roles.includes(STATE.roleFilter)) {
          return false;
        }
      }
      if (STATE.depthFilter !== 'all' && p.review_badge !== STATE.depthFilter) {
        return false;
      }
      if (STATE.yearFilter !== 'all') {
        if (STATE.yearFilter === 'le2024') {
          if (p.year > 2024) return false;
        } else if (String(p.year) !== STATE.yearFilter) {
          return false;
        }
      }
      if (q) {
        const hay = [
          p.title,
          p.alias || '',
          p.id,
          p.citation_key || '',
          p.date_sort || '',
          p.date_display || '',
          p.authors.join(' '),
          p.tags.join(' '),
          p.stage || '',
          (p.repo_secs || []).map((s) => `sec ${Number(s)} sec${s}`).join(' '),
          (p.repo_subsecs || []).join(' '),
          p.eval_tier || '',
          p.summary_en,
          p.summary_zh,
          p.feedback_regime || '',
        ].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function getFilteredPapers() {
    const list = filterPaperPool(getActivePool());
    if (STATE.sort === 'oldest') {
      list.sort((a, b) => a.date_sort.localeCompare(b.date_sort) || a.id.localeCompare(b.id));
    } else if (STATE.sort === 'title') {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else {
      list.sort((a, b) => b.date_sort.localeCompare(a.date_sort) || b.id.localeCompare(a.id));
    }
    return list;
  }

  function familyLabel(p) {
    const zh = STATE.lang === 'zh';
    if (p.section === 'worldcoder') return zh ? '01 · 程序化动力学' : '01 · WorldCoder-type';
    if (p.section === 'code_as_world') return zh ? '02 · 白模 + 神经渲染' : '02 · Code-as-World';
    if (p.section === 'vibeworlding') return zh ? '03 · 3D 世界构建' : '03 · VibeWorlding';
    if (p.unassigned_group === 'gui') return zh ? '其他 · GUI 世界模型' : 'Group · GUI';
    if (p.unassigned_group === 'benchmark') return zh ? `基准 · ${p.eval_tier || p.benchmark_target || 'Eval'}` : `Benchmark · ${p.eval_tier || p.benchmark_target || 'Eval'}`;
    if (p.unassigned_group === 'comparator') return zh ? `对照 · ${p.stage}` : `Comparator · ${p.stage}`;
    if (p.unassigned_group === 'survey') return zh ? '相邻综述' : 'Related Survey';
    return 'Library';
  }

  function familyBadgeClass(p) {
    if (p.section === 'worldcoder') return 'blue';
    if (p.section === 'code_as_world') return 'sand';
    if (p.section === 'vibeworlding') return 'teal';
    if (p.unassigned_group === 'benchmark') return 'amber';
    if (p.unassigned_group === 'gui') return 'purple';
    if (p.unassigned_group === 'comparator') {
      return p.stage === 'Stage 3' ? 'teal' : 'blue';
    }
    return '';
  }

  function partsBadgeText(p) {
    if (p.repo_secs && p.repo_secs.length) {
      return p.repo_secs.map((s) => `Sec ${Number(s)}`).join(' · ');
    }
    return STATE.lang === 'zh' ? '扩展主库' : 'Ext. Library';
  }

  // Render Sidebar + Quick Sec 2–7 Bar + Paper List
  function renderLibrary() {
    const zh = STATE.lang === 'zh';
    const scopeCoreBtn = document.getElementById('scopeCoreBtn');
    const scopeAllBtn = document.getElementById('scopeAllBtn');
    if (scopeCoreBtn && scopeAllBtn) {
      scopeCoreBtn.classList.toggle('active', STATE.corpusScope === 'all');
      scopeAllBtn.classList.toggle('active', STATE.corpusScope === 'organized');
    }

    const searchEl = document.getElementById('searchInput');
    if (searchEl && searchEl.value !== STATE.search) searchEl.value = STATE.search;
    const masterSearchEl = document.getElementById('masterSearchInput');
    if (masterSearchEl && masterSearchEl.value !== STATE.search) masterSearchEl.value = STATE.search;

    const stageCounts = {};
    ALL_PAPERS.forEach((p) => {
      stageCounts[p.stage] = (stageCounts[p.stage] || 0) + 1;
    });

    const quickBar = document.getElementById('quickParadigmBar');
    if (quickBar) {
      const isCleanFilters = STATE.partFilter === 'all' && STATE.evalTierFilter === 'all' && STATE.stageFilter === 'all' && STATE.sectionFilter === 'all' && STATE.roleFilter === 'all' && STATE.depthFilter === 'all' && STATE.yearFilter === 'all';
      const quickDefs = [
        { id: 'scope:all', label: zh ? '全量文献库' : 'Full Library', cnt: TOTAL_SOURCES, active: STATE.corpusScope === 'all' && isCleanFilters },
        { id: 'scope:organized', label: zh ? 'Sec 2–7 归档' : 'Sec 2–7 Core', cnt: ORGANIZED_COUNT, active: STATE.corpusScope === 'organized' && isCleanFilters },
        { id: 'part:02', label: zh ? 'Sec 2 · 基础演化' : 'Sec 2 · Foundations', cnt: PART_COUNTS['02'] || 50, active: STATE.partFilter === '02' },
        { id: 'part:03', label: zh ? 'Sec 3 · 状态载体' : 'Sec 3 · World State', cnt: PART_COUNTS['03'] || 63, active: STATE.partFilter === '03' },
        { id: 'part:04', label: zh ? 'Sec 4 · 动力学控制' : 'Sec 4 · Dynamics', cnt: PART_COUNTS['04'] || 77, active: STATE.partFilter === '04' },
        { id: 'part:05', label: zh ? 'Sec 5 · 神经渲染' : 'Sec 5 · Rendering', cnt: PART_COUNTS['05'] || 89, active: STATE.partFilter === '05' },
        { id: 'part:06', label: zh ? 'Sec 6 · 闭环回写' : 'Sec 6 · Loop', cnt: PART_COUNTS['06'] || 59, active: STATE.partFilter === '06' },
        { id: 'part:07', label: zh ? 'Sec 7 · 评测 B1–B4' : 'Sec 7 · Eval B1–B4', cnt: SEC7_COUNT, active: STATE.partFilter === '07' },
        { id: 'stage:Stage 2', label: 'Stage 2', cnt: stageCounts['Stage 2'] || 0, active: STATE.stageFilter === 'Stage 2' },
        { id: 'stage:Stage 3', label: 'Stage 3', cnt: stageCounts['Stage 3'] || 0, active: STATE.stageFilter === 'Stage 3' },
        { id: 'stage:Stage 1', label: 'Stage 1', cnt: stageCounts['Stage 1'] || 0, active: STATE.stageFilter === 'Stage 1' },
      ];
      quickBar.innerHTML = quickDefs.map((q) => `
        <button type="button" class="mpill ${q.active ? 'active' : ''}" data-qpar="${escapeHtml(q.id)}">
          <span>${escapeHtml(q.label)}</span>
          <span class="mpill-cnt">${q.cnt}</span>
        </button>
      `).join('');

      quickBar.querySelectorAll('[data-qpar]').forEach((b) => {
        b.addEventListener('click', () => {
          const val = b.getAttribute('data-qpar');
          const keepSearch = STATE.search;
          clearFilterState();
          STATE.search = keepSearch;
          if (searchEl) searchEl.value = keepSearch;
          if (masterSearchEl) masterSearchEl.value = keepSearch;
          if (val === 'scope:all') {
            STATE.corpusScope = 'all';
          } else if (val === 'scope:organized') {
            STATE.corpusScope = 'organized';
          } else if (val.startsWith('part:')) {
            STATE.partFilter = val.slice(5);
          } else if (val.startsWith('stage:')) {
            STATE.stageFilter = val.slice(6);
          }
          renderLibrary();
        });
      });
    }

    // Sidebar Group 1: Sec 2–7 Repository Parts + B1–B4 + Stage 1–3
    const partOptions = [
      { id: 'all', label: zh ? '全部模块范围' : 'All library parts', count: STATE.corpusScope === 'organized' ? ORGANIZED_COUNT : TOTAL_SOURCES },
      { id: '02', label: zh ? 'Sec 2 · 基础与范式演化' : 'Sec 2 · Foundations & Evolution', count: PART_COUNTS['02'] || 50 },
      { id: '03', label: zh ? 'Sec 3 · 世界状态载体' : 'Sec 3 · World State Substrates', count: PART_COUNTS['03'] || 63 },
      { id: '04', label: zh ? 'Sec 4 · 世界动力学与控制' : 'Sec 4 · Dynamics & Control', count: PART_COUNTS['04'] || 77 },
      { id: '05', label: zh ? 'Sec 5 · 生成式神经渲染' : 'Sec 5 · Generative Rendering', count: PART_COUNTS['05'] || 89 },
      { id: '06', label: zh ? 'Sec 6 · 闭环反馈与编辑' : 'Sec 6 · Closing the Loop', count: PART_COUNTS['06'] || 59 },
      { id: '07', label: zh ? 'Sec 7 · 评测体系 B1–B4' : 'Sec 7 · Evaluation (B1–B4)', count: SEC7_COUNT },
    ];

    let tierSubHtml = '';
    if (STATE.partFilter === '07' || STATE.evalTierFilter !== 'all') {
      const tSubs = [
        ['all', zh ? '全部 B1–B4 层级' : 'All B1–B4 tiers'],
        ['B1', `→ B1 · 3D/Code Exec (${B1_COUNT})`],
        ['B2', `→ B2 · Proxy→Video (${B2_COUNT})`],
        ['B3', `→ B3 · Persistence & Causal (${B3_COUNT})`],
        ['B4', `→ B4 · Embodied Utility (${B4_COUNT})`],
      ];
      tierSubHtml = `<div style="padding-left:10px;display:flex;flex-direction:column;gap:2px;margin-top:2px;">` +
        tSubs.map(([val, lbl]) => `
          <button type="button" class="filter-btn ${STATE.evalTierFilter === val ? 'active' : ''}" data-etier="${val}" style="font-size:11.5px;padding:4px 8px;">
            <span>${escapeHtml(lbl)}</span>
          </button>
        `).join('') + `</div>`;
    }

    const stageOptions = [
      ['all', zh ? '全部演化阶段' : 'All evolution stages', TOTAL_SOURCES],
      ['Stage 2', zh ? 'Stage 2 · 代码世界模型' : 'Stage 2 · Code World Models', stageCounts['Stage 2'] || 0],
      ['Stage 3', zh ? 'Stage 3 · 原生 3D/4D + 神经' : 'Stage 3 · 3D/4D + Neural', stageCounts['Stage 3'] || 0],
      ['Stage 1', zh ? 'Stage 1 · 端到端视频模型' : 'Stage 1 · Video World Models', stageCounts['Stage 1'] || 0],
      ['Evaluation', zh ? '评测基准与探针' : 'Evaluation & Probes', stageCounts.Evaluation || 0],
      ['Survey', zh ? '相邻领域综述' : 'Related Surveys', stageCounts.Survey || 0],
    ];

    document.getElementById('paradigmFilterGroup').innerHTML = `
      <div class="filter-heading">${zh ? '仓库技术模块 (Sec 2–7)' : 'Repository Part (Sec 2–7)'}</div>
      ${partOptions.map((o) => `
        <button type="button" class="filter-btn ${STATE.partFilter === o.id ? 'active' : ''}" data-part="${o.id}">
          <span>${escapeHtml(o.label)}</span>
          <span class="filter-count tabular">${o.count}</span>
        </button>
        ${o.id === '07' ? tierSubHtml : ''}
      `).join('')}
      <div class="filter-heading" style="margin-top:12px;">${zh ? '三阶段演化视角' : 'Evolution Stage'}</div>
      ${stageOptions.map(([id, lbl, cnt]) => `
        <button type="button" class="filter-btn ${STATE.stageFilter === id ? 'active' : ''}" data-stage="${escapeHtml(id)}">
          <span>${escapeHtml(lbl)}</span>
          <span class="filter-count tabular">${cnt}</span>
        </button>
      `).join('')}
    `;

    // Sidebar Group 2: Secondary Substrate Family & Group
    const activeTotal = STATE.corpusScope === 'organized' ? ORGANIZED_COUNT : TOTAL_SOURCES;
    const secOptions = [
      { id: 'all', label: zh ? '全部载体分组' : 'All substrate groups', count: activeTotal },
      { id: 'worldcoder', label: zh ? '01 · 程序化动力学' : '01 · WorldCoder-type', count: DATA.section_counts.worldcoder },
      { id: 'code_as_world', label: zh ? '02 · 白模 + 神经渲染' : '02 · Code-as-World', count: DATA.section_counts.code_as_world },
      { id: 'vibeworlding', label: zh ? '03 · 3D 世界构建' : '03 · VibeWorlding-type', count: DATA.section_counts.vibeworlding },
      { id: 'gui', label: zh ? '其他 · GUI 世界模型' : 'Group · GUI Models', count: DATA.group_counts.gui },
      { id: 'benchmark', label: zh ? '其他 · 评测基准' : 'Group · Benchmarks', count: DATA.group_counts.benchmark },
      { id: 'comparator', label: zh ? '其他 · 跨阶段对照' : 'Group · Comparators', count: DATA.group_counts.comparator || 0 },
      { id: 'survey', label: zh ? '相邻综述对比' : 'Related Surveys', count: DATA.group_counts.survey },
    ];

    let benchSubHtml = '';
    if (STATE.sectionFilter === 'benchmark') {
      const btCounts = {};
      ALL_PAPERS.forEach((p) => {
        if (p.unassigned_group === 'benchmark' && p.benchmark_target) {
          btCounts[p.benchmark_target] = (btCounts[p.benchmark_target] || 0) + 1;
        }
      });
      const subs = [
        ['all', zh ? '全部评测靶点' : 'All targets'],
        ['worldcoder', `→ state / worldcoder (${btCounts.worldcoder || 0})`],
        ['code_as_world', `→ proxy-to-video (${btCounts.code_as_world || 0})`],
        ['vibeworlding', `→ 3d-construction (${btCounts.vibeworlding || 0})`],
        ['video_wm', `→ video_wm probes (${btCounts.video_wm || 0})`],
      ];
      benchSubHtml = `<div style="padding-left:10px;display:flex;flex-direction:column;gap:2px;margin-top:2px;">` +
        subs.map(([val, lbl]) => `
          <button type="button" class="filter-btn ${STATE.benchmarkSubFilter === val ? 'active' : ''}" data-bsub="${val}" style="font-size:11.5px;padding:4px 8px;">
            <span>${escapeHtml(lbl)}</span>
          </button>
        `).join('') + `</div>`;
    }

    document.getElementById('sectionFilterGroup').innerHTML = `
      <div class="filter-heading">${zh ? '代码承载分面 (辅助轴)' : 'Substrate Family'}</div>
      ${secOptions.map((o) => `
        <button type="button" class="filter-btn ${STATE.sectionFilter === o.id ? 'active' : ''}" data-sec="${o.id}">
          <span>${escapeHtml(o.label)}</span>
          <span class="filter-count tabular">${o.count}</span>
        </button>
        ${o.id === 'benchmark' ? benchSubHtml : ''}
      `).join('')}
    `;

    const roleOptions = [
      ['all', zh ? '全部职责' : 'All code roles'],
      ['transition', 'transition (F)'],
      ['observation', 'observation (Π / 3D)'],
      ['both', 'transition + observation'],
    ];
    document.getElementById('roleFilterGroup').innerHTML = `
      <div class="filter-heading">${zh ? '代码语义职责' : 'Code Role'}</div>
      ${roleOptions.map(([id, lbl]) => `
        <button type="button" class="filter-btn ${STATE.roleFilter === id ? 'active' : ''}" data-role="${id}">
          <span>${escapeHtml(lbl)}</span>
        </button>
      `).join('')}
    `;

    const depthOptions = [
      ['all', zh ? '全部核查深度' : 'All review depths'],
      ['FT', zh ? 'FT · 正文重点核查' : 'FT · Targeted full-text'],
      ['A', zh ? 'A · 摘要与元数据' : 'A · Abstract & metadata'],
      ['M', zh ? 'M · 书目元数据' : 'M · Bibliographic only'],
    ];
    document.getElementById('depthFilterGroup').innerHTML = `
      <div class="filter-heading">${zh ? '核查深度' : 'Review Depth'}</div>
      ${depthOptions.map(([id, lbl]) => `
        <button type="button" class="filter-btn ${STATE.depthFilter === id ? 'active' : ''}" data-depth="${id}">
          <span>${escapeHtml(lbl)}</span>
        </button>
      `).join('')}
    `;

    const recentYears = Array.from(
      new Set(ALL_PAPERS.map((p) => Number(p.year)).filter((y) => Number.isFinite(y) && y >= 2025))
    ).sort((a, b) => b - a);
    const yearOptions = [
      ['all', zh ? '全部年份' : 'All years'],
      ...recentYears.map((y) => [String(y), String(y)]),
      ['le2024', '≤ 2024'],
    ];
    document.getElementById('yearFilterGroup').innerHTML = `
      <div class="filter-heading">${zh ? '发表年份' : 'Year'}</div>
      ${yearOptions.map(([id, lbl]) => `
        <button type="button" class="filter-btn ${STATE.yearFilter === id ? 'active' : ''}" data-year="${id}">
          <span>${escapeHtml(lbl)}</span>
        </button>
      `).join('')}
    `;

    // Bind sidebar events
    document.querySelectorAll('#paradigmFilterGroup [data-part]').forEach((b) => b.addEventListener('click', () => {
      const pt = b.getAttribute('data-part');
      STATE.partFilter = pt;
      STATE.pageLimit = 16;
      if (pt !== '07') STATE.evalTierFilter = 'all';
      renderLibrary();
    }));
    document.querySelectorAll('[data-etier]').forEach((b) => b.addEventListener('click', () => {
      STATE.evalTierFilter = b.getAttribute('data-etier');
      STATE.pageLimit = 16;
      if (STATE.evalTierFilter !== 'all') STATE.partFilter = '07';
      renderLibrary();
    }));
    document.querySelectorAll('#paradigmFilterGroup [data-stage]').forEach((b) => b.addEventListener('click', () => {
      STATE.stageFilter = b.getAttribute('data-stage');
      STATE.pageLimit = 16;
      renderLibrary();
    }));
    document.querySelectorAll('[data-sec]').forEach((b) => b.addEventListener('click', () => {
      STATE.sectionFilter = b.getAttribute('data-sec');
      STATE.benchmarkSubFilter = 'all';
      STATE.pageLimit = 16;
      renderLibrary();
    }));
    document.querySelectorAll('[data-bsub]').forEach((b) => b.addEventListener('click', () => {
      STATE.benchmarkSubFilter = b.getAttribute('data-bsub');
      STATE.pageLimit = 16;
      renderLibrary();
    }));
    document.querySelectorAll('[data-role]').forEach((b) => b.addEventListener('click', () => {
      STATE.roleFilter = b.getAttribute('data-role');
      STATE.pageLimit = 16;
      renderLibrary();
    }));
    document.querySelectorAll('[data-depth]').forEach((b) => b.addEventListener('click', () => {
      STATE.depthFilter = b.getAttribute('data-depth');
      STATE.pageLimit = 16;
      renderLibrary();
    }));
    document.querySelectorAll('[data-year]').forEach((b) => b.addEventListener('click', () => {
      STATE.yearFilter = b.getAttribute('data-year');
      STATE.pageLimit = 16;
      renderLibrary();
    }));

    const filtered = getFilteredPapers();
    const pagerEl = document.getElementById('libraryPager');
    if (STATE.corpusScope === 'organized') {
      document.getElementById('resultsCounter').textContent = zh
        ? `当前显示 ${filtered.length} / ${ORGANIZED_COUNT} 篇 Sec 2–7 归档文献（全库共 ${TOTAL_SOURCES} 篇）`
        : `Showing ${filtered.length} of ${ORGANIZED_COUNT} Sec 2–7 organized sources (${TOTAL_SOURCES} total library)`;
    } else {
      document.getElementById('resultsCounter').textContent = zh
        ? `当前显示 ${filtered.length} / ${TOTAL_SOURCES} 篇文献来源`
        : `Showing ${filtered.length} of ${TOTAL_SOURCES} sources`;
    }

    const container = document.getElementById('papersContainer');
    if (!filtered.length) {
      if (pagerEl) pagerEl.innerHTML = '';
      const fullMatches = STATE.corpusScope === 'organized' ? filterPaperPool(ALL_PAPERS).length : 0;
      container.innerHTML = `
        <div style="padding:48px 20px;text-align:center;color:var(--aui-muted);">
          <div style="font-size:15px;font-weight:600;color:var(--aui-ink);margin-bottom:6px;">
            ${zh ? '当前筛选范围内没有匹配的文献记录' : 'No matching sources in current scope'}
          </div>
          <p style="margin:0 0 14px;">${zh ? '请尝试清空检索词、切换至全量 455 篇文献库，或重置筛选条件。' : 'Try clearing your search query, switching to the Full 455-Source Library, or resetting filters.'}</p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">
            ${fullMatches > 0 ? `<button type="button" class="pill-btn primary" id="emptySwitchAllBtn">${zh ? `在全量文献库中查看 ${fullMatches} 条匹配 →` : `Show ${fullMatches} match(es) in Full Library →`}</button>` : ''}
            <button type="button" class="pill-btn ${fullMatches > 0 ? '' : 'primary'}" id="emptyResetBtn">${zh ? '重置全部筛选' : 'Reset all filters'}</button>
          </div>
        </div>
      `;
      const swBtn = document.getElementById('emptySwitchAllBtn');
      if (swBtn) {
        swBtn.addEventListener('click', () => {
          STATE.corpusScope = 'all';
          renderLibrary();
        });
      }
      document.getElementById('emptyResetBtn').addEventListener('click', resetAllFilters);
      return;
    }

    const visibleList = filtered.slice(0, STATE.pageLimit);
    if (STATE.viewMode === 'cards') {
      container.innerHTML = `<div class="papers-grid">${visibleList.map((p) => renderPaperCard(p, zh)).join('')}</div>`;
    } else {
      container.innerHTML = renderPaperTable(visibleList, zh);
    }

    if (pagerEl) {
      if (filtered.length > visibleList.length) {
        const rem = filtered.length - visibleList.length;
        const nextStep = Math.min(24, rem);
        pagerEl.innerHTML = `
          <span style="font-size:12.5px;color:var(--aui-secondary);" class="tabular">
            ${zh ? `当前展开前 ${visibleList.length} / ${filtered.length} 篇匹配文献` : `Displaying ${visibleList.length} of ${filtered.length} matching sources`}
          </span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="pill-btn primary" id="loadMorePapersBtn">
              ${zh ? `继续加载 ${nextStep} 篇` : `Load ${nextStep} more`}
            </button>
            <button type="button" class="pill-btn" id="showAllPapersBtn">
              ${zh ? `展开全部 (${filtered.length})` : `Show all (${filtered.length})`}
            </button>
          </div>
        `;
        document.getElementById('loadMorePapersBtn').addEventListener('click', () => {
          STATE.pageLimit += 24;
          renderLibrary();
        });
        document.getElementById('showAllPapersBtn').addEventListener('click', () => {
          STATE.pageLimit = filtered.length;
          renderLibrary();
        });
      } else {
        pagerEl.innerHTML = '';
      }
    }

    container.querySelectorAll('[data-open-paper]').forEach((b) => {
      b.addEventListener('click', () => openPaperModal(b.getAttribute('data-open-paper')));
    });
    container.querySelectorAll('[data-copy-bib]').forEach((b) => {
      b.addEventListener('click', () => {
        const p = PAPERS_BY_ID[b.getAttribute('data-copy-bib')];
        if (p) copyText(p.bibtex, p.citation_key);
      });
    });
    container.querySelectorAll('[data-tag]').forEach((b) => {
      b.addEventListener('click', () => {
        STATE.search = b.getAttribute('data-tag');
        if (searchEl) searchEl.value = STATE.search;
        if (masterSearchEl) masterSearchEl.value = STATE.search;
        renderLibrary();
      });
    });
  }

  function renderPaperCard(p, zh) {
    const titleLabel = p.alias && !p.title.toLowerCase().includes(p.alias.toLowerCase())
      ? `${p.title} (${p.alias})`
      : p.title;
    const summary = zh ? p.summary_zh : p.summary_en;
    const extraNote = p.comparison_en
      ? `<div class="paper-note"><strong>${zh ? '与本综述的区别：' : 'How we differ: '}</strong>${escapeHtml(zh ? p.comparison_zh : p.comparison_en)}</div>`
      : p.feedback_note_en
      ? `<div class="paper-note"><strong>${escapeHtml(p.feedback_regime)}: </strong>${escapeHtml(zh ? p.feedback_note_zh : p.feedback_note_en)}</div>`
      : '';

    const partsBadge = p.in_repo_parts
      ? `<span class="badge sand mono">${escapeHtml(partsBadgeText(p))}</span>`
      : `<span class="badge mono">${escapeHtml(partsBadgeText(p))}</span>`;
    const tierBadge = p.eval_tier ? `<span class="badge amber mono">${escapeHtml(p.eval_tier)}</span>` : '';

    return `
      <article class="paper-card">
        <div class="paper-top">
          <div class="paper-badges">
            ${partsBadge}
            <span class="badge ${familyBadgeClass(p)}">${escapeHtml(familyLabel(p))}</span>
            ${tierBadge}
            <span class="badge ${p.review_badge === 'FT' ? 'sand' : ''} mono" title="Review depth: ${escapeHtml(p.review_depth)}">${p.review_badge}</span>
          </div>
          <span class="mono" style="font-size:11px;color:var(--aui-muted)">${escapeHtml(p.date_display)}</span>
        </div>

        <h3 class="paper-title">
          <button type="button" data-open-paper="${escapeHtml(p.id)}">${escapeHtml(titleLabel)}</button>
        </h3>

        <div class="paper-authors">${escapeHtml(p.authors.join(', '))}</div>
        <p class="paper-summary">${escapeHtml(summary)}</p>
        ${extraNote}

        <div class="paper-bottom">
          <div class="tag-list">
            ${p.tags.slice(0, 3).map((tg) => `<button type="button" class="tag-chip" data-tag="${escapeHtml(tg)}">#${escapeHtml(tg)}</button>`).join('')}
          </div>
          <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
            <button type="button" class="icon-btn" data-copy-bib="${escapeHtml(p.id)}" title="Copy BibTeX">❝</button>
            <a class="pill-btn" style="height:24px;padding:0 9px;font-size:11px;" href="${escapeHtml(p.source_url)}" target="_blank" rel="noopener">
              ${p.arxiv_id ? 'arXiv' : p.source_type === 'project' ? 'Project' : 'Paper'} ↗
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function renderPaperTable(list, zh) {
    return `
      <div class="table-wrap" style="box-shadow:none;border:0.5px solid var(--aui-border);">
        <table class="aui-table">
          <thead>
            <tr>
              <th>${zh ? '日期' : 'Date'}</th>
              <th>${zh ? '论文 / 项目' : 'Work'}</th>
              <th>${zh ? '模块 (Sec 2–7)' : 'Sec 2–7 Parts'}</th>
              <th>${zh ? '阶段 / 载体' : 'Stage & Facet'}</th>
              <th>${zh ? '核查' : 'Rev'}</th>
              <th>Bib</th>
            </tr>
          </thead>
          <tbody>
            ${list.map((p) => `
              <tr>
                <td class="mono" style="font-size:11px;white-space:nowrap;color:var(--aui-muted)">${escapeHtml(p.date_display)}</td>
                <td>
                  <button type="button" style="text-align:left;font-weight:600;" data-open-paper="${escapeHtml(p.id)}">
                    ${escapeHtml(p.alias || p.title)}
                  </button>
                  <div style="font-size:11.5px;color:var(--aui-muted);margin-top:2px;">${escapeHtml(zh ? p.summary_zh : p.summary_en)}</div>
                </td>
                <td><span class="badge ${p.in_repo_parts ? 'sand' : ''} mono">${escapeHtml(partsBadgeText(p))}</span></td>
                <td>
                  <span class="badge ${familyBadgeClass(p)}">${escapeHtml(familyLabel(p))}</span>
                  ${p.eval_tier ? `<span class="badge amber mono" style="margin-left:4px;">${escapeHtml(p.eval_tier)}</span>` : ''}
                </td>
                <td class="mono">${p.review_badge}</td>
                <td><button type="button" class="icon-btn" data-copy-bib="${escapeHtml(p.id)}" title="Copy BibTeX">❝</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  // Paper Detail Modal
  function openPaperModal(pid) {
    const p = PAPERS_BY_ID[pid];
    if (!p) return;
    const zh = STATE.lang === 'zh';
    const dialog = document.getElementById('paperDialog');
    document.getElementById('paperDialogHeader').textContent = `${p.id} · ${partsBadgeText(p)} · ${familyLabel(p)}`;

    const subsecBadges = (p.repo_subsecs || []).map((sb) => `<span class="badge sand mono">§${escapeHtml(sb)}</span>`).join('');
    const relatedHtml = (p.related_ids && p.related_ids.length)
      ? `<div style="margin-top:12px;">
          <div style="font-size:11.5px;color:var(--aui-muted);margin-bottom:6px;">${zh ? '关联文献记录：' : 'Related records in corpus:'}</div>
          <div class="anchor-row">
            ${p.related_ids.map((rid) => {
              const rp = PAPERS_BY_ID[rid];
              return rp ? `<button type="button" class="anchor-chip clickable" data-modal-rel="${escapeHtml(rid)}">${escapeHtml(rp.alias || rp.title)} ↗</button>` : '';
            }).join('')}
          </div>
        </div>`
      : '';

    document.getElementById('paperDialogBody').innerHTML = `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
        <span class="badge ${p.in_repo_parts ? 'sand' : ''} mono">${escapeHtml(partsBadgeText(p))}</span>
        ${subsecBadges}
        <span class="badge ${familyBadgeClass(p)}">${escapeHtml(familyLabel(p))}</span>
        <span class="badge mono">${escapeHtml(p.stage || 'Stage 2')}</span>
        ${p.eval_tier ? `<span class="badge amber mono">tier: ${escapeHtml(p.eval_tier)}</span>` : ''}
        <span class="badge mono">scope: ${escapeHtml(p.scope)}</span>
        <span class="badge ${p.review_badge === 'FT' ? 'sand' : ''} mono">review: ${escapeHtml(p.review_depth)}</span>
        <span class="badge mono">${escapeHtml(p.date_display)}</span>
      </div>
      <h3 style="margin:0 0 6px;font-size:18px;line-height:1.35;">${escapeHtml(p.title)}</h3>
      <div style="font-size:12.5px;color:var(--aui-muted);margin-bottom:14px;">${escapeHtml(p.authors.join(', '))}</div>

      <div class="kv-box" style="margin-bottom:12px;">
        <div class="kv-label">${zh ? '机制与贡献摘要' : 'Mechanism & Relevance Summary'}</div>
        <div class="kv-val" style="font-weight:400;line-height:1.6;">${escapeHtml(zh ? p.summary_zh : p.summary_en)}</div>
      </div>

      ${p.evidence_notes ? `
        <div class="paper-note" style="margin-bottom:12px;">
          <strong>${zh ? '实验条件与证据说明（Evidence Notes）：' : 'Evidence & Interpretation Notes: '}</strong>
          ${escapeHtml(p.evidence_notes)}
        </div>` : ''}

      ${p.feedback_note_en ? `
        <div class="paper-note" style="margin-bottom:12px;">
          <strong>${escapeHtml(p.feedback_regime)}: </strong>
          ${escapeHtml(zh ? p.feedback_note_zh : p.feedback_note_en)}
        </div>` : ''}

      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
        <div class="tag-list">
          ${p.code_roles.map((r) => `<span class="badge blue mono">role:${escapeHtml(r)}</span>`).join('')}
          ${p.tags.map((tg) => `<span class="tag-chip">#${escapeHtml(tg)}</span>`).join('')}
        </div>
        <a class="pill-btn primary" href="${escapeHtml(p.source_url)}" target="_blank" rel="noopener">
          ${zh ? '打开原始来源 ↗' : 'Open primary source ↗'}
        </a>
      </div>

      ${relatedHtml}

      <div style="margin-top:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;">
          <span class="mono" style="font-size:11.5px;color:var(--aui-muted);">BibTeX (${escapeHtml(p.citation_key)})</span>
          <button type="button" class="pill-btn" id="modalCopyBibBtn">${zh ? '复制 BibTeX' : 'Copy BibTeX'}</button>
        </div>
        <pre class="sim-code" style="margin:0;">${escapeHtml(p.bibtex)}</pre>
      </div>
    `;

    document.getElementById('modalCopyBibBtn').addEventListener('click', () => copyText(p.bibtex, p.citation_key));
    dialog.querySelectorAll('[data-modal-rel]').forEach((b) => {
      b.addEventListener('click', () => openPaperModal(b.getAttribute('data-modal-rel')));
    });

    if (!dialog.open) dialog.showModal();
  }

  // Command K Search Palette
  function renderCmdResults() {
    const q = document.getElementById('cmdInput').value.trim().toLowerCase();
    const zh = STATE.lang === 'zh';
    const items = [];

    PARTS_META.forEach((l) => {
      const text = `${l.code} sec${l.id} ${l.name_en} ${l.name_zh} ${l.mini_en}`.toLowerCase();
      if (!q || text.includes(q)) {
        items.push({
          kind: l.code,
          title: `${l.code} · ${zh ? l.name_zh : l.name_en}`,
          sub: zh ? l.mini_zh : l.mini_en,
          action: () => {
            STATE.activeLayer = l.id;
            renderParadigms();
            document.getElementById('paradigms').scrollIntoView({ behavior: 'smooth' });
          },
        });
      }
    });

    if (!q || 'matrix mechanism stage 1 2 3 realtime streaming 系统矩阵 机制 对比'.includes(q)) {
      items.push({
        kind: 'Matrix',
        title: zh ? 'Sec 3–6 代表系统机制对比矩阵' : 'Code WM & Cross-Stage Mechanism Matrix',
        sub: zh ? `对比 ${SYSTEM_MATRIX.length} 个代表系统的状态载体、动力学执行、渲染条件与闭环回写` : `Compare ${SYSTEM_MATRIX.length} systems across Sec 3 state, Sec 4 dynamics, Sec 5 rendering & Sec 6 loop`,
        action: () => {
          const mEl = document.getElementById('matrix');
          if (mEl) mEl.scrollIntoView({ behavior: 'smooth' });
        },
      });
    }

    ALL_PAPERS.forEach((p) => {
      const text = `${p.title} ${p.alias || ''} ${p.id} ${p.citation_key || ''} ${p.stage || ''} ${(p.repo_secs || []).map((s) => `sec${Number(s)}`).join(' ')} ${p.eval_tier || ''} ${p.authors.join(' ')} ${p.tags.join(' ')}`.toLowerCase();
      if (!q || text.includes(q)) {
        items.push({
          kind: p.in_repo_parts ? partsBadgeText(p) : (p.stage || 'Source'),
          title: p.alias ? `${p.alias} — ${p.title}` : p.title,
          sub: `${p.date_display} · ${familyLabel(p)}`,
          action: () => openPaperModal(p.id),
        });
      }
    });

    const top = items.slice(0, 20);
    if (STATE.cmdIndex >= top.length) STATE.cmdIndex = 0;
    const listEl = document.getElementById('cmdResults');
    listEl.innerHTML = top.map((it, idx) => `
      <button type="button" class="cmd-item ${idx === STATE.cmdIndex ? 'selected' : ''}" data-cmd-idx="${idx}">
        <div style="min-width:0;">
          <div style="font-weight:550;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(it.title)}</div>
          <div style="font-size:11.5px;color:var(--aui-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(it.sub)}</div>
        </div>
        <span class="badge mono">${escapeHtml(it.kind)}</span>
      </button>
    `).join('');

    listEl._actions = top.map((it) => it.action);
    listEl.querySelectorAll('[data-cmd-idx]').forEach((b) => {
      b.addEventListener('click', () => {
        const i = Number(b.getAttribute('data-cmd-idx'));
        document.getElementById('cmdDialog').close();
        listEl._actions[i]();
      });
    });
  }

  function clearFilterState() {
    STATE.corpusScope = 'all';
    STATE.search = '';
    STATE.partFilter = 'all';
    STATE.evalTierFilter = 'all';
    STATE.stageFilter = 'all';
    STATE.sectionFilter = 'all';
    STATE.benchmarkSubFilter = 'all';
    STATE.roleFilter = 'all';
    STATE.depthFilter = 'all';
    STATE.yearFilter = 'all';
    STATE.pageLimit = 16;
    const searchEl = document.getElementById('searchInput');
    if (searchEl) searchEl.value = '';
    const masterSearchEl = document.getElementById('masterSearchInput');
    if (masterSearchEl) masterSearchEl.value = '';
  }

  function resetAllFilters() {
    clearFilterState();
    renderLibrary();
  }

  function renderAll() {
    applyRootPrefs();
    renderParadigms();
    renderComparison();
    renderFamilies();
    renderFrameworkSection();
    renderSystemMatrix();
    renderLibrary();
    if (ATLAS.redraw) ATLAS.redraw();
  }

  function init() {
    mountExtraNavControls();

    const styleToggleBtn = document.getElementById('styleToggleBtn');
    if (styleToggleBtn) {
      styleToggleBtn.addEventListener('click', () => {
        STATE.style = STATE.style === 'clean' ? 'classic' : 'clean';
        localStorage.setItem('cwm_style', STATE.style);
        applyRootPrefs();
      });
    }

    const copyCloneBtn = document.getElementById('copyCloneBtn');
    if (copyCloneBtn) {
      copyCloneBtn.addEventListener('click', () => {
        const cloneCmd = document.getElementById('cloneCmd');
        if (cloneCmd) copyText(cloneCmd.textContent, 'git clone command');
      });
    }

    const downloadAllBibBtn = document.getElementById('downloadAllBibBtn');
    if (downloadAllBibBtn) {
      downloadAllBibBtn.addEventListener('click', () => {
        const pool = getActivePool();
        const bib = pool.map((p) => p.bibtex).join('\n\n') + '\n';
        downloadTextFile(STATE.corpusScope === 'organized' ? 'code-world-models-sec2-7.bib' : 'code-world-models-full.bib', bib);
        showToast(STATE.lang === 'zh' ? `已下载全部 ${pool.length} 篇 BibTeX` : `Downloaded ${pool.length}-entry BibTeX`);
      });
    }

    const exportFilteredBibBtn = document.getElementById('exportFilteredBibBtn');
    if (exportFilteredBibBtn) {
      exportFilteredBibBtn.addEventListener('click', () => {
        const list = getFilteredPapers();
        const bib = list.map((p) => p.bibtex).join('\n\n') + '\n';
        downloadTextFile(`cwm-filtered-${list.length}.bib`, bib);
        showToast(STATE.lang === 'zh' ? `已导出 ${list.length} 条 BibTeX` : `Exported ${list.length} BibTeX entries`);
      });
    }

    const resetFiltersTopBtn = document.getElementById('resetFiltersTopBtn');
    if (resetFiltersTopBtn) {
      resetFiltersTopBtn.addEventListener('click', resetAllFilters);
    }

    const splitSlider = document.getElementById('splitSlider');
    if (splitSlider) {
      splitSlider.addEventListener('input', (e) => {
        document.getElementById('splitStage').style.setProperty('--split-pos', e.target.value + '%');
      });
    }

    const matrixSearchInput = document.getElementById('matrixSearchInput');
    if (matrixSearchInput) {
      matrixSearchInput.addEventListener('input', (e) => {
        STATE.matrixQuery = e.target.value;
        renderSystemMatrix();
      });
    }

    const searchInput = document.getElementById('searchInput');
    const masterSearchInput = document.getElementById('masterSearchInput');
    if (searchInput) {
      if (STATE.search) searchInput.value = STATE.search;
      searchInput.addEventListener('input', (e) => {
        STATE.search = e.target.value;
        STATE.pageLimit = 16;
        if (masterSearchInput) masterSearchInput.value = STATE.search;
        renderLibrary();
      });
    }
    if (masterSearchInput) {
      if (STATE.search) masterSearchInput.value = STATE.search;
      masterSearchInput.addEventListener('input', (e) => {
        STATE.search = e.target.value;
        STATE.pageLimit = 16;
        if (searchInput) searchInput.value = STATE.search;
        renderLibrary();
      });
    }

    const scopeCoreBtn = document.getElementById('scopeCoreBtn');
    const scopeAllBtn = document.getElementById('scopeAllBtn');
    if (scopeCoreBtn) {
      scopeCoreBtn.addEventListener('click', () => {
        STATE.corpusScope = 'all';
        STATE.pageLimit = 16;
        renderLibrary();
      });
    }
    if (scopeAllBtn) {
      scopeAllBtn.addEventListener('click', () => {
        STATE.corpusScope = 'organized';
        STATE.pageLimit = 16;
        renderLibrary();
      });
    }

    const sortSelect = document.getElementById('sortSelect');
    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        STATE.sort = e.target.value;
        renderLibrary();
      });
    }

    const viewCardsBtn = document.getElementById('viewCardsBtn');
    const viewTableBtn = document.getElementById('viewTableBtn');
    if (viewCardsBtn && viewTableBtn) {
      viewCardsBtn.addEventListener('click', () => {
        STATE.viewMode = 'cards';
        viewCardsBtn.classList.add('active');
        viewTableBtn.classList.remove('active');
        renderLibrary();
      });

      viewTableBtn.addEventListener('click', () => {
        STATE.viewMode = 'table';
        viewTableBtn.classList.add('active');
        viewCardsBtn.classList.remove('active');
        renderLibrary();
      });
    }

    // Command Dialog
    const cmdDialog = document.getElementById('cmdDialog');
    const cmdInput = document.getElementById('cmdInput');
    function openCmd() {
      if (!cmdDialog || !cmdInput) return;
      STATE.cmdIndex = 0;
      cmdInput.value = '';
      renderCmdResults();
      if (!cmdDialog.open) cmdDialog.showModal();
      cmdInput.focus();
    }

    const openCmdBtn = document.getElementById('openCmdBtn');
    if (openCmdBtn) openCmdBtn.addEventListener('click', openCmd);
    const masterCmdTrigger = document.getElementById('masterCmdTrigger');
    if (masterCmdTrigger) masterCmdTrigger.addEventListener('click', openCmd);

    const closeCmdBtn = document.getElementById('closeCmdBtn');
    if (closeCmdBtn && cmdDialog) closeCmdBtn.addEventListener('click', () => cmdDialog.close());

    if (cmdDialog && cmdInput) {
      cmdDialog.addEventListener('click', (e) => { if (e.target === cmdDialog) cmdDialog.close(); });

      cmdInput.addEventListener('input', () => {
        STATE.cmdIndex = 0;
        renderCmdResults();
      });
      cmdInput.addEventListener('keydown', (e) => {
        const actions = document.getElementById('cmdResults')._actions || [];
        if (!actions.length) return;
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          STATE.cmdIndex = (STATE.cmdIndex + 1) % actions.length;
          renderCmdResults();
        } else if (e.key === 'ArrowUp') {
          e.preventDefault();
          STATE.cmdIndex = (STATE.cmdIndex - 1 + actions.length) % actions.length;
          renderCmdResults();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          const fn = actions[STATE.cmdIndex];
          cmdDialog.close();
          if (fn) fn();
        }
      });
    }

    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openCmd();
      }
    });

    const paperDialog = document.getElementById('paperDialog');
    const closePaperBtn = document.getElementById('closePaperBtn');
    if (closePaperBtn && paperDialog) {
      closePaperBtn.addEventListener('click', () => paperDialog.close());
    }
    if (paperDialog) {
      paperDialog.addEventListener('click', (e) => { if (e.target === paperDialog) paperDialog.close(); });
    }

    if (window.PWM_SHELL && typeof window.PWM_SHELL.onChange === 'function') {
      window.PWM_SHELL.onChange((sh) => {
        const langChanged = sh.lang !== STATE.lang;
        const themeChanged = sh.theme !== STATE.theme;
        if (!langChanged && !themeChanged) return;
        STATE.lang = sh.lang;
        STATE.theme = sh.theme;
        if (langChanged) {
          renderAll();
        } else {
          applyRootPrefs();
          if (ATLAS.redraw) ATLAS.redraw();
        }
      });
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
        if (!nextTab) return;
        nextTab.click();
        const refreshedTabs = Array.from(tablist.querySelectorAll('[role="tab"]:not([disabled])'));
        const targetTab = refreshedTabs[nextIdx] || nextTab;
        if (targetTab && targetTab.isConnected) targetTab.focus();
      });
    });

    initAtlasField();
    renderAll();

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (ATLAS.redraw) ATLAS.redraw();
      });
    }
  }

  // SurveyAtlas-inspired Interactive Chronological Dot Swimlane Canvas (By Sec 2–7 | By Family)
  const ATLAS = {
    mode: 'paradigm', // 'paradigm' (Sec 2–7) | 'family'
    redraw: null,
  };

  function initAtlasField() {
    const cv = document.getElementById('atlasField');
    const tip = document.getElementById('atlasTip');
    const yearEl = document.getElementById('atlasYearWatermark');
    if (!cv || !ALL_PAPERS.length) return;
    const ctx = cv.getContext('2d');
    const RM = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const PAL = {
      light: ['#3b6ea8', '#9c8558', '#1f8a78', '#6e5ca8', '#c47b35', '#52657a'],
      dark: ['#62a4ed', '#d8c394', '#46c6ab', '#b19ce8', '#e8a864', '#90a4bd'],
    };

    const PART_LANES = [
      { key: '02', en: `SEC 2 · FOUNDATIONS & EVOLUTION (${DATA.part_counts['02'] || 39})`, zh: `Sec 2 · 基础与范式演化 (${DATA.part_counts['02'] || 39})`, filter: { part: '02' }, colorIdx: 5 },
      { key: '03', en: `SEC 3 · WORLD STATE SUBSTRATES (${DATA.part_counts['03'] || 44})`, zh: `Sec 3 · 世界状态载体 (${DATA.part_counts['03'] || 44})`, filter: { part: '03' }, colorIdx: 1 },
      { key: '04', en: `SEC 4 · DYNAMICS & CONTROL (${DATA.part_counts['04'] || 51})`, zh: `Sec 4 · 世界动力学与控制 (${DATA.part_counts['04'] || 51})`, filter: { part: '04' }, colorIdx: 0 },
      { key: '05', en: `SEC 5 · NEURAL RENDERING (${DATA.part_counts['05'] || 53})`, zh: `Sec 5 · 生成式神经渲染 (${DATA.part_counts['05'] || 53})`, filter: { part: '05' }, colorIdx: 2 },
      { key: '06', en: `SEC 6 · CLOSING THE LOOP (${DATA.part_counts['06'] || 35})`, zh: `Sec 6 · 闭环反馈与编辑 (${DATA.part_counts['06'] || 35})`, filter: { part: '06' }, colorIdx: 3 },
      { key: '07', en: `SEC 7 · EVALUATION B1–B4 (${DATA.part_counts['07'] || 52})`, zh: `Sec 7 · 评测与基准 B1–B4 (${DATA.part_counts['07'] || 52})`, filter: { part: '07' }, colorIdx: 4 },
    ];

    const FAMILY_LANES = [
      { key: 'worldcoder', en: `01 · WORLDCODER-TYPE (${DATA.section_counts.worldcoder || 56})`, zh: `01 · 程序化动力学 (${DATA.section_counts.worldcoder || 56})`, filter: { sec: 'worldcoder' }, colorIdx: 0 },
      { key: 'code_as_world', en: `02 · CODE-AS-WORLD-TYPE (${DATA.section_counts.code_as_world || 49})`, zh: `02 · 白模 + 生成式渲染 (${DATA.section_counts.code_as_world || 49})`, filter: { sec: 'code_as_world' }, colorIdx: 1 },
      { key: 'vibeworlding', en: `03 · VIBEWORLDING-TYPE (${DATA.section_counts.vibeworlding || 56})`, zh: `03 · 3D 世界构建 (${DATA.section_counts.vibeworlding || 56})`, filter: { sec: 'vibeworlding' }, colorIdx: 2 },
      { key: 'gui', en: `GROUP · GUI WORLD MODELS (${DATA.group_counts.gui || 26})`, zh: `其他 · GUI 世界模型 (${DATA.group_counts.gui || 26})`, filter: { sec: 'gui' }, colorIdx: 3 },
      { key: 'benchmark', en: `GROUP · BENCHMARKS (${DATA.group_counts.benchmark || 49})`, zh: `其他 · 评测基准 (${DATA.group_counts.benchmark || 49})`, filter: { sec: 'benchmark' }, colorIdx: 4 },
      { key: 'comparator', en: `COMPARATORS & SURVEYS (${(DATA.group_counts.comparator || 46) + (DATA.group_counts.survey || 15)})`, zh: `跨阶段对照与综述 (${(DATA.group_counts.comparator || 46) + (DATA.group_counts.survey || 15)})`, filter: { sec: 'comparator' }, colorIdx: 5 },
    ];

    const TIME_TICKS = [
      { u: 0.03, label: '≤2021' },
      { u: 0.13, label: '2023' },
      { u: 0.23, label: '2024' },
      { u: 0.36, label: '2025' },
      { u: 0.54, label: '26·Q1' },
      { u: 0.68, label: '26·Q2' },
      { u: 0.82, label: '26·Q3' },
      { u: 0.95, label: '26·Q4' },
    ];

    function parseDecimalYear(dateStr, fallbackYear) {
      if (!dateStr) return fallbackYear + 0.5;
      const m = String(dateStr).match(/(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
      if (!m) return fallbackYear + 0.5;
      const y = Number(m[1]);
      const mo = m[2] ? Number(m[2]) : 6;
      const da = m[3] ? Number(m[3]) : 15;
      return y + ((mo - 1) + (da - 1) / 30) / 12;
    }

    const maxCorpusDecYr = Math.max(
      2026.99,
      ...ALL_PAPERS.map((p) => parseDecimalYear(p.date_sort, p.year))
    );
    const post2026Span = Math.max(1.0, maxCorpusDecYr - 2026.0);

    function yearToU(yr) {
      if (yr <= 2022.0) return 0.02 + Math.max(0, (yr - 2013) / 9) * 0.08;
      if (yr <= 2023.999) return 0.10 + (yr - 2022.0) * 0.05;
      if (yr <= 2024.999) return 0.20 + (yr - 2024.0) * 0.12;
      if (yr <= 2025.999) return 0.32 + (yr - 2025.0) * 0.18;
      return Math.min(0.985, 0.50 + ((yr - 2026.0) / post2026Span) * 0.485);
    }

    function uToDisplayYear(u) {
      if (u < 0.10) return Math.round(2015 + (u / 0.10) * 7);
      if (u < 0.20) return 2023;
      if (u < 0.32) return 2024;
      if (u < 0.50) return 2025;
      const mapped = 2026 + ((u - 0.50) / 0.485) * post2026Span;
      return Math.min(Math.floor(maxCorpusDecYr), Math.floor(mapped));
    }

    function rnd(i, k) {
      const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453;
      return x - Math.floor(x);
    }

    function getLanes() {
      return ATLAS.mode === 'family' ? FAMILY_LANES : PART_LANES;
    }

    function laneIndexForPaper(p) {
      if (ATLAS.mode === 'family') {
        if (p.section === 'worldcoder') return 0;
        if (p.section === 'code_as_world') return 1;
        if (p.section === 'vibeworlding') return 2;
        if (p.unassigned_group === 'gui') return 3;
        if (p.unassigned_group === 'benchmark') return 4;
        return 5;
      }
      const pp = p.primary_part || '04';
      const idx = ['02', '03', '04', '05', '06', '07'].indexOf(pp);
      return idx >= 0 ? idx : 2;
    }

    let W = 0, H = 0, dpr = 1;
    let bounds = { left: 0, right: 0, top: 0, bot: 0, laneH: 0 };
    let mouse = { x: -9999, y: -9999, active: false };
    let hovered = null;
    let hoveredLane = -1;
    let sweepClock = RM ? 1.02 : 0;
    let sweepStart = performance.now();
    const SWEEP_DUR = 4200;
    let morphAnimating = false;

    const chronological = [...ALL_PAPERS].sort((a, b) => a.date_sort.localeCompare(b.date_sort));
    const nodes = chronological.map((p, i) => {
      const decYr = parseDecimalYear(p.date_sort, p.year);
      const u = yearToU(decYr);
      const baseR = p.review_badge === 'FT' ? 4.8 : p.review_badge === 'A' ? 3.8 : 3.0;
      const r = baseR + rnd(i, 3) * 0.9;
      return {
        i,
        p,
        decYr,
        u,
        r,
        lane: 0,
        colorIdx: 0,
        x: 0,
        y: 0,
        tx: 0,
        ty: 0,
      };
    });
    const nodeById = Object.fromEntries(nodes.map((n) => [n.p.id, n]));

    function computeLayout(snapImmediate) {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth;
      H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const lanes = getLanes();
      const nL = lanes.length;
      const copyLeft = Math.max(20, (W - 1240) / 2 + 20);
      const left = W > 980 ? Math.max(W * 0.47, copyLeft + 515) : 24;
      const right = W - 28;
      const top = W > 980 ? 78 : 26;
      const bot = H - 38;
      const laneH = (bot - top) / nL;
      bounds = { left, right, top, bot, laneH };

      nodes.forEach((n) => {
        const li = laneIndexForPaper(n.p);
        n.lane = li;
        n.colorIdx = lanes[li].colorIdx;
        const jx = (rnd(n.i, 1) - 0.5) * 14;
        const jy = (rnd(n.i, 2) - 0.5) * (laneH * 0.46);
        n.tx = Math.min(right - 6, Math.max(left + 6, left + n.u * (right - left) + jx));
        n.ty = top + laneH * (li + 0.62) + jy;
        if (snapImmediate || (!n.x && !n.y)) {
          n.x = n.tx;
          n.y = n.ty;
        }
      });
    }

    function draw() {
      if (!W || !H) return;
      ctx.clearRect(0, 0, W, H);
      const isDark = STATE.theme === 'dark';
      const colors = PAL[isDark ? 'dark' : 'light'];
      const lanes = getLanes();
      const { left, right, top, bot, laneH } = bounds;

      ctx.font = '500 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      TIME_TICKS.forEach((tk) => {
        const gx = left + tk.u * (right - left);
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.055)' : 'rgba(20,22,36,0.055)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(gx, top - 8);
        ctx.lineTo(gx, bot + 4);
        ctx.stroke();

        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.34)' : 'rgba(20,22,36,0.38)';
        ctx.fillText(tk.label, gx, bot + 20);
      });

      ctx.textAlign = 'left';
      ctx.font = '600 10.5px "Inter", "Noto Sans SC", system-ui, sans-serif';
      lanes.forEach((ln, idx) => {
        const ly = top + laneH * idx;
        if (idx > 0) {
          ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.045)' : 'rgba(20,22,36,0.045)';
          ctx.beginPath();
          ctx.moveTo(left, ly);
          ctx.lineTo(right, ly);
          ctx.stroke();
        }
        ctx.fillStyle = colors[ln.colorIdx];
        ctx.globalAlpha = hoveredLane === idx ? 1 : 0.86;
        ctx.fillText(STATE.lang === 'zh' ? ln.zh : ln.en, left + 2, ly + 13);
      });
      ctx.globalAlpha = 1;

      if (sweepClock < 1.0) {
        const sx = left + Math.min(1, sweepClock) * (right - left);
        const grad = ctx.createLinearGradient(sx - 72, 0, sx, 0);
        grad.addColorStop(0, isDark ? 'rgba(216,206,180,0)' : 'rgba(176,164,132,0)');
        grad.addColorStop(1, isDark ? 'rgba(216,206,180,0.16)' : 'rgba(176,164,132,0.22)');
        ctx.fillStyle = grad;
        ctx.fillRect(Math.max(left, sx - 72), top - 8, Math.min(72, sx - left), bot - top + 12);
      }

      if (hovered && hovered.p.related_ids && hovered.p.related_ids.length) {
        ctx.save();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.38)' : 'rgba(20,22,36,0.32)';
        ctx.lineWidth = 1.2;
        hovered.p.related_ids.forEach((rid) => {
          const peer = nodeById[rid];
          if (peer && peer.u <= sweepClock) {
            ctx.beginPath();
            ctx.moveTo(hovered.x, hovered.y);
            const cx = (hovered.x + peer.x) / 2;
            const cy = Math.min(hovered.y, peer.y) - 18;
            ctx.quadraticCurveTo(cx, cy, peer.x, peer.y);
            ctx.stroke();
          }
        });
        ctx.restore();
      }

      for (const n of nodes) {
        if (n.u > sweepClock) continue;
        const age = RM ? 1 : Math.min(1, (sweepClock - n.u) * 7.5);
        let dx = 0, dy = 0, proxBoost = 0;

        if (mouse.active && hovered !== n) {
          const vx = n.x - mouse.x;
          const vy = n.y - mouse.y;
          const d2 = vx * vx + vy * vy;
          if (d2 > 1 && d2 < 5600) {
            const dist = Math.sqrt(d2);
            const force = (1 - dist / 75);
            proxBoost = force * 0.25;
            dx = (vx / dist) * force * 2.4;
            dy = (vy / dist) * force * 2.4;
          }
        }

        const dimByLane = hoveredLane >= 0 && hoveredLane !== n.lane ? 0.24 : 1;
        ctx.globalAlpha = Math.min(1, (0.28 + 0.60 * age + proxBoost) * dimByLane);
        ctx.fillStyle = colors[n.colorIdx];
        const drawR = n.r * (1 + (1 - age) * 1.35) * (hovered === n ? 1.22 : 1);
        ctx.beginPath();
        ctx.arc(n.x + dx, n.y + dy, drawR, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (hovered && hovered.u <= sweepClock) {
        const col = colors[hovered.colorIdx];
        ctx.save();
        ctx.fillStyle = col;
        ctx.globalAlpha = 0.20;
        ctx.beginPath();
        ctx.arc(hovered.x, hovered.y, hovered.r + 9, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = 1;
        ctx.strokeStyle = isDark ? '#ffffff' : '#151831';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(hovered.x, hovered.y, hovered.r + 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (yearEl) {
        yearEl.textContent = String(uToDisplayYear(Math.min(1, sweepClock)));
      }
    }

    function tickLoop(ts) {
      let needsNext = false;
      if (sweepClock < 1.02) {
        const elapsed = Math.max(0, ts - sweepStart);
        sweepClock = Math.min(1.02, Math.pow(Math.min(1, elapsed / SWEEP_DUR), 0.88) * 1.02);
        if (sweepClock < 1.02) needsNext = true;
      }
      if (morphAnimating) {
        let maxDelta = 0;
        for (const n of nodes) {
          n.x += (n.tx - n.x) * 0.18;
          n.y += (n.ty - n.y) * 0.18;
          maxDelta = Math.max(maxDelta, Math.abs(n.tx - n.x), Math.abs(n.ty - n.y));
        }
        if (maxDelta > 0.25) {
          needsNext = true;
        } else {
          nodes.forEach((n) => { n.x = n.tx; n.y = n.ty; });
          morphAnimating = false;
        }
      }
      draw();
      if (needsNext) requestAnimationFrame(tickLoop);
    }

    function startSweep() {
      if (RM) {
        sweepClock = 1.02;
        draw();
        return;
      }
      sweepClock = 0;
      sweepStart = performance.now();
      requestAnimationFrame(tickLoop);
    }

    function triggerMorph() {
      computeLayout(false);
      if (RM) {
        nodes.forEach((n) => { n.x = n.tx; n.y = n.ty; });
        draw();
      } else {
        morphAnimating = true;
        requestAnimationFrame(tickLoop);
      }
    }

    cv.addEventListener('mousemove', (e) => {
      const rect = cv.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      mouse.x = mx;
      mouse.y = my;
      mouse.active = true;

      let best = null;
      let bestD2 = 256;
      for (const n of nodes) {
        if (n.u > sweepClock) continue;
        const d2 = (n.x - mx) * (n.x - mx) + (n.y - my) * (n.y - my);
        if (d2 < bestD2) {
          bestD2 = d2;
          best = n;
        }
      }

      let laneHit = -1;
      if (!best && mx >= bounds.left && mx <= bounds.left + 280 && my >= bounds.top && my <= bounds.bot) {
        const li = Math.floor((my - bounds.top) / bounds.laneH);
        const offsetInLane = (my - bounds.top) - li * bounds.laneH;
        if (li >= 0 && li < getLanes().length && offsetInLane <= 20) {
          laneHit = li;
        }
      }

      hovered = best;
      hoveredLane = laneHit;
      cv.style.cursor = (best || laneHit >= 0) ? 'pointer' : '';
      draw();

      if (best) {
        const p = best.p;
        const zh = STATE.lang === 'zh';
        const shortName = p.alias || (p.title.length > 54 ? p.title.slice(0, 52) + '…' : p.title);
        tip.innerHTML = `
          <div class="atlas-ftip-head">
            <span class="atlas-ftip-title">${escapeHtml(shortName)}</span>
            <span class="badge ${p.review_badge === 'FT' ? 'sand' : ''} mono" style="height:17px;font-size:10px;">${escapeHtml(partsBadgeText(p))} · ${p.review_badge}</span>
          </div>
          <div class="atlas-ftip-meta">${escapeHtml(p.date_display)} · ${escapeHtml(p.stage || 'Stage 2')} · ${escapeHtml(familyLabel(p))}</div>
          <div class="atlas-ftip-hint">${zh ? '点击圆点查看论文详情与 BibTeX →' : 'Click dot to inspect paper & BibTeX →'}</div>
        `;
        const tx = Math.min(window.innerWidth - 324, Math.max(12, e.clientX + 14));
        const ty = Math.min(window.innerHeight - 96, Math.max(12, e.clientY + 14));
        tip.style.left = tx + 'px';
        tip.style.top = ty + 'px';
        tip.classList.add('visible');
      } else {
        tip.classList.remove('visible');
      }
    });

    cv.addEventListener('mouseleave', () => {
      mouse.active = false;
      hovered = null;
      hoveredLane = -1;
      tip.classList.remove('visible');
      draw();
    });

    cv.addEventListener('click', () => {
      if (hovered) {
        tip.classList.remove('visible');
        openPaperModal(hovered.p.id);
      } else if (hoveredLane >= 0) {
        const ln = getLanes()[hoveredLane];
        clearFilterState();
        if (ln.filter.part) STATE.partFilter = ln.filter.part;
        if (ln.filter.sec) STATE.sectionFilter = ln.filter.sec;
        renderLibrary();
        document.getElementById('library').scrollIntoView({ behavior: 'smooth' });
      }
    });

    document.getElementById('atlasModeFamily').addEventListener('click', () => {
      if (ATLAS.mode === 'family') return;
      ATLAS.mode = 'family';
      document.getElementById('atlasModeFamily').classList.add('active');
      document.getElementById('atlasModeParadigm').classList.remove('active');
      triggerMorph();
    });

    document.getElementById('atlasModeParadigm').addEventListener('click', () => {
      if (ATLAS.mode === 'paradigm') return;
      ATLAS.mode = 'paradigm';
      document.getElementById('atlasModeParadigm').classList.add('active');
      document.getElementById('atlasModeFamily').classList.remove('active');
      triggerMorph();
    });

    document.getElementById('atlasReplayBtn').addEventListener('click', () => {
      startSweep();
    });

    window.addEventListener('resize', () => {
      computeLayout(true);
      draw();
    });
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => {
        computeLayout(true);
        draw();
      }).observe(cv);
    }

    ATLAS.redraw = () => draw();
    computeLayout(true);
    startSweep();
  }

  window.PWM_SURVEY = {
    syncLang: syncLangFromInternal,
    syncTheme: syncThemeFromInternal,
  };

  init();
})();
