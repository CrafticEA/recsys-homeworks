"""Extract the deck's real benchmark rows from the archived public snapshot."""
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]
x = json.loads((ROOT / 'research/neuralbench-2026-12-08.json').read_text(encoding="utf-8"))
retrieval = []
for device in ['eeg', 'meg', 'fmri']:
    rows = x['scores']['lpft_no-agg_attentive'][device + '/image']
    ours = rows['Universal Brain Model']
    name, other = max(((name, row) for name, row in rows.items()
                       if name != 'Universal Brain Model'), key=lambda pair: pair[1][0])
    retrieval.append(dict(device=device, ours=ours[2], oursSD=ours[3],
                          other=other[2], otherSD=other[3], baseline=name))
adaptations = ['frozen_no-agg_attentive', 'lplora-r8_no-agg_attentive', 'lpft_no-agg_attentive']
devices = ['eeg', 'meg', 'fmri']
# The same selections/normalization as NeuralBench renderProfiles()/renderAdaptRanks().
profiles = []
for d in devices:
    ts = x['table']['scores']['lpft_no-agg_attentive'][d]
    cats = x['table']['categories'][d]
    top = sorted((m for m, v in ts.items() if 'Global' in v
                  and x['models'].get(m, {}).get('family') != 'baseline'
                  and v['Global'][2] >= v['Global'][3] / 2),
                 key=lambda m: -ts[m]['Global'][0])[:3]
    spokes = []
    for t in sorted((t for t in x['tasks'] if t['device'] == d and t['category'] in cats),
                    key=lambda t: (cats.index(t['category']), t['task'])):
        rows = x['scores']['lpft_no-agg_attentive'].get(t['id'], {})
        valid = [(m, v[0]) for m, v in rows.items() if v and v[0] is not None]
        if not valid:
            continue
        best_m, best = max(valid, key=lambda a: a[1])
        if best < .10:
            continue
        spokes.append(dict(id=t['id'], task=t['task'], group=t['category'], best=best,
                           bestModel=best_m, values={m: max(0, rows[m][0]) / best * 100
                           if m in rows and rows[m][0] is not None else None for m in top}))
    profiles.append(dict(device=d, names=top, spokes=spokes))
all_adaptations = ['frozen_mean_linear'] + adaptations
ranks = {}
for d in devices:
    names = [m for m in x['table']['scores'][all_adaptations[-1]][d]
             if x['models'].get(m, {}).get('family') == 'foundation'
             and all('Global' in x['table']['scores'][a].get(d, {}).get(m, {}) for a in all_adaptations)]
    ranks[d] = dict(names=names, strategies=all_adaptations,
                    scores={m: [x['table']['scores'][a][d][m]['Global'][0] for a in all_adaptations] for m in names})
data = dict(date=x['meta']['results_date'], retrieval=retrieval, profiles=profiles, ranks=ranks,
            adaptation=[dict(key=key, value=x['scores'][key]['eeg/image']['Universal Brain Model'][2],
                             sd=x['scores'][key]['eeg/image']['Universal Brain Model'][3]) for key in adaptations],
            fewshot=x['capability']['devices']['eeg']['few_shot'],
            spatial=x['capability']['devices']['eeg']['spatial'])

# v2 compares the same retrieval task against task-specific models trained from
# scratch. "classic" is NeuralBench's family, not a recommender-system baseline.
def family(name):
    return x['models'].get(name, {}).get('family')

def result(name, row):
    return dict(name=name, mean=row[2], sd=row[3], family=family(name))

strategies = ['frozen_mean_linear', 'frozen_no-agg_attentive',
              'lplora-r8_no-agg_attentive', 'lpft_no-agg_attentive']
retrieval_tasks = []
comparisons = []
for dev in devices:
    tasks = [t for t in x['tasks'] if t['device'] == dev and 'retrieval' in t['metric']]
    image = x['scores'][strategies[-1]][dev + '/image']
    classic_name = max((m for m in image if family(m) == 'classic'), key=lambda m: image[m][2])
    foundation_name = max((m for m in image if family(m) == 'foundation' and m != 'Universal Brain Model'),
                          key=lambda m: image[m][2])
    names = ['Universal Brain Model', foundation_name, classic_name]
    points = []
    for task in sorted(tasks, key=lambda t: t['task']):
        rows = x['scores'][strategies[-1]][task['id']]
        classics = [m for m in rows if family(m) == 'classic']
        if 'Universal Brain Model' not in rows or not classics:
            continue
        best = max(classics, key=lambda m: rows[m][2])
        item = dict(id=task['id'], device=dev, task=task['task'], dataset=task['dataset'],
                    ours=result('Universal Brain Model', rows['Universal Brain Model']),
                    classic=result(best, rows[best]))
        strongest = max((m for m in rows if m != 'Universal Brain Model'
                         and family(m) in {'classic', 'foundation', 'baseline'}),
                        key=lambda m: rows[m][2])
        item['strongest'] = result(strongest, rows[strongest])
        item['deltaAll'] = round(item['ours']['mean'] - item['strongest']['mean'], 4)
        item['delta'] = round(item['ours']['mean'] - item['classic']['mean'], 4)
        retrieval_tasks.append(item)
        points.append(dict(task=task['task'], values={m: rows[m][2] if m in rows else None for m in names}))
    basics = ['Handcrafted', 'EEGNet'] if dev != 'fmri' else ['FmriLinear', 'FmriMlp']
    comparisons.append(dict(device=dev, names=names, tasks=points,
                            image=[result(m, image[m]) for m in names],
                            basics=[result(m, image[m]) for m in basics],
                            adaptation={m: [result(m, x['scores'][s][dev + '/image'][m])
                                            for s in strategies] for m in names[:2]}))
data['comparison'] = comparisons
data['retrievalTasks'] = retrieval_tasks
data['strategies'] = strategies
data['summary'] = dict(n=len(retrieval_tasks), higherMean=sum(t['delta'] > 0 for t in retrieval_tasks),
                       lowerMean=sum(t['delta'] < 0 for t in retrieval_tasks),
                       higherAll=sum(t['deltaAll'] > 0 for t in retrieval_tasks))
(ROOT / 'js/recsys-data.js').write_text(
    '// Extracted from the public NeuralBench snapshot; see research/ and SOURCES.md.\n'
    + 'window.RECSYS_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding="utf-8")
