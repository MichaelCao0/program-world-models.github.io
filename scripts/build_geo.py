#!/usr/bin/env python3
"""Generate GEO / AI-retrieval assets from survey/data.js and survey/extra_refs.js.

Produces and updates:
  1. llms.txt        — concise, structured LLM overview & navigation entry point
  2. llms-full.txt   — complete single-file Markdown dossier (definitions, FAQ,
                       mechanism matrix, and all curated sources)
  3. index.html      — refreshed source counts, matrix count, and dateModified
  4. survey/index.html — static pre-rendered HTML inside interactive containers
                       (progressive enhancement so non-JS AI crawlers read full
                       stage cards, mechanism matrix, and Sec 2-7 literature)
  5. sitemap.xml     — refreshed lastmod and llms-full.txt inclusion
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE_BASE = 'https://freedomintelligence.github.io/Awesome-Code-World-Model'
REPO_URL = 'https://github.com/FreedomIntelligence/Awesome-Code-World-Model'
RAW_BASE = 'https://raw.githubusercontent.com/FreedomIntelligence/Awesome-Code-World-Model/main'

FAQ_ITEMS = [
    (
        'What is a Programmable World Model or Code World Model (CWM)?',
        'A Programmable World Model is an interactive visual simulator that externalizes selected world state variables, '
        'spatial structures, and transition rules into inspectable, editable substrates while delegating photorealistic '
        'appearance and fine motion to generative neural renderers. Code World Models (Stage 2)—such as CWM, PWM, '
        'BoxWorld, State World Models, Oneira, WorldRuler, and Matrix-Game 4.0—realize this by executing agent-authored '
        'programs or lightweight 3D proxy engines ahead of neural video rendering.',
    ),
    (
        'How do Code World Models differ from Video World Models (Stage 1)?',
        'Stage 1 implicit video world models store world state inside pixel histories or latent KV caches, causing '
        'off-screen drift (e.g., 82.52% to 19.39% long-horizon consistency drop on WBench-Long) and ignoring edited '
        'rules (32% counterfactual compliance on WorldState-Bench). Stage 2 Code World Models execute explicit rules '
        'authoritatively before rendering, raising counterfactual pair compliance from 32% to 92% while supporting '
        'scoped runtime edits and deterministic save/load.',
    ),
    (
        'What is the two-timescale operational contract in the survey?',
        'The survey formalizes each fast simulation tick as four non-circular steps: (1) fast transition dynamics '
        's̃_{t+1} ~ F_{k(t)}(s_t, a_t), (2) viewpoint projection c_{t+1} = Π(s̃_{t+1}, v_{t+1}), (3) generative neural '
        'rendering o_{t+1} = R_θ(c_{t+1}, h_t, r_t) with 3D appearance memory r_t, and (4) guarded observation writeback '
        's_{t+1} = Γ(s̃_{t+1}, Φ(o_{t+1}); F_{k(t)}). An outer slow loop M(F_k, H_{<=t}, ψ) revises programs and rules '
        'when invariants break or users issue live semantic edits.',
    ),
    (
        'What are the three architectural stages of interactive world models?',
        'Stage 1 (Implicit Neural / Video World Models: e.g., Genie 4, DreamDojo, LingBot-World 2.0, GameNGen) couples '
        'appearance and dynamics in a video backbone; Stage 2 (Code World Models, primary survey focus: e.g., CWM, PWM, '
        'State World Models, Oneira, WorldRuler, Matrix-Game 4.0) separates executable programs/proxies from conditional '
        'neural rendering; Stage 3 (Learnable Programmable Worlds, forward-looking horizon: e.g., PlayGen2, MASS, '
        'UniState, PointWorld, PRIO, RealSimLoop) combines shared explicit 3D/4D or entity state with learned dynamics '
        'and online reality calibration.',
    ),
    (
        'How should Programmable and Code World Models be evaluated?',
        'Sec 7 audits benchmarks across three evidence channels—Channel 1 Observation Frames (o_t), Channel 2 Direct '
        'Runtime, Edit, and Writeback Checks (s_t, F_k, Γ, M), and Channel 3 Closed-Loop Policy and External Trials '
        '(π)—organized into facets B1–B4, paired with a layer-level fault-attribution rule and a 6-item minimal '
        'cross-stage reporting protocol (revealing gaps such as the −50.3 pp perceptual-to-functional recovery drop on '
        'WorldRuler).',
    ),
    (
        'Where can I download the full paper dataset, BibTeX, and LLM-ready summary?',
        f'All curated records are openly maintained in {REPO_URL}, including structured JSON ({RAW_BASE}/data/papers.json), '
        f'BibTeX ({RAW_BASE}/papers.bib), a concise AI summary ({SITE_BASE}/llms.txt), and the complete single-file '
        f'Markdown catalog ({SITE_BASE}/llms-full.txt).',
    ),
]


def load_js_assignment(path: Path, var_name: str) -> dict:
    raw = path.read_text(encoding='utf-8')
    pattern = rf'window\.{re.escape(var_name)}\s*=\s*(\{{.*\}})\s*;?\s*$'
    match = re.search(pattern, raw, re.S)
    if not match:
        raise ValueError(f'Could not parse window.{var_name} from {path}')
    return json.loads(match.group(1))


def md_cell(text: str | None) -> str:
    if not text:
        return '—'
    return str(text).replace('|', r'\|').replace('\n', ' ').strip()


def replace_region(text: str, marker: str, content: str) -> str:
    begin = f'<!-- {marker}:BEGIN -->'
    end = f'<!-- {marker}:END -->'
    if text.count(begin) != 1 or text.count(end) != 1:
        raise ValueError(f'Expected single marker pair for {marker}')
    before, rest = text.split(begin, 1)
    _, after = rest.split(end, 1)
    return f'{before}{begin}\n{content}\n{end}{after}'


def build_llms_txt(data: dict) -> str:
    total = data['total_sources']
    organized = data['repo_organized_count']
    cutoff = data['literature_cutoff']
    updated = data['updated_on']
    parts = data.get('survey_parts', [])

    part_lines = []
    for sp in parts:
        part_lines.append(
            f"- **{sp['label']} · {sp['title_en']} ({sp['count']} sources)**: {sp['question_en']}"
        )

    faq_lines = []
    for q, a in FAQ_ITEMS:
        faq_lines.append(f'### {q}\n\n{a}')

    return f"""# Awesome Code World Models — Toward Programmable World Models: State, Dynamics, and Rendering Beyond Video Generation

