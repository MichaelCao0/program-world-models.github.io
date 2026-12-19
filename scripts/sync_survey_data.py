#!/usr/bin/env python3
"""Sync library sources and Sec 2–7 organization from FreedomIntelligence/Awesome-Code-World-Model into survey/data.js."""
import argparse
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOCAL_AWESOME = ROOT.parent / 'Awesome-Code-World-Model' / 'data'
REMOTE_BASE = 'https://raw.githubusercontent.com/FreedomIntelligence/Awesome-Code-World-Model/main/data'
DEPTHS = {'targeted_fulltext': 'FT', 'abstract': 'A', 'metadata': 'M'}

FEEDBACK_NOTES = {
    '2610.01614': {
        'stage': 'Stage 2',
        'regime': 'Gated Entity Registration',
        'note_en': 'Observations register newly appearing objects back into persistent agent-managed world state.',
        'note_zh': '生成视频中新出现的实体经门控注册写回持久世界状态表（Sec 6 闭环反馈）。',
    },
    '2611.19247': {
        'stage': 'Stage 2',
        'regime': 'Engine-Authoritative Rendering',
        'note_en': 'Game engine computes event timing, outcomes, and camera state before generative video rendering.',
        'note_zh': '游戏引擎权威计算事件时机、结果与相机状态，再驱动生成式视频渲染。',
    },
    '2610.25414': {
        'stage': 'Stage 3',
        'regime': '3D Geometry Writeback',
        'note_en': 'User prescribes 6-DoF edits while physical responses register 3D geometry and latents back into memory.',
        'note_zh': '6-DoF 编辑触发物理响应，并将受影响区域的 3D 几何与潜变量写回持久记忆。',
    },
    '2609.26458': {
        'stage': 'Stage 2',
        'regime': 'Appearance Memory Feedback',
        'note_en': 'Three.js whitebox owns structure and dynamics while rendered surface colors update appearance memory.',
        'note_zh': 'Three.js 白模掌握几何与状态演化，扩散渲染的表面颜色回写至外观记忆。',
    },
    '2610.26811': {
        'stage': 'Stage 2',
        'regime': 'Rule-Checked Visual Anchor',
        'note_en': 'Typed runtime executes rules authoritatively before frozen video rendering; accepts rule-compatible updates only.',
        'note_zh': '类型化运行时先权威执行规则再生成视频，仅接受与已确定规则结果兼容的观察更新。',
    },
    '2608.25927': {
        'stage': 'Stage 2',
        'regime': 'One-Way Proxy Stream',
        'note_en': 'Coding agent maintains executable state separated from visual state, compiling coarse proxy video + text.',
        'note_zh': '编码智能体分开维护可执行状态与视觉状态，编译为粗 proxy 视频与文本条件。',
    },
    '2609.10540': {
        'stage': 'Stage 2',
        'regime': '3D OBB + Appearance Memory',
        'note_en': 'Lightweight engine checks actions over 3D OBBs and rules; rendering memory updates stay separate from world rules.',
        'note_zh': '轻量引擎在 3D OBB 与规则上检查并提交动作后果；渲染记忆更新与世界规则分开记录。',
    },
    '2610.27999': {
        'stage': 'Stage 2',
        'regime': 'Engine-to-Autoregressive Stream',
        'note_en': 'Engine holds game entities and rules while coding agent modifies scenes; low-poly proxy drives autoregressive video.',
        'note_zh': '引擎持有实体与交互规则并由 coding agent 改写场景，低模 proxy 驱动实时自回归视频。',
    },
    '2611.24869': {
        'stage': 'Stage 2',
        'regime': '3D Rule Graph + Binding Update',
        'note_en': 'Executable 3D rule graph coordinates configurable rules, entity states, video generation, and instance bindings.',
        'note_zh': '可执行三维规则图协调可配置规则、实体状态、视频生成与实例感知绑定。',
    },
}


def fetch_json(filename, prefer_remote=False):
    if prefer_remote:
        try:
            with urllib.request.urlopen(f'{REMOTE_BASE}/{filename}', timeout=15) as resp:
                return json.loads(resp.read().decode('utf-8'))
        except Exception:
            pass
    local_file = LOCAL_AWESOME / filename
    if local_file.exists():
        return json.loads(local_file.read_text(encoding='utf-8'))
    with urllib.request.urlopen(f'{REMOTE_BASE}/{filename}', timeout=15) as resp:
        return json.loads(resp.read().decode('utf-8'))


