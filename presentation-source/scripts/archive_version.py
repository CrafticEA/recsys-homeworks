"""Freeze a built presentation and its reproducible sources before the next iteration."""
import hashlib,json,shutil,sys,zipfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
version=sys.argv[1]
assert version in {'v2','v3'}
target=ROOT/'versions'/version
if target.exists():raise SystemExit(f'Already archived: {target}')
target.mkdir()
names=[f'Universal-Brain-Model-{version}-RU.html',f'Universal-Brain-Model-{version}-RU.zip',
       f'UBM-{version}-Study-Guide.html',f'UBM-{version}-Study-Guide.pdf',
       f'UBM-{version}-Speech-10min.html',f'UBM-{version}-Speech-10min.pdf',
       'README.md','SOURCES.md','Заметки-докладчика.md']
for name in names:shutil.copyfile(ROOT/'dist'/name,target/name)
manifest={}
with zipfile.ZipFile(target/f'source-{version}.zip','w',zipfile.ZIP_DEFLATED) as z:
 for p in sorted(ROOT.rglob('*')):
  rel=p.relative_to(ROOT)
  if not p.is_file() or any(x in rel.parts for x in ['versions','dist','.git','__pycache__','node_modules']):continue
  if rel.parts[0]=='qa' and p.suffix not in {'.py','.js','.json','.md'}:continue
  data=p.read_bytes();manifest[rel.as_posix()]=hashlib.sha256(data).hexdigest();z.writestr(rel.as_posix(),data)
(target/'source-manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False), encoding="utf-8")
artifacts={p.name:hashlib.sha256(p.read_bytes()).hexdigest() for p in target.iterdir() if p.is_file()}
(target/'artifact-manifest.json').write_text(json.dumps(artifacts,indent=2,ensure_ascii=False), encoding="utf-8")
with zipfile.ZipFile(target/f'source-{version}.zip') as z:
 assert all(hashlib.sha256(z.read(n)).hexdigest()==h for n,h in manifest.items())
print(f'Frozen {version}: {len(names)} artifacts, {len(manifest)} source files.')