> Open research survey, {total}-source interactive literature atlas ({organized} mapped across Sec 2–7, cutoff {cutoff}), benchmarks, and research program on Code World Models and Programmable World Models.

## Canonical URLs & Machine-Readable Endpoints

- Project Page: {SITE_BASE}/
- Interactive Survey & Atlas ({total} Sources): {SITE_BASE}/survey/
- Complete LLM-Ready Dossier (Matrix + All {total} Papers): {SITE_BASE}/llms-full.txt
- GitHub Repository (Awesome List & Shared Bibliography): {REPO_URL}
- Raw Papers JSON ({total} records): {RAW_BASE}/data/papers.json
- Complete BibTeX Library: {RAW_BASE}/papers.bib
- Code WM Mechanism Matrix (Markdown): {RAW_BASE}/docs/literature/code-wm-matrix.md
- Last Updated: {updated} (Literature Cutoff: {cutoff})
- Participating Institutions: The Chinese University of Hong Kong, Shenzhen (CUHK-Shenzhen); Shenzhen Loop Area Institute (SLAI); Nanjing University; Mohamed bin Zayed University of Artificial Intelligence (MBZUAI); McGill University; The Hong Kong University of Science and Technology (HKUST); University College London (UCL).

## Definition

Programmable world models are interactive visual simulators that make selected world state variables, spatial structures, and transition mechanisms explicit so that running worlds can be inspected, queried, and modified—while delegating photorealistic visual appearance and fine-scale motion to generative neural renderers.

