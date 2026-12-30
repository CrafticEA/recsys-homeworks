(() => {
  "use strict";

  const DEVS = [
    { id: "eeg", name: "EEG", color: "#1877F2", ink: "#5aa2ff" },
    { id: "meg", name: "MEG", color: "#0EAC96", ink: "#2fd3bb" },
    { id: "ieeg", name: "iEEG", color: "#5A24C7", ink: "#a283f2" },
    { id: "fmri", name: "fMRI", color: "#E42C97", ink: "#f472b6" },
    { id: "fnirs", name: "fNIRS", color: "#F0701A", ink: "#fb9a50" },
  ];
  const BY = Object.fromEntries(DEVS.map((d) => [d.id, d]));
  const BLUE = "#3b9bff",
    SOFT = "#cbd5e1",
    DIM = "#94a3b8",
    FAINT = "#74839a";
  const NAME = "Universal Brain Model";
  const BRAND = `<bdi translate="no">${NAME}</bdi>`;
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TEXT = '"Inter", system-ui, sans-serif';
  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rgb = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  };
  const rgba = (hex, a) => `rgba(${rgb(hex)},${a})`;
  const shade = (hex, t) => `rgb(${rgb(hex).map((v) => Math.round(t >= 0 ? v + (255 - v) * t : v * (1 + t)))})`;
  const hours = (x) => (x >= 999.5 ? `${(x / 1000).toFixed(1)}k h` : `${Math.round(x)} h`);
  const count = (x) => (x >= 9999.5 ? `${Math.round(x / 1000)}k` : x >= 999.5 ? `${(x / 1000).toFixed(1)}k` : String(Math.round(x)));
  const asset = (path) => (typeof ASSETS !== "undefined" && ASSETS[path]) || path;
  const CHEVRON = (dir) =>
    `<svg viewBox="0 0 10 10" width="12" height="12" aria-hidden="true"><path d="${dir < 0 ? "M6.5 1.5 3 5l3.5 3.5" : "M3.5 1.5 7 5 3.5 8.5"}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const headSrc = (id) => asset(`assets/heads/${id}.webp`);
  const HEAD = (id) => `<img class="head" src="${headSrc(id)}" alt="">`;
  const devLabel = (d) => `<b style="color:${d.ink}">${HEAD(d.id)}${d.name}</b>`;
  const DOMAIN_ICON = {
    Vision: "M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
    "Audition & language": "M4 5h16v11H10l-6 4V5Z",
    Motor: "M6 3.5l12 7.5-5.5 1.6L9.6 18Z",
    "Executive function": "M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.8.8 1 1.6 1 2.5h6c0-.9.2-1.7 1-2.5A6 6 0 0 0 12 3Z",
    States: "M20 14.6A8.2 8.2 0 0 1 9.4 4 8.2 8.2 0 1 0 20 14.6Z",
    Clinical: "M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6Z",
    Traits: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4 21a8 8 0 0 1 16 0",
  };
  const domainIcon = (dom) => `<svg class="dom-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${DOMAIN_ICON[dom]}"/></svg>`;
  function svgPath24(parent, d, x0, y0, size, color) {
    const g = S(
      "g",
      {
        transform: `translate(${x0},${y0}) scale(${size / 24})`,
        fill: "none",
        stroke: color,
        "stroke-width": 2,
        "stroke-linecap": "round",
        "stroke-linejoin": "round",
      },
      parent,
    );
    S("path", { d }, g);
    return g;
  }
  const svgIcon = (parent, dom, x, y, size, color) => svgPath24(parent, DOMAIN_ICON[dom], x - size / 2, y - size / 2, size, color);
  function svgHead(parent, id, x, y, size) {
    return S("image", { href: headSrc(id), x: x - size / 2, y: y - size / 2, width: size, height: size }, parent);
  }

  function h(tag, cls, html) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function S(tag, attrs, parent, text) {
    const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function line(svg, pts, attrs) {
    const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join("");
    return S("path", { d, fill: "none", "stroke-linejoin": "round", ...attrs }, svg);
  }

  function strokeIn(path, delay) {
    if (path.getAttribute("stroke-dasharray")) {
      path.style.opacity = 0;
      requestAnimationFrame(() => ((path.style.transition = `opacity .8s ease ${delay}s`), (path.style.opacity = 1)));
      return;
    }
    const L = path.getTotalLength();
    path.style.strokeDasharray = `${L} ${L}`;
    path.style.strokeDashoffset = L;
    requestAnimationFrame(() => ((path.style.transition = `stroke-dashoffset 1.3s ease ${delay}s`), (path.style.strokeDashoffset = 0)));
  }
  function fadeIn(elements, delay, step) {
    elements.forEach((e, i) => {
      e.style.opacity = 0;
      requestAnimationFrame(() => ((e.style.transition = `opacity .4s ease ${delay + i * step}s`), (e.style.opacity = 1)));
    });
  }
  function grow(ms, set) {
    if (REDUCED) return set(1);
    const t0 = performance.now();
    const step = (now) => {
      const u = ease((now - t0) / ms);
      set(u);
      if (u < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function chips(ids, onPick) {
    const row = h("div", "chips");
    ids.forEach((id) => {
      const c = h("button", "chip", `${HEAD(id)}${BY[id].name}`);
      c.dataset.dev = id;
      c.addEventListener("click", () => onPick(id));
      row.appendChild(c);
    });
    row.select = (id) => row.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.dev === id)));
    return row;
  }
  function arrows(cls, what, onStep, ...middle) {
    const bar = h("div", cls),
      prev = h("button", null, CHEVRON(-1)),
      next = h("button", null, CHEVRON(1));
    prev.setAttribute("aria-label", `Previous ${what}`);
    next.setAttribute("aria-label", `Next ${what}`);
    prev.addEventListener("click", () => onStep(-1));
    next.addEventListener("click", () => onStep(1));
    bar.append(prev, ...middle, next);
    return bar;
  }
  function stepper(onStep) {
    const title = h("b"),
      pos = h("span"),
      bar = arrows("stepper", "task", onStep, title, pos);
    bar.set = (text, k, n) => ((title.textContent = text), (pos.textContent = `${k + 1} / ${n}`));
    return bar;
  }
  const holdOnHover = (box, set) => {
    ["pointerenter", "focusin"].forEach((e) => box.addEventListener(e, () => set(true)));
    ["pointerleave", "focusout"].forEach((e) => box.addEventListener(e, () => set(false)));
  };
  const holdOnKeyboard = (el, set) => {
    el.addEventListener("focusin", (e) => set(e.target.matches(":focus-visible")));
    el.addEventListener("focusout", () => set(false));
  };

  const selectTab = (tabs, k) =>
    tabs.forEach((t, j) => (t.setAttribute("aria-selected", String(j === k)), (t.tabIndex = j === k ? 0 : -1)));
  function tabKey(e, tabs, k) {
    const n = tabs.length,
      j = { ArrowRight: k + 1, ArrowLeft: k - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    tabs[j % n].focus();
    tabs[j % n].click();
  }

  const setTip = (e, title, ...lines) => (e.dataset.tip = [title, ...lines].join("\n"));
  const textEl = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const tip = h("div", "tip");
  document.body.appendChild(tip);
  let tipBy = null;
  const showTip = (t, cx, cy) => {
    const [title, ...lines] = t.dataset.tip.split("\n"),
      hint = t.dataset.tipHint,
      parts = [...(title ? [textEl("b", title)] : []), ...lines, ...(hint ? [textEl("small", hint)] : [])];
    tip.replaceChildren(...parts.flatMap((p, i) => (i ? [document.createElement("br"), p] : [p])));
    tip.style.opacity = 1;
    const r = tip.getBoundingClientRect();
    const x = Math.min(cx + 14, innerWidth - r.width - 8);
    const y = cy + 18 + r.height > innerHeight ? cy - r.height - 12 : cy + 18;
    tip.style.transform = `translate(${x}px, ${y}px)`;
  };
  const hideTip = () => ((tip.style.opacity = 0), (tipBy = null));
  const tipAt = (e) => {
    const r = e.getBoundingClientRect();
    showTip(e, r.left, r.bottom - 12);
  };
  document.addEventListener("pointermove", (e) => {
    const t = e.target.closest && e.target.closest("[data-tip]");
    if (!t) return void (tip.style.opacity = 0);
    showTip(t, e.clientX, e.clientY);
  });
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    const t = e.target.closest && e.target.closest("[data-tip]");
    if (!t) return void (tipBy && hideTip());
    showTip(t, e.clientX, e.clientY);
    tipBy = "touch";
  });
  document.addEventListener("focusin", (e) => {
    const t = e.target.closest && e.target.closest("[data-tip]");
    if (t && e.target.matches(":focus-visible")) return void (tipAt(t), (tipBy = t));
    if (tipBy && tipBy !== "touch") hideTip();
  });
  document.addEventListener("focusout", () => tipBy && tipBy !== "touch" && hideTip());
  document.addEventListener("keydown", (e) => e.key === "Escape" && hideTip());
  addEventListener("scroll", () => (tipBy === "touch" ? hideTip() : tipBy && tipAt(tipBy)), { passive: true });

  const TESTING = !/(^|\.)aidemos\.atmeta\.com$/.test(location.hostname),
    GOV = { slow: 40, fast: 22, warm: 1500, rewarm: 500, down: 2000, up: 5000 },
    QUALITY = TESTING ? (/[?&]quality=(full|slow)/.exec(location.search) || [])[1] : undefined,
    GOV_OFF = QUALITY === "full" || (TESTING && /[?&]record=1/.test(location.search)),
    govs = [];
  const median = (a) => {
    const s = a.map((x) => x[1]).sort((x, y) => x - y);
    return s.length ? s[s.length >> 1] : 0;
  };
  window.FrameGovernor = (name, cap, apply, floor = 0.75) => {
    const levels = [cap, ...[1.5, 1, 0.75].filter((d) => d < cap - 0.01 && d >= floor)],
      left = levels.map(() => 0),
      g = { name, cap, dpr: cap, still: false, fps: 0, at: 0 };
    let k = 0,
      warm = 0,
      wait = GOV.warm,
      last = 0,
      win = [];
    const step = (d, now) => {
      if (d > 0) left[k]++;
      k += d;
      ((warm = now), (wait = GOV.rewarm), (win = []));
      g.still = k >= levels.length;
      g.dpr = g.still ? cap : levels[k];
      apply(g.still ? 0 : g.dpr);
    };
    g.frame = (now, fresh) => {
      if (now === last) return;
      const dt = last ? now - last : 0;
      last = g.at = now;
      if (fresh || !(dt > 0 && dt < (fresh === false ? 10000 : 1000))) return void ((warm = now), (wait = GOV.warm), (win = []));
      win.push([now, QUALITY === "slow" ? dt + 50 : dt]);
      while (win[0][0] < now - GOV.up) win.shift();
      g.fps = Math.round(1000 / median(win));
      if (GOV_OFF || g.still || now - warm < wait) return;
      const recent = win.filter((x) => x[0] >= now - GOV.down);
      if (now - warm >= wait + GOV.down && recent.length >= 4 && median(recent) > GOV.slow) step(1, now);
      else if (k > 0 && left[k - 1] < 2 && now - warm >= wait + GOV.up && median(win) < GOV.fast) step(-1, now);
    };
    govs.push(g);
    return g;
  };
  if (TESTING) window.FrameGovernor.list = govs;
  if (TESTING && /[?&]fps=1/.test(location.search)) {
    const box = document.body.appendChild(document.createElement("div"));
    box.style.cssText =
      "position:fixed;left:6px;bottom:6px;z-index:99;padding:3px 6px;font:11px/1.4 monospace;color:#fff;background:rgba(0,0,0,.7);pointer-events:none;white-space:pre";
    setInterval(() => {
      const now = performance.now();
      box.textContent =
        govs.map((g) => `${g.name} ${now - g.at < 500 ? `${g.fps} fps` : "idle"} ${g.still ? "still" : `x${g.dpr}`}`).join("\n") ||
        "no WebGL";
    }, 500);
  }

  const figs = [];
  const seen = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const f = figs.find((g) => g.el === e.target);
        f.visible = e.isIntersecting;
        playCSS(f);
        if (f.visible) kick();
        if (e.isIntersecting && !f.entered) {
          f.entered = true;
          try {
            f.enter();
          } catch (err) {
            console.error(err);
          }
        }
      }),
    { threshold: 0.15 },
  );
  const playCSS = (f) => f.el.querySelectorAll(".dc-ink").forEach((m) => (m.style.animationPlayState = f.visible ? "" : "paused"));
  function register(f) {
    figs.push(f);
    new ResizeObserver(() => (f.resize(), playCSS(f), kick())).observe(f.el);
    seen.observe(f.el);
    return f;
  }
  function domFig(el, build) {
    const f = { el, w: 0, t: 0 };
    f.resize = () => {
      const w = el.clientWidth;
      if (!w || Math.abs(w - f.w) < 1) return;
      f.w = w;
      el.innerHTML = "";
      build(f, w);
      if (f.entered || REDUCED) f.show(true);
    };
    f.enter = () => f.show(REDUCED);
    return register(f);
  }
  function canvasFig(el, aspect, still) {
    const c = el.appendChild(document.createElement("canvas"));
    const f = { el, ctx: c.getContext("2d"), w: 0, h: 0, t: 0, still };
    f.resize = () => {
      const w = el.clientWidth;
      if (!w) return;
      el.style.height = `${Math.round(w * aspect(w))}px`;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      [f.w, f.h] = [w, el.clientHeight];
      [c.width, c.height] = [Math.round(f.w * dpr), Math.round(f.h * dpr)];
      f.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      f.frame(REDUCED ? still : f.t);
    };
    f.enter = () => (f.t = 0);
    return register(f);
  }
  let last = 0,
    ticking = 0,
    frameNo = 0;
  function tick(ms) {
    const t = ms / 1000,
      dt = last ? clamp(t - last, 0, 0.05) : 0;
    last = t;
    ticking = 0;
    frameNo++;
    let on = false;
    if (!REDUCED)
      for (const f of figs)
        if (f.visible && f.frame && !f.failed) {
          on = true;
          if (f.w)
            try {
              ((f.fresh = f.seen !== frameNo - 1), (f.seen = frameNo));
              f.frame((f.t += dt));
            } catch (e) {
              f.failed = true;
              console.error(e);
            }
        }
    if (on) ticking = requestAnimationFrame(tick);
    else last = 0;
  }
  const kick = () => ticking || REDUCED || (ticking = requestAnimationFrame(tick));
  const barHeight = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--bar-h")) || 64;

  const followScroll = (update, layout, ...watched) => {
    addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
    addEventListener("resize", layout);
    watched.forEach((e) => new ResizeObserver(layout).observe(e));
    layout();
  };
  function dataTabs(root) {
    const stage = root.querySelector(".dt-stage"),
      bar = root.querySelector(".dt-tabs"),
      tabs = [...root.querySelectorAll('[role="tab"]')],
      panes = [...root.querySelectorAll('[role="tabpanel"]')],
      panesBox = root.querySelector(".dt-panes"),
      room = root.appendChild(h("div")),
      tasks = figs.find((g) => g.el === panes[1].querySelector("[data-anim]")) || {},
      enterTasks = tasks.enter;
    let mode = "",
      active = 0,
      side = -1,
      top = 0,
      hold = 0,
      vh = 0,
      barH = 64,
      pending = false;
    tasks.enter = () => (mode === "stack" || active === 1 ? enterTasks() : (pending = true));
    const fit = () => (panesBox.style.height = mode === "sticky" ? `${panes[active].offsetHeight}px` : "");
    const select = (k) => {
      active = k;
      fit();
      selectTab(tabs, k);
      panes.forEach((p, j) => p.classList.toggle("on", j === k));
      if (k === 1 && pending) ((pending = false), enterTasks());
    };
    const progress = () =>
      (top + hold - root.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).marginTop)) / room.offsetHeight;
    const update = () => {
      if (stage.contains(document.activeElement) && document.activeElement.matches(":focus-visible")) return;
      let s;
      if (mode === "sticky") {
        if (hold && !(progress() > 0 && progress() < 1)) hold = 0;
        const p = clamp(progress(), 0, 1);
        s = p > 0.4 ? 1 : p < 0.25 ? 0 : side < 0 ? +(p >= 0.32) : side;
      } else s = +(panes[1].getBoundingClientRect().top < barH + bar.offsetHeight + innerHeight * 0.35);
      if (s !== side) ((side = s), select(s));
    };
    const layout = () => {
      barH = barHeight();
      const need = stage.offsetHeight - panesBox.offsetHeight + Math.max(...panes.map((p) => p.offsetHeight)),
        next = innerWidth > 640 && need <= innerHeight - barH - 24 ? "sticky" : "stack",
        q = mode === "sticky" && next === "sticky" && innerHeight === vh ? progress() : -1,
        was = top;
      top = barH + Math.max(12, (innerHeight - barH - need) / 2);
      hold = q > 0 && q < 1 ? hold + was - top : 0;
      vh = innerHeight;
      stage.style.top = next === "sticky" ? `${top}px` : "";
      room.style.height = next === "sticky" ? `${Math.round(innerHeight * 0.25)}px` : "0";
      if (next !== mode) {
        root.classList.remove("sticky", "stack");
        root.classList.add((mode = next));
        side = -1;
        if (mode === "stack" && pending) ((pending = false), enterTasks());
      }
      fit();
      update();
    };
    tabs.forEach((t, k) => {
      t.addEventListener("click", () => {
        select(k);
        if (mode === "stack")
          scrollTo({
            top: (k ? panes[k] : stage).getBoundingClientRect().top + scrollY - barH - (k ? bar.offsetHeight + 16 : 16),
            behavior: REDUCED ? "auto" : "smooth",
          });
      });
      t.addEventListener("keydown", (e) => tabKey(e, tabs, k));
    });
    followScroll(update, layout, ...panes);
  }

  function scrollSteps(panel, n, onStep) {
    const wrap = h("div", "steps-pin");
    panel.before(wrap);
    wrap.appendChild(panel);
    const room = wrap.appendChild(h("div"));
    let on = false,
      top = 0,
      side = -1;
    const update = () => {
      if (!on) return;
      const p = clamp((top - wrap.getBoundingClientRect().top - parseFloat(getComputedStyle(panel).marginTop)) / room.offsetHeight, 0, 1),
        s = Math.min(n - 1, Math.floor(p * n));
      if (s !== side) ((side = s), onStep(s));
    };
    const layout = () => {
      const barH = barHeight();
      on = !REDUCED && innerWidth > 640 && panel.offsetHeight <= innerHeight - barH - 24;
      top = barH + Math.max(12, (innerHeight - barH - panel.offsetHeight) / 2);
      panel.style.position = on ? "sticky" : "";
      panel.style.top = on ? `${top}px` : "";
      room.style.height = on ? `${Math.round(innerHeight * 0.12 * n)}px` : "0";
      update();
    };
    followScroll(update, layout, panel);
  }

  const popIn = (els) => (now) => els.forEach((e) => (now && (e.style.transition = "none"), e.classList.add("in")));
  function squarify(values, W, H) {
    const total = values.reduce((a, b) => a + b, 0),
      out = [],
      items = values.map((v, i) => ({ a: (v * W * H) / total, i }));
    let x = 0,
      y = 0,
      w = W,
      hh = H,
      row = [];
    const worst = (r, side) => {
      const s = r.reduce((a, q) => a + q.a, 0),
        hi = Math.max(...r.map((q) => q.a)),
        lo = Math.min(...r.map((q) => q.a));
      return Math.max((side * side * hi) / (s * s), (s * s) / (side * side * lo));
    };
    const flush = () => {
      const s = row.reduce((a, q) => a + q.a, 0);
      if (w >= hh) {
        let cy = y;
        row.forEach((q) => ((out[q.i] = [x, cy, s / hh, (q.a * hh) / s]), (cy += (q.a * hh) / s)));
        [x, w] = [x + s / hh, w - s / hh];
      } else {
        let cx = x;
        row.forEach((q) => ((out[q.i] = [cx, y, (q.a * w) / s, s / w]), (cx += (q.a * w) / s)));
        [y, hh] = [y + s / w, hh - s / w];
      }
      row = [];
    };
    while (items.length) {
      const side = Math.min(w, hh);
      if (!row.length || worst([...row, items[0]], side) <= worst(row, side)) row.push(items.shift());
      else flush();
    }
    if (row.length) flush();
    return out;
  }
  function dataFig(el) {
    return domFig(el, (f) => {
      const g = el.appendChild(h("div", "df")),
        tiles = [];
      DEVS.forEach((d) => {
        const D = DATA.pretrain[d.id],
          tb = `${D.tb >= 10 ? Math.round(D.tb) : D.tb.toFixed(1)}${D.tb_missing ? "+" : ""} TB`;
        const stats = `<span><em>${count(D.hours)}</em> hours</span><span><em>${count(D.subjects)}</em> people</span><span><em>${tb}</em></span>`;
        g.appendChild(h("div", "df-head", `${devLabel(d)}${stats}`));
      });
      const boxes = DEVS.map(() => g.appendChild(h("div", "tm")));
      DEVS.forEach((d, k) => {
        const D = DATA.pretrain[d.id],
          box = boxes[k],
          rest = D.n - D.top.length;
        const items = D.top.map((v, i) => ({ v, i }));
        if (rest > 0) items.push({ name: `${rest} more studies`, v: D.hours - D.top.reduce((a, v) => a + v, 0), i: -1 });
        items.sort((a, b) => b.v - a.v);
        squarify(
          items.map((q) => q.v),
          box.clientWidth,
          box.clientHeight,
        ).forEach(([x, y, ww, hh], j) => {
          const q = items[j],
            t = box.appendChild(h("div"));
          Object.assign(t.style, {
            left: `${x + 1}px`,
            top: `${y + 1}px`,
            width: `${Math.max(0, ww - 2)}px`,
            height: `${Math.max(0, hh - 2)}px`,
            background: q.i < 0 ? rgba(d.color, 0.3) : shade(d.color, 0.06 * q.i),
            transitionDelay: `${k * 0.1 + j * 0.03}s`,
          });
          if (ww > 70 && hh > 34) t.innerHTML = q.name ? `${q.name}<small>${hours(q.v)}</small>` : hours(q.v);
          setTip(t, q.name || "One study", `${hours(q.v)} of ${d.name}`);
          tiles.push(t);
        });
      });
      f.show = popIn(tiles);
    });
  }

  function tasksFig(el) {
    return domFig(el, (f, w) => {
      const small = w < 640,
        side = w >= 820,
        T = DATA.tasks,
        g = h("div", "tx"),
        detail = h("div", "tx-detail"),
        dots = [];
      g.style.gridTemplateColumns = `${small ? "5.2rem" : "11rem"} repeat(5, minmax(0, 1fr))`;
      g.appendChild(h("div", "tx-l"));
      DEVS.forEach((d) => g.appendChild(h("div", "tx-head", `${devLabel(d)}<span>${T[d.id].n} tasks</span>`)));
      let sel = null;
      el.classList.remove("tx-open");
      const unselect = () => g.querySelectorAll(".sel").forEach((x) => x.classList.remove("sel"));
      const close = () => {
        el.classList.remove("tx-open");
        unselect();
        sel = null;
      };
      const show = (dev, dom, button, open = true) => {
        if (button === sel) return close();
        const rows = DATA.task_list.filter(([dd, c]) => (dev == null || dd === dev) && c === dom);
        const where = dev == null ? "" : ` · <span style="color:${BY[dev].ink}">${BY[dev].name}</span>`;
        const item = ([dd, , name, text]) =>
          `<li><b>${name}</b>${dev == null ? ` <i style="color:${BY[dd].ink}">${BY[dd].name}</i>` : ""}<span>${text}</span></li>`;
        const x = `<button class="tx-close" aria-label="Close the list">×</button>`;
        detail.innerHTML = `${x}<h3>${dom}${where}</h3><p>${DATA.domain_text[dom]}</p><ul>${rows.map(item).join("")}</ul>`;
        detail.querySelectorAll("li").forEach((li, i) => setTip(li, "", `${rows[i][4]} dataset${rows[i][4] > 1 ? "s" : ""}`));
        detail.firstChild.addEventListener("click", close);
        if (!open) return;
        unselect();
        button.classList.add("sel");
        el.classList.add("tx-open");
        sel = button;
      };
      let first;
      DATA.domains.forEach((dom, r) => {
        if (!DEVS.some((d) => T[d.id].domains[r])) return;
        const label = g.appendChild(h("button", "tx-l tk-dom", `${domainIcon(dom)}<span>${dom}</span>`));
        setTip(label, "", DATA.domain_text[dom]);
        label.addEventListener("click", () => show(null, dom, label));
        DEVS.forEach((d, k) => {
          const n = T[d.id].domains[r],
            cell = g.appendChild(h("div", "tx-dot"));
          if (!n) return void cell.appendChild(h("i", "tk-zero"));
          const z = (small ? 11 : 14) + (small ? 11 : 16) * Math.sqrt(n / 10),
            dot = cell.appendChild(h("button", "tk-dot", String(n)));
          Object.assign(dot.style, {
            width: `${z}px`,
            height: `${z}px`,
            background: d.color,
            transitionDelay: `${0.2 + r * 0.04 + k * 0.03}s`,
          });
          const names = DATA.task_list.filter(([dd, c]) => dd === d.id && c === dom).map((x) => x[2]);
          setTip(dot, `${d.name} · ${dom}`, names.join(", "));
          dot.dataset.tipHint = "Click for details";
          dot.setAttribute("aria-label", `${d.name}, ${dom}: ${n} tasks`);
          dot.addEventListener("click", () => show(d.id, dom, dot));
          dots.push(dot);
          if (d.id === "eeg" && dom === "Clinical") first = dot;
        });
      });
      if (side) {
        const wrap = el.appendChild(h("div", "tx-side"));
        wrap.append(g, detail);
        detail.style.height = `${g.offsetHeight}px`;
      } else el.append(g, detail);
      show("eeg", "Clinical", first, false);
      f.show = popIn(dots);
    });
  }

  const MASK = [
    [0, 1, 3],
    [0, 2, 3],
    [1, 2, 3],
    [0, 1, 2],
    [0, 2, 3],
  ];
  const STIM = { id: "stim", color: "#8b8a85", ink: "#a8a8a2" },
    SETTLE = "#eef2f6",
    STIM_ICONS = ["M3.5 18l5-6 4 4 3-3 5 5M8.5 8.5h.01", "M3 12h2l2-5 3 10 3-8 2 6 2-3h4", "M5 7h14M5 12h14M5 17h9"];
  const MIX_FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 res;
uniform float t, r;
uniform vec4 enc, dec;
uniform vec2 lit;
uniform vec3 col[6], settle;
uniform float stop[6];
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { return 0.5 * noise(p) + 0.3 * noise(p * 2.03 + 1.7) + 0.2 * noise(p * 4.01 + 3.1); }
vec3 ramp(float v, float last) {
  vec3 c = col[0];
  for (int i = 1; i < 6; i++) c = mix(c, col[i], smoothstep(stop[i - 1], stop[i], min(v, last)));
  return c;
}
float box(vec2 p, vec4 b) {
  vec2 h = 0.5 * (b.zw - b.xy) - r, d = abs(p - 0.5 * (b.xy + b.zw)) - h;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}
vec3 ink(vec2 uv, float s, float last, float seed) {
  vec2 p = vec2(uv.x * 1.7 - t * 0.22, uv.y * 2.6) + seed;
  vec2 q = vec2(fbm(p + vec2(0.0, t * 0.1)), fbm(p + vec2(5.2, 1.3) - vec2(0.0, t * 0.08)));
  float w = fbm(p + 3.0 * q + vec2(t * 0.07, 0.0)), a = 0.05 + 0.42 * s, b = 0.02 + 0.14 * s;
  float v = uv.y + a * (2.0 * (q.x - 0.5) + 1.4 * (w - 0.5));
  vec3 c = (ramp(v - b, last) + ramp(v, last) + ramp(v + b, last)) / 3.0 + 0.08 * (w - 0.5);
  return mix(c, settle, smoothstep(0.38, 1.0, s + 0.55 * (w - 0.5) + 0.25 * (q.y - 0.5)));
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  float de = box(p, enc), dd = box(p, dec);
  vec4 o = vec4(0.0);
  if (de < 1.0) {
    vec2 uv = (p - enc.xy) / (enc.zw - enc.xy);
    float a = clamp(0.5 - de, 0.0, 1.0) * clamp((1.2 * lit.x - uv.x) / 0.2, 0.0, 1.0);
    o = vec4(ink(uv, uv.x, stop[4], 0.0) * a, a);
  } else if (dd < 1.0) {
    vec2 uv = (p - dec.xy) / (dec.zw - dec.xy);
    float a = clamp(0.5 - dd, 0.0, 1.0) * clamp((1.2 * lit.y - uv.x) / 0.2, 0.0, 1.0);
    o = vec4(ink(uv, 1.0 - uv.x, 9.0, 7.3) * a, a);
  }
  gl_FragColor = o;
}`;
  function mixer() {
    const canvas = h("canvas", "schema-mix");
    let gl = null;
    try {
      gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    } catch (e) {}
    if (!gl) return null;
    const prog = gl.createProgram();
    [
      [gl.VERTEX_SHADER, "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }"],
      [gl.FRAGMENT_SHADER, MIX_FS],
    ].forEach(([type, src]) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(prog, s);
    });
    gl.bindAttribLocation(prog, 0, "a");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const U = Object.fromEntries(
      ["res", "t", "r", "enc", "dec", "lit", "col", "settle", "stop"].map((k) => [k, gl.getUniformLocation(prog, k)]),
    );
    const unit = (hex) => rgb(hex).map((v) => v / 255);
    gl.uniform3fv(
      U.col,
      [...DEVS, STIM].flatMap((d) => unit(d.color)),
    );
    gl.uniform3fv(U.settle, unit(SETTLE));
    const m = { canvas, lost: false };
    canvas.addEventListener("webglcontextlost", (e) => (e.preventDefault(), (m.lost = true), m.onlost && m.onlost()));
    m.cap = 1.5;
    m.layout = (w, hh, px, enc, dec, r, stops) => {
      m.args = [w, hh, px, enc, dec, r, stops];
      m.key = null;
      const dpr = Math.min(devicePixelRatio || 1, m.cap);
      [canvas.width, canvas.height] = [Math.round(w * dpr), Math.round(hh * dpr)];
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.res, canvas.width, canvas.height);
      gl.uniform1f(U.r, r * px * dpr);
      gl.uniform4fv(
        U.enc,
        enc.map((v) => v * px * dpr),
      );
      gl.uniform4fv(
        U.dec,
        dec.map((v) => v * px * dpr),
      );
      gl.uniform1fv(U.stop, stops);
    };
    m.draw = (t, lit) => {
      if (m.lost) return;
      gl.uniform1f(U.t, t);
      gl.uniform2f(U.lit, lit[0], lit[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    return m;
  }
  function schema(el) {
    const T = { tok: 0.5, mask: 1.5, enc: 2.6, dec: 4.4, end: 7 };
    let mix = mixer(),
      still = false;
    const gov =
      mix && !REDUCED && window.FrameGovernor
        ? FrameGovernor(
            "schema",
            Math.min(devicePixelRatio || 1, 1.5),
            (d) => {
              still = !d;
              if (mix) ((mix.cap = d || Math.min(devicePixelRatio || 1, 1.5)), mix.args && mix.layout(...mix.args));
            },
            1,
          )
        : null;
    const f = domFig(el, (f, w) => {
      const wide = w >= 720,
        n = 4,
        DARK = "#0c0e12";
      const L = wide
        ? {
            W: 960,
            top: 36,
            pitch: 52,
            card: 206,
            tok: [254, 26, 33],
            enc: [434, 564],
            dec: [620, 750],
            out: [820, 26, 33],
            head: 46,
            r: 12,
          }
        : { W: 360, top: 36, pitch: 44, card: 46, tok: [58, 19, 24], enc: [162, 193], dec: [204, 235], out: [252, 19, 24], head: 40, r: 7 };
      const rows = [
        ...DEVS.map((d, i) => ({ ...d, mask: MASK[i] })),
        { ...STIM, name: "Stimuli", mask: [...Array(n).keys()] },
      ];
      const H = L.top + rows.length * L.pitch,
        cy = (i) => L.top + (i + 0.5) * L.pitch,
        end = (c) => c[0] + (n - 1) * c[2] + c[1],
        y0 = cy(0) - 0.42 * L.pitch,
        y1 = cy(4) + 0.42 * L.pitch,
        ym = (y0 + y1) / 2,
        [ex0, ex1] = L.enc,
        [dx0, dx1] = L.dec,
        sw = wide ? 1.6 : 1.2;
      const svg = S("svg", { viewBox: `0 0 ${L.W} ${H}` }, el);
      const G = Object.fromEntries(["rec", "tok", "enc", "dec"].map((k) => [k, S("g", {}, svg)]));
      const titles = [
        ["Recordings", L.card / 2, G.rec],
        [wide ? "Tokenize and mask" : "Tokenize|and mask", (L.tok[0] + end(L.tok)) / 2, G.tok],
        [wide ? "Universal Brain Model" : "Universal|Brain Model", (ex0 + dx1) / 2, G.enc],
        ["Unmask", (L.out[0] + end(L.out)) / 2, G.dec],
      ];
      titles.forEach(([text, x, g], k) =>
        text.split("|").forEach((part, j, all) =>
          S(
            "text",
            {
              x: !wide && k === 0 ? 0 : x,
              y: wide ? 20 : 25 - (all.length - 1 - j) * 12,
              fill: "#fff",
              "font-size": wide ? 17 : 11.5,
              "text-anchor": !wide && k === 0 ? "start" : "middle",
            },
            g,
            part,
          ),
        ),
      );
      const route = (g, color, ...xy) => {
        const pts = xy.flatMap((v, k) => (k % 2 ? [] : [[v, xy[k + 1]]])),
          [xa, ya] = pts[pts.length - 2],
          [xb, yb] = pts[pts.length - 1],
          len = Math.hypot(xb - xa, yb - ya),
          [ux, uy] = [(xb - xa) / len, (yb - ya) / len],
          hl = wide ? 7 : 5,
          hw = wide ? 4 : 3;
        const body = pts.slice(0, -1).concat([[xb - ux * (hl - 1), yb - uy * (hl - 1)]]);
        line(g, body, { stroke: color, "stroke-width": sw, opacity: 0.8 });
        const tip = `M${xb},${yb}L${xb - ux * hl - uy * hw},${yb - uy * hl + ux * hw}L${xb - ux * hl + uy * hw},${yb - uy * hl - ux * hw}Z`;
        S("path", { d: tip, fill: color, opacity: 0.8 }, g);
      };
      const tokens = [],
        outputs = [],
        pulses = [],
        pulse = (x0, x1, y, k, from) =>
          pulses.push({ e: S("circle", { r: wide ? 4 : 3, fill: "#fff", opacity: 0 }, svg), x0, x1, y, k, from });
      const slot = (g, x, y, s, rx) =>
        S("rect", { x, y: y - s / 2, width: s, height: s, rx, fill: DARK, stroke: "rgba(255,255,255,0.3)", "stroke-width": 1 }, g);
      rows.forEach((r, i) => {
        const y = cy(i),
          stim = r.id === "stim",
          [x0, s, p] = L.tok,
          [o0] = L.out,
          rx = wide ? 5 : 3.5,
          ch = 0.88 * L.pitch;
        S("rect", { x: 0, y: y - ch / 2, width: L.card, height: ch, rx: wide ? 12 : 8, fill: "rgba(255,255,255,0.05)" }, G.rec);
        const z = wide ? 16 : 11,
          iconW = stim ? 3 * z + 4 : L.head,
          gap = stim ? 6 : 12,
          card = S("g", {}, G.rec);
        if (!stim) svgHead(card, r.id, iconW / 2, y, L.head);
        else
          STIM_ICONS.forEach((d, k) => {
            svgPath24(card, d, k * (z + 2), y - z / 2, z, r.ink);
          });
        const label = wide
          ? S("text", { x: iconW + gap, y: y + 5, fill: r.ink, "font-size": 16, "font-weight": 700 }, card, r.name)
          : null;
        if (!wide) S("text", { x: x0, y: y - s / 2 - 4, fill: r.ink, "font-size": 9, "font-weight": 700 }, G.tok, r.name);
        const centre = () =>
          card.setAttribute("transform", `translate(${(L.card - iconW - (label ? gap + label.getComputedTextLength() : 0)) / 2},0)`);
        centre();
        if (label && document.fonts) document.fonts.ready.then(centre);
        route(G.tok, r.ink, L.card + (wide ? 6 : 2), y, x0 - (wide ? 6 : 2), y);
        for (let k = 0; k < n; k++) {
          const hidden = r.mask.includes(k),
            ox = o0 + k * p;
          const e = S(
            "rect",
            { x: x0 + k * p, y: y - s / 2, width: s, height: s, rx, fill: r.color, stroke: "#fff", "stroke-width": 1 },
            svg,
          );
          tokens.push({ e, hidden, i, k, color: rgb(r.color) });
          const g = S("g", {}, svg);
          if (!hidden) slot(g, ox, y, s, rx);
          else if (stim)
            [0.35, 0.8, 0.55, 0.95].forEach((v, j) =>
              S("rect", { x: ox + (j * s) / 4, y: y - s / 2, width: s / 4 - 1, height: s, fill: rgba(r.ink, 0.2 + 0.7 * v) }, g),
            );
          else if (r.id === "fmri") S("rect", { x: ox, y: y - s / 2, width: s, height: s, rx, fill: r.color }, g);
          else
            for (let j = 0; j < 4; j++)
              S(
                "rect",
                { x: ox, y: y - s / 2 + (j * s) / 4, width: s, height: s / 4 - 1, rx: 1.5, fill: r.color, "fill-opacity": 0.4 + 0.2 * j },
                g,
              );
          outputs.push({ e: g, i, k });
        }
        if (stim) {
          const qx = dx0 + (wide ? 24 : 7),
            ox = dx1 - (wide ? 24 : 7);
          route(G.dec, r.ink, end(L.tok) + 6, y, qx, y, qx, y1 + 3);
          route(G.dec, r.ink, ox, y1 + 2, ox, y, o0 - (wide ? 8 : 4), y);
        } else {
          route(G.enc, r.ink, end(L.tok) + 6, y, ex0 - (wide ? 6 : 3), y);
          route(G.dec, r.ink, dx1 + (wide ? 6 : 3), y, o0 - (wide ? 8 : 4), y);
          pulse(end(L.tok) + 6, ex0, y, i, T.enc + 0.2);
          pulse(dx1 + 6, o0 - 8, y, i, T.dec + 0.9);
        }
      });
      route(G.dec, SOFT, ex1 + (wide ? 6 : 2), ym, dx0 - (wide ? 6 : 2), ym);
      pulse(ex1 + 6, dx0 - 6, ym, 0, T.dec);
      const pc = (v, of) => `${(100 * v) / of}%`,
        place = (e, x0, x1) =>
          Object.assign(e.style, { left: pc(x0, L.W), top: pc(y0, H), width: pc(x1 - x0, L.W), height: pc(y1 - y0, H) });
      const boxes = [
        ["Encoder", ex0, ex1],
        ["Decoder", dx0, dx1],
      ].map(([name, x0, x1]) => {
        const b = el.appendChild(h("div", `schema-box${wide ? "" : " narrow"}`, `<span>${name}</span>`));
        place(b, x0, x1);
        b.style.borderRadius = `${(L.r * w) / L.W}px`;
        return b;
      });
      const stops = rows.map((_, i) => (cy(i) - y0) / (y1 - y0)),
        flat = () => {
          const inks = rows.map((r, i) => `${r.color} ${(100 * stops[i]).toFixed(1)}%`).join(", ");
          boxes[0].style.background = `linear-gradient(to right, transparent 25%, ${SETTLE} 97%), linear-gradient(to bottom, ${inks})`;
          boxes[1].style.background = `linear-gradient(to left, transparent 25%, ${SETTLE} 97%), linear-gradient(to bottom, ${inks})`;
          if (mix) mix.canvas.remove();
          mix = null;
        };
      if (mix) {
        el.insertBefore(mix.canvas, boxes[0]);
        place(mix.canvas, ex0, dx1);
        const px = w / L.W;
        mix.layout((dx1 - ex0) * px, (y1 - y0) * px, px, [0, 0, ex1 - ex0, y1 - y0], [dx0 - ex0, 0, dx1 - ex0, y1 - y0], L.r, stops);
        mix.onlost = flat;
      } else flat();
      const dark = rgb(DARK);
      let settled = false;
      f.frame = (t) => {
        const tt = f.done || REDUCED ? T.end : f.t0 == null ? -1 : t - f.t0,
          on = (a, d) => ease((tt - a) / d),
          lit = [clamp((tt - T.enc - 0.3) / 0.9, 0, 1), clamp((tt - T.dec - 0.3) / 0.9, 0, 1)];
        if (mix && !still) (mix.draw(REDUCED ? 6 : t, lit), gov && gov.frame(performance.now(), f.fresh));
        else if (mix && mix.key !== `${lit}`) (mix.draw(6, lit), (mix.key = `${lit}`));
        boxes.forEach((b, k) => {
          b.firstChild.style.opacity = clamp(lit[k] * 2 - 1, 0, 1);
          if (!mix) b.style.opacity = lit[k];
        });
        if (settled) return;
        settled = tt >= T.end;
        G.rec.setAttribute("opacity", on(0, 0.5));
        G.tok.setAttribute("opacity", on(T.tok, 0.4));
        G.enc.setAttribute("opacity", on(T.enc, 0.4));
        G.dec.setAttribute("opacity", on(T.dec, 0.4));
        tokens.forEach(({ e, hidden, i, k, color }) => {
          const u = hidden ? on(T.mask + i * 0.07 + k * 0.05, 0.45) : 0;
          e.setAttribute("opacity", on(T.tok + 0.2 + i * 0.05 + k * 0.06, 0.35));
          e.setAttribute("fill", `rgb(${color.map((v, j) => Math.round(lerp(v, dark[j], u)))})`);
          e.setAttribute("stroke-opacity", 0.3 * u);
        });
        pulses.forEach(({ e, x0, x1, y, k, from }) => {
          const p = (tt - from - k * 0.08) / 0.9;
          e.setAttribute("cx", lerp(x0, x1, clamp(p, 0, 1)));
          e.setAttribute("cy", y);
          e.setAttribute("opacity", !REDUCED && p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0);
        });
        outputs.forEach(({ e, i, k }) => e.setAttribute("opacity", on(T.dec + 1.3 + i * 0.07 + k * 0.08, 0.4)));
      };
      f.frame(f.t);
    });
    f.show = (now) => {
      if (now || f.t0 != null) f.done = true;
      else f.t0 = f.t;
      if (f.frame) f.frame(f.t);
    };
    return f;
  }

  const SIZE_SHADE = [0.62, 0.42, 0.22, 0, -0.25];
  const SIZE = (s) => `<code class="size">${s}</code>`;
  function scaling(el) {
    let mode = "size";
    const tabs = [...document.querySelectorAll("[data-loss-mode] button")],
      caption = document.querySelector("[data-loss-caption]");
    const CAPTION = {
      size: `Error in predicting hidden brain activity on held-out recordings at the end of training, for five sizes of our ${BRAND}, from ${SIZE(DATA.val_loss.sizes[0])} (${DATA.val_loss.params[0] / 1e6} million parameters) to ${SIZE(DATA.val_loss.sizes[4])} (${DATA.val_loss.params[4] / 1e6} million).`,
      compute: `The same error against the compute spent on training (floating-point operations), one line per size (light: ${SIZE(DATA.val_loss.sizes[0])}, dark: ${SIZE(DATA.val_loss.sizes[4])}); grey: a power law fitted to the end-of-training errors (large dots), with its exponent α.`,
      training: `The same error during pretraining, for the five sizes (light: ${SIZE(DATA.val_loss.sizes[0])}, dark: ${SIZE(DATA.val_loss.sizes[4])}).`,
    };
    return domFig(el, (f, w) => {
      const small = w < 640,
        V = DATA.val_loss,
        cols = small ? 2 : 5,
        gap = small ? 14 : 18,
        pw = (w - gap * (cols - 1)) / cols,
        ph = small ? 170 : 200;
      const grid = el.appendChild(h("div", "lp-grid"));
      Object.assign(grid.style, { gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gap: `22px ${gap}px` });
      tabs.forEach((b, k) => {
        b.onclick = () => ((mode = b.dataset.mode), selectTab(tabs, k), draw(true));
        b.onkeydown = (e) => tabKey(e, tabs, k);
      });
      const draw = (animate) => {
        caption.innerHTML = CAPTION[mode];
        grid.innerHTML = "";
        const lines = [],
          dots = [],
          m = { l: 46, r: 8, t: 14, b: 36 };
        DEVS.forEach((d, k) => {
          const end = V.end[d.id],
            cell = grid.appendChild(h("div"));
          cell.innerHTML = `<div class="lp-head">${devLabel(d)}</div>`;
          const svg = S("svg", { width: pw, height: ph, viewBox: `0 0 ${pw} ${ph}`, role: "img" }, cell);
          const sizes3 = (vs) => vs.map((v, i) => `${V.sizes[i]} ${v.toFixed(3)}`).join(", ");
          const yTick = (y, v) => {
            S("line", { x1: m.l, x2: pw - m.r, y1: y, y2: y, stroke: "rgba(255,255,255,0.07)" }, svg);
            S("text", { x: m.l - 5, y: y + 3.5, fill: FAINT, "font-size": 9.5, "text-anchor": "end" }, svg, v.toFixed(2));
          };
          const xTick = (x, s, anchor = "middle") =>
            S("text", { x, y: ph - 19, fill: FAINT, "font-size": 9.5, "text-anchor": anchor }, svg, s);
          const clip = (id) =>
            S("rect", { x: m.l, y: m.t, width: pw - m.l - m.r, height: ph - m.t - m.b }, S("clipPath", { id }, S("defs", {}, svg)));
          const lo0 = Math.min(...end),
            hi0 = Math.max(...end),
            pad = 0.14 * (hi0 - lo0),
            lo = lo0 - pad,
            hi = mode === "size" ? hi0 + 2 * pad : hi0 + 1.2 * (hi0 - lo0);
          const Y = (v) => m.t + ((hi - Math.min(v, hi)) / (hi - lo)) * (ph - m.t - m.b);
          if (mode !== "compute") [lo + pad, (lo + hi) / 2, mode === "size" ? hi - 2 * pad : hi].forEach((v) => yTick(Y(v), v));
          const yc = (m.t + ph - m.b) / 2;
          S(
            "text",
            { x: 9, y: yc, transform: `rotate(-90 9 ${yc})`, fill: DIM, "font-size": 9.5, "text-anchor": "middle" },
            svg,
            "error · lower is better ↓",
          );
          S(
            "text",
            { x: (m.l + pw - m.r) / 2, y: ph - 3, fill: DIM, "font-size": 10, "text-anchor": "middle" },
            svg,
            mode === "size" ? "model size" : mode === "compute" ? "training compute (FLOPs)" : "training steps",
          );
          if (mode === "size") {
            const X = (p) => m.l + 10 + ((Math.log10(p) - 6) / (Math.log10(3.5e8) - 6)) * (pw - m.l - m.r - 20);
            [
              [1e6, "1M"],
              [1e7, "10M"],
              [1e8, "100M"],
            ]
              .filter(([p]) => p !== 1e7 || pw - m.l - m.r - 20 > 60)
              .forEach(([p, s]) => xTick(X(p), s));
            svg.setAttribute("aria-label", `${d.name}: error at the end of training by model size: ${sizes3(end)}`);
            const pts = end.map((v, i) => [X(V.params[i]), Y(v)]);
            lines.push(line(svg, pts, { stroke: "rgba(255,255,255,0.35)", "stroke-width": 1.4, "stroke-dasharray": "3 3" }));
            pts.forEach(([x, y], i) => {
              const c = S("circle", { cx: x, cy: y, r: 4.5, fill: shade(d.color, SIZE_SHADE[i]) }, svg);
              setTip(c, `${d.name} · ${V.sizes[i]}`, `${(V.params[i] / 1e6).toFixed(1)}M parameters · error ${end[i].toFixed(3)}`);
              dots.push(c);
              if (k === 0)
                dots.push(
                  S("text", { x, y: y - 9, fill: SOFT, "font-size": 9.5, "text-anchor": "middle", class: "size" }, svg, V.sizes[i]),
                );
            });
          } else if (mode === "compute") {
            const FL = V.flops,
              C = V.curves[d.id],
              sizes = Object.keys(FL),
              L = Math.log10,
              [alpha, , la] = V.law[d.id],
              floor = Math.min(...sizes.map((s) => Math.min(...C[s]))),
              top = floor * Math.pow(Math.max(...sizes.map((s) => C[s][1])) / floor, 0.6),
              bot = floor / Math.pow(top / floor, 0.09),
              x0 = L(6e16),
              x1 = L(FL.large[29] * 1.6),
              id = `lp-clip-c-${d.id}`;
            const X = (c) => m.l + ((L(c) - x0) / (x1 - x0)) * (pw - m.l - m.r),
              YL = (v) => m.t + ((L(top) - L(clamp(v, bot, top))) / (L(top) - L(bot))) * (ph - m.t - m.b);
            [0.12, 0.5, 0.88].forEach((u) => {
              const v = +Math.pow(10, L(bot) + u * (L(top) - L(bot))).toFixed(2);
              yTick(YL(v), v);
            });
            [
              [1e17, "10¹⁷"],
              [1e18, "10¹⁸"],
              [1e19, "10¹⁹"],
            ].forEach(([c, s]) => xTick(X(c), s));
            clip(id);
            svg.setAttribute(
              "aria-label",
              `${d.name}: error against training compute, power law exponent ${alpha.toFixed(3)}; end of training: ${sizes3(sizes.map((s) => C[s][29]))}`,
            );
            const law = [L(FL.xtiny[29] / 2.5), x1].map((lc) => [X(Math.pow(10, lc)), YL(Math.pow(10, la - alpha * lc))]);
            lines.push(line(svg, law, { stroke: "rgba(255,255,255,0.32)", "stroke-width": 1.2, "clip-path": `url(#${id})` }));
            sizes.forEach((s, i) => {
              const pts = C[s].slice(1).map((v, j) => [X(FL[s][j + 1]), YL(v)]),
                ink = shade(d.color, SIZE_SHADE[i]),
                p = line(svg, pts, { stroke: ink, "stroke-width": 1.8, "stroke-linecap": "round", "clip-path": `url(#${id})` });
              setTip(p, `${d.name} · ${V.sizes[i]}`);
              lines.push(p);
              const [x, y] = pts[pts.length - 1],
                end = S("circle", { cx: x, cy: y, r: 4, fill: ink, stroke: "#000", "stroke-width": 1 }, svg);
              setTip(end, `${d.name} · ${V.sizes[i]}`, `${(FL[s][29] / 1e18).toFixed(2)} × 10¹⁸ FLOPs · error ${C[s][29].toFixed(3)}`);
              dots.push(end);
            });
            dots.push(S("text", { x: m.l + 6, y: ph - m.b - 7, fill: DIM, "font-size": 9.5 }, svg, `α = ${alpha.toFixed(3)}`));
          } else {
            const X = (s) => m.l + (s / 90) * (pw - m.l - m.r),
              id = `lp-clip-${d.id}`;
            svg.setAttribute(
              "aria-label",
              `${d.name}: error during training, every size improving; at the last step: ${sizes3(Object.values(V.curves[d.id]).map((c) => c[c.length - 1]))}`,
            );
            [0, 45, 90].forEach((s) => xTick(X(s), s ? `${s}k` : "0", ["start", "middle", "end"][s / 45]));
            clip(id);
            Object.values(V.curves[d.id]).forEach((curve, i) => {
              const pts = curve.map((v, j) => [X(V.steps[j]), Y(v)]),
                p = line(svg, pts, {
                  stroke: shade(d.color, SIZE_SHADE[i]),
                  "stroke-width": 2,
                  "stroke-linecap": "round",
                  "clip-path": `url(#${id})`,
                });
              setTip(p, `${d.name} · ${V.sizes[i]}`);
              lines.push(p);
              if (k === 0 && (i === 0 || i === 4)) {
                const [x, y] = pts[pts.length - 1];
                dots.push(
                  S(
                    "text",
                    { x: x - 2, y: y + (i === 0 ? -7 : 13), fill: SOFT, "font-size": 9.5, "text-anchor": "end", class: "size" },
                    svg,
                    V.sizes[i],
                  ),
                );
              }
            });
          }
        });
        if (animate && !REDUCED) {
          lines.forEach((p, i) => strokeIn(p, 0.05 + (i % 5) * 0.08));
          fadeIn(dots, 0.2, 0.03);
        }
      };
      f.show = (now) => draw(!now);
      draw(false);
    });
  }

  const C_RANK = 20,
    RANK_R = (rank) => Math.max(0, 1 - (rank - 1) / (C_RANK - 1)),
    TS_C = "#aab3c0";
  function cells() {
    return DEVS.flatMap((d) =>
      DATA.cells[d.id].map((c) => {
        const rank = (v) => 1 + c.models.filter((m) => m[1] > v).length + (c.ours > v ? 1 : 0);
        const crank = 1 + c.models.filter((m) => m[1] > c.ours).length;
        return { dev: d.id, ...c, crank, rel: RANK_R(crank), models: c.models.map(([m, v]) => [m, RANK_R(rank(v)), v]) };
      }),
    );
  }
  const rankOf = (c, v) => 1 + c.models.filter((m) => m[2] > v).length + (c.ours > v ? 1 : 0);
  const deviceRank = (dev) => 1 + DATA.board[dev].findIndex(([m]) => m === NAME);
  const SHORT_DOMAIN = {
    "Audition & language": "Audition",
    "Executive function": "Executive",
  };
  function dominance(el) {
    let mode = "grid";
    const button = document.querySelector('[data-switch="dominance"]');
    const f = domFig(el, (f, w) => {
      const C = cells(),
        small = w < 640,
        doms = DATA.domains.filter((d) => C.some((c) => c.domain === d));
      const top = 52,
        HH = small ? Math.max(w, top + doms.length * 34 + 8) : top + doms.length * 38 + 8;
      const R = HH / 2 - (small ? 72 : 34),
        cx = small ? w / 2 : Math.max(w / 2, R + 264),
        cy = HH / 2,
        slots = C.length + DEVS.length + 1;
      const RR = (v) => R * clamp(v, 0, 1),
        P = (a, r) => [cx + r * Math.cos(a), cy - r * Math.sin(a)];
      let k = 1.5;
      DEVS.forEach((d) => {
        C.filter((c) => c.dev === d.id)
          .sort((a, b) => doms.indexOf(a.domain) - doms.indexOf(b.domain))
          .forEach((c) => (c.angle = Math.PI / 2 - (TAU * k++) / slots));
        k += 1;
      });
      const isBestTs = (c, m) => DATA.best_ts[c.dev] === m;
      const gx0 = small ? 0 : (w - Math.min(w, 880)) / 2,
        lw = gx0 + (small ? 102 : 190),
        rowH = (HH - top - 8) / doms.length,
        cw = (w - gx0 - lw) / 5,
        pad = small ? 22 : 30;
      const col = (c) => DEVS.findIndex((d) => d.id === c.dev);
      const GX = (c, v) => lw + col(c) * cw + 4 + (cw - pad - 8) * clamp(v, 0, 1),
        GY = (c) => top + doms.indexOf(c.domain) * rowH + rowH / 2;
      const svg = S("svg", { width: w, height: HH, viewBox: `0 0 ${w} ${HH}` }, el);
      el.style.height = `${HH}px`;
      const polar = S("g", { class: "dm-layer" }, svg),
        grid = S("g", { class: "dm-layer" }, svg),
        traces = S("g", { class: "dm-layer" }, svg),
        layer = S("g", {}, svg);
      [1, 5, 10, 15].forEach((rank, i) => {
        const r = RR(RANK_R(rank));
        S("circle", { cx, cy, r, fill: "none", stroke: `rgba(255,255,255,${i ? 0.07 : 0.12})` }, polar);
        S("text", { x: cx, y: cy - r - 3, fill: FAINT, "font-size": 11, "text-anchor": "middle" }, polar, `#${rank}`);
      });
      const hs = small ? 20 : 26,
        overall = [],
        ranks = [];
      DEVS.forEach((d, j) => {
        const angles = C.filter((c) => c.dev === d.id).map((c) => c.angle),
          half = (0.8 * Math.PI) / slots;
        const a1 = Math.min(...angles) - half,
          a2 = Math.max(...angles) + half,
          ra = R + 24,
          [x1, y1] = P(a1, ra),
          [x2, y2] = P(a2, ra),
          [lx, ly] = P((a1 + a2) / 2, ra + (small ? 26 : 34));
        S(
          "path",
          { d: `M${x1},${y1}A${ra},${ra} 0 0 0 ${x2},${y2}`, fill: "none", stroke: d.color, "stroke-width": 4, "stroke-linecap": "round" },
          polar,
        );
        const [kx, ky] = small ? [clamp(lx, 28, w - 28), ly - 10] : [cx - R - 250, cy + (j - 2) * 40];
        svgHead(polar, d.id, kx, ky, hs);
        const key = S(
          "text",
          small
            ? { x: kx, y: ly + 14, fill: d.ink, "font-size": 11, "font-weight": 700, "text-anchor": "middle" }
            : { x: kx + 20, y: ky + 5, fill: d.ink, "font-size": 14, "font-weight": 700 },
          polar,
          small ? `${d.name} #${deviceRank(d.id)}` : `${d.name}`,
        );
        if (small) overall.push(key);
        else
          overall.push(
            S("text", { x: kx + 70, y: ky + 5, fill: "#fff", "font-size": 12, "font-weight": 700 }, polar, `#${deviceRank(d.id)} overall`),
          );
        const gx = lw + j * cw + 2;
        svgHead(grid, d.id, gx + hs / 2, 20, hs);
        if (!small) S("text", { x: gx + hs + 4, y: 25, fill: d.ink, "font-size": 14, "font-weight": 700 }, grid, d.name);
        const tight = small && cw < 40;
        const all = S(
          "text",
          {
            x: tight ? gx + hs / 2 : small ? gx + hs + 3 : gx + hs + 4,
            y: tight ? 44 : small ? 25 : 42,
            fill: small ? d.ink : "#fff",
            "font-size": small ? 11 : 11.5,
            "font-weight": 700,
            ...(tight ? { "text-anchor": "middle" } : {}),
          },
          grid,
          small ? `#${deviceRank(d.id)}` : `#${deviceRank(d.id)} overall`,
        );
        overall.push(all);
      });
      C.forEach((c) => {
        S("line", { x1: cx, y1: cy, x2: P(c.angle, R)[0], y2: P(c.angle, R)[1], stroke: "rgba(255,255,255,0.06)" }, polar);
        const [ix, iy] = P(c.angle, R + 12);
        svgIcon(polar, c.domain, ix, iy, small ? 11 : 14, DIM);
        setTip(S("circle", { cx: ix, cy: iy, r: small ? 8 : 10, fill: "transparent" }, traces), c.domain, BY[c.dev].name);
      });
      doms.forEach((dom, r) => {
        const y = top + r * rowH + rowH / 2;
        svgIcon(grid, dom, gx0 + (small ? 7 : 9), y, small ? 13 : 16, DIM);
        S(
          "text",
          { x: gx0 + (small ? 18 : 26), y: y + 4, fill: SOFT, "font-size": small ? 10.5 : 13 },
          grid,
          small ? SHORT_DOMAIN[dom] || dom : dom,
        );
        DEVS.forEach((d, j) =>
          S(
            "rect",
            { x: lw + j * cw, y: y - rowH / 2 + 4, width: cw - pad + 2, height: rowH - 8, rx: 6, fill: "rgba(255,255,255,0.03)" },
            grid,
          ),
        );
      });
      C.forEach((c) =>
        ranks.push([
          S(
            "text",
            {
              x: lw + col(c) * cw + cw - pad + 6,
              y: GY(c) + 4,
              fill: c.crank === 1 ? "#fff" : DIM,
              "font-size": small ? 10 : 11.5,
              "font-weight": c.crank === 1 ? 700 : 400,
              class: c.crank === 1 ? "dm-pop" : "",
            },
            grid,
            `#${c.crank}`,
          ),
          c,
        ]),
      );
      const fmsOf = (c) => c.models.filter(([m]) => !isBestTs(c, m));
      const byModel = {};
      C.forEach((c) => fmsOf(c).forEach(([m, v]) => (byModel[`${c.dev}|${m}`] ||= []).push([c.angle, P(c.angle, RR(v))])));
      const tsPath = DEVS.map((d) => {
        const sp = C.filter((c) => c.dev === d.id)
          .sort((a, b) => b.angle - a.angle)
          .map((c) => [c.angle, (c.models.find(([m]) => isBestTs(c, m)) || [])[1]]);
        let path = "";
        sp.forEach(([a, v], i) => {
          if (v == null) return;
          const [x, y] = P(a, RR(v)).map((q) => q.toFixed(1)),
            prev = sp[i - 1];
          if (!prev || prev[1] == null) path += `M${x},${y}`;
          else if (prev[1] === v) path += `A${RR(v).toFixed(1)},${RR(v).toFixed(1)} 0 0 1 ${x},${y}`;
          else path += `L${x},${y}`;
        });
        return path;
      }).join("");
      S("path", { d: tsPath, fill: "none", stroke: TS_C, "stroke-width": 1.6, "stroke-dasharray": "5 3.5", "stroke-linecap": "butt" }, traces);
      const ring = S(
        "path",
        {
          d: DEVS.map((d) =>
            C.filter((c) => c.dev === d.id)
              .sort((a, b) => b.angle - a.angle)
              .map((c, i) => `${i ? "L" : "M"}${P(c.angle, RR(c.rel)).map((x) => x.toFixed(1)).join(",")}`)
              .join(""),
          ).join(""),
          fill: "none",
          stroke: "#fff",
          "stroke-width": 2.4,
          "stroke-linejoin": "round",
          "stroke-linecap": "round",
        },
        polar,
      );
      const items = {};
      const focus = (key) => {
        svg.classList.toggle("dm-focus", key != null);
        Object.entries(items).forEach(([k, es]) => es.forEach((e) => e.classList.toggle("on", k === key)));
      };
      const hover = (e, key) => {
        (items[key] ||= []).push(e);
        e.addEventListener("pointerenter", () => focus(key));
        e.addEventListener("pointerleave", () => focus(null));
      };
      Object.entries(byModel).forEach(([key, pts]) => {
        if (pts.length < 2) return;
        const [dev, m] = key.split("|"),
          p = line(
            traces,
            pts.sort((a, b) => b[0] - a[0]).map((x) => x[1]),
            { stroke: BY[dev].color, "stroke-opacity": 0.5, "stroke-width": 1, class: "dm-trace" },
          );
        const hit = S("path", { d: p.getAttribute("d"), fill: "none", stroke: "transparent", "stroke-width": 9, class: "dm-hit" }, traces);
        setTip(hit, m, BY[dev].name);
        hover(p, key);
        hover(hit, key);
      });
      const dots = [];
      const dot = (c, v, name, rank, attrs, shape = "circle") => {
        const e = S(shape, attrs, layer);
        setTip(e, name, `${BY[c.dev].name} · ${c.domain}`, `rank #${rank} of ${c.models.length + 1} compared models`);
        dots.push([e, P(c.angle, RR(v)), [GX(c, v), GY(c)], name === NAME, v, c]);
        return e;
      };
      C.forEach((c) =>
        fmsOf(c).forEach(([m, v, raw]) =>
          hover(dot(c, v, m, rankOf(c, raw), { r: small ? 1.7 : 2.2, fill: rgba(BY[c.dev].color, 0.85), class: "dm-dot" }), `${c.dev}|${m}`),
        ),
      );
      const q = small ? 2.6 : 3.2;
      C.forEach((c) =>
        c.models
          .filter(([m]) => isBestTs(c, m))
          .forEach(([m, v, raw]) =>
            dot(c, v, m, rankOf(c, raw), { x: -q, y: -q, width: 2 * q, height: 2 * q, fill: TS_C, stroke: "#000", "stroke-width": 0.8 }, "rect"),
          ),
      );
      C.forEach((c) => dot(c, c.rel, NAME, c.crank, { r: small ? 3.6 : 4.8, fill: "#fff", stroke: "#000", "stroke-width": 1.5 }));
      const at = ([x, y], scale = 1) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)${scale === 1 ? "" : ` scale(${scale})`}`;
      f.place = (now) => {
        polar.style.opacity = traces.style.opacity = mode === "polar" ? 1 : 0;
        traces.style.pointerEvents = mode === "polar" ? "auto" : "none";
        grid.style.opacity = mode === "grid" ? 1 : 0;
        dots.forEach(([e, p, q], i) => {
          e.style.transition =
            now || REDUCED ? "none" : `transform 0.9s cubic-bezier(0.4, 0, 0.2, 1) ${(i % 60) * 0.004}s, opacity 0.4s ease`;
          e.style.transform = at(mode === "polar" ? p : q);
        });
      };
      const labels = [...overall, ...ranks.map(([e]) => e)];
      dots.forEach(([e]) => (e.style.opacity = 0));
      labels.forEach((e) => (e.style.opacity = 0));
      ring.style.opacity = 0;
      f.place(true);
      f.show = (now) => {
        f.place(true);
        ring.style.opacity = 1;
        if (now) {
          [...dots.map(([e]) => e), ...labels].forEach((e) => ((e.style.transition = "none"), (e.style.opacity = "")));
          return;
        }
        const order = new Map(),
          when = new Map(),
          ours = dots.filter((d) => d[3]);
        if (mode === "polar") [...C].sort((a, b) => b.angle - a.angle).forEach((c, i) => order.set(c, i));
        else C.forEach((c) => order.set(c, doms.indexOf(c.domain) + col(c)));
        const last = Math.max(...order.values()),
          start = (c) => 0.1 + (1.9 * order.get(c)) / last;
        C.forEach((c) => {
          const mine = dots.filter((d) => d[5] === c && !d[3]).sort((a, b) => a[4] - b[4]);
          mine.forEach((d, i) => when.set(d, start(c) + (0.38 * i) / Math.max(1, mine.length - 1)));
        });
        ours.forEach((d) => when.set(d, start(d[5]) + 0.48));
        dots.forEach(([e, p, q]) => ((e.style.transition = "none"), (e.style.transform = at(mode === "polar" ? p : q, 0))));
        svg.getBoundingClientRect();
        dots.forEach((d) => {
          const [e, p, q, mine] = d,
            t = when.get(d).toFixed(3);
          e.style.transition = mine
            ? `opacity 0.2s ease ${t}s, transform 0.65s cubic-bezier(0.3, 1.9, 0.45, 1) ${t}s`
            : `opacity 0.25s ease ${t}s, transform 0.4s cubic-bezier(0.3, 1.5, 0.5, 1) ${t}s`;
          e.style.opacity = "";
          e.style.transform = at(mode === "polar" ? p : q);
        });
        const halos = S("g", { "pointer-events": "none" }, svg);
        ours.forEach((d) => {
          if (d[5].rank !== 1) return;
          const [x, y] = mode === "polar" ? d[1] : d[2],
            halo = S("circle", { cx: x, cy: y, r: small ? 3.6 : 4.8, class: "dm-halo" }, halos);
          halo.style.animationDelay = `${when.get(d) + 0.15}s`;
        });
        setTimeout(() => halos.remove(), 3800);
        ranks.forEach(([e, c]) => {
          const t = when.get(ours.find((d) => d[5] === c)) + 0.12;
          e.style.transition = "none";
          e.style.transform = c.rank === 1 ? "scale(0.4)" : "";
          e.getBoundingClientRect();
          e.style.transition = `opacity 0.3s ease ${t}s, transform 0.45s cubic-bezier(0.3, 1.8, 0.45, 1) ${t}s`;
          e.style.opacity = "";
          e.style.transform = "";
        });
        overall.forEach((e, i) => ((e.style.transition = `opacity 0.6s ease ${2.55 + (i % DEVS.length) * 0.07}s`), (e.style.opacity = "")));
        if (mode === "polar") {
          const L = ring.getTotalLength();
          Object.assign(ring.style, { transition: "none", strokeDasharray: `${L} ${L}`, strokeDashoffset: L });
          ring.getBoundingClientRect();
          Object.assign(ring.style, { transition: "stroke-dashoffset 2s linear 0.55s", strokeDashoffset: 0 });
          Object.assign(traces.style, { transition: "none", opacity: 0 });
          traces.getBoundingClientRect();
          Object.assign(traces.style, { transition: "opacity 0.8s ease 2.2s", opacity: 1 });
        }
        setTimeout(() => ((traces.style.transition = ""), dots.forEach(([e]) => (e.style.transition = ""))), 3600);
      };
    });
    button.textContent = "Show as a circle";
    button.addEventListener("click", () => {
      mode = mode === "polar" ? "grid" : "polar";
      button.textContent = mode === "polar" ? "Show as a grid" : "Show as a circle";
      f.place(false);
    });
    const C = cells();
    const tdoms = DATA.domains.filter((dom) => C.some((c) => c.domain === dom)),
      td = (dom, d) => C.find((c) => c.dev === d.id && c.domain === dom);
    el.after(
      h(
        "div",
        "sr-only",
        `<table><caption>Rank of ${NAME} among the compared models (the foundation models and the best task-specific model of the device), per domain and device (1: best)</caption><tr><th>Domain</th>${DEVS.map((d) => `<th>${d.name}</th>`).join("")}</tr>` +
          tdoms
            .map(
              (dom) =>
                `<tr><th>${dom}</th>${DEVS.map((d) => `<td>${td(dom, d) ? `${td(dom, d).crank} of ${td(dom, d).models.length + 1}` : "none"}</td>`).join("")}</tr>`,
            )
            .join("") +
          "</table>",
      ),
    );
    document.querySelector("[data-dominance]").innerHTML =
      `Among every model evaluated, our ${BRAND} is first in ${C.filter((c) => c.rank === 1).length} of the ${C.length} device × domain cells.`;
    return f;
  }

  const TASKS = ["Images", "Speech", "Movements"],
    MAP_DEVICES = ["meg", "eeg", "ieeg", "fmri"];
  const WW_VIEW = [35, 6];
  const WW_N = 96,
    WW_MS = 650,
    WW_RAW = "#8b95a7";
  const niceTick = (x) => {
    const p = 10 ** Math.floor(Math.log10(x)),
      f = x / p;
    return (f >= 5 ? 5 : f >= 2 ? 2 : 1) * p;
  };
  function whereWhen(el) {
    let idx = 0,
      go = null;
    const brains = [];
    const fig = domFig(el, (f, w) => {
      brains.splice(0).forEach((b) => b.destroy());
      const small = w < 640,
        cols = small ? 2 : MAP_DEVICES.length,
        bar = h("div", "ww-bar"),
        grid = h("div", "ww-grid");
      const rowOf = (dev) => DATA.interp.find((r) => r.device === dev && r.group === TASKS[idx]);
      const steps = stepper((k) => ((idx = (idx + k + TASKS.length) % TASKS.length), update(!REDUCED)));
      go = (k) => k !== idx && ((idx = k), update(!REDUCED));
      const key = (bg) => `<i class="ww-key" style="background:${bg}"></i>`,
        inks = MAP_DEVICES.map((dev) => BY[dev].ink);
      bar.append(h("p", "ww-hint", `${key(`linear-gradient(90deg,${inks})`)}${BRAND}${key(WW_RAW)}raw recording`), steps);
      grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      el.append(bar, grid);
      const cw = (grid.clientWidth - 16 * (cols - 1)) / cols,
        H = small ? 104 : 124,
        m = { l: 4, r: 4, t: 16, b: 22 },
        xs = Array.from({ length: WW_N }, (_, i) => m.l + (i / (WW_N - 1)) * (cw - m.l - m.r));
      const cells = MAP_DEVICES.map((dev) => {
        const d = BY[dev],
          cell = grid.appendChild(h("div", "ww-cell")),
          lab = cell.appendChild(h("p", "ww-lab")),
          map = cell.appendChild(h("div", "ww-brain"));
        map.setAttribute("role", "img");
        if (window.Brain3D)
          brains.push(Brain3D.mount(map, { row: DATA.interp.indexOf(rowOf(dev)), colour: d.color, group: "where-when", view: WW_VIEW }));
        map.hidden = !map.firstChild;
        const svg = S("svg", { width: cw, height: H, viewBox: `0 0 ${cw} ${H}` }, cell),
          c = {
            dev,
            d,
            cell,
            lab,
            map,
            brain: brains[brains.length - 1],
            svg,
            nb: S("rect", { y: m.t - 8, height: H - m.b - m.t + 8, fill: "rgba(255,255,255,0.05)" }, svg),
            zero: S("line", { stroke: "rgba(255,255,255,0.16)" }, svg),
            onset: S("line", { y1: m.t - 8, y2: H - m.b, stroke: "rgba(255,255,255,0.3)", "stroke-dasharray": "3 3" }, svg),
            gridl: S("line", { stroke: "rgba(255,255,255,0.08)" }, svg),
            band: S("path", { fill: rgba(d.ink, 0.22) }, svg),
            raw: S("path", { fill: "none", stroke: WW_RAW, "stroke-width": 1.3, "stroke-linejoin": "round" }, svg),
            mean: S(
              "path",
              { fill: "none", stroke: d.ink, "stroke-width": 2.4, "stroke-linecap": "round", "stroke-linejoin": "round" },
              svg,
            ),
            text: S("g", {}, svg),
            none: cell.appendChild(h("p", "ww-none", "Time course not measured on this dataset.")),
            geo: null,
          };
        return c;
      });
      const geometry = (r) => {
        const T = r.time;
        if (!T) return null;
        const ok = T.t.map((_, i) => T.ours.mean[i] != null && T.ours.lo[i] != null && T.raw.mean[i] != null),
          ts = T.t.filter((_, i) => ok[i]),
          t0 = ts[0],
          t1 = ts[ts.length - 1];
        const at = (a, t) => {
          let j = T.t.findIndex((u, i) => ok[i] && u >= t);
          if (j < 0) j = T.t.length - 1;
          let i = j;
          while (i > 0 && (!ok[i] || T.t[i] > t)) i--;
          const u = T.t[j] > T.t[i] ? (t - T.t[i]) / (T.t[j] - T.t[i]) : 0;
          return lerp(a[i], a[j], clamp(u, 0, 1));
        };
        const grid = xs.map((_, i) => t0 + (i / (WW_N - 1)) * (t1 - t0)),
          V = (a) => grid.map((t) => at(a, t)),
          v = { mean: V(T.ours.mean), lo: V(T.ours.lo), hi: V(T.ours.hi), raw: V(T.raw.mean) };
        const hi = Math.max(...v.hi, ...v.raw),
          lo = Math.min(0, ...v.lo, ...v.raw),
          X = (t) => m.l + ((t - t0) / (t1 - t0)) * (cw - m.l - m.r),
          Y = (y) => H - m.b - ((y - lo) / (hi - lo || 1)) * (H - m.t - m.b);
        const tick = niceTick(0.85 * hi),
          step = [1, 2, 5, 10, 20].find((s) => X(s) - X(0) >= 34) || 50,
          fmt = (s) => `${String(s).replace("-", "−")} s`;
        const ticks = [];
        for (let s = Math.ceil(t0 / step) * step; s <= t1; s += step) ticks.push([X(s), s ? fmt(s) : "onset"]);
        return {
          mean: v.mean.map(Y),
          lo: v.lo.map(Y),
          hi: v.hi.map(Y),
          raw: v.raw.map(Y),
          zero: Y(0),
          grid: Y(tick),
          onset: t0 < 0 && t1 > 0 ? X(0) : null,
          nb: [X(clamp(T.nb[0], t0, t1)), X(clamp(T.nb[1], t0, t1))],
          ticks,
          label: `r = ${+tick.toPrecision(2)}`,
        };
      };
      const CURVES = ["mean", "lo", "hi", "raw"],
        each = (fn) => Object.fromEntries(CURVES.map((k) => [k, fn(k)]));
      const flat = (g) => ({ ...g, ...each((k) => g[k].map(() => g.zero)) });
      const mix = (a, b, u) => ({
        ...each((k) => a[k].map((y, i) => lerp(y, b[k][i], u))),
        zero: lerp(a.zero, b.zero, u),
        grid: lerp(a.grid, b.grid, u),
        onset: b.onset == null ? null : lerp(a.onset ?? b.onset, b.onset, u),
        nb: [lerp(a.nb[0], b.nb[0], u), lerp(a.nb[1], b.nb[1], u)],
      });
      const path = (ys) => ys.map((y, i) => `${i ? "L" : "M"}${xs[i].toFixed(1)},${y.toFixed(1)}`).join("");
      const paint = (c, g) => {
        c.geo = g;
        c.mean.setAttribute("d", path(g.mean));
        c.raw.setAttribute("d", path(g.raw));
        const back = g.lo.map((y, i) => `L${xs[i].toFixed(1)},${y.toFixed(1)}`).reverse();
        c.band.setAttribute("d", `${path(g.hi)}${back.join("")}Z`);
        Object.entries({ x1: m.l, x2: cw - m.r, y1: g.zero, y2: g.zero }).forEach(([k, v]) => c.zero.setAttribute(k, v));
        Object.entries({ x1: m.l, x2: cw - m.r, y1: g.grid, y2: g.grid }).forEach(([k, v]) => c.gridl.setAttribute(k, v));
        c.onset.style.display = g.onset == null ? "none" : "";
        if (g.onset != null) (c.onset.setAttribute("x1", g.onset), c.onset.setAttribute("x2", g.onset));
        c.nb.setAttribute("x", g.nb[0]);
        c.nb.setAttribute("width", Math.max(0, g.nb[1] - g.nb[0]));
      };
      const labels = (c, g, animate) => {
        const old = [...c.text.children],
          grp = S("g", { opacity: animate ? 0 : 1 }, c.text);
        S("text", { x: m.l, y: g.grid - 4, fill: FAINT, "font-size": 10 }, grp, g.label);
        const ts = g.ticks.map(([x, s]) =>
          S(
            "text",
            {
              x,
              y: H - 6,
              fill: FAINT,
              "font-size": 10.5,
              "text-anchor": x - m.l < 14 ? "start" : cw - m.r - x < 14 ? "end" : "middle",
            },
            grp,
            s,
          ),
        );
        const box = (t) => t.getBBox(),
          onset = ts.find((t) => t.textContent === "onset"),
          kept = onset ? [box(onset)] : [];
        ts.filter((t) => t !== onset).forEach((t) => {
          const b = box(t);
          if (kept.some((k) => b.x < k.x + k.width + 6 && k.x < b.x + b.width + 6)) t.remove();
          else kept.push(b);
        });
        if (!animate) return old.forEach((o) => o.remove());
        old.forEach((o) => ((o.style.transition = "opacity .3s ease"), (o.style.opacity = 0), setTimeout(() => o.remove(), 350)));
        requestAnimationFrame(() => ((grp.style.transition = "opacity .4s ease .15s"), grp.setAttribute("opacity", 1)));
      };
      let anim = 0;
      const morph = (targets, from) => {
        cancelAnimationFrame(anim);
        const start = targets.map(([c, g]) => (from ? from(g) : c.geo || flat(g))),
          t0 = performance.now();
        const step = (now) => {
          const u = ease((now - t0) / WW_MS);
          targets.forEach(([c, g], k) => paint(c, u >= 1 ? g : { ...g, ...mix(start[k], g, u) }));
          if (u < 1) anim = requestAnimationFrame(step);
        };
        anim = requestAnimationFrame(step);
      };
      const update = (animate) => {
        steps.set(TASKS[idx], idx, TASKS.length);
        const targets = [];
        cells.forEach((c) => {
          const r = rowOf(c.dev);
          c.lab.innerHTML = devLabel(c.d);
          c.map.setAttribute("aria-label", `Where ${c.d.name} carries information about ${r.name.toLowerCase()}; drag to rotate`);
          if (c.brain) c.brain.setSpec({ row: DATA.interp.indexOf(r), colour: c.d.color, group: "where-when", view: WW_VIEW });
          const g = geometry(r);
          if (r.time) {
            const T = r.time,
              top = (a) => a.reduce((j, v, i) => (v != null && (j < 0 || v > a[j]) ? i : j), -1),
              [i, j] = [top(T.ours.mean), top(T.raw.mean)];
            c.svg.setAttribute("role", "img");
            c.svg.setAttribute(
              "aria-label",
              `${c.d.name}, decoding over time: ${NAME} peaks at r = ${T.ours.mean[i].toFixed(2)}, ${+T.t[i].toFixed(2)} s from the stimulus; the raw recording at r = ${T.raw.mean[j].toFixed(2)}`,
            );
          }
          c.svg.style.display = g ? "" : "none";
          c.none.style.display = g ? "none" : "";
          if (!g) return void (c.geo = null);
          labels(c, g, animate && !!c.geo);
          if (animate && c.geo) targets.push([c, g]);
          else paint(c, g);
        });
        if (targets.length) morph(targets);
      };
      f.show = (now) => {
        if (now) return;
        fadeIn(
          cells.map((c) => c.cell),
          0,
          0.12,
        );
        morph(
          cells.filter((c) => c.geo).map((c) => [c, c.geo]),
          flat,
        );
      };
      update(false);
    });
    scrollSteps(el.closest("figure"), TASKS.length, (k) => go && go(k));
    return fig;
  }

  const whoWidth = (w) => (w >= 640 ? 196 : 78);
  const DC = { head: 0, box: 0, subs: [] };
  function whoHead(el, side) {
    const wide = side >= 196,
      S = wide ? 144 : 60,
      B = wide ? 48 : 30,
      col = side - (wide ? 28 : 14);
    el.classList.add("dc-fig");
    el.classList.toggle("small", !wide);
    el.style.setProperty("--side", `${side}px`);
    el.style.setProperty("--col", `${col}px`);
    const who = el.appendChild(h("div", `dc-who${wide ? "" : " small"}`)),
      slot = who.appendChild(h("div", "dc-src", `<img alt="" loading="lazy">`)),
      img = slot.firstChild,
      down = who.appendChild(h("i", "dc-down")),
      model = who.appendChild(h("div", "dc-model", '<i class="dc-ink"></i><i class="dc-fade"></i><span>Decode</span>')),
      out = who.appendChild(h("i", "dc-out")),
      inks = [...DEVS, DEVS[0]].map((d, i) => `${d.color} ${((100 * i) / DEVS.length).toFixed(1)}%`).join(", ");
    slot.style.width = slot.style.height = `${S}px`;
    model.style.height = `${B}px`;
    model.children[0].style.backgroundImage = `linear-gradient(to bottom, ${inks})`;
    model.children[1].style.backgroundImage = `linear-gradient(to right, transparent 20%, ${SETTLE} 96%)`;
    model.title = NAME;
    Object.assign(who, { S, B });
    who.set = (dev) => {
      const big = asset(`assets/heads/large/${dev}.webp`),
        at = (px) => `assets/heads/large/${dev}_${px}.webp`;
      img.sizes = `${S}px`;
      if (typeof ASSETS === "undefined" || ASSETS[at(192)]) img.srcset = `${asset(at(192))} 192w, ${asset(at(320))} 320w, ${big} 448w`;
      img.src = big;
      slot.title = `${BY[dev].name} recording`;
    };
    who.place = (yh, yb) => {
      slot.style.top = `${yh - S / 2}px`;
      model.style.top = `${yb - B / 2}px`;
      const a = yh + S / 2 + 2,
        b = yb - B / 2 - 3;
      down.style.top = `${a}px`;
      down.style.height = `${Math.max(6, b - a)}px`;
      out.style.top = `${yb}px`;
    };
    return who;
  }
  const midY = (el, e) => {
    const r = e.getBoundingClientRect();
    return r.top - el.getBoundingClientRect().top + r.height / 2;
  };

  const SLIDE_S = 4;
  function retrieval(el) {
    let dev = "fmri",
      off = 0,
      target = null,
      held = false,
      kbd = false,
      started = false,
      lazy = ' loading="lazy"';
    const f = domFig(el, (f, w) => {
      const side = whoWidth(w),
        many = DATA.retrieval[dev].items.length,
        per = Math.min(many, w - side < 300 ? 1 : w - side < 560 ? 2 : 3),
        gap = 18;
      const who = whoHead(el, side),
        main = el.appendChild(h("div", "dc-main")),
        devs = chips(["eeg", "meg", "fmri"], (id) => ((dev = id), (off = 0), (target = null), draw())),
        head = h("p", "rt-head"),
        view = h("div", "rc-view"),
        track = view.appendChild(h("div", "rc-track"));
      const range = h("span"),
        nav = arrows("rc-nav", "example", (k) => jump(k), range);
      main.append(devs, head, view, nav);
      if (many <= per) nav.style.display = "none";
      view.classList.toggle("rc-single", many === 1);
      view.style.setProperty("--per", per);
      view.style.setProperty("--gap", `${gap}px`);
      holdOnHover(view, (on) => (held = on));
      const n = () => DATA.retrieval[dev].items.length,
        step = () => (view.clientWidth + gap) / per;
      let shown = [];
      const place = () => {
        const x = `translateX(${(-off * step()).toFixed(1)}px)`,
          k = Math.floor(off + 0.5) % n(),
          r = per > 1 ? `${k + 1}–${((k + per - 1) % n()) + 1} of ${n()}` : `${k + 1} of ${n()}`;
        if (x !== shown[0]) track.style.transform = x;
        if (r !== shown[1]) range.textContent = r;
        shown = [x, r];
      };
      const card = (it) =>
        `<div class="rt-card"><figure class="rt-seen"><img src="${asset(`assets/retrieval_nod/${it.seen}`)}" alt="Image shown: ${it.concept}"${lazy}></figure>` +
        `<p class="rt-lab">Top 3 guesses</p><div class="rt-top">${it.top
          .map(
            ([img, ok], j) =>
              `<figure class="${ok ? "ok" : ""}"><img src="${asset(`assets/retrieval_nod/${img}`)}" alt="${ok ? "Correct image" : "Other image"}, rank ${j + 1}"${lazy}></figure>`,
          )
          .join("")}</div></div>`;
      const draw = () => {
        const R = DATA.retrieval[dev],
          d = BY[dev],
          pct = (x) => Math.round(100 * x),
          pct1 = (x) => (100 * x).toFixed(1);
        devs.select(dev);
        who.set(dev);
        el.style.setProperty("--c", d.color);
        head.innerHTML = `From a single brain response, our ${BRAND} ranks the right image first <b style="color:${d.ink}">${pct1(R.top1)}%</b> of the time <span>(chance: ${pct(R.chance1)}%; best other model: ${pct1(R.baseline.top1)}%)</span>.`;
        track.innerHTML = [...R.items, ...(R.items.length > per ? R.items.slice(0, per) : [])].map(card).join("");
        [...track.children].slice(R.items.length).forEach((c) => c.setAttribute("aria-hidden", "true"));
        place();
        align();
      };
      const align = () => {
        const c = track.firstElementChild,
          yh = midY(el, c.querySelector(".rt-seen")),
          yb = midY(el, c.querySelector(".rt-top"));
        who.place(yh, yb);
        if (side >= 196) (Object.assign(DC, { head: yh, box: yb }), DC.subs.forEach((fn) => fn()));
      };
      const jump = (k) => (REDUCED ? ((off = (Math.round(off) + k + n()) % n()), place()) : (target = Math.round(target ?? off) + k));
      let last = null,
        still = 0;
      f.frame = (t) => {
        const dt = last == null ? 0 : clamp(t - last, 0, 0.1);
        last = t;
        if (!started || n() <= per) return;
        if (target == null && !held && !kbd && !document.hidden && (still += dt) >= SLIDE_S) ((still = 0), (target = Math.round(off) + 1));
        if (target != null) {
          off += (target - off) * Math.min(1, dt * 4);
          if (Math.abs(target - off) < 0.002) ((off = target), (target = null));
        }
        if (off >= n()) ((off -= n()), target != null && (target -= n()));
        if (off < 0) ((off += n()), target != null && (target += n()));
        place();
      };
      draw();
      f.show = () => {
        started = true;
        lazy = "";
        track.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
        place();
      };
    });
    holdOnKeyboard(el, (on) => (kbd = on));
    return f;
  }

  const B2Q = "https://arxiv.org/abs/2502.17480";
  const TYPE_KPS = 9,
    TYPE_HOLD = 3.2;
  function typing(el) {
    const T = DATA.typing,
      d = BY.meg,
      items = T.items;
    let align = () => {};
    DC.subs.push(() => align());
    let k = 0,
      n = 0,
      hold = 0,
      started = false,
      held = false,
      kbd = false;
    const f = domFig(el, (f, w) => {
      const side = whoWidth(w),
        who = whoHead(el, side),
        main = el.appendChild(h("div", "dc-main")),
        head = h("p", "rt-head"),
        body = h("div", "ty-body"),
        range = h("span"),
        nav = arrows("rc-nav", "sentence", (dk) => go(dk), range);
      who.set("meg");
      head.innerHTML =
        `From MEG alone, our ${BRAND} gets <b style="color:${d.ink}">${Math.round(100 * T.model)}%</b> of the typed characters right ` +
        `<span>(median sentence; <a href="${B2Q}">Brain2Qwerty</a>, built for this task: ${Math.round(100 * T.baseline)}%)</span>.`;
      main.append(head, body, nav);
      el.style.setProperty("--c", d.ink);
      const LINES = [
          ["typed", "Typed", null],
          ["model", "Our model", "model_ok"],
          ["baseline", "Brain2Qwerty", "baseline_ok"],
        ],
        longest = Math.max(...items.flatMap((it) => LINES.map(([key]) => it[key].length)));
      body.style.setProperty("--n", longest);
      if (!(window.CSS && CSS.supports("width", "1cqi"))) body.style.fontSize = `${clamp(body.clientWidth / (longest * 0.66), 10, 30)}px`;
      const lines = LINES.map(([key, label, ok]) => {
        const line = body.appendChild(h("p", `ty-line ty-${key}`, `<b>${label}</b>`));
        const chars = line.appendChild(h("span", "ty-chars")),
          said = line.appendChild(h("span", "sr-only"));
        chars.setAttribute("aria-hidden", "true");
        said.lang = "es";
        return { key, ok, line, chars, said };
      });
      align = () => {
        const [t, m, b] = lines.map((l) => l.line),
          sync = side >= 196 && DC.head > 0;
        t.style.paddingTop = m.style.paddingTop = "";
        t.style.paddingTop = `${Math.max(0, (sync ? DC.head : who.S / 2) - midY(el, t))}px`;
        const yh = midY(el, t) + parseFloat(t.style.paddingTop) / 2,
          dec = () => (midY(el, m) + parseFloat(m.style.paddingTop || 0) / 2 + midY(el, b)) / 2,
          want = sync ? DC.box : Math.max(dec(), yh + who.S / 2 + 18 + who.B / 2);
        m.style.paddingTop = `${Math.max(0, want - dec())}px`;
        who.place(yh, dec());
      };
      holdOnHover(body, (on) => (held = on));
      const fill = () => {
        const it = items[k];
        lines.forEach(({ key, ok, chars, said }) => {
          chars.innerHTML =
            [...it[key]].map((c, j) => `<i class="${ok && !it[ok][j] ? "x" : ""}">${c === " " ? "&nbsp;" : c}</i>`).join("") +
            "<i>&nbsp;</i>";
          said.textContent = it[key];
        });
        range.textContent = `${k + 1} of ${items.length}`;
      };
      const reveal = () => {
        const L = items[k].typed.length,
          nk = Math.floor(n);
        lines.forEach(({ key, chars }) => {
          const m = key === "typed" ? nk : Math.round((nk * items[k][key].length) / L),
            cs = chars.children;
          for (let j = 0; j < cs.length; j++) {
            cs[j].classList.toggle("on", j < m);
            cs[j].classList.toggle("cur", j === m && nk < L && !REDUCED);
          }
        });
      };
      const go = (dk) => {
        k = (k + dk + items.length) % items.length;
        n = REDUCED ? items[k].typed.length : 0;
        hold = 0;
        fill();
        reveal();
      };
      let last = null;
      f.frame = (t) => {
        const dt = last == null ? 0 : clamp(t - last, 0, 0.1);
        last = t;
        if (!started || held || kbd || document.hidden) return;
        const L = items[k].typed.length;
        if (n < L) {
          const before = Math.floor(n);
          n = Math.min(L, n + dt * TYPE_KPS);
          if (Math.floor(n) !== before || n === L) reveal();
        } else if ((hold += dt) >= TYPE_HOLD) go(1);
      };
      f.show = () => {
        if (!started) n = REDUCED ? items[k].typed.length : 0;
        started = true;
        fill();
        reveal();
      };
      fill();
      reveal();
      align();
    });
    holdOnKeyboard(el, (on) => (kbd = on));
    return f;
  }

  const LEVEL = { W: 0, R: 1, 1: 2, 2: 2, 3: 3 },
    LEVELS = ["Wake", "REM", "Light", "Deep"];
  function sleep(el) {
    return domFig(el, (f, w) => {
      const Z = DATA.sleep,
        n = Z.true.length,
        lab = 46,
        lh = 72,
        gap = 40,
        top = 22,
        H = top + 2 * lh + gap + 22;
      const svg = S("svg", { width: w, height: H, viewBox: `0 0 ${w} ${H}` }, el),
        X = (i) => lab + (i / n) * (w - lab - 2);
      const reveal = S("rect", { x: 0, y: 0, width: lab, height: H }, S("clipPath", { id: "sl-clip" }, S("defs", {}, svg)));
      [
        ["Sleep expert", Z.true, "#ffffff", top],
        [NAME, Z.pred, BLUE, top + lh + gap],
      ].forEach(([name, seq, color, y0]) => {
        const band = lh / 4,
          Y = (l) => y0 + band * (l + 0.5);
        S("text", { x: lab, y: y0 - 8, fill: color, "font-size": 12, "font-weight": 700 }, svg, name);
        LEVELS.forEach((s, k) => {
          if (k % 2 === 0) S("rect", { x: lab, y: y0 + k * band, width: w - lab - 2, height: band, fill: "rgba(255,255,255,0.035)" }, svg);
          S("text", { x: lab - 8, y: Y(k) + 3.5, fill: DIM, "font-size": 10.5, "text-anchor": "end" }, svg, s);
        });
        const d = [`M${X(0).toFixed(1)},${Y(LEVEL[seq[0]]).toFixed(1)}`];
        for (let i = 1; i < n; i++) d.push(`H${X(i).toFixed(1)}V${Y(LEVEL[seq[i]]).toFixed(1)}`);
        S(
          "path",
          { d: `${d.join("")}H${X(n).toFixed(1)}`, fill: "none", stroke: color, "stroke-width": 1.5, "clip-path": "url(#sl-clip)" },
          svg,
        );
      });
      [
        [0, "start", "bedtime"],
        [4, "middle", "4 h"],
        [8, "end", "8 h"],
      ].forEach(([hh, a, s]) =>
        S("text", { x: X(Math.min(n, (hh / Z.hours) * n)), y: H - 4, fill: FAINT, "font-size": 10.5, "text-anchor": a }, svg, s),
      );
      const cursor = S("line", { y1: top, y2: top + 2 * lh + gap, stroke: "rgba(255,255,255,0.5)", opacity: 0 }, svg);
      const at = (e) => {
        const x = e.clientX - svg.getBoundingClientRect().left,
          i = Math.floor(((x - lab) / (w - lab - 2)) * n);
        if (i < 0 || i >= n) return void (cursor.setAttribute("opacity", 0), delete svg.dataset.tip);
        [cursor.x1.baseVal.value, cursor.x2.baseVal.value] = [x, x];
        cursor.setAttribute("opacity", 1);
        const t = (i * 30) / 3600;
        setTip(
          svg,
          `${Math.floor(t)} h ${String(Math.round((t % 1) * 60)).padStart(2, "0")}`,
          `Expert: ${LEVELS[LEVEL[Z.true[i]]]}`,
          `${NAME}: ${LEVELS[LEVEL[Z.pred[i]]]}`,
        );
      };
      svg.addEventListener("pointermove", at);
      svg.addEventListener("pointerdown", at);
      svg.addEventListener("pointerleave", () => cursor.setAttribute("opacity", 0));
      f.show = (now) => (now ? reveal.setAttribute("width", w) : grow(2400, (u) => reveal.setAttribute("width", lab + u * (w - lab))));
    });
  }

  function seizure(el) {
    const Z = DATA.seizure,
      [W0, W1] = Z.window,
      n = Z.lo[0].length,
      LOOP = 10,
      SWEEP = 7;
    const f = canvasFig(el, (w) => (w < 420 ? 0.86 : Math.min(0.54, 280 / w)), 99);
    f.frame = (t) => {
      const { ctx, w, h: H } = f,
        fs = w < 440 ? 11 : 12;
      const X = (s) => ((s - W0) / (W1 - W0)) * w,
        now = REDUCED ? W1 : lerp(W0, W1, clamp((t % LOOP) / SWEEP, 0, 1));
      const bh = 6,
        lh = fs + 5,
        yTrue = 2 + lh,
        yDet = yTrue + bh + 8 + lh,
        yRef = yDet + bh + 8 + lh,
        tr0 = yRef + bh + 22,
        tr1 = H - 26,
        rh = (tr1 - tr0) / Z.lo.length;
      const bar = (a, b, y, color) => {
        if (now <= a) return;
        ctx.fillStyle = color;
        ctx.fillRect(X(Math.max(a, W0)), y, X(Math.min(now, b, W1)) - X(Math.max(a, W0)), bh);
      };
      ctx.clearRect(0, 0, w, H);
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      ctx.font = `700 ${fs}px ${TEXT}`;
      ctx.fillStyle = "#ffffff";
      ctx.fillText("True seizure", 0, yTrue - lh / 2);
      ctx.fillStyle = BLUE;
      ctx.fillText(NAME, 0, yDet - lh / 2);
      ctx.fillStyle = FAINT;
      ctx.fillText(`Specialised detector (DANCE)${now >= W1 && !Z.detected_dance.length ? ": no alarm" : ""}`, 0, yRef - lh / 2);
      bar(...Z.events, yTrue, "#ffffff");
      Z.detected.forEach(([a, b]) => bar(a, b, yDet, BLUE));
      Z.detected_dance.forEach(([a, b]) => bar(a, b, yRef, FAINT));
      ctx.fillStyle = "rgba(59,155,255,0.10)";
      Z.detected.filter(([a]) => now > a).forEach(([a, b]) => ctx.fillRect(X(a), tr0 - 4, X(Math.min(now, b)) - X(a), tr1 - tr0 + 8));
      const last = Math.min(n - 1, Math.floor((now - W0) / Z.dt)),
        amp = rh * 0.36;
      ctx.strokeStyle = "rgba(255,255,255,0.9)";
      ctx.lineWidth = Math.max(1, w / n);
      Z.lo.forEach((lo, c) => {
        const yc = tr0 + rh * (c + 0.5);
        ctx.beginPath();
        for (let i = 0; i <= last; i++) {
          const x = X(W0 + (i + 0.5) * Z.dt);
          ctx.moveTo(x, yc - Z.hi[c][i] * amp);
          ctx.lineTo(x, yc - lo[i] * amp + 0.5);
        }
        ctx.stroke();
      });
      if (now < W1) {
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(X(now), yTrue - 2);
        ctx.lineTo(X(now), tr1 + 4);
        ctx.stroke();
      }
      ctx.strokeStyle = ctx.fillStyle = FAINT;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(X(W1 - 30), H - 14);
      ctx.lineTo(w - 1, H - 14);
      ctx.stroke();
      ctx.lineCap = "butt";
      ctx.font = `400 ${fs * 0.9}px ${TEXT}`;
      ctx.textBaseline = "alphabetic";
      ctx.textAlign = "right";
      ctx.fillText("30 s", X(W1 - 30) - 8, H - 10);
    };
    return f;
  }

  function start() {
    const show = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), show.unobserve(e.target))),
      { threshold: 0.12 },
    );
    document.querySelectorAll(".reveal").forEach((e) => e.getBoundingClientRect().top < innerHeight && e.classList.add("in"));
    document.documentElement.classList.add("rv");
    document.querySelectorAll(".reveal").forEach((e) => show.observe(e));
    const safe = (what, run) => {
      try {
        run();
      } catch (e) {
        console.error(`${what}:`, e);
      }
    };
    safe("medicine", () => {
      document.querySelector('[data-med="sleep"]').innerHTML =
        `<b>${Math.round(DATA.sleep.balanced_accuracy_mean * 100)}%</b> <span>agreement with the expert over ${DATA.sleep.n_nights} nights</span>`;
      document.querySelector('[data-med="seizure"]').innerHTML =
        `<b>${Math.round(DATA.seizure.stats.model * 100)}%</b> <span>of seizures detected, against ${Math.round(DATA.seizure.stats.dance * 100)}% for a specialised detector</span>`;
    });
    const FIGURES = {
      data: dataFig,
      tasks: tasksFig,
      schema,
      scaling,
      dominance,
      retrieval,
      typing,
      "where-when": whereWhen,
      sleep,
      seizure,
    };
    document.querySelectorAll("[data-anim]").forEach((el) => safe(el.dataset.anim, () => FIGURES[el.dataset.anim](el)));
    document.querySelectorAll("[data-datatabs]").forEach((root) => safe("tabs", () => dataTabs(root)));
    const parts = [...document.querySelectorAll(".chapter"), document.querySelector("#release")];
    parts.slice(0, -1).forEach((sec, i) => {
      const next = parts[i + 1],
        name = next.querySelector(".kicker") ? next.querySelector(".kicker").textContent.replace(/^\s*\d+\s*/, "") : "Conclusion";
      sec.insertAdjacentHTML(
        "beforeend",
        `<a class="next-cue" href="#${next.id}" aria-label="Next: ${name}"><span>${name}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a>`,
      );
    });
    kick();
    addEventListener("beforeprint", () =>
      figs.forEach((f) => ((f.entered = true), f.show ? f.show(true) : f.w && f.frame((f.t = f.still)))),
    );
    const store = (y) => {
      try {
        return y === undefined ? +sessionStorage.getItem("ubm-y") : sessionStorage.setItem("ubm-y", y);
      } catch (e) {}
    };
    const save = () => store(Math.round(scrollY));
    addEventListener("pagehide", save);
    document.addEventListener("visibilitychange", () => document.hidden && save());
    const target = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))),
      nav = performance.getEntriesByType ? performance.getEntriesByType("navigation")[0] : null,
      back = !!nav && nav.type !== "navigate",
      y = back && store(),
      go = y
        ? () => scrollTo({ top: y, behavior: "instant" })
        : target && !back
          ? () => target.scrollIntoView({ behavior: "instant" })
          : null;
    if (go) {
      let moved = false;
      for (const n of ["wheel", "touchstart", "keydown", "pointerdown"])
        addEventListener(n, () => (moved = true), { once: true, passive: true });
      let quiet = 0,
        frames = 0;
      const ro = new ResizeObserver(() => ((quiet = 0), requestAnimationFrame(() => moved || go())));
      ro.observe(document.querySelector("main"));
      const rest = () => (moved || ++quiet > 90 || ++frames > 1200 ? ro.disconnect() : requestAnimationFrame(rest));
      requestAnimationFrame(rest);
    }
  }
  Promise.race([document.fonts ? document.fonts.ready : null, new Promise((r) => setTimeout(r, 3000))]).then(start);
})();
