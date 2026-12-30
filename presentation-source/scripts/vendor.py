"""Download the original Meta FAIR figures and their local dependencies."""
import concurrent.futures
import json
import mimetypes
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = "https://aidemos.atmeta.com/universal-brain/blog/"


def get(path):
    dest = ROOT / path
    if dest.exists():
        return path, dest.stat().st_size
    with urllib.request.urlopen(BASE + path, timeout=40) as response:
        data = response.read()
        if response.headers.get_content_type() == "text/html":
            raise RuntimeError(f"Not an asset: {path}")
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(data)
    return path, len(data)


paths = {
    "assets/fonts/inter-latin-wght-normal.woff2",
    "assets/logos/meta-on-dark.svg",
    "assets/logos/universal-brain-model.svg",
    "assets/logos/universal-brain-model-line.svg",
    "assets/icon-32.png",
    "assets/hero_constellation/poster.webp",
    "assets/hero_constellation/devices.webp",
    "assets/brain3d/mesh.js",
    "assets/brain3d/maps.js",
    *(f"assets/hero_constellation/formations_{i}.js" for i in range(4)),
    *(f"assets/heads/{device}.webp" for device in ["eeg", "meg", "ieeg", "fmri", "fnirs"]),
    *(f"assets/heads/large/{device}{size}.webp" for device in ["eeg", "meg", "fmri"] for size in ["", "_192", "_320"]),
}
data_text = (ROOT / "js/data.js").read_text(encoding="utf-8")
data = json.loads(data_text.removeprefix("const DATA = ").strip().removesuffix(";"))
for device in data["retrieval"].values():
    for item in device["items"]:
        paths.add("assets/retrieval_nod/" + item["seen"])
        paths.update("assets/retrieval_nod/" + image for image, _ in item["top"])

failed = []
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
    futures = {pool.submit(get, path): path for path in sorted(paths)}
    for future in concurrent.futures.as_completed(futures):
        try:
            path, size = future.result()
            print(f"{size:>8} {path}", flush=True)
        except Exception as error:
            failed.append(futures[future])
            print(f"FAILED {futures[future]}: {error}", flush=True)
print(f"Downloaded {len(paths) - len(failed)} assets; failed: {failed}")