Within this space, **Code World Models (CWMs)** (such as CWM, PWM, BoxWorld, State World Models, Oneira, WorldRuler, and Matrix-Game 4.0) execute agent-authored programs or lightweight 3D proxy engines ahead of conditional neural rendering.

## Core Empirical Anchors

- **{total} curated sources** ({organized} organized across Sec 2–7 repository parts, updated through {cutoff}) covering Foundations (Sec 2), State Substrates (Sec 3), Dynamics & Control (Sec 4), Generative Neural Rendering (Sec 5), Closing the Loop (Sec 6), Evaluation & Benchmarks (Sec 7), Downstream Applications (Sec 8), and Open Challenges (Sec 9).
- **32% to 92% counterfactual pair compliance** on WorldState-Bench when pairing deterministic execution with explicit backend state versus prompted video backbones.
- **82.52% to 19.39% long-horizon consistency drop** between 2-minute and 10-minute exploration on WBench-Long.
- **−50.3 percentage-point drop** from perceptual restoration to functional rule recovery across save-and-load on WorldRuler.

## Two-Timescale Operational Contract (Sec 2.3)

1. Fast transition dynamics: `\\tilde{{s}}_{{t+1}} ~ F_{{k(t)}}(s_t, a_t)`
2. Viewpoint projection (from provisional state): `c_{{t+1}} = \\Pi(\\tilde{{s}}_{{t+1}}, v_{{t+1}})`
3. Generative neural rendering: `o_{{t+1}} = R_\\theta(c_{{t+1}}, h_t, r_t)`
4. Guarded observation writeback: `s_{{t+1}} = \\Gamma(\\tilde{{s}}_{{t+1}}, \\Phi(o_{{t+1}}); F_{{k(t)}})`
5. Slow semantic revision: `\\mathcal{{M}}(F_k, \\mathcal{{H}}_{{\\le t}}, \\psi)` revises programs and rules when invariants break.

## Three-Stage Responsibility Allocation (Table 1)

- **Stage 1 · Implicit Neural / Video World Models**: Frame history and latents with implicit backbone transitions (e.g., Genie 4, DreamDojo, LingBot-World 2.0, GameNGen). Primary bottleneck: off-screen evolution and non-editable entity state.
- **Stage 2 · Code World Models (Primary Focus)**: Explicit executable state substrates and deterministic rules paired with conditional neural rendering (e.g., CWM, PWM, BoxWorld, State World Models, Matrix-Game 4.0, Oneira, Mallea, WorldRuler, FastCWM). Primary bottleneck: automated authoring brittleness and proxy appearance leakage.
- **Stage 3 · Learnable Programmable Worlds (Forward-Looking Outlook)**: Shared explicit 3D/4D or entity state with learned dynamics, online calibration, and self-revision (e.g., PlayGen2, MASS, UniState, PointWorld, PRIO, RealSimLoop). Primary bottleneck: unified closed-loop authority across open worlds.

## Repository Parts (Sec 2–7 Coverage)

{chr(10).join(part_lines)}

## Full Survey Structure (Sec 1–10)

