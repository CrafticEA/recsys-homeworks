  function retrieval(el) {
    const devices = ["eeg", "meg", "fmri"], period = 4;
    const count = Math.min(...devices.map(id => DATA.retrieval[id].items.length));
    let index = 0, manual = false, pickedAt = 0, elapsed = 0, lastAt = null;
    const percent = value => (100 * value).toFixed(1).replace(".", ",") + "%";
    const flow = () => `<svg viewBox="0 0 42 24" aria-hidden="true"><path class="rr-rail" d="M1 12H38M32 6L38 12L32 18"/><path class="rr-flow" d="M1 12H38"/><circle r="2.3" cx="1" cy="12"/></svg>`;
    const f = domFig(el, () => {
      el.classList.add("retrieval-rows");
      el.setAttribute("aria-label", "Поиск изображений: EEG, MEG и fMRI показаны в трёх строках. Во всех строках один и тот же предъявленный стимул.");
      const labels = h("div", "rr-columns", '<span>Нейросигнал</span><span></span><span>Декодирование</span><span></span><span>Первые три кандидата</span><span>Увиденное</span><span>Top-1</span>');
      labels.setAttribute("aria-hidden", "true");
      el.appendChild(labels);
      const rows = devices.map(id => {
        const d = BY[id], result = DATA.retrieval[id];
        const row = h("div", "rr-row");
        row.dataset.device = id;
        row.style.setProperty("--device", d.ink);
        row.setAttribute("role", "group");
        row.setAttribute("aria-label", d.name);
        row.innerHTML = `<div class="rr-device"><img src="${asset(`assets/heads/large/${id}.webp`)}" alt=""><b>${d.name}</b></div>` +
          `<div class="rr-connection rr-input">${flow()}</div>` +
          `<div class="rr-model"><i></i><span>UBM</span></div>` +
          `<div class="rr-connection rr-output">${flow()}</div>` +
          `<div class="rr-candidates" aria-label="Результаты поиска по убыванию score"></div>` +
          `<figure class="rr-seen"><img alt="Увиденное изображение"></figure>` +
          `<div class="rr-result"><b>${percent(result.top1)}</b><span>Лучшая другая</span><small>${percent(result.baseline.top1)}</small></div>`;
        el.appendChild(row);
        return {id, row, candidates:row.querySelector('.rr-candidates'), seen:row.querySelector('.rr-seen img'), model:row.querySelector('.rr-model'), links:[...row.querySelectorAll('.rr-connection')], cards:[]};
      });
      const range = h("span", "rr-range");
      const nav = arrows("rr-nav", "example", step => {
        index = clamp(index + step, 0, count - 1);
        manual = true;
        pickedAt = elapsed;
        rendered = -1;
        f.update(elapsed);
      }, range);
      el.appendChild(nav);
      nav.querySelectorAll('button').forEach(button => button.type = "button");
      let rendered = -1, lastPhase = -1;
      const render = () => {
        rows.forEach(({id, row, candidates, seen}, k) => {
          // Use the archived item and its original ranking for each device.
          const item = DATA.retrieval[id].items[index];
          row.dataset.example = String(index);
          seen.src = asset(`assets/retrieval_nod/${item.seen}`);
          candidates.innerHTML = item.top.map(([name, correct], rank) =>
            `<figure class="rr-candidate${correct ? ' rr-correct' : ''}" data-rank="${rank+1}" data-correct="${correct}"><img src="${asset(`assets/retrieval_nod/${name}`)}" alt="Кандидат ${rank+1}${correct ? ', верный ответ' : ''}"><span>${rank+1}</span></figure>`
          ).join('');
          rows[k].cards = [...candidates.children];
        });
        range.textContent = `${index+1} / ${count}`;
        nav.firstElementChild.disabled = index === 0;
        nav.lastElementChild.disabled = index === count-1;
        el.dataset.example = String(index);
        rendered = index;
      };
      const paint = phase => {
        if (phase === lastPhase && rendered === index) return;
        lastPhase = phase;
        rows.forEach(({row, model, links, cards}, k) => {
          const t = phase-k*.12;
          links.forEach((link, j) => {
            const p = ease(clamp((t-.05-j*.45)/.5, 0, 1));
            link.querySelector('.rr-flow').style.strokeDashoffset = String(37*(1-p));
            const dot = link.querySelector('circle');
            dot.setAttribute('cx', String(1+37*p));
            dot.style.opacity = p>0 && p<1 ? '1' : '0';
          });
          model.style.setProperty('--rr-glow', String(Math.sin(Math.PI*clamp((t-.3)/.65,0,1))));
          model.firstElementChild.style.transform = `translateY(${ease(clamp((t-.25)/1.1,0,1))*45-45}%)`;
          cards.forEach((card, rank) => {
            const p = ease(clamp((t-.6-rank*.14)/.4,0,1));
            card.style.opacity = String(.25+.75*p);
            card.style.transform = `translateX(${8*(1-p)}px)`;
            card.style.setProperty('--rr-answer', String(ease(clamp((t-1.2)/.35,0,1))));
          });
          row.dataset.finished = String(t>=1.55);
        });
        el.dataset.finished = String(REDUCED || (manual || index === count-1) && phase>=1.8);
      };
      f.update = (time, instant=false) => {
        if (!manual) index = Math.min(count-1, Math.floor(time/period));
        if (rendered !== index) { render(); lastPhase=-1; }
        const phase = instant || REDUCED ? 1.8 : Math.min(1.8, Math.max(0, time-(manual ? pickedAt : index*period)));
        paint(phase);
        f.done = el.dataset.finished === 'true';
      };
      // Use visible wall time, so a low projector frame rate doesn't slow the demo.
      f.frame = () => {
        const now = performance.now();
        if (lastAt !== null && !document.hidden) elapsed += (now-lastAt)/1000;
        lastAt = now;
        f.elapsed = elapsed;
        f.update(elapsed);
      };
      f.show = instant => f.update(elapsed, instant || REDUCED);
      f.update(elapsed, REDUCED);
    });
    f.resetState = () => { index=0;manual=false;pickedAt=0;elapsed=0;lastAt=null;f.elapsed=0; };
    return f;
  }

