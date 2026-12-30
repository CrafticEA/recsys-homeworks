/* Explanatory image-retrieval pipeline. Formulas follow NeuralBench's
 * EEG image config and ClipLoss(norm_kind='y', symmetric=false).
 * Particle positions and candidate ordering are illustrative, not measurements.
 */
window.buildMathPipeline=async(root)=>{
  const asset=p=>typeof ASSETS!=='undefined'?(ASSETS[p]||p):p;
  const signal=Array.from({length:3},(_,k)=>Array.from({length:100},(_,i)=>`${i?'L':'M'}${30+i*1.7},${149+k*29+Math.sin(i*.22+k)*9+Math.sin(i*.59+k)*4}`).join(''));
  const tokens=Array.from({length:35},(_,i)=>{const x=280+(i%7)*18,y=128+Math.floor(i/7)*23;return `<rect class="pipe-token" x="${x}" y="${y}" width="11" height="16" rx="2" style="--i:${i}"/>`;}).join('');
  const neurons=Array.from({length:3},(_,i)=>`<rect class="pipe-layer" x="${549+i*7}" y="${120+i*7}" width="136" height="106" rx="4"/>`).join('')+'<text class="pipe-block-label" x="631" y="160">RMSNorm</text><text class="pipe-block-label" x="631" y="187">Attention</text><text class="pipe-block-label" x="631" y="214">SwiGLU</text>';
  const vec=Array.from({length:16},(_,i)=>`<circle class="pipe-vector" cx="${851+(i%4)*12}" cy="${148+Math.floor(i/4)*20}" r="2.5" opacity="${.3+(i%4)*.2}"/>`).join('');
  const files=['n01697457_2736.webp','n02087394_16527.webp','n11939491_20575.webp'];
  root.innerHTML=`<div class="pipeline-space"><svg viewBox="0 0 1400 385" role="img" aria-label="Нейросигнал разбивается на токены, общий Transformer выдаёт признаки, attentive probe предсказывает вектор DINOv2. Скалярные произведения с нормированными векторами изображений задают top-K.">
    <defs><linearGradient id="pipe-flow"><stop stop-color="#5aa2ff"/><stop offset="1" stop-color="#2fd3bb"/></linearGradient><filter id="pipe-glow"><feGaussianBlur stdDeviation="3"/></filter></defs>
    <path class="pipe-rail" d="M30 179H1070"/><path class="pipe-rail second" style="opacity:0" stroke-linecap="round" stroke-linejoin="round" d="M641 315V342Q641 365 664 365H1024Q1047 365 1047 342V202Q1047 179 1070 179"/>
    <g class="pipe-rank-branches"><path d="M1070 179C1089 179 1082 145 1100 145"/><path d="M1070 179C1088 179 1082 194 1100 194"/><path d="M1070 179C1089 179 1082 243 1100 243"/><circle cx="1070" cy="179" r="3"/></g>
    <g class="pipe-step" data-pipe-step="0"><text class="pipe-label" x="30" y="60">01 / НЕЙРОСИГНАЛ</text><text class="pipe-formula" x="30" y="99">X ∈ ℝ<tspan baseline-shift="super" font-size="16">C×T</tspan></text>${signal.map(d=>`<path class="pipe-wave" d="${d}"/>`).join('')}<text class="pipe-caption" x="30" y="265">C каналов × T отсчётов</text></g>
    <g class="pipe-step" data-pipe-step="1"><text class="pipe-label" x="277" y="60">02 / ТОКЕНИЗАЦИЯ</text><text class="pipe-formula" x="277" y="99">U = P<tspan baseline-shift="sub" font-size="17">d</tspan>(X) + E<tspan baseline-shift="sub" font-size="17">pos</tspan></text>${tokens}<text class="pipe-caption" x="277" y="265">Фрагменты + позиции</text></g>
    <g class="pipe-step" data-pipe-step="2"><text class="pipe-label" x="536" y="60">03 / ОБЩИЙ ЭНКОДЕР</text><text class="pipe-formula" x="546" y="99">H = E<tspan baseline-shift="sub" font-size="17">θ</tspan>(U)</text><g class="pipe-neurons">${neurons}</g><text class="pipe-caption" x="546" y="265">Transformer, 24 слоя</text></g>
    <g class="pipe-step" data-pipe-step="3"><text class="pipe-label" x="812" y="60">04 / ВЕКТОР ЗАПРОСА</text><text class="pipe-formula" x="822" y="99">q = g<tspan baseline-shift="sub" font-size="17">φ</tspan>(H)</text>${vec}<text class="pipe-caption" x="802" y="265">Attentive probe + linear</text></g>
    <g class="pipe-step" data-pipe-step="4"><text class="pipe-label" x="1087" y="60">05 / РАНЖИРОВАНИЕ</text><text class="pipe-formula" x="1087" y="99">TopK<tspan baseline-shift="sub" font-size="17">j</tspan> s<tspan baseline-shift="sub" font-size="17">j</tspan></text>
      ${files.map((f,i)=>`<g class="pipe-candidate" data-candidate="${i}"><rect x="1100" y="124" width="219" height="42" rx="7"/><image href="${asset('assets/retrieval_nod/'+f)}" x="1105" y="128" width="34" height="34" preserveAspectRatio="xMidYMid slice"/><text x="1151" y="151">${['s₍₁₎','s₍₂₎','s₍₃₎'][i]}</text><text class="pipe-order" x="1274" y="151">${i+1}</text></g>`).join('')}
      <text class="pipe-caption" x="1100" y="285">Выдача Top-k</text></g>
    <g class="pipe-images"><text class="pipe-label" x="278" y="321">КАТАЛОГ ИЗОБРАЖЕНИЙ</text>${files.map((f,i)=>`<image href="${asset('assets/retrieval_nod/'+f)}" x="490" y="294" width="42" height="42" transform="translate(${i*49},0)" preserveAspectRatio="xMidYMid slice"/>`).join('')}<text class="pipe-formula small" x="680" y="323">v<tspan baseline-shift="sub" font-size="15">j</tspan> = Scale(DINOv2(I<tspan baseline-shift="sub" font-size="15">j</tspan>))</text></g>
    <g class="pipe-pulses">${Array.from({length:7},()=>'<circle r="3" fill="#b7d9ff"/>').join('')}</g>
  </svg></div><div class="pipeline-equations"><div><span>СХОДСТВО</span><math><msub><mi>s</mi><mi>j</mi></msub><mo>=</mo><mfrac><mrow><msup><mi>q</mi><mi>⊤</mi></msup><msub><mi>v</mi><mi>j</mi></msub></mrow><mrow><mo>‖</mo><msub><mi>v</mi><mi>j</mi></msub><msub><mo>‖</mo><mn>2</mn></msub></mrow></mfrac></math></div><div><span>ДООБУЧЕНИЕ ДЛЯ ПОИСКА</span><math><msub><mi>ℒ</mi><mi>i</mi></msub><mo>=</mo><mo>−</mo><mi>log</mi><mfrac><msup><mi>e</mi><msub><mi>s</mi><mrow><mi>i</mi><mi>i</mi></mrow></msub></msup><mrow><munder><mo>∑</mo><mi>j</mi></munder><msup><mi>e</mi><msub><mi>s</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub></msup></mrow></mfrac></math></div><div class="pipe-loss-caption">Верная пара ↑<br>Остальные кандидаты ↓</div></div>`;
  // Use native MathML everywhere, including formulas inside the SVG stages.
  const sub=(a,b)=>`<msub><mi>${a}</mi><mi>${b}</mi></msub>`;
  const expr=[`<mi>X</mi><mo>∈</mo><msup><mi mathvariant="double-struck">R</mi><mrow><mi>C</mi><mo>×</mo><mi>T</mi></mrow></msup>`,`<mi>U</mi><mo>=</mo>${sub('P','d')}<mo>(</mo><mi>X</mi><mo>)</mo><mo>+</mo>${sub('E','pos')}`,`<mi>H</mi><mo>=</mo>${sub('E','θ')}<mo>(</mo><mi>U</mi><mo>)</mo>`,`<mi>q</mi><mo>=</mo>${sub('g','φ')}<mo>(</mo><mi>H</mi><mo>)</mo>`,`<msub><mtext>TopK</mtext><mi>j</mi></msub><mspace width=".3em"/>${sub('s','j')}`,`${sub('v','j')}<mo>=</mo><mtext>Scale</mtext><mo>(</mo><mtext>DINOv2-L</mtext><mo>(</mo>${sub('I','j')}<mo>)</mo><mo>)</mo>`];
  [...root.querySelectorAll('svg .pipe-formula')].forEach((n,i)=>{const f=document.createElementNS('http://www.w3.org/2000/svg','foreignObject');f.setAttribute('x',n.getAttribute('x'));f.setAttribute('y',Number(n.getAttribute('y'))-35);f.setAttribute('width',i===5?'410':'255');f.setAttribute('height','65');f.innerHTML=`<div xmlns="http://www.w3.org/1999/xhtml" class="pipe-inline-math"><math>${expr[i]}</math></div>`;n.replaceWith(f);});
  const stages=[...root.querySelectorAll('.pipe-step')],pulses=[...root.querySelectorAll('.pipe-pulses circle')],cand=[...root.querySelectorAll('.pipe-candidate')],tk=[...root.querySelectorAll('.pipe-token')],catalogRail=root.querySelector('.pipe-rail.second'),catalogLength=catalogRail.getTotalLength();
  catalogRail.style.strokeDasharray=String(catalogLength);catalogRail.style.strokeDashoffset=String(catalogLength);catalogRail.style.opacity='0';
  return {plots:[],duration:6.5,update(t){
    t=Math.min(t,6.5);
    const phase=Math.min(4,Math.floor(Math.max(0,t-.3)/1.0));root.dataset.phase=String(phase);
    stages.forEach((g,i)=>{g.classList.toggle('on',i===phase);g.style.opacity=String(Math.max(.18,Math.min(1,(t-i*.45)/.7)));});
    root.querySelector('.pipe-images').style.opacity=String(Math.min(1,Math.max(0,t-1.6)));
    const catalogProgress=Math.max(0,Math.min(1,(t-2.45)/.85)),catalogDraw=catalogProgress*catalogProgress*(3-2*catalogProgress);catalogRail.style.opacity=catalogProgress>0?'1':'0';catalogRail.style.strokeDashoffset=String(catalogLength*(1-catalogDraw));
    root.querySelector('.pipeline-equations').style.opacity=String(Math.min(1,Math.max(0,(t-2.7)/1.2)));
    pulses.forEach((c,i)=>{const p=((t*.15+i/7)%1);c.setAttribute('cx',String(28+p*1052));c.setAttribute('cy','179');c.style.opacity=t>i*.1?'.9':'0';});
    tk.forEach((n,i)=>n.style.opacity=String(.2+.8*(.5+.5*Math.sin(t*2-i*.23))));
    const shift=Math.min(1,Math.max(0,(t-3.4)/.55));cand.forEach((n,i)=>{const from=[1,2,0][i],y=from*49+(i-from)*49*shift;n.setAttribute('transform',`translate(0,${y})`);});
    root.querySelector('.pipe-rank-branches').style.opacity=String(Math.max(0,Math.min(1,(t-3.2)/.3)));
    root.querySelectorAll('.pipe-layer').forEach((n,i)=>n.style.stroke=t>1.5+i*.15?'#73b3ff':'#31577e');
  }};
};