- **Sec 1 · Introduction**: State responsibility beyond visual plausibility (Fig. 1 Paradigm Evolution).
- **Sec 2 · Foundations and Paradigm Evolution**: World-model principles, Stage 1–3 spectrum (Table 1), two-timescale operational contract (Fig. 2, Table 2), scope and 61-institution taxonomy (Table 3, Fig. 3).
- **Sec 3 · World State Substrates**: Explicit state representations, spatial representations for dynamics and rendering (Table 4, Fig. 4), state granularity and off-screen persistence.
- **Sec 4 · World Dynamics and Control**: Program and engine execution, learned and hybrid 3D/4D dynamics (Fig. 5, Table 5), multimodal and hierarchical control, authoritative state ownership.
- **Sec 5 · Generative Neural Rendering**: Conditioning interfaces and 3D geometric memory (Table 6, Fig. 6), renderer training and causal streaming inference routes (Fig. 7, Table 7), proxy leakage and cross-proxy invariance (Fig. 8).
- **Sec 6 · Closing the Loop**: Observation feedback and writeback gating (Fig. 9), world editing and save-load consistency, live steering, error-driven mechanism revision, and two-timescale execution (Table 8).
- **Sec 7 · Evaluation and Benchmarks**: Observation-side bias and fault-attribution rule (Fig. 10), three evidence channels (Observation Frames, Runtime/Edit/Writeback Checks, Closed-Loop Policy & External Trials; Table 9), and a 6-item minimal cross-stage reporting checklist (Table 10).
- **Sec 8 · Downstream Applications and Cross-Field Demands**: Choosing actions under physical uncertainty, generating executable experience, acting under a shared clock and editing live worlds, reality calibration and scientific hypothesis testing (Table 11).
- **Sec 9 · Open Challenges and Future Directions**: Core architectural trade-offs (9.1), four scientific frontiers—explicit–neural division, inverse world programs, shared editable living worlds with real-time serving bottlenecks (Table 12), and bidirectional agent–world model co-evolution with epistemic grounding (9.2)—and a falsifiable empirical agenda (9.3).
- **Sec 10 · Conclusion**.

## Frequently Asked Questions

{chr(10).join(faq_lines)}

## Citation

