(() => {
  'use strict';
  const slides = [...document.querySelectorAll('.slide')];
  const progress = document.getElementById('slide-progress');
  const overview = document.getElementById('overview-dialog');
  const help = document.getElementById('help-dialog');
  const previous = document.getElementById('previous-button');
  const next = document.getElementById('next-button');
  const live = document.getElementById('live-announcement');
  const toast = document.getElementById('toast');
  let current = 0;
  let presenterWindow;
  let toastTimer;
  let demoFrame = 0;
  let demoStarted = 0;
  let demoElapsed = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mainSlides = slides.filter(s => !s.dataset.appendix && !s.dataset.alternative);
  const mainTotal = mainSlides.length;
  const mainEnd = slides.indexOf(mainSlides.at(-1));
  const appendixSlides = slides.filter(s => s.dataset.appendix);
  const alternativeSlides = slides.filter(s => s.dataset.alternative);
  function navTarget(delta) {
    let index=current+delta;
    if(!slides[current].dataset.alternative)while(slides[index]?.dataset.alternative)index+=delta;
    return index;
  }
  document.getElementById("total-slides").textContent = mainTotal;
  const startTime = Date.now();
  function notify(message) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
  }
  const fromHash = () => Math.min(slides.length - 1, Math.max(0, (Number(location.hash.slice(1)) || 1) - 1));
  slides.forEach((slide, i) => {
    const button = document.createElement('button');
    button.className = 'progress-step';
    if (slide.dataset.alternative) button.classList.add('alternative-step');
    if (slide.dataset.appendix) button.classList.add('appendix-step');
    if (slide === appendixSlides[0]) button.classList.add('first-appendix');
    button.title = `${i + 1}. ${slide.dataset.title}`;
    button.setAttribute('aria-label', button.title);
    button.addEventListener('click', () => go(i));
    progress.append(button);
    const item = document.createElement('button');
    item.className = 'overview-item';
    const number = document.createElement('span');
    number.textContent = `${String(i + 1).padStart(2, '0')} / ${slide.dataset.section.toUpperCase()}`;
    item.append(number, document.createTextNode(slide.dataset.title));
    item.addEventListener('click', () => { overview.close(); go(i); });
    document.getElementById('overview-grid').append(item);
    slide.querySelector('.slide-heading')?.addEventListener('pointerdown', () => document.getElementById('slides').focus({preventScroll:true}));
  });
  function go(index, updateURL = true) {
    cancelAnimationFrame(demoFrame);
    demoFrame = 0;
    current = Math.min(slides.length - 1, Math.max(0, index));
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      slide.classList.toggle('active', i === current);
      if (i === current) slide.scrollTop = 0;
    });
    [...progress.children].forEach((button, i) => {
      button.classList.toggle('visited', i < current);
      if (i === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    [...document.querySelectorAll('.overview-item')].forEach((button, i) => {
      if (i === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    previous.disabled = current === 0;
    next.disabled = current === mainEnd || current === slides.length - 1;
    const active=slides[current],alt=!!active.dataset.alternative,app=!!active.dataset.appendix;
    document.getElementById('current-slide').textContent=alt?'В'+(alternativeSlides.indexOf(active)+1):app?'Д'+(appendixSlides.indexOf(active)+1):String(mainSlides.indexOf(active)+1).padStart(2,'0');
    document.getElementById('total-slides').textContent=alt?alternativeSlides.length:app?appendixSlides.length:mainTotal;
    document.getElementById('section-label').textContent = slides[current].dataset.section;
    live.textContent = `Слайд ${current + 1} из ${slides.length}. ${slides[current].dataset.title}`;
    document.title = `${current + 1}. ${slides[current].dataset.title} — Universal Brain Model`;
    if (updateURL && location.hash !== `#${current + 1}`) history.replaceState(null, '', `#${current + 1}`);
    document.querySelectorAll('.tip').forEach(tip => tip.style.opacity = '0');
    window.dispatchEvent(new Event('resize'));
    window.BrainFigures?.activate(slides[current]);
    startDemo();
  }
  function step(delta) { if (delta > 0 && current === mainEnd) return; go(navTarget(delta)); }
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  document.querySelectorAll('[data-goto]').forEach(button => button.addEventListener('click', () => go(Number(button.dataset.goto)-1)));
  document.querySelectorAll('[data-next]').forEach(button => button.addEventListener('click', () => step(1)));
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } }));
  document.getElementById('overview-button').addEventListener('click', () => overview.showModal());
  document.getElementById('help-button').addEventListener('click', () => help.showModal());
  async function fullscreen() {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); }
    catch { notify('Полный экран также можно включить клавишей F11 в браузере.'); }
  }
  document.getElementById('fullscreen-button').addEventListener('click', fullscreen);
  const mergeButton = document.getElementById('merge-button');
  const devices = document.querySelector('[data-devices]');
  // One scheduler follows the active slide. It never advances the slide itself.
  function startDemo() {
    cancelAnimationFrame(demoFrame);
    const slide = slides[current];
    slide.dataset.entries = String((Number(slide.dataset.entries)||0)+1);
    slide.classList.remove('playing');
    void slide.offsetWidth;
    slide.classList.add('playing');
    window.RecScenes?.enter(slide);
    slide.querySelector('#hero-stage')?.dispatchEvent(new Event('ubm-replay'));
    let scalingMode = -1, mapStep = 0, category = -2, grid = true;
    const loss = [...slide.querySelectorAll('[data-loss-mode] button')];
    if (loss.length) loss[0].click();
    if (slide.contains(devices)) {
      devices.dataset.mergeProgress = '0';
      devices.dispatchEvent(new Event('ubm-merge'));
      mergeButton.setAttribute('aria-pressed','false');
    }
    demoStarted = performance.now();
    demoElapsed = 0;
    let last = 0;
    function frame(now) {
      demoFrame = 0;
      if (slide !== slides[current]) return;
      // Embedded/projector tabs can render below 10 fps. Use visible wall time,
      // so automatic chart switches retain their intended speaking pace.
      if (!document.hidden) demoElapsed += last ? (now-last)/1000 : 0;
      last = now;
      const t = demoElapsed;
      if (slide.contains(devices)) {
        let p = Math.min(1,Math.max(0,(t-4)/3));
        if (reduced) p = 1;
        devices.dataset.mergeProgress = String(p);
        devices.dispatchEvent(new Event('ubm-merge'));
        mergeButton.setAttribute('aria-pressed',String(p>.5));
      }
      if (loss.length) {
        const k = Math.min(loss.length-1,Math.floor(t/7));
        if (scalingMode !== k) { scalingMode = k; loss[k].click(); }
      }
      const switcher = slide.querySelector('[data-switch="dominance"]');
      if (switcher) {
        const wantGrid = t < 4;
        if (wantGrid !== grid) { grid=wantGrid; switcher.click(); }
      }
      const maps = slide.querySelector('[data-anim="where-when"]');
      if (maps && Math.min(2,Math.floor(t/9)) !== mapStep) {
        mapStep = Math.min(2,Math.floor(t/9));
        maps.querySelector('.stepper button:last-child')?.click();
      }
      const tasks = slide.querySelector('[data-anim="tasks"]');
      if (tasks) {
        const k = t<2 ? -1 : Math.min(2,Math.floor((t-2)/8));
        if (category !== k) {
          category=k;
          if (k>=0) { tasks.querySelectorAll('.tk-dom')[k]?.click(); const ul=tasks.querySelector('.tx-detail ul'); if(ul)ul.scrollTop=0; }
        }
        const ul=tasks.querySelector('.tx-detail ul');
        if(ul && t>=2) ul.scrollTop=Math.max(0,Math.min(1,((t-2-k*8)-3)/4))*(ul.scrollHeight-ul.clientHeight);
      }
      if (!reduced) demoFrame = requestAnimationFrame(frame);
    }
    demoFrame = requestAnimationFrame(frame);
  }
  mergeButton.textContent = 'Повторить объединение ↻';
  mergeButton.addEventListener('click', () => startDemo());
  function replay() {
    window.BrainFigures?.replay(slides[current]);
    startDemo();
    notify('Анимация запущена заново');
  }
  document.getElementById('replay-button').addEventListener('click', replay);
  document.addEventListener('figures-ready', () => { window.BrainFigures.activate(slides[current]); startDemo(); });
  function openPresenter() {
    if (presenterWindow && !presenterWindow.closed) { presenterWindow.focus(); return; }
    presenterWindow = window.open('', 'ubm-presenter', 'width=1050,height=780');
    if (!presenterWindow) { notify('Разрешите всплывающее окно, чтобы открыть заметки докладчика.'); return; }
    presenterWindow.document.write(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Докладчик — Universal Brain Model</title><style>*{box-sizing:border-box}body{margin:0;padding:32px;background:#0b0f16;color:#b8c5d8;font:16px/1.7 system-ui,sans-serif}header{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #253145;padding-bottom:22px;margin-bottom:28px}small,.label{color:#6384ae;font-size:11px;letter-spacing:1.5px}h1{color:#f2f6fc;font-size:30px;font-weight:500;line-height:1.25;margin:12px 0 20px}h2{font-size:15px;color:#7fa7dc;font-weight:500;margin:0 0 12px}.timer{font-size:28px;font-variant-numeric:tabular-nums;color:#e3eeff}.layout{display:grid;grid-template-columns:2fr 1fr;gap:32px}.box{padding:22px;background:#121c2b;border:1px solid #263850;border-radius:10px;margin-bottom:20px}p{margin:0}button{border:1px solid #365783;background:#142b49;color:#e5efff;border-radius:7px;padding:12px 22px;font:14px system-ui;cursor:pointer}button:hover{background:#1c3e68}button:disabled{opacity:.3}nav{display:flex;gap:12px;margin-top:24px}.note{font-size:17px}.hint{font-size:12px;color:#687f9e;margin-top:25px}#slide-no{color:#85baff}.timer-button{font-size:11px;padding:5px 9px;margin-left:12px}#next-title{font-size:19px;color:#cadbf1}.time{margin-top:15px;font-size:12px;color:#7b96b9}@media(max-width:700px){body{padding:20px}.layout{grid-template-columns:1fr}h1{font-size:25px}.note{font-size:15px}}button:focus-visible{outline:2px solid #5aa2ff;outline-offset:3px}</style></head><body><header><div><small>UNIVERSAL BRAIN MODEL / ДОКЛАДЧИК</small><br><span id="slide-no"></span></div><div><span class="timer" id="timer">00:00</span><button class="timer-button" id="timer-toggle">Пауза</button><button class="timer-button" id="timer-reset">Сброс</button></div></header><div class="layout"><main><div class="label">СЕЙЧАС НА ЭКРАНЕ</div><h1 id="title"></h1><p class="note" id="notes"></p><nav><button id="prev">← Назад</button><button id="next">Далее →</button><button id="replay">Повторить анимацию</button></nav><p class="hint">Стрелки ← → и пробел переключают слайды. Это окно держите на своём экране; основную презентацию показывайте аудитории.</p></main><aside><div class="box"><h2>Что показать</h2><p id="demo"></p><p class="time" id="duration"></p></div><div class="box"><h2>Следующий слайд</h2><p id="next-title"></p></div></aside></div><script>(()=>{let last=-1,elapsed=0,running=true,at=Date.now();const el=id=>document.getElementById(id);function sync(){if(!window.opener||window.opener.closed){el('title').textContent='Основная презентация закрыта';return}const state=window.opener.Deck.state();if(state.current!==last){last=state.current;el('slide-no').textContent='Слайд '+state.number+' / '+state.totalLabel;el('title').textContent=state.title;el('notes').textContent=state.notes.text;el('demo').textContent=state.notes.demo;el('duration').textContent='Ориентир: '+state.notes.time;el('next-title').textContent=(state.isMainEnd?'Основной доклад завершён. Приложение открывается кнопками под выводами.':state.nextTitle)||'Завершение презентации';el('prev').disabled=last===0;el('next').disabled=state.isMainEnd||state.isLast}const now=Date.now();if(running)elapsed+=now-at;at=now;const seconds=Math.floor(elapsed/1000);el('timer').textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')}el('prev').onclick=()=>window.opener.Deck.step(-1);el('next').onclick=()=>window.opener.Deck.step(1);el('replay').onclick=()=>window.opener.Deck.replay();el('timer-toggle').onclick=()=>{sync();running=!running;el('timer-toggle').textContent=running?'Пауза':'Продолжить'};el('timer-reset').onclick=()=>{elapsed=0;at=Date.now();sync()};document.addEventListener('keydown',e=>{if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();window.opener.Deck.step(1)}if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();window.opener.Deck.step(-1)}});sync();setInterval(sync,350)})();<\/script></body></html>`);
    presenterWindow.document.close();
  }
  document.getElementById('presenter-button').addEventListener('click', openPresenter);
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || document.querySelector('dialog[open]')) return;
    if (event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    const key = event.key.toLowerCase();
    if (key === 'f' || key === 'а') { event.preventDefault(); fullscreen(); return; }
    if (key === 'p' || key === 'з') { event.preventDefault(); openPresenter(); return; }
    if (key === 'o' || key === 'щ') { event.preventDefault(); overview.showModal(); return; }
    if (key === '?' || key === 'h') { event.preventDefault(); help.showModal(); return; }
    if (key === 'r' || key === 'к') { event.preventDefault(); replay(); return; }

    if (['ArrowRight', 'PageDown', ' '].includes(event.key)) { event.preventDefault(); event.stopPropagation(); step(1); }
    if (['ArrowLeft', 'PageUp'].includes(event.key)) { event.preventDefault(); event.stopPropagation(); step(-1); }
    if (event.key === 'Home') { event.preventDefault(); go(0); }
    if (event.key === 'End') { event.preventDefault(); go(mainEnd); }
  }, true);
  addEventListener('hashchange', () => go(fromHash(), false));
  window.Deck = {go,step,replay,openPresenter,state:()=>({current,total:slides.length,title:slides[current].dataset.title,nextTitle:slides[navTarget(1)]?.dataset.title,notes:window.SPEAKER_NOTES[current],started:startTime,mainTotal,isMainEnd:current===mainEnd,isLast:current===slides.length-1,number:document.getElementById('current-slide').textContent,totalLabel:document.getElementById('total-slides').textContent,demoElapsed,demoRunning:!!demoFrame})};
  go(fromHash());
})();
