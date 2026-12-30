"""Build self-contained reading documents and slide-aligned presenter cues.
PDF export uses Orca's browser (see qa/export_documents.py)."""
import base64
import html
import json
import re
from pathlib import Path
from guide_content_v4 import build_pages

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'dist';OUT.mkdir(exist_ok=True)
raw=(ROOT/'js/recsys-data.js').read_text(encoding="utf-8");D=json.loads(raw[raw.index('{'):raw.rindex('}')+1])
speech=json.loads((ROOT/'docs/speech-v4.json').read_text(encoding="utf-8"))
index=(ROOT/'index.html').read_text(encoding="utf-8")
titles=re.findall(r'<section[^>]*data-title="([^"]+)"',index)
sections=re.findall(r'<section\b[^>]*>',index)
keys=[re.search(r'data-key="([^"]+)"',s)[1] for s in sections]
assert len(titles)==23
notes=[]
appendix={
 'tasks':('74 типа задач дают 132 сочетания с устройствами. Области — восприятие, язык, движение, исполнительные функции, состояния, клиника и индивидуальные характеристики.','Категории раскрываются автоматически. Открывать по вопросам.'),
 'scaling':('Размеры от 1,6 до 308 млн параметров. На пяти устройствах ошибка восстановления уменьшается с размером и по ходу обучения.','Режимы: размер, вычисления и ход обучения.'),
 'maps':('В 10 из 12 проверок представления различают условия лучше исходных записей. Карты показывают доступную для декодирования информацию, не причинность.','Стимулы и карты автоматически переключаются.'),
 'typing':('MEG декодирует нажатия клавиш в испанских предложениях. Медианная точность символов около 71%, Brain2Qwerty около 63%. Примеры среди лучших.','Текст и примеры воспроизводятся автоматически.'),
 'sleep':('Средняя balanced accuracy стадий сна на 31 ночи около 79%, baseline на мощности диапазонов — 69%. Участники теста не встречались при обучении.','График — один успешный пример, число относится ко всем тестовым ночам.'),
 'seizures':('Обнаружено около 82% приступов против 63% у DANCE при одном ложном срабатывании в час, среднее по 9 новым пациентам.','На экране один успешный пример обнаружения.'),
 'lite':('EEG Lite, 8 задач: 1% данных — UBM 16,17, CNN 10,36, Handcrafted 9,24. При двух каналах CNN 20,21, UBM 19,86. Это отдельный смешанный протокол, не только retrieval.','Нормированный score не является accuracy. Не утверждать лидерство UBM при двух каналах.'),
 'methodology':('Classic означает task-specific модели для нейрозаписей: CNN, linear, MLP, Transformer и Handcrafted. Это не сравнение с ALS или SASRec.','Показывать точные image AUC и границы сравнения.'),
 'sources':('Первичные источники: блог, научная статья и NeuralBench. Числа извлечены из среза от 08.12.2026.','Кнопка «К выводам» возвращает в основной доклад.')}
for i,section in enumerate(sections,1):
 key=keys[i-1]
 if 'data-appendix=' in section:
  text,demo=appendix[key];notes.append({'time':'По вопросам','text':text,'demo':demo})
 else:
  x=next(x for x in speech if x['key']==key)
  assert x['physicalSlide']==i and x['slide']==i
  notes.append({'time':f"{x['seconds']//60}:{x['seconds']%60:02}",'text':x['summary'],'demo':x['cue']})
notes[1]['demo']='Исходные устройства вращаются сверху. Копии собираются ниже за три секунды; объединение остаётся на экране.'
(ROOT/'js/notes.js').write_text('window.SPEAKER_NOTES = '+json.dumps(notes,ensure_ascii=False,indent=2)+';\n', encoding="utf-8")

fontcss=''
for name,rng in [('inter-latin-wght-normal.woff2',''),('inter-cyrillic.woff2','unicode-range:U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116;')]:
 b64=base64.b64encode((ROOT/'assets/fonts'/name).read_bytes()).decode()
 fontcss+=f'@font-face{{font-family:Inter;src:url(data:font/woff2;base64,{b64}) format("woff2");font-weight:100 900;{rng}}}'
