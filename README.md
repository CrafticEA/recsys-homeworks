## ДЗ 1. Baseline, SVD и ALS

```sh
uv venv --python 3.12
uv pip install -r hw1/requirements.txt
uv run --no-project python hw1/download_data.py
uv run --no-project jupyter lab hw1/HW1_solution.ipynb
```

## ДЗ 2. Diversity, novelty и fairness

```sh
uv venv --python 3.12
uv pip install -r hw2/requirements.txt
uv run --no-project python hw2/download_data.py
uv run --no-project jupyter lab hw2/HW2_solution.ipynb
```

## Экзамен. Рекомендации фильмов

```sh
uv venv --python 3.12
uv pip install -r exam/requirements.txt
uv run --no-project jupyter lab exam/Exam_solution.ipynb
```

## Презентация Universal Brain Model

```sh
cd presentation-source
npm start
```

```sh
uv run --no-project python scripts/bundle.py
```
