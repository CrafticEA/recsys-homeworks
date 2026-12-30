"""Build a portable presentation: no network, server or installation required."""
import base64
import json
import mimetypes
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
DIST.mkdir(exist_ok=True)
subprocess.run([sys.executable, str(ROOT / "scripts/extract_benchmark.py")], check=True)
subprocess.run([sys.executable, str(ROOT / "scripts/adapt.py")], check=True)
subprocess.run([sys.executable, str(ROOT / "scripts/build_documents.py")], check=True)


def data_url(path):
    mime = mimetypes.guess_type(str(path))[0] or "application/octet-stream"
    return f"data:{mime};base64," + base64.b64encode(path.read_bytes()).decode()


assets = {path.relative_to(ROOT).as_posix(): data_url(path)
          for path in sorted((ROOT / "assets").rglob("*"))
          if path.is_file() and path.suffix != ".js"}


def inline_css(match):
    text = (ROOT / match.group(1)).read_text(encoding="utf-8")
    def replace_url(url):
        path = url.group(1).split("?")[0]
        return f'url("{assets[path]}")' if path in assets else url.group(0)
    text = re.sub(r'url\(["\']?(assets/[^)"\']+)["\']?\)', replace_url, text)
    return "<style>\n" + text + "\n</style>"


def inline_script(match):
    source = (ROOT / match.group(1)).read_text(encoding="utf-8")
    # Keep embedded HTML strings from prematurely closing this script element.
    source = source.replace("</script", "<\\/script")
    return "<script>\n" + source + "\n</script>"


html = (ROOT / "index.html").read_text(encoding="utf-8")
html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', inline_css, html)
html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
html = re.sub(r'(src|href)="(assets/[^"]+)"',
              lambda match: f'{match.group(1)}="{assets.get(match.group(2), match.group(2))}"', html)
html = html.replace("<head>", "<head>\n<script>const ASSETS = " + json.dumps(assets, separators=(",", ":")) + ";</script>", 1)
portable = DIST / "Universal-Brain-Model-v4-RU.html"
portable.write_text(html, encoding="utf-8")
shutil.copyfile(portable,DIST / "Universal-Brain-Model-RU.html")

# The script uses a plain data assignment so it can also become a rehearsal document.
notes = json.loads(subprocess.check_output([
    "node", "-e",
    'const fs=require("node:fs"),vm=require("node:vm");const c={window:{}};'
    'vm.runInNewContext(fs.readFileSync("js/notes.js","utf8"),c);'
    'process.stdout.write(JSON.stringify(c.window.SPEAKER_NOTES));'
], cwd=ROOT, text=True, encoding="utf-8"))
titles = re.findall(r'data-title="([^"]+)"', (ROOT / "index.html").read_text(encoding="utf-8"))
parts = ["# Краткие подсказки докладчика — Universal Brain Model v4", "\n14 слайдов доклада, спич 10:00. Экскурс: 01–04. Задача и поиск: 05–06. Энкодер, предобучение и адаптация: 07–09. Результаты: 10–12. Выводы и перспектива носимого EEG: 13–14. Приложение: 15–23. Полный текст и разбор статьи находятся в двух отдельных PDF.\n"]
for index, (title, note) in enumerate(zip(titles, notes), 1):
    parts.append(f"## {index:02}. {title} ({note['time']})\n\n{note['text']}\n\n**Демонстрация:** {note['demo']}\n")
(DIST / "Заметки-докладчика.md").write_text("\n".join(parts), encoding="utf-8")
for name in ["README.md", "SOURCES.md"]:
    shutil.copyfile(ROOT / name, DIST / name)
shutil.copyfile(ROOT / "vendor/PLOTLY-LICENSE", DIST / "PLOTLY-LICENSE.txt")
with zipfile.ZipFile(DIST / "Universal-Brain-Model-v4-RU.zip", "w", zipfile.ZIP_DEFLATED) as archive:
    paths=[portable, DIST / "Заметки-докладчика.md", DIST / "README.md", DIST / "SOURCES.md", DIST / "PLOTLY-LICENSE.txt"]
    paths.extend(p for p in [DIST/'UBM-v4-Study-Guide.pdf',DIST/'UBM-v4-Speech-10min.pdf'] if p.exists())
    for path in paths:
        archive.write(path, path.name)
shutil.copyfile(DIST / "Universal-Brain-Model-v4-RU.zip", DIST / "Universal-Brain-Model-RU.zip")
print(f"Portable HTML: {portable} ({portable.stat().st_size / 1024 / 1024:.2f} MB)")
print(f"Archive: {DIST / 'Universal-Brain-Model-v4-RU.zip'}")