CSS=fontcss+'''
*{box-sizing:border-box}html{background:#e2e8ef}body{margin:0;color:#25344a;font:11pt/1.57 Inter,Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}.page{position:relative;background:#fff;width:210mm;height:297mm;margin:8mm auto;padding:16mm 18mm 19mm;overflow:hidden;break-after:page}.page:last-child{break-after:auto}.tag{color:#1871c4;font-size:8pt;letter-spacing:1.6px;text-transform:uppercase;margin-bottom:8mm}h1{font-size:27pt;font-weight:550;letter-spacing:-1px;line-height:1.12;margin:0 0 7mm;color:#0d2341}h2{font-size:13pt;font-weight:600;line-height:1.3;margin:6mm 0 2mm;color:#153a62}p{margin:0 0 3.5mm}.intro{font-size:15pt;line-height:1.45;color:#59718c}.small,.source{font-size:8.5pt;line-height:1.55;color:#6b7b90}.source{margin-top:5mm}table{width:100%;border-collapse:collapse;font-size:9pt;line-height:1.45;margin:4mm 0 5mm}th{text-align:left;color:#1768ab;font-size:8pt;font-weight:550;background:#edf5fc}th,td{padding:2.5mm 2mm;border-bottom:1px solid #dfe7ef;vertical-align:top}tr:nth-child(even) td{background:#f7f9fc}.compact{font-size:8pt}.compact td,.compact th{padding:2.5mm 1.5mm}.dense{font-size:8.2pt}.dense td,.dense th{padding:2.5mm 1.7mm}.glossary{font-size:9pt}.glossary td{padding:2mm}.glossary td:first-child{width:33%;font-weight:550;color:#214f7e}.callout{border-left:3px solid #0082fb;background:#edf5fd;padding:4mm 5mm;margin:5mm 0;font-size:10pt}.equation{font-family:Georgia,'Times New Roman',serif;font-size:17pt;line-height:1.85;background:#f3f7fc;padding:4mm 5mm;margin:5mm 0;color:#153e6b;text-align:center}.equation sub{font-size:.65em}.equation sup{font-size:.65em}.flow{display:flex;align-items:center;justify-content:space-between;gap:2mm;border-top:1px solid #cadced;border-bottom:1px solid #cadced;padding:4mm 0;margin:5mm 0;color:#154f83;font-size:10pt}.flow span{text-align:center}.flow i{color:#0082fb;font-style:normal}.stats{display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin:8mm 0}.stats.two{grid-template-columns:1fr 1fr}.stats div{font-size:9pt;color:#698099}.stats b{font-size:30pt;line-height:1.2;font-weight:450;display:block;color:#0079e3;margin-bottom:3mm}.stats.two b{font-size:28pt}.hero-number{font-size:52pt;line-height:1.1;letter-spacing:-3px;margin:10mm 0 4mm;color:#0a7cea}.hero-number span{display:block;font-size:12pt;letter-spacing:0;color:#627c96;margin-top:3mm}footer{position:absolute;bottom:9mm;left:18mm;right:18mm;display:flex;justify-content:space-between;font-size:8pt;color:#8290a1;border-top:1px solid #e0e7ef;padding-top:3mm}a{color:#006cc4;text-decoration:none}code{font:8.5pt/1.5 Inter,Arial,sans-serif;overflow-wrap:anywhere;color:#3b5f82}ol{padding-left:5mm}li{margin-bottom:4mm}.speech h1{font-size:24pt;margin-bottom:5mm}.speech .tag{margin-bottom:5mm}.speech-block{margin:0 0 6mm}.speech-block h2{display:flex;align-items:baseline;gap:4mm;margin:0 0 2mm;font-size:12pt;line-height:1.3}.speech-block h2 b{font-size:16pt;font-weight:450;color:#0082fb}.speech-block h2 small{font-size:8pt;font-weight:400;color:#69839f;margin-left:auto;white-space:nowrap}.speech-block p{font-size:11.2pt;line-height:1.65;margin:0}.speech-block .cue{font-size:8pt;line-height:1.4;margin:2mm 0 0;padding-left:3mm;border-left:2px solid #85bff5;color:#6e8299}.speech-intro{font-size:9pt;color:#66819f;margin-bottom:6mm}.speech .source{margin:0 0 5mm}@page{size:A4 portrait;margin:0}@media print{html{background:#fff}.page{margin:0}}
'''
CSS+='''.guide .doc-body{font-size:10.5pt;line-height:1.52}.guide p{margin-bottom:3mm}.guide h2{margin-top:5mm}.guide table{margin:3mm 0 4mm}.guide:nth-child(4) td,.guide:nth-child(4) th{padding:1.8mm 2mm}.guide .glossary td{padding:1.6mm 2mm}.speech-block p{font-size:11pt;line-height:1.58}.speech-block{margin-bottom:5mm}'''
CSS+='''.guide.compact-guide .doc-body{font-size:10.2pt;line-height:1.48}.guide.compact-guide p{margin-bottom:2.5mm}.guide.compact-guide h2{margin-top:4mm}.guide:nth-child(5) td,.guide:nth-child(5) th{padding:1.5mm 2mm}'''
CSS+='''.guide:nth-child(7) td,.guide:nth-child(7) th{padding-top:2mm;padding-bottom:2mm}'''
def document(title,pages,kind):
 content=[]
 for i,(tag,heading,body) in enumerate(pages,1):
  density=' compact-guide' if kind=='guide' and i in {4,5,7,9,10} else ''
  content.append(f'<section class="page {kind}{density}"><div class="tag">{tag}</div><h1>{heading}</h1><div class="doc-body">{body}</div><footer><span>Universal Brain Model / {"Текст выступления" if kind=="speech" else "Разбор статьи"}</span><span>{i:02} / {len(pages):02}</span></footer></section>')
 return '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+CSS+'</style></head><body>'+''.join(content)+'</body></html>'
