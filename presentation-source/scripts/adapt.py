"""Adapt original scroll-driven figures to presentation-driven navigation."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / "vendor/main.js").read_text(encoding="utf-8")
source = source.replace('if (f.entered || REDUCED) f.show(true);', 'if ((f.entered || REDUCED) && f.show) f.show(true);')
source = source.replace('f.enter = () => f.show(REDUCED);', 'f.enter = () => { f.resize(); if (f.show) f.show(REDUCED); };')
source = re.sub(r"  function scrollSteps\(panel, n, onStep\) \{.*?\n  \}\n", "  function scrollSteps() { /* In the deck, the figure's own controls select the task. */ }\n", source, flags=re.S)
source = source[:source.index("  function start() {")] + '''  function start() {
    const FIGURES = { data: dataFig, tasks: tasksFig, schema, scaling, dominance,
      retrieval, typing, "where-when": whereWhen, sleep, seizure };
    document.querySelectorAll("[data-anim]").forEach((el) => {
      try { FIGURES[el.dataset.anim](el); }
      catch (error) { console.error(el.dataset.anim, error); }
    });
    window.BrainFigures = {
      figures: figs,
      activate(slide) {
        figs.forEach(f => {
          f.visible = slide.contains(f.el);
          if (!f.visible) return;
          f.t = 0;
          f.t0 = null;
          f.done = false;
          f.failed = false;
          if (f.resetState) f.resetState();
          f.entered = false;
          f.w = 0;
          f.resize();
          if (f.w) { f.entered = true; f.enter(); }
          playCSS(f);
        });
        kick();
      },
      replay(slide) { this.activate(slide); }

    };
    window.BrainFigures.activate(document.querySelector(".slide.active"));
    kick();
    document.dispatchEvent(new Event("figures-ready"));
    addEventListener("beforeprint", () => {
      document.querySelectorAll(".slide").forEach(s => s.hidden = false);
      figs.forEach(f => { f.resize(); f.entered = true; if (f.show) f.show(true); else if (f.w) f.frame(f.still); });
    });
    addEventListener("afterprint", () => window.Deck.go(window.Deck.state().current, false));
  }
  Promise.race([document.fonts ? document.fonts.ready : null, new Promise(r => setTimeout(r, 3000))]).then(start);
})();
'''
source = source.replace('ctx.fillText("True seizure"', 'ctx.fillText("Разметка приступа"')
source = source.replace('Specialised detector (DANCE)', 'Специализированный детектор (DANCE)')
source = source.replace('": no alarm"', '": нет сигнала"')
source = source.replace('ctx.fillText("30 s"', 'ctx.fillText("30 с"')
source = source.replace('sync = side >= 196 && DC.head > 0;', 'sync = false;')
source = source.replace('From a single brain response, our ${BRAND} ranks the right image first ', 'По одному ответу мозга ${BRAND} ставит верную картинку на первое место в ')
source = source.replace(' of the time <span>(chance: ${pct(R.chance1)}%; best other model: ${pct1(R.baseline.top1)}%)', ' случаев <span>(случайный выбор: ${pct(R.chance1)}%; лучшая другая модель: ${pct1(R.baseline.top1)}%)')
source = source.replace('From MEG alone, our ${BRAND} gets ', 'По записи MEG ${BRAND} верно распознаёт ')
source = source.replace(' of the typed characters right ', ' напечатанных символов ')
source = source.replace('(median sentence; <a href="${B2Q}">Brain2Qwerty</a>, built for this task:', '(медиана по предложениям; <a href="${B2Q}">Brain2Qwerty</a>:')
source = source.replace('Among every model evaluated, our ${BRAND} is first in ${C.filter((c) => c.rank === 1).length} of the ${C.length} device × domain cells.', '${BRAND} занимает первое место в ${C.filter((c) => c.rank === 1).length} из ${C.length} сочетаний «устройство × область».')
source = re.sub(r'      size: `Error in predicting.*?`,\n', '      size: `Ошибка восстановления на новых записях: пять размеров модели, от 1,6 до 308 млн параметров. Ниже — лучше.`,\n', source)
source = re.sub(r'      compute: `The same error.*?`,\n', '      compute: `Ошибка в зависимости от вычислений (FLOPs). Линии — размеры модели; серым показана степенная аппроксимация конечных ошибок.`,\n', source)
source = re.sub(r'      training: `The same error.*?`,\n', '      training: `Ошибка в ходе предобучения для пяти размеров модели: от светлого (самая маленькая) до тёмного (самая большая).`,\n', source)
needle = '''    holdOnKeyboard(el, (on) => (kbd = on));
    return f;'''
source = source.replace(needle, '''    holdOnKeyboard(el, (on) => (kbd = on));
    f.resetState = () => { dev = "fmri"; off = 0; target = null; held = false; kbd = false; started = false; };
    return f;''', 1)
source = source.replace(needle, '''    holdOnKeyboard(el, (on) => (kbd = on));
    f.resetState = () => { k = 0; started = false; held = false; kbd = false; n = 0; hold = 0; };
    return f;''', 1)
# Keep source controls deterministic when returning to a slide.
source = source.replace('''    scrollSteps(el.closest("figure"), TASKS.length, (k) => go && go(k));
    return fig;''', '''    fig.resetState = () => { idx = 0; };
    return fig;''')
source = source.replace('''    button.textContent = "Show as a circle";''', '''    f.resetState = () => { mode = "grid"; button.textContent = "Показать по кругу"; };
    button.textContent = "Show as a circle";''')
source = source.replace('(w - Math.min(w, 880)) / 2', '0')
source = source.replace('top + doms.length * 38 + 8', 'top + doms.length * (innerHeight >= 900 ? 52 : 38) + 8')
# Roomier original charts for presentation screens; data and coordinates stay native.
source = source.replace('ph = small ? 170 : 200;', 'ph = small ? 170 : Math.round(Math.min(320, Math.max(200, innerHeight * 0.30)));')
source = source.replace('H = small ? 104 : 124,', 'H = small ? 104 : Math.round(Math.min(160, innerHeight * 0.15)),')
# Hover pauses are useful on a blog; on a projected deck an idle pointer must not stop demos.
source = source.replace('holdOnHover(view, (on) => (held = on));', 'holdOnHover(view, () => { held = false; });')
source = source.replace('holdOnHover(body, (on) => (held = on));', 'holdOnHover(body, () => { held = false; });')
source = source.replace('target == null && !held && !kbd && !document.hidden && (still += dt) >= SLIDE_S', 'target == null && Math.round(off) < n()-per && !held && !kbd && !document.hidden && (still += dt) >= SLIDE_S')
source = source.replace('else if ((hold += dt) >= TYPE_HOLD) go(1);', 'else if (k < items.length-1 && (hold += dt) >= TYPE_HOLD) go(1);')
source = source.replace('clamp((t % LOOP) / SWEEP, 0, 1)', 'clamp(t / SWEEP, 0, 1)')
source = source.replace(' · ', ', ')
source = source.replace('dt = last ? clamp(t - last, 0, 0.05) : 0;', 'dt = last ? clamp(t - last, 0, 0.25) : 0;')
source = source.replace('clamp(t - last, 0, 0.1)', 'clamp(t - last, 0, 0.25)')
# Keep the three original retrieval protocols visible together in the talk.
retrieval_start = source.index('  function retrieval(el) {')
retrieval_end = source.index('  const B2Q', retrieval_start)
source = source[:retrieval_start] + (ROOT / 'scripts/retrieval_rows.js').read_text(encoding="utf-8") + source[retrieval_end:]
(ROOT / "js/figures.js").write_text("// Figures adapted from Meta FAIR Universal Brain Model. See SOURCES.md.\n" + source, encoding="utf-8")

hero = (ROOT / "vendor/hero.js").read_text(encoding="utf-8")
hero = hero.replace('"merge" in el.dataset && !REDUCED && !!stage', '"merge" in el.dataset && !!stage')
hero = hero.replace('side = Math.round(Math.min(0.94 * cw, 0.42 * vh, 400));', 'side = Math.round(Math.min(0.62 * cw, 0.27 * vh, 270));')
# Keep the originals alive in the top row. Only copies leave those viewports.
hero = hero.replace('captions.forEach((c) => (c.style.opacity = a < 1 ? a.toFixed(3) : ""));', 'captions.forEach((c) => (c.style.opacity = "1"));')
hero = hero.replace('''      if (F <= 0) {
        for (const [S, vp] of list) R.render(S, vp);
        return;
      }''', '''      if (F <= 0) {
        for (const v of vps) if (v.w > 1 && v.h > 1) R.render(deviceState(v.k, t, o), v);
        return;
      }''')
hero = hero.replace('''        [o.glyphK, 0.85],
      );
    }
    layout();''', '''        [o.glyphK, 0.85],
      );
      el.dataset.mergePhase = F >= 1 ? "complete" : "descending";
    }
    layout();''')
# Draw sources first, then composite flying copies above their colour buffer.
hero = hero.replace('''      R.fly(
        list.map''', '''      for (const v of vps) if (v.w > 1 && v.h > 1) R.render(deviceState(v.k, t, o), v);
      R.gl.depthMask(true);
      R.gl.clear(R.gl.DEPTH_BUFFER_BIT);
      R.fly(
        list.map''')
# The presentation must keep rotating even on a slow projector/browser tab.
hero = hero.replace('if (!stilled && governor()) gov.frame(now, !last);', 'if (!MERGE && !stilled && governor()) gov.frame(now, !last);')
hero = hero.replace('''    function progress() {
      const vh''', '''    function progress() {
      if (el.dataset.mergeProgress !== undefined) return +el.dataset.mergeProgress;
      const vh''')
hero = hero.replace('''    layout();
    if (RECORD) {
      draw(0);''', '''    layout();
    el.addEventListener("ubm-merge", () => { layout(); draw(REDUCED ? DEV_STILL_T : clock); });
    if (RECORD) {
      draw(0);''')
(ROOT / "js/hero.js").write_text("// Original Meta FAIR animation, adapted to a slide button. See SOURCES.md.\n" + hero, encoding="utf-8")


hero = (ROOT / "js/hero.js").read_text(encoding="utf-8")
hero = hero.replace('''    let gov = null;
    const governor = () =>''', '''    mount.addEventListener("ubm-replay", () => { clock = 0; last = 0; stilled = false; resize(); draw(0); kick(); });
    let gov = null;
    const governor = () =>''', 1)
(ROOT / "js/hero.js").write_text(hero, encoding="utf-8")
