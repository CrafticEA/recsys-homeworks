from io import BytesIO
from pathlib import Path
from urllib.request import urlopen
from zipfile import ZipFile

NAME = "ml-latest-small"
FOLDER = Path(__file__).resolve().parent / NAME
FILES = ("movies.csv", "ratings.csv", "README.txt")
URL = f"https://files.grouplens.org/datasets/movielens/{NAME}.zip"

if not all((FOLDER / name).is_file() for name in FILES):
    print(f"Downloading {NAME}...")
    with urlopen(URL, timeout=60) as response:
        with ZipFile(BytesIO(response.read())) as archive:
            FOLDER.mkdir(exist_ok=True)
            for name in FILES:
                (FOLDER / name).write_bytes(archive.read(f"{NAME}/{name}"))
