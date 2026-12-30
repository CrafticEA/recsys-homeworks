# Источники и авторство

Основной источник: [Universal Brain Model | Meta FAIR](https://aidemos.atmeta.com/universal-brain/blog/).

Материалы получены 10 декабря 2026 года. Оригинальные анимации, иллюстрации и данные: © 2026 Meta Platforms, Inc. Авторство Meta FAIR указано в презентации и на слайде источников. Эта русскоязычная адаптация не является официальной презентацией Meta.

## Перенесённые материалы

- `vendor/main.js` — исходная логика всех десяти интерактивных фигур с оригинальной страницы.
- `vendor/hero.js` — исходная анимация головы и пяти устройств.
- `original.css` — оформление оригинальных визуализаций.
- `js/data.js` — числовые данные и экспериментальные примеры с исходной страницы.
- `js/brain3d.js`, `assets/brain3d/mesh.js`, `assets/brain3d/maps.js` — оригинальный 3D-рендерер, геометрия мозга и экспериментальные карты.
- `assets/hero_constellation/` — оригинальная геометрия и запасные изображения анимаций.
- `assets/heads/`, `assets/retrieval_nod/`, `assets/logos/` — оригинальные иллюстрации, фотографии примеров и логотипы.
- Inter — шрифт Rasmus Andersson; Latin из исходной страницы, Cyrillic через Google Fonts. SIL Open Font License 1.1: https://openfontlicense.org/open-font-license-official-text/

## Адаптация

`scripts/adapt.py` создаёт `js/figures.js` и `js/hero.js` из оригиналов. Прокрутка заменена навигацией слайдов; объединение устройств запускается автоматически; добавлены автоматические режимы показа, перезапуск при каждом возвращении на слайд и русские подписи. Числовые массивы, экспериментальные кривые и результаты не изменялись. Русские названия задач и пояснения добавляются через `js/localize.js`. Макет слайдов, заметки и управление выступлением созданы для этой адаптации.

Слайд 05 использует `scripts/retrieval_rows.js`: EEG, MEG и fMRI показаны одновременно в трёх строках. Во всех строках синхронно меняются одни и те же десять предъявленных изображений; ранжирования и Top-1 взяты из исходного `DATA.retrieval` отдельно для каждого устройства. Автоматический показ заканчивается на десятом примере; доступны ручные стрелки и повтор. Линии потока иллюстрируют декодирование и не являются измеренными нейросигналами. Проценты этой демонстрации — Top-1 среди 100 кандидатов, не Retrieval AUC из блока результатов.

## Исследование и данные

- [Научная статья Universal Brain Model](https://github.com/facebookresearch/universal-brain/blob/main/paper/universal_brain_model.pdf).
- [Код](https://github.com/facebookresearch/universal-brain).
- [Модель](https://huggingface.co/facebook/universal-brain-base).
- [NeuralBench](https://facebookresearch.github.io/neuroai/stable/neuralbench).
- [Brain2Qwerty, Lévy et al., 2025](https://arxiv.org/abs/2502.17480): набор испанских предложений, напечатанных во время MEG.
- [HMC Sleep Staging Database](https://doi.org/10.13026/gp48-ea60), Alvarez-Estevez & Rijsman, PhysioNet, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Права на перенесённые материалы сохраняются за их авторами. Ссылки на лицензионные условия исследования находятся в исходных репозиториях.

## NeuralBench и результаты retrieval в v2

Источник: [интерактивный NeuralBench](https://facebookresearch.github.io/neuroai/stable/neuralbench/#at=blog), [протокол](https://facebookresearch.github.io/neuroai/stable/neuralbench/benchmark.html), [EEG image](https://facebookresearch.github.io/neuroai/stable/neuralbench/tasks/eeg/image.html). Данные получены 10.12.2026 из `_static/landing/data-01.json` … `data-04.json`, дата среза — 08.12.2026. Архив: `research/neuralbench-2026-12-08.json`. Извлечение: `scripts/extract_benchmark.py`; результат: `js/recsys-data.js`.

| Сравнение | Публичные данные | Результат |
| --- | --- | --- |
| Image retrieval, AP-FT | `scores.lpft_no-agg_attentive.{eeg,meg,fmri}/image`, raw mean/SD | UBM: 0,7552 ± 0,0072 / 0,7296 ± 0,0048 / 0,8671 ± 0,0025. 3 seed. |
| Лучшие classic в image | Семейство `classic`, максимум raw mean в устройстве | SimpleConvTimeAgg EEG 0,6967 ± 0,0060; MEG 0,6672 ± 0,0049; MS-SiT fMRI 0,8469 ± 0,0003. |
| Лучшие другие foundation в image | Семейство `foundation`, UBM исключена | NeuroRVQ 0,7342; Brain-OF 0,6808; CortexMAE-F 0,8533. |
| Все retrieval-пары | EEG, MEG, fMRI, по каждой задаче лучший classic | Среднее UBM выше на 13/16, ниже на EEG sentence/word и MEG sentence. Это не число значимых побед. |
| Адаптация EEG image | LP / AP frozen / AP-LoRA / AP-FT | 0,5649 / 0,7045 / 0,7498 / 0,7552. |
| EEG Lite, 1% данных | `capability.devices.eeg.few_shot` | UBM 16,17; SimpleConvTimeAgg 10,36; Handcrafted 9,24. Нормированный score ×100, 8 задач, 5 seed. |

Classic означает task-specific модели для нейрозаписей, не collaborative filtering. Handcrafted помечен отдельно как baseline. Архитектура, размер и предобучение различаются. Сравнение систем не изолирует причинный вклад предобучения. Полный состав classic, SD и значения каждого retrieval-сравнения приведены в PDF-разборе и массиве `retrievalTasks`.

## Формулы и механизмы v4

[Статья, 59 страниц](https://github.com/facebookresearch/universal-brain/blob/main/paper/universal_brain_model.pdf) сохранена в `research/universal_brain_model.pdf`; извлечённый текст — рядом. §2 и A.4 описывают токенизацию, позиции, общий Transformer, маскирование 75%, четырёхслойный декодер и смешанные функции потерь. Fig.4c,d: предобучение лучше обучения с нуля на 112/132 парах; цели стимулов лучше варианта без них на 77/132. Эти счётчики взяты из статьи. Отсутствующие в архивном JSON абляционные кривые не реконструировались.

[NeuroAI v0.5.0](https://github.com/facebookresearch/neuroai/tree/v0.5.0): конфигурация EEG image и реализации ClipLoss, RetrievalAUC, baseline. Копии: `research/v2-baselines.py`, `v2-losses.py`, `v2-metrics.py`, `v2-capability.md`. EEG image: стандартизованные признаки DINOv2-L, 1024 компоненты; `norm_kind="y"`, `temperature=false`, `symmetric=false`. Score `qᵀv / ‖v‖₂`, loss `−log exp(s_ii)/Σ_j exp(s_ij)`. Retrieval AUC — среднее `1 − r/(N−1)`, ранг r начинается с нуля.

§A.1.7: attentive probe читает токены learned query; AP-LoRA и AP-FT сначала обучают probe три эпохи. LoRA rank 8, alpha 16, dropout 0,1; в схеме показана формула `W′ = W + (α/r)BA`. Шаблонные координаты частиц, линии внимания и три кандидата в схеме 06 иллюстративны; они не обозначают измеренные эмбеддинги или выдачу.

В v4 схемы находятся в `js/mechanisms-v4.js`. Слайд 07 показывает токенизацию окна EEG из §A.4 и Table S5: 64 канала, окно 8 с, патчи по 0,5 с; 1024 нейротокена плюс 4 служебных регистра внутри энкодера. В этой схеме нет маски; выход имеет размер 1024 × 1024. Маскирование 75% вынесено на слайд 08. Входное окно относится к одному устройству. В UBM large размерность 1024, 24 слоя, 16 голов, двунаправленное внимание, RMSNorm и SwiGLU. Полезный выход представлен признаками нейротокенов (Table S6). Регистры не вынесены как отдельная целевая модальность.

Слайд 08 показывает предобучение EEG со стимулами. После энкодера линейная проекция уменьшает размерность 1024 → 512; видимые представления возвращаются на исходные позиции, пропуски заполняются обучаемыми mask tokens. Токены стимула полностью скрыты. Декодер содержит четыре Llama-style слоя, ширину 512 и 16 голов внимания. Его цели — VQ-коды и масштаб нейропатчей, а также признаки изображения от замороженного DINOv2-L с MSE. Это пример EEG, а не полная смесь целей всех устройств. Слайд 06 показывает downstream retrieval, а его CLIP loss — дообучение. Выбор DINOv2-L следует протоколу; сравнения с DINOv3 не проводились.

Сборка последовательности и линейная проекция сверены с [PretrainedModel, NeuroAI v0.5.0](https://github.com/facebookresearch/neuroai/blob/v0.5.0/neuraltrain-repo/neuraltrain/pretrain/model.py): `_encode_visible`, `_restore_visible`, `encoder_to_decoder`, `mask_tokens`. Общие блоки энкодера и декодера сверены с [TitanTransformer](https://github.com/facebookresearch/neuroai/blob/v0.5.0/neuraltrain-repo/neuraltrain/models/transformer.py) и [конфигурацией UBM](https://github.com/facebookresearch/universal-brain/blob/main/universal_brain/configs/defaults.yaml). Копии: `research/v3-pretrain-model.py`, `v3-transformer.py`, `v3-pretrain-defaults.yaml`. Размерности и число слоёв/голов — Table S5 статьи. Количество нарисованных клеток схематическое; численные размеры указаны отдельно.

Слайд 09 объясняет четыре режима адаптации. Измеренные image AUC EEG/MEG/fMRI вынесены на слайд 11, в единый блок результатов после механизмов. LP усредняет токены; AP читает их learned query; LoRA добавляет A/B внутри проекции внимания, базовая W фиксирована; FT меняет весь энкодер. LoRA rank 8, alpha 16. Перед совместной настройкой AP-LoRA/AP-FT probe обучается три эпохи (§A.1.7). Четыре режима показаны одновременно в одной композиции с общим предобученным состоянием, отдельными энкодерами, чтением токенов, линейными головами и областями обновления. Анимация представляет состав обучаемых частей, а не последовательные стадии одного обучения или полный граф всех training steps. Цвета клеток, формы сигналов, веса внимания, частицы и обратные потоки схематические; они не являются измеренными активациями, коэффициентами или градиентами.

## Визуализации и шрифты

`vendor/neuralbench-landing.js` — скрипт исходного сайта от 10.12.2026. В v2 адаптированы радиальные профили retrieval по raw AUC, native head-to-head, кривые адаптации и capability. Измеренные точки сохранены; перерисовка, маркеры и автоматическая подсветка — оформление выступления. Legacy builders для нормированных профилей и рейтингов остаются в исходниках, но основной маршрут v2 их не использует.

Шрифт текста — Inter: латинский файл с исходного сайта, кириллица Inter из Google Fonts; формулы набраны MathML. Plotly.js 3.0.1, © 2012–2025 Plotly, Inc., MIT License. Полный текст — `vendor/PLOTLY-LICENSE`, включён в ZIP. Никаких внешних запросов для показа не требуется.

Основной сценарий v4: 14 слайдов, 10:00. Девять слайдов приложения включают карты мозга, другие нейрозадачи, EEG Lite, методику сравнения и источники. Основной маршрут: экскурс 01–04, задача 05, система поиска 06, энкодер и обучение 07–09, результаты 10–12, выводы 13, перспектива носимого EEG 14. Меню приложения находится внизу слайда 14. v1, v2 и v3 сохранены отдельно с архивами исходников и контрольными суммами. Meta указана на первом слайде; полное авторство — в этом документе. Отдельные PDF: разбор статьи и готовый спич. UBM декодирует предъявленный контент, а не предпочтения. Источники не содержат доказанного прироста CTR/NDCG, результатов персонализации или сравнения с ALS/LightFM/SASRec.

## Измеренные результаты и перспективы v4

`js/benchmark-v4.js` расширяет проверенные графики v2: явные названия семейств, ridge/linear/MLP, одновременно видимые AP/LoRA/FT и их разрыв, атлас шести видов контента. Каждый из 16 AUC и приростов взят из архивного JSON. Лучший task-specific выбирается по максимуму среднего raw AUC отдельно в задаче; второй счётчик использует максимум среди всех соперников семейств classic/foundation/baseline. Получается 13/16 и 11/16 соответственно. Это счёт средних, не значимых побед. В image retrieval сильнейшие соперники остаются теми же и при проверке всех четырёх опубликованных режимов адаптации.

Слайд 07 показывает принцип работы энкодера на размерах окна из протокола предобучения (8 с, 64 EEG-канала). В основных downstream image-задачах EEG и MEG используются 0–1 с, fMRI — 0–7 с при neuro offset 2 с. Источники: [EEG image](https://facebookresearch.github.io/neuroai/stable/neuralbench/tasks/eeg/image.html), [MEG image](https://facebookresearch.github.io/neuroai/stable/neuralbench/tasks/meg/image.html), [fMRI image](https://facebookresearch.github.io/neuroai/stable/neuralbench/tasks/fmri/image.html). В них тестовые участники и изображения отделены от обучения.

На слайде 13 верхняя часть содержит измеренные приросты image AUC и разрыв LoRA–FT. Нижняя пунктирная композиция — предложенный исследовательский сценарий: носимый EEG → общий энкодер → дополнительный контекст вместе с историей взаимодействий → персональное ранжирование контента. Эта схема не взята за реализованный эксперимент UBM. Иллюстрация EEG-головы схематическая и не изображает конкретный продукт. Статья не демонстрирует UBM на потребительской гарнитуре и не измеряет рекомендательные CTR/NDCG, задержку или энергопотребление. В доступном EEG Lite при двух каналах CNN немного выше UBM; этот результат отражён в PDF-подготовке и приложении.

Спич v4: 14 слайдов, 600 с. PDF-подготовка v4: 16 страниц, включая разграничение стадий обучения, оба счётчика сравнений, интерпретацию AUC, перспективу носимого EEG и ответы на вопросы. Предыдущая v3 зафиксирована до правок v4 в `versions/v3/` с PDF, ZIP и SHA256-манифестами.

В подписях режимов адаптации используются принятые названия Linear probing (LP), Attentive probing (AP), LoRA (AP-LoRA) и Full fine-tuning (AP-FT). На графиках они раскрыты полностью; данные и соответствие четырём стратегиям NeuralBench не изменены.

## Вариант финального слайда с носимыми устройствами

Слайд 14 с носимыми устройствами включён в основной маршрут; приложение занимает слайды 15–23, а его меню перенесено вниз слайда 14. Сценарий доклада и два PDF рассчитаны на все 14 основных слайдов. Новая сцена — `js/wearables-v4.js`; это предлагаемый эксперимент с UBM, не опубликованный результат модели. Волны EEG, нейропризнаки, события истории и перестановка музыки, видео и статьи иллюстративны. Совместимость UBM с показанными коммерческими устройствами, смешанное ранжирование и прирост NDCG/Recall не измерены.

Факты и статусы сверены с производителями; подробности — `research/wearables-2026-12-11.md`:

- [Muse S Athena](https://choosemuse.com/products/muse-s-athena), четыре EEG-канала и [SDK с доступом к сырым данным](https://musehealth.ai/pages/solutions#sdk). Фото: https://choosemuse.com/cdn/shop/files/v4-athena-front-1800.webp?v=1793993802&width=900 → `assets/wearables/muse-athena.webp`.
- [Neurable One](https://www.neurable.com/products/neurable-one), 12 EEG-сенсоров; [Research Kit](https://www.neurable.com/products/research-kit) с сырым EEG пока в листе ожидания. Фото: https://cdn.prod.website-files.com/68236712486104f66d06ca97/6abe0e29f8aceb5f40c0950a_Neurable%20One%20Straight%20On.jpg → `assets/wearables/neurable-one.jpg`.
- [FRENZ Brainband](https://frenzband.com/), заявленный производителем персональный плейлист по биосигналам; [B2B-доступ к данным и API](https://frenzband.com/pages/earable-neuroscience-research-partnership-services). Фото: https://frenzband.com/cdn/shop/files/UltraGrey-tr_n_m_ng.png?v=1710008220&width=900 → `assets/wearables/frenz-brainband.png`.

Изображения и названия продуктов принадлежат соответствующим производителям; используются для иллюстрации продуктов в учебной презентации. Покупка Neurable One сама по себе не подтверждает доступ к сырому EEG. Персональный плейлист FRENZ — заявленная функция отдельного продукта, а не результат UBM и не сравнительный RecSys-бенчмарк. Наличие SDK у Muse и партнёрского API у FRENZ позволяет обсуждать прототип, но не доказывает прямую совместимость. Переход по названию устройства открывает официальный источник; для самого показа интернет не требуется.
