// Russian presentation layer. Internal domain identifiers and scientific data stay intact.
(() => {
  'use strict';
  const task = {
    'Age':['Возраст','Предсказать возраст человека.'],
    'Audiovisual stimulus':['Аудиовизуальный стимул','Различить звук, изображение и их сочетание.'],
    'Clinical event':['Клиническое событие','Обнаружить клинические события, например эпилептиформные разряды.'],
    'c-VEP':['c-VEP','Определить, на какой мигающий кодовый паттерн смотрит человек.'],
    'Dementia diagnosis':['Диагностика деменции','Различить участников с деменцией и контрольную группу.'],
    'Emotion':['Эмоции','Распознать эмоциональное состояние.'],
    'ERN':['ERN','Обнаружить ответ мозга на собственную ошибку.'],
    'Image':['Изображение','Определить изображение, которое видит человек.'],
    'LRP':['LRP','Обнаружить подготовку движения левой или правой руки.'],
    'Mental arithmetic':['Счёт в уме','Обнаружить выполнение арифметических вычислений.'],
    'Mental imagery':['Мысленные образы','Определить, что представляет человек.'],
    'Mental workload':['Умственная нагрузка','Оценить умственную нагрузку.'],
    'Mismatch negativity':['Негативность рассогласования','Обнаружить ответ на неожиданный звук в последовательности.'],
    'Motor execution':['Выполнение движения','Определить, какая часть тела движется.'],
    'Motor imagery':['Воображение движения','Определить, какое движение представляет человек.'],
    'Music':['Музыка','Распознать прослушиваемую музыку.'],
    'N170':['N170','Обнаружить ответ на изображение лица.'],
    'N2pc':['N2pc','Определить направление зрительного внимания.'],
    'N400':['N400','Обнаружить ответ на неожиданное слово.'],
    'P300':['P300','Обнаружить ответ на редкий значимый стимул.'],
    'Pathology':['Патология','Различить нормальную и аномальную EEG.'],
    'Perception imagination':['Восприятие и воображение','Различить восприятие реального стимула и воображение.'],
    'Psychopathology':['Психопатология','Предсказать общую выраженность симптомов психических расстройств.'],
    'Reaction time':['Время реакции','Предсказать скорость ответа человека.'],
    'Seizure':['Эпилептический приступ','Обнаружить эпилептические приступы.'],
    'Sentence':['Предложение','Определить услышанное или прочитанное предложение.'],
    'Sex':['Пол','Предсказать пол участника.'],
    'Sleep arousal':['Пробуждения во сне','Обнаружить краткие пробуждения.'],
    'Sleep onset':['Засыпание','Обнаружить момент засыпания.'],
    'Sleep stage':['Стадия сна','Определить стадию сна каждые 30 секунд.'],
    'Speech':['Речь','Декодировать услышанную речь.'],
    'SSVEP':['SSVEP','Определить, на какую мигающую мишень смотрит человек.'],
    'Typing':['Печать текста','Декодировать нажатия клавиш.'],
    'Video':['Видео','Определить просматриваемое видео.'],
    'Word':['Слово','Определить услышанное или прочитанное слово.'],
    'Acoustic change':['Изменение звука','Обнаружить изменение в звуковом сигнале.'],
    'Depression diagnosis':['Диагностика депрессии','Различить участников с депрессией и контрольную группу.'],
    'Feedback valence':['Характер обратной связи','Различить положительную и отрицательную обратную связь.'],
    'Go / no-go':['Go / no-go','Различить пробы с выполнением действия и с его торможением.'],
    'Object position':['Положение объекта','Определить положение объекта на экране.'],
    'Sustained processing negativity':['Устойчивая негативность обработки','Обнаружить устойчивый ответ на звуки, к которым направлено внимание.'],
    'ADHD diagnosis':['Диагностика СДВГ','Различить участников с СДВГ и контрольную группу.'],
    'Age group':['Возрастная группа','Различить возрастные группы.'],
    'Autism diagnosis':['Диагностика аутизма','Различить участников с аутизмом и контрольную группу.'],
    'Cognitive state':['Когнитивное состояние','Определить выполняемую задачу.'],
    'Crystallized intelligence':['Кристаллизованный интеллект','Предсказать оценку накопленных знаний, например словарного запаса.'],
    'Face perception':['Восприятие лиц','Отличить лица от других изображений.'],
    'Fluid reasoning':['Подвижный интеллект','Предсказать оценку способности решать новые задачи.'],
    'Inhibitory control':['Тормозный контроль','Оценить способность подавлять автоматические реакции.'],
    'Linguistic structure':['Структура языка','Декодировать структуру предложений.'],
    'Neuroticism':['Нейротизм','Предсказать выраженность нейротизма.'],
    'Openness':['Открытость опыту','Предсказать выраженность открытости новому опыту.'],
    'Risk feedback':['Обратная связь при риске','Различить выигрыш и проигрыш в игре с риском.'],
    'Visual category':['Зрительная категория','Распознать категорию: лица, места или объекты.'],
    'Arm EMG':['ЭМГ руки','Предсказать активность мышц руки.'],
    'Attention direction':['Направление внимания','Определить, куда направлено внимание.'],
    'Cursor position':['Положение курсора','Декодировать положение управляемого человеком курсора.'],
    'High-frequency oscillations':['Высокочастотные осцилляции','Обнаружить осцилляции — маркеры эпилептогенной ткани.'],
    'Intonation':['Интонация','Декодировать интонацию речи.'],
    'Phoneme':['Фонема','Декодировать звуки речи.'],
    'Pose':['Поза','Декодировать положение тела или руки.'],
    'Produced speech':['Произносимая речь','Декодировать речь, которую произносит человек.'],
    'Produced word':['Произносимое слово','Декодировать произнесённые слова.'],
    'Seizure onset zone':['Зона начала приступа','Локализовать область возникновения приступов.'],
    'Syllable':['Слог','Декодировать слоги.'],
    'Action observation':['Наблюдение действия','Определить, какое действие наблюдает человек.'],
    'Auditory stimulus':['Звуковой стимул','Распознать предъявленный звук.'],
    'Breath hold':['Задержка дыхания','Обнаружить задержку дыхания.'],
    'Migraine diagnosis':['Диагностика мигрени','Различить участников с мигренью и контрольную группу.'],
    'Movement':['Движение','Декодировать движения.'],
    'Pain':['Боль','Обнаружить болевую стимуляцию.'],
    'Stroke diagnosis':['Диагностика инсульта','Обнаружить инсульт.'],
    'Task rest':['Задача и покой','Различить выполнение задачи и состояние покоя.'],
    'Touch agent':['Источник прикосновения','Различить прикосновение самого человека и другого человека.'],
    'Visual hemifield':['Полуполе зрения','Определить, слева или справа появился стимул.'],
    'Word generation':['Генерация слов','Обнаружить мысленную генерацию слов.']
  };
  const domain = {
    'Vision':'Зрение','Audition & language':'Слух и язык','Motor':'Движения',
    'Executive function':'Когнитивный контроль','States':'Состояния','Clinical':'Клиника','Traits':'Характеристики'
  };
  Object.assign(DATA.domain_text, {
    'Vision':'Определить, что видит человек: изображения, видео, лица, категории и положение объектов.',
    'Audition & language':'Декодировать звуки, речь, слова и предложения, которые человек слышит, читает или произносит.',
    'Motor':'Декодировать движения, воображаемые движения и сигналы для управления нейроинтерфейсом.',
    'Executive function':'Отслеживать внимание, память, решения и ошибки по ответам мозга, включая P300.',
    'States':'Отслеживать состояние мозга: стадии сна, засыпание, нагрузку и эмоции.',
    'Clinical':'Обнаруживать заболевания и клинические события: от эпилептических приступов до деменции.',
    'Traits':'Предсказывать индивидуальные характеристики: возраст, пол, личность и когнитивные оценки.'
  });
  DATA.task_list.forEach(row => { if (task[row[2]]) [row[2], row[3]] = task[row[2]]; });
  const exact = {
    ...domain, 'Recordings':'Записи','Tokenize and mask':'Разбить и скрыть','Tokenize':'Разбить',
    'and mask':'и скрыть','Unmask':'Восстановить','Encoder':'Энкодер','Decoder':'Декодер',
    'Images':'Изображения','Movements':'Движения','Speech':'Речь','Stimuli':'Стимулы',
    'Stimulus':'Стимул','Image / sound':'Изображение / звук',
    'raw recording':'исходная запись','Raw recording':'Исходная запись',
    'Show as a circle':'Показать по кругу','Show as a grid':'Показать матрицу',
    'Top 3 guesses':'Три первых кандидата','Typed':'Напечатано','Our model':'Universal Brain Model',
    'Decode':'Декодирование','Sleep expert':'Эксперт по сну','Wake':'Бодр.','REM':'REM','Light':'Лёгкий','Deep':'Глубокий',
    'One study':'Одно исследование','hours':'часов','people':'участников',
    'Click for details':'Нажмите для подробностей','Close the list':'Закрыть список',
    'Time course not measured on this dataset.':'Временная динамика для этих данных не измерялась.',
    'onset':'стимул','error, lower is better ↓':'ошибка, ниже лучше ↓',
    'bedtime':'начало сна','model size':'размер модели','parameters':'параметры','training steps':'шаги обучения','compute (FLOPs)':'вычисления (FLOPs)',
    'time after stimulus (s)':'время после стимула (с)','time (s)':'время (с)',
    'best':'лучше','worst':'хуже','First':'Первое','Last':'Последнее',
    'No data':'Нет данных','Rank':'Ранг','Domain':'Область'
  };
  const replacements = [
    [/\b(\d+(?:\.\d+)?)k h\b/g,'$1 тыс. ч'], [/\b(\d+(?:\.\d+)?) h\b/g,'$1 ч'],
    [/\b(\d+) more studies\b/g,'Ещё $1 исследований'], [/\b(\d+) tasks\b/g,'Задач: $1'],
    [/\b(\d+) datasets?\b/g,'Наборов данных: $1'], [/\b(\d+) of (\d+)\b/g,'$1 из $2'],
    [/\brank #(\d+) of (\d+) compared models\b/g,'место $1 из $2 сравниваемых моделей'],
    [/#(\d+) overall\b/g,'#$1 в целом'], [/\bExpert: /g,'Эксперт: '],
    [/\bPrevious task\b/g,'Предыдущая задача'], [/\bNext task\b/g,'Следующая задача'],
    [/\bPrevious sentence\b/g,'Предыдущее предложение'], [/\bNext sentence\b/g,'Следующее предложение'],
    [/\bPrevious example\b/g,'Предыдущий пример'], [/\bNext example\b/g,'Следующий пример'],
    [/M parameters, error /g,' млн параметров, ошибка '], [/ FLOPs, error /g,' FLOPs, ошибка '],
    [/\bSleep expert\b/g,'Эксперт по сну'], [/\bWake\b/g,'Бодр.'], [/\bLight\b/g,'Лёгкий'], [/\bDeep\b/g,'Глубокий'],
    [/\bof (EEG|MEG|iEEG|fMRI|fNIRS)\b/g,'$1'], [/\bTB\b/g,'ТБ'],
    [/\b(\d+) h after lights out\b/g,'$1 ч после выключения света'],
    [/\b(\d+) h\b/g,'$1 ч'], [/\b(\d+) min\b/g,'$1 мин'],
    [/(-?\d+(?:\.\d+)?)\s?s\b/g,'$1 с'],
    [/\bImages\b/g,'Изображения'], [/\bSpeech\b/g,'Речь'], [/\bMovements\b/g,'Движения']
  ];
  function translate(text) {
    let result = text;
    const trimmed = text.trim();
    if (exact[trimmed]) return text.replace(trimmed, exact[trimmed]);
    for (const [pattern, replacement] of replacements) result = result.replace(pattern, replacement);
    for (const [key, value] of Object.entries(domain)) {
      if (result.includes(key)) result = result.replaceAll(key, value);
    }
    return result;
  }
  function localize(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      if (root.parentElement?.closest('script,style,.ty-chars,[lang="es"]')) return;
      const translated = translate(root.nodeValue);
      if (translated !== root.nodeValue) root.nodeValue = translated;
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE || root.matches('script,style,.ty-chars,[lang="es"]')) return;
    for (const attribute of ['aria-label','data-tip','data-tip-hint']) {
      if (!root.hasAttribute(attribute)) continue;
      const original = root.getAttribute(attribute);
      const translated = translate(original);
      if (translated !== original) root.setAttribute(attribute, translated);
    }
    for (const child of root.childNodes) localize(child);
  }
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData' || record.type === 'attributes') localize(record.target);
      else record.addedNodes.forEach(localize);
    }
  });
  const roots = [...document.querySelectorAll('[data-anim],[data-loss-caption],[data-dominance],[data-switch]')];
  roots.forEach(root => { localize(root); observer.observe(root, {childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','data-tip','data-tip-hint']}); });
  document.addEventListener('figures-ready', () => document.querySelectorAll('.tip').forEach(root => observer.observe(root,{childList:true,subtree:true,characterData:true})));
  window.translateFigure = translate;
})();