guide=build_pages(D)
(OUT/'UBM-v4-Study-Guide.html').write_text(document('UBM — разбор статьи',guide,'guide'), encoding="utf-8")
talk=[];elapsed=0
groups=[speech[:3],speech[3:5],speech[5:7],speech[7:9],speech[9:11],speech[11:13],speech[13:14]]
def stamp(seconds):return f'{seconds//60}:{seconds%60:02}'
for pi,group in enumerate(groups):
 body=''
 if pi==0:body='<p class="speech-intro">14 основных слайдов, 10:00. Сначала — экскурс по модели, затем задача, архитектура и retrieval. В финале — измеренные результаты и отдельная перспектива носимого EEG. Приложение открывается по вопросам.</p>'
 for x in group:
  title=titles[x['physicalSlide']-1];start=elapsed;elapsed+=x['seconds']
  body+=f'<article class="speech-block"><h2><b>{x["slide"]:02}</b> {html.escape(title)}<small>{stamp(start)}–{stamp(elapsed)}</small></h2><p>{html.escape(x["text"])}</p><p class="cue">{html.escape(x["cue"])}</p></article>'
 talk.append(('ВЫСТУПЛЕНИЕ / '+stamp(sum(x['seconds'] for g in groups[:pi] for x in g)),['Экскурс по модели','От модели к задаче','Поиск и представления','Предобучение и адаптация','Сравнение моделей','Обобщение и выводы','Перспектива носимого EEG'][pi],body))
(OUT/'UBM-v4-Speech-10min.html').write_text(document('UBM — спич на 10 минут',talk,'speech'), encoding="utf-8")
assert elapsed==600
print(f'Guide: {len(guide)} pages. Speech: {len(talk)} pages, {elapsed}s. Notes: {len(notes)} slides.')