def record_date(p):
    return p.get('first_public_date') or p['available_by']


def display_date(p):
    return p['first_public_date'] if p.get('first_public_date') else 'by ' + p['available_by']


def bib_escape(value):
    replacements = {
        '\\': r'\textbackslash{}',
        '&': r'\&',
        '%': r'\%',
        '_': r'\_',
        '#': r'\#',
        '$': r'\$',
        '{': r'\{',
        '}': r'\}',
    }
    return ''.join(replacements.get(c, c) for c in value)


def single_bibtex(p):
    authors = [
        '{' + bib_escape(a) + '}' if a.lower().endswith(' team') else bib_escape(a)
        for a in p['authors']
    ]
    fields = [
        ('title', '{' + bib_escape(p['title']) + '}'),
        ('author', ' and '.join(authors)),
        ('year', str(p['year'])),
    ]
    if 'arxiv_id' in p:
        fields += [('eprint', p['arxiv_id']), ('archivePrefix', 'arXiv')]
    if 'doi' in p:
        fields.append(('doi', p['doi']))
    fields.append(('url', p['source_url']))
    if p.get('source_type') == 'project':
        note = (
            'Project resource; verified available by ' + p['available_by'] + '; first release date unverified'
            if not p.get('first_public_date')
            else 'Project resource; date follows the cited author announcement'
        )
        fields.append(('note', note))
    lines = ['@misc{' + p['citation_key'] + ',']
    lines.extend(f'  {k} = {{{v}}},' for k, v in fields)
    lines.append('}')
    return '\n'.join(lines)


def clean_legacy_summary(text):
    if not text:
        return text
    s = text
    s = re.sub(r'^L1 paradigm anchor:\s*', 'Prompted-LM comparator: ', s)
    s = re.sub(r'^L3 shared-dynamics system:\s*', 'Shared-dynamics system: ', s)
    s = re.sub(r'^L4\s+([a-z0-9])', lambda m: m.group(1).upper(), s)
    s = re.sub(r'\b(Canonical|Foundational)\s+L4\s+', r'\1 ', s)
    s = re.sub(r'\bas an L1 world model\b', 'as a prompted text world model', s)
    s = re.sub(r'L1\s*范式锚点[：:]\s*', '提示词世界模型对照：', s)
    s = re.sub(r'L1\s*范式(?:核心代表|关键诊断)[：:]\s*', '提示词世界模型对照：', s)
    s = re.sub(r'L3\s*共享动力学(?:系统|代表)[：:]\s*', '共享动力学系统：', s)
    s = re.sub(r'\s*\bL[0-4]\s*(?=(显式|持久三维|纯?帧空间|隐式?潜|隐空间|世界模型|神经))', '', s)
    return s


def infer_stage(p, ugroup, repo_secs, subsecs):
    tags = set(p.get('tags', []))
    if ugroup == 'benchmark' or (repo_secs == ['07']):
        return 'Evaluation'
    if ugroup == 'survey':
        return 'Survey'
    if any(s in subsecs for s in ('3.2', '4.2')) and ugroup == 'comparator':
        return 'Stage 3'
    if ugroup == 'comparator':
        if any(t in tags for t in ('explicit-3d-state', 'spatial-memory', '4d-world-model')):
            return 'Stage 3'
        return 'Stage 1'
    if p['section'] in ('worldcoder', 'code_as_world', 'vibeworlding') or ugroup == 'gui':
        return 'Stage 2'
    return 'Stage 2'


def infer_fallback_part(p, ugroup):
    if ugroup == 'benchmark':
        return '07'
    if ugroup in ('survey', 'comparator'):
        return '02'
    if p['section'] == 'vibeworlding':
        return '03'
    if p['section'] == 'code_as_world':
        return '05'
    if p['section'] == 'worldcoder' or ugroup == 'gui':
        return '04'
    return '02'


def build_month_axis(items, cutoff_date):
    """Build a continuous YYYY-MM axis from 2025-01 through the latest month in the corpus."""
    max_ym = (cutoff_date or '2026-12')[:7]
    for it in items:
        ym = (it.get('date_sort') or '')[:7]
        if len(ym) == 7 and ym[4] == '-' and ym > max_ym:
            max_ym = ym
    if max_ym < '2025-01':
        max_ym = '2026-12'
    end_y, end_m = int(max_ym[:4]), int(max_ym[5:7])
    months = []
    y, m = 2025, 1
    while (y, m) <= (end_y, end_m):
        months.append(f'{y:04d}-{m:02d}')
        m += 1
        if m > 12:
            m = 1
            y += 1
    return months