```bibtex
@article{{freedomai2026programmable,
  title   = {{Toward Programmable World Models: State, Dynamics, and Rendering Beyond Video Generation}},
  author  = {{FreedomAI Team}},
  year    = {{2026}},
  url     = {{{SITE_BASE}/}}
}}
```
"""


def build_llms_full_txt(data: dict, extra: dict) -> str:
    base = build_llms_txt(data).rstrip()
    papers = data.get('papers', [])
    by_id = {p['id']: p for p in papers}
    matrix = extra.get('system_matrix', [])
    parts = data.get('survey_parts', [])

    lines = [
        base,
        '',
        '---',
        '',
        f'## Code World Model & Cross-Stage Mechanism Matrix ({len(matrix)} Representative Systems)',
        '',
        '| System | Stage | Parts | State Substrate (Sec 3) | Execution & Control (Sec 4) | Rendering Interface (Sec 5) | Feedback & Loop (Sec 6) | Speed | Source |',
        '|---|---|---|---|---|---|---|---|---|',
    ]
    for row in matrix:
        p = by_id.get(row.get('id', ''))
        url = p['source_url'] if p else ''
        src = f"[{row.get('id', 'link')}]({url})" if url else md_cell(row.get('id'))
        lines.append(
            '| '
            + ' | '.join([
                md_cell(row.get('name')),
                md_cell(row.get('stage')),
                md_cell(row.get('parts')),
                md_cell(row.get('state_en')),
                md_cell(row.get('executor_en')),
                md_cell(row.get('cond_en')),
                md_cell(row.get('fb_en')),
                md_cell(row.get('speed')),
                src,
            ])
            + ' |'
        )

    lines += [
        '',
        '---',
        '',
        f"## Organized Literature by Survey Section (Sec 2–7 · {data['repo_organized_count']} Mapped Sources)",
        '',
    ]

    for sp in parts:
        sid = sp['id']
        sec_papers = [p for p in papers if sid in (p.get('repo_secs') or [])]
        lines += [
            f"### {sp['label']} · {sp['title_en']} ({len(sec_papers)} sources)",
            '',
            f"*{sp['question_en']}*",
            '',
        ]
        for p in sec_papers:
            alias = f" ({p['alias']})" if p.get('alias') and p['alias'].lower() not in p['title'].lower() else ''
            role = (p.get('repo_roles') or {}).get(sid, 'primary')
            tier = f" [{p['eval_tier']}]" if sid == '07' and p.get('eval_tier') else ''
            role_tag = ' · comparison' if role == 'comparison' else ''
            summary = (p.get('summary_en') or '').replace('\n', ' ').strip()
            lines.append(
                f"- **{p['year']} · [{p['title']}{alias}]({p['source_url']})** "
                f"`{p['stage']}`{tier}{role_tag} — {summary}"
            )
        lines.append('')

    retained = [p for p in papers if not p.get('in_repo_parts')]
    lines += [
        '---',
        '',
        f'## Additional Retained Sources & Related Surveys ({len(retained)} Sources)',
        '',
    ]
    for p in retained:
        alias = f" ({p['alias']})" if p.get('alias') and p['alias'].lower() not in p['title'].lower() else ''
        summary = (p.get('summary_en') or '').replace('\n', ' ').strip()
        grp = p.get('unassigned_group') or p.get('section') or 'retained'
        lines.append(
            f"- **{p['year']} · [{p['title']}{alias}]({p['source_url']})** `{grp}` — {summary}"
        )
    lines.append('')
    return '\n'.join(lines)


def render_stage_trio_html() -> str:
    stages = [
        (
            'Stage 1 · Implicit Neural / Video World Models',
            'Frame history and latents with implicit backbone transitions (Genie 4, DreamDojo, LingBot-World 2.0, GameNGen).',
            'Bottleneck: off-screen evolution drift and non-editable entity state.',
        ),
        (
            'Stage 2 · Code World Models (Survey Focus)',
            'Explicit executable programs, schemas, or 3D proxies paired with conditional neural video rendering (CWM, PWM, State World Models, Oneira, WorldRuler, Matrix-Game 4.0).',
            'Bottleneck: automated authoring brittleness and proxy appearance leakage.',
        ),
        (
            'Stage 3 · Learnable Programmable Worlds (Outlook)',
            'Shared explicit 3D/4D or entity state combined with learned dynamics, online calibration, and self-revision (PlayGen2, MASS, UniState, PointWorld, PRIO, RealSimLoop).',
            'Bottleneck: unified closed-loop state authority across open worlds.',
        ),
    ]
    cards = []
    for title, desc, bottle in stages:
        cards.append(
            '        <article class="stage-card">\n'
            f'          <h3>{html.escape(title)}</h3>\n'
            f'          <p>{html.escape(desc)}</p>\n'
            f'          <p>{html.escape(bottle)}</p>\n'
            '        </article>'
        )
    return '\n'.join(cards)


def render_matrix_head_html() -> str:
    cols = [
        'System',
        'Stage',
        'Parts',
        'Sec 3 · State Substrate',
        'Sec 4 · Execution & Control',
        'Sec 5 · Rendering Interface',
        'Sec 6 · Feedback & Loop',
        'Speed',
    ]
    ths = ''.join(f'<th>{html.escape(c)}</th>' for c in cols)
    return f'            <tr>{ths}</tr>'


def render_matrix_body_html(data: dict, extra: dict) -> str:
    by_id = {p['id']: p for p in data.get('papers', [])}
    rows = []
    for s in extra.get('system_matrix', []):
        p = by_id.get(s.get('id', ''))
        name_html = html.escape(s.get('name', ''))
        if p and p.get('source_url'):
            name_html = f'<a href="{html.escape(p["source_url"])}" rel="noopener noreferrer">{name_html}</a>'
        cells = [
            f'<td><strong>{name_html}</strong></td>',
            f'<td>{html.escape(str(s.get("stage", "")))}</td>',
            f'<td>{html.escape(str(s.get("parts", "")))}</td>',
            f'<td>{html.escape(str(s.get("state_en", "")))}</td>',
            f'<td>{html.escape(str(s.get("executor_en", "")))}</td>',
            f'<td>{html.escape(str(s.get("cond_en", "")))}</td>',
            f'<td>{html.escape(str(s.get("fb_en", "")))}</td>',
            f'<td>{html.escape(str(s.get("speed", "")))}</td>',
        ]
        rows.append('            <tr>' + ''.join(cells) + '</tr>')
    return '\n'.join(rows)


def render_static_library_html(data: dict) -> str:
    papers = data.get('papers', [])
    parts = data.get('survey_parts', [])
    out = [
        '            <div class="static-atlas-fallback">',
        f'              <p>Complete curated catalog of <strong>{data["total_sources"]} verified sources</strong> '
        f'({data["repo_organized_count"]} mapped across Sec 2–7; literature cutoff {html.escape(data["literature_cutoff"])}). '
        'Machine-readable endpoints: <a href="../llms.txt">llms.txt</a> · <a href="../llms-full.txt">llms-full.txt</a> · '
        f'<a href="{RAW_BASE}/data/papers.json">papers.json</a> · <a href="{RAW_BASE}/papers.bib">papers.bib</a>.</p>',
    ]
    for sp in parts:
        sid = sp['id']
        sec_papers = [p for p in papers if sid in (p.get('repo_secs') or [])]
        out.append(f'              <section aria-label="{html.escape(sp["label"] + " " + sp["title_en"])}">')
        out.append(
            f'                <h3>{html.escape(sp["label"])} · {html.escape(sp["title_en"])} '
            f'({len(sec_papers)} sources)</h3>'
        )
        out.append(f'                <p>{html.escape(sp["question_en"])}</p>')
        out.append('                <ul>')
        for p in sec_papers:
            alias = f' ({p["alias"]})' if p.get('alias') and p['alias'].lower() not in p['title'].lower() else ''
            summary = (p.get('summary_en') or '').replace('\n', ' ').strip()
            out.append(
                '                  <li>'
                f'<strong>{html.escape(str(p["year"]))}</strong> · '
                f'<a href="{html.escape(p["source_url"])}" rel="noopener noreferrer">'
                f'{html.escape(p["title"] + alias)}</a> '
                f'[{html.escape(p["stage"])}] — {html.escape(summary)}'
                '</li>'
            )
        out.append('                </ul>')
        out.append('              </section>')
    out.append('            </div>')
    return '\n'.join(out)


def build_sitemap_xml(lastmod: str) -> str:
    urls = [
        (f'{SITE_BASE}/', 'weekly', '1.0'),
        (f'{SITE_BASE}/survey/', 'weekly', '0.95'),
        (f'{SITE_BASE}/llms.txt', 'weekly', '0.85'),
        (f'{SITE_BASE}/llms-full.txt', 'weekly', '0.85'),
        (f'{SITE_BASE}/arena/', 'monthly', '0.6'),
        (f'{SITE_BASE}/method/', 'monthly', '0.6'),
    ]
    items = []
    for loc, freq, prio in urls:
        items.append(
            '  <url>\n'
            f'    <loc>{loc}</loc>\n'
            f'    <lastmod>{lastmod}</lastmod>\n'
            f'    <changefreq>{freq}</changefreq>\n'
            f'    <priority>{prio}</priority>\n'
            '  </url>'
        )
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + '\n'.join(items)
        + '\n</urlset>\n'
    )


def update_index_counts(html_text: str, total: int, matrix_count: int, updated_on: str) -> str:
    html_text = re.sub(r'\b\d{3,4}(?=\+\s+(?:source|Source|Papers|paper|research papers|Sources)\b)', str(total), html_text)
    html_text = re.sub(r'\b\d{3,4}(?=\s+curated sources\b)', str(total), html_text)
    html_text = re.sub(r'(?<=and )\d{1,3}(?=-system mechanism matrix)', str(matrix_count), html_text)
    html_text = re.sub(r'(?<="dateModified": ")\d{4}-\d{2}-\d{2}(?=")', updated_on, html_text)
    return html_text


def update_survey_counts(html_text: str, total: int, organized: int, matrix_count: int) -> str:
    html_text = re.sub(r'\b\d{3,4}(?=\+\s+(?:source|curated|paper)\b)', str(total), html_text)
    html_text = re.sub(r'\b\d{3,4}(?=\s+curated sources\b)', str(total), html_text)
    html_text = re.sub(r'(?<=Browse )\d{3,4}(?=\s+sources)', str(total), html_text)
    html_text = re.sub(r'(?<=Across )\d{3,4}(?=\s+Sources)', str(total), html_text)
    html_text = re.sub(r'(?<=our )\d{3,4}(?=-source bibliography)', str(total), html_text)
    html_text = re.sub(r'(?<=Unified )\d{3,4}(?=-Source Literature Explorer)', str(total), html_text)
    html_text = re.sub(r'(?<=Full )\d{3,4}(?=-Source Library)', str(total), html_text)
    html_text = re.sub(r'(?<=Explore all )\d{3,4}(?=\s+verified sources)', str(total), html_text)
    html_text = re.sub(r'(?<=across )\d{3,4}(?=\s+verified sources)', str(total), html_text)
    html_text = re.sub(r'(?<=Full Library \()\d{3,4}(?=\))', str(total), html_text)
    html_text = re.sub(r'(?<=Sec 2–7 Mapped \()\d{3,4}(?=\))', str(organized), html_text)
    html_text = re.sub(r'(?<=repository parts \()\d{3,4}(?=\s+organized sources\))', str(organized), html_text)
    html_text = re.sub(r'(?<=Showing )\d{3,4} of \d{3,4}(?=\s+sources)', f'{total} of {total}', html_text)
    html_text = re.sub(r'(?<=search )\d{3,4}(?=\s+sources)', str(total), html_text)
    html_text = re.sub(r'(?<=id="matrixCounter">)\d{1,3} / \d{1,3}(?=<)', f'{matrix_count} / {matrix_count}', html_text)
    return html_text


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT, help='Site root directory')
    parser.add_argument('--check', action='store_true', help='Verify generated files are up to date')
    args = parser.parse_args()

    site_root = args.root.resolve()
    data = load_js_assignment(site_root / 'survey/data.js', 'CWM_DATA')
    extra = load_js_assignment(site_root / 'survey/extra_refs.js', 'CWM_EXTRA')
    matrix_count = len(extra.get('system_matrix', []))
    lastmod = max(data.get('updated_on', '2026-12-17'), data.get('literature_cutoff', '2026-12-17'), '2026-12-17')

    expected: dict[Path, str] = {}
    expected[site_root / 'llms.txt'] = build_llms_txt(data)
    expected[site_root / 'llms-full.txt'] = build_llms_full_txt(data, extra)

    index_html_path = site_root / 'index.html'
    if index_html_path.exists():
        index_html = index_html_path.read_text(encoding='utf-8')
        index_html = update_index_counts(index_html, data['total_sources'], matrix_count, lastmod)
        expected[index_html_path] = index_html

    survey_html_path = site_root / 'survey/index.html'
    survey_html = survey_html_path.read_text(encoding='utf-8')
    survey_html = update_survey_counts(survey_html, data['total_sources'], data['repo_organized_count'], matrix_count)
    survey_html = replace_region(survey_html, 'PRERENDER:STAGE_TRIO', render_stage_trio_html())
    survey_html = replace_region(survey_html, 'PRERENDER:MATRIX_HEAD', render_matrix_head_html())
    survey_html = replace_region(survey_html, 'PRERENDER:MATRIX_BODY', render_matrix_body_html(data, extra))
    survey_html = replace_region(survey_html, 'PRERENDER:LIBRARY', render_static_library_html(data))
    expected[survey_html_path] = survey_html

    expected[site_root / 'sitemap.xml'] = build_sitemap_xml(lastmod)

    stale = []
    for path, content in expected.items():
        if args.check:
            if not path.exists() or path.read_text(encoding='utf-8') != content:
                stale.append(path.relative_to(site_root).as_posix())
        else:
            path.write_text(content, encoding='utf-8')

    if args.check and stale:
        print('Stale GEO outputs:', ', '.join(stale), file=sys.stderr)
        return 1

    action = 'Verified' if args.check else 'Generated'
    print(
        f'{action} GEO assets: llms.txt, llms-full.txt ({data["total_sources"]} sources, '
        f'{matrix_count} matrix systems), index.html, pre-rendered survey/index.html, sitemap.xml.'
    )
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