def main():
    parser = argparse.ArgumentParser(description='Sync Awesome-Code-World-Model data into survey/data.js')
    parser.add_argument('--remote', action='store_true', help='Prefer GitHub raw upstream JSON over local checkout')
    parser.add_argument('--out', default=str(ROOT / 'survey' / 'data.js'), help='Output path for data.js')
    parser.add_argument('--skip-geo', action='store_true', help='Skip running scripts/build_geo.py after syncing data.js')
    args = parser.parse_args()
    prefer_remote = args.remote
    out_path = Path(args.out)
    try:
        papers_data = fetch_json('papers.json', prefer_remote=prefer_remote)
        class_data = fetch_json('classification.json', prefer_remote=prefer_remote)
        zh_data = fetch_json('readme.zh-CN.json', prefer_remote=prefer_remote)
        reading_view = fetch_json('reading-view.json', prefer_remote=prefer_remote)
    except Exception as exc:
        if out_path.exists():
            print(f'Warning: data fetch skipped ({exc}); keeping existing {out_path}')
            return
        raise

    unassigned = {r['id']: r['unassigned_group'] for r in class_data['records'] if r.get('unassigned_group')}
    btargets = {r['id']: r['benchmark_target'] for r in class_data['records'] if r.get('benchmark_target')}
    comparisons = {r['id']: (r['comparison'], r['comparison_zh']) for r in class_data['records'] if r.get('comparison')}

    # Build Sec 2-7 assignments from reading-view.json
    repo_assignments = reading_view.get('repo_assignments', {})
    eval_tiers_map = {}
    for tier_key, pids in reading_view.get('repo_evaluation_tiers', {}).items():
        for pid in pids:
            eval_tiers_map[pid] = tier_key

    paper_secs_map = {}
    paper_subsecs_map = {}
    paper_roles_map = {}
    organized_ids = set()

    for sub_key, assign in repo_assignments.items():
        sec_id = f"{int(sub_key.split('.')[0]):02d}"
        for pid in assign.get('ids', []):
            organized_ids.add(pid)
            paper_secs_map.setdefault(pid, set()).add(sec_id)
            paper_subsecs_map.setdefault(pid, []).append(sub_key)
            paper_roles_map.setdefault(pid, {})[sec_id] = 'primary'
        for pid in assign.get('comparison_ids', []):
            organized_ids.add(pid)
            paper_secs_map.setdefault(pid, set()).add(sec_id)
            paper_subsecs_map.setdefault(pid, []).append(sub_key)
            paper_roles_map.setdefault(pid, {}).setdefault(sec_id, 'comparison')

    records = sorted(papers_data['papers'], key=lambda p: (record_date(p), p['id']), reverse=True)
    items = []
    for p in records:
        pid = p['id']
        ug = unassigned.get(pid)
        bt = btargets.get(pid)
        comp = comparisons.get(pid)
        fb = FEEDBACK_NOTES.get(pid)
        r_secs = sorted(paper_secs_map.get(pid, set()))
        r_subsecs = sorted(set(paper_subsecs_map.get(pid, [])))
        r_roles = paper_roles_map.get(pid, {})
        primary_secs = [s for s in r_secs if r_roles.get(s) == 'primary']
        primary_part = (primary_secs[0] if primary_secs else (r_secs[0] if r_secs else infer_fallback_part(p, ug)))
        stage = fb['stage'] if fb else infer_stage(p, ug, r_secs, r_subsecs)

        items.append({
            'id': pid,
            'citation_key': p['citation_key'],
            'title': p['title'],
            'alias': p.get('alias'),
            'authors': p['authors'],
            'year': p['year'],
            'date_sort': record_date(p),
            'date_display': display_date(p),
            'source_url': p['source_url'],
            'arxiv_id': p.get('arxiv_id'),
            'doi': p.get('doi'),
            'source_type': p.get('source_type', 'paper'),
            'section': p['section'],
            'unassigned_group': ug,
            'benchmark_target': bt,
            'eval_tier': eval_tiers_map.get(pid),
            'scope': p['scope'],
            'code_roles': p['code_roles'],
            'tags': p['tags'],
            'review_depth': p['review_depth'],
            'review_badge': DEPTHS[p['review_depth']],
            'summary_en': clean_legacy_summary(p['summary']),
            'summary_zh': clean_legacy_summary(zh_data['summaries'][pid]),
            'evidence_notes': p.get('evidence_notes'),
            'comparison_en': comp[0] if comp else None,
            'comparison_zh': comp[1] if comp else None,
            'related_ids': p.get('related_ids', []),
            'repo_secs': r_secs,
            'repo_subsecs': r_subsecs,
            'repo_roles': r_roles,
            'in_repo_parts': pid in organized_ids,
            'primary_part': primary_part,
            'stage': stage,
            'feedback_regime': fb['regime'] if fb else None,
            'feedback_note_en': fb['note_en'] if fb else None,
            'feedback_note_zh': fb['note_zh'] if fb else None,
            'bibtex': single_bibtex(p),
        })

    section_counts = {s['id']: sum(1 for p in items if p['section'] == s['id']) for s in papers_data['sections']}
    group_counts = {g: sum(1 for p in items if p['unassigned_group'] == g) for g in ('gui', 'benchmark', 'comparator', 'survey')}

    # Build canonical Sec 02 - Sec 07 metadata & counts
    survey_parts = []
    part_counts = {}
    for sec in reading_view.get('paper_sections', []):
        sid = sec['id']
        prim_set, comp_set = set(), set()
        subs_out = []
        for sub in sec.get('subsections', []):
            a = repo_assignments.get(sub['key'], {'ids': [], 'comparison_ids': []})
            prim_set.update(a['ids'])
            comp_set.update(a['comparison_ids'])
            subs_out.append({
                'key': sub['key'],
                'title_en': sub['title_en'],
                'title_zh': sub['title_zh'],
                'focus_en': sub['focus_en'],
                'focus_zh': sub['focus_zh'],
                'primary_count': len(a['ids']),
                'comparison_count': len(a['comparison_ids']),
                'total_count': len(set(a['ids']) | set(a['comparison_ids'])),
            })
        tot = len(prim_set | comp_set)
        part_counts[sid] = tot
        survey_parts.append({
            'id': sid,
            'label': f'Sec {int(sid)}',
            'title_en': sec['title_en'],
            'title_zh': sec['title_zh'],
            'question_en': sec['question_en'],
            'question_zh': sec['question_zh'],
            'count': tot,
            'primary_count': len(prim_set),
            'comparison_count': len(comp_set - prim_set),
            'subsections': subs_out,
        })

    eval_tier_counts = {k: len(v) for k, v in reading_view.get('repo_evaluation_tiers', {}).items()}

    # Compute 2025-01 .. latest corpus month surge series across primary_part
    months = build_month_axis(items, papers_data.get('literature_cutoff') or papers_data.get('updated_on'))
    monthly_series = []
    for ym in months:
        bucket = {'ym': ym, 'total': 0, 'by_part': {f'{i:02d}': 0 for i in range(2, 8)}}
        for it in items:
            if it['date_sort'].startswith(ym):
                bucket['total'] += 1
                pp = it['primary_part']
                if pp in bucket['by_part']:
                    bucket['by_part'][pp] += 1
        monthly_series.append(bucket)

    payload = {
        'updated_on': papers_data['updated_on'],
        'literature_cutoff': papers_data['literature_cutoff'],
        'total_sources': len(items),
        'repo_organized_count': len(organized_ids),
        'section_counts': section_counts,
        'group_counts': group_counts,
        'part_counts': part_counts,
        'eval_tier_counts': eval_tier_counts,
        'survey_parts': survey_parts,
        'monthly_series': monthly_series,
        'mechanism_systems': reading_view.get('systems', []),
        'sections': [
            {
                'id': s['id'],
                'title_en': s['title'],
                'description_en': s['description'],
                'title_zh': zh_data['sections'][s['id']]['title'],
                'description_zh': zh_data['sections'][s['id']]['description'],
                'count': section_counts[s['id']],
            }
            for s in papers_data['sections']
        ],
        'papers': items,
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(
        '// Auto-generated from FreedomIntelligence/Awesome-Code-World-Model by scripts/sync_survey_data.py\n'
        'window.CWM_DATA = ' + json.dumps(payload, ensure_ascii=False, indent=2) + ';\n',
        encoding='utf-8',
    )
    print(
        f'Synced {len(items)} library sources ({len(organized_ids)} organized across Sec 2-7) '
        f'into {out_path} (cutoff {papers_data["literature_cutoff"]}).'
    )

    geo_script = ROOT / 'scripts/build_geo.py'
    if not args.skip_geo and geo_script.exists():
        subprocess.run([sys.executable, str(geo_script), '--root', str(ROOT)], check=True)


if __name__ == '__main__':
    main()
