/* Explanatory schematics of paper mechanisms. Particle geometry is illustrative.
   Numeric retrieval results are the archived NeuralBench means, not simulations. */
window.buildMechanismVariant=async(root,kind)=>{
  const col=['#5aa2ff','#2fd3bb','#a283f2','#f472b6','#fb9a50'];
  const sat=x=>Math.max(0,Math.min(1,x)),S=x=>{x=sat(x);return x*x*(3-2*x);};
  const txt=(x,y,s,cls='md-label',attrs='')=>`<text x="${x}" y="${y}" class="${cls}" ${attrs}>${s}</text>`;
  const path=(d,cls='md-wire',attrs='')=>`<path d="${d}" class="${cls}" ${attrs}/>`;
  const rect=(x,y,w,h,cls='',attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" class="${cls}" ${attrs}/>`;
  const M=(s,cls='')=>`<math display="block" class="${cls}">${s}</math>`;
  const sub=(a,b)=>`<msub><mi>${a}</mi><mi>${b}</mi></msub>`;
  const mathAt=(x,y,w,s)=>`<foreignObject x="${x}" y="${y}" width="${w}" height="58"><div xmlns="http://www.w3.org/1999/xhtml" class="md-inline-math">${M(s)}</div></foreignObject>`;
  const qg=`<mi>q</mi><mo>=</mo>${sub('g','φ')}<mo>(</mo><mi>H</mi><mo>)</mo>`;
  let svg='',equations='',duration=7.2,update;
  if(kind==='tokens'){
    duration=7.8;
    svg=txt(22,28,'Сигналы')+txt(314,28,'Патчи и позиционные признаки')+txt(718,28,'Transformer, UBM large')+txt(1144,28,'Выходные токены');
    ['EEG','MEG','iEEG','fMRI','fNIRS'].forEach((name,k)=>{
      const y=85+k*54;
      svg+=`<g style="--ink:${col[k]}">${txt(22,y+4,name,'md-device')}`;
      svg+=path(Array.from({length:42},(_,i)=>`${i?'L':'M'}${104+i*3.1} ${y+Math.sin(i*.4+k)*7+Math.sin(i*.9)*3}`).join(''),'md-signal');
      svg+=txt(260,y-13,k<3?'CNN':'Linear','md-small')+path(`M246 ${y}H318`);
      for(let j=0;j<7;j++)svg+=`<g class="md-token" data-k="${k}" data-j="${j}">${rect(320+j*24,y-10,15,20,'',`fill="${col[k]}"`)}${rect(320+j*24,y-10,15,4,'md-pos',`fill="#e5f1ff"`)}</g>`;
      svg+=path(`M493 ${y}C558 ${y} 564 73 718 73`,'md-route',`stroke="${col[k]}"`)+`</g>`;
    });
    svg+=txt(316,355,'Время: центр патча','md-position',`data-k="0"`)+txt(316,382,'Положение: 3D-координаты MNI','md-position',`data-k="1"`)+txt(316,409,'Тип датчика и устройство','md-position',`data-k="2"`);
    svg+=mathAt(20,448,270,'<mi>X</mi><mo>∈</mo><msup><mi mathvariant="double-struck">R</mi><mrow><mi>C</mi><mo>×</mo><mi>T</mi></mrow></msup>');
    svg+=mathAt(312,442,360,`${sub('u','i')}<mo>=</mo>${sub('P','d')}<mo>(</mo>${sub('x','i')}<mo>)</mo><mo>+</mo>${sub('e','i')}`);
    svg+=mathAt(312,485,370,`${sub('e','i')}<mo>=</mo>${sub('e','t')}<mo>+</mo>${sub('e','xyz')}<mo>+</mo>${sub('e','s')}<mo>+</mo>${sub('e','d')}`);
    // One pre-norm Llama-style block, repeated 24 times (Table S5).
    svg+=rect(715,62,285,340,'md-layer-frame','fill="#ffffff02" stroke="#5d82b44d"');
    svg+=path('M858 73V103 M858 132V152 M858 208V231 M858 242V262 M858 290V310 M858 347V373 M858 386V410');
    svg+=path('M858 79H731V235H847','md-residual')+path('M858 249H731V379H847','md-residual');
    svg+=`<g class="md-arch-stage" data-i="0">${rect(759,103,198,29,'','fill="#192639"')}${txt(858,123,'RMSNorm','md-block-text','text-anchor="middle"')}</g>`;
    svg+=`<g class="md-arch-stage" data-i="1">${rect(759,152,198,56,'','fill="#122e44"')}${txt(858,174,'Двунаправленное внимание','md-block-text','text-anchor="middle"')}`;
    for(let i=0;i<16;i++)svg+=rect(777+i%8*21,184+Math.floor(i/8)*10,13,5,'md-attn-head',`fill="${col[i%5]}" data-i="${i}"`);
    svg+=`</g><circle class="md-add" cx="858" cy="236" r="10"/>${txt(858,241,'+','md-block-text','text-anchor="middle"')}`;
    svg+=`<g class="md-arch-stage" data-i="2">${rect(759,262,198,28,'','fill="#192639"')}${txt(858,282,'RMSNorm','md-block-text','text-anchor="middle"')}</g>`;
    svg+=`<g class="md-arch-stage" data-i="3">${rect(759,310,198,37,'','fill="#193334"')}${txt(858,334,'SwiGLU','md-block-text','text-anchor="middle"')}</g>`;
    svg+=`<circle class="md-add" cx="858" cy="379" r="10"/>${txt(858,384,'+','md-block-text','text-anchor="middle"')}`;
    svg+=txt(1027,180,'×24','md-device','fill="#9ec7ff"')+txt(1026,211,'слоя','md-small')+txt(1026,251,'16 голов','md-small');
    svg+=`<text class="md-layer-counter" x="1026" y="300">1 / 24</text>`;
    svg+=`<g class="md-registers">${Array.from({length:4},(_,i)=>rect(641+i*13,397,8,14,'','fill="#b1bdd4"')).join('')}${txt(640,437,'4 регистра','md-small')}${path('M665 397V47H858V73')}</g>`;
    svg+=mathAt(694,442,425,`${sub('Z','ℓ')}<mo>=</mo>${sub('H','ℓ')}<mo>+</mo><mtext>Attn</mtext><mo>(</mo><mtext>Norm</mtext><mo>(</mo>${sub('H','ℓ')}<mo>)</mo><mo>)</mo>`);
    svg+=mathAt(694,485,435,`${sub('H','ℓ+1')}<mo>=</mo>${sub('Z','ℓ')}<mo>+</mo><mtext>SwiGLU</mtext><mo>(</mo><mtext>Norm</mtext><mo>(</mo>${sub('Z','ℓ')}<mo>)</mo><mo>)</mo>`);
    svg+=path('M858 410H1109V150H1140');
    svg+=`<g class="md-output">`;
    for(let i=0;i<96;i++)svg+=rect(1155+i%12*10,95+Math.floor(i/12)*18,6,10,'md-h-value',`data-i="${i}" fill="${col[i%5]}"`);
    svg+=path('M1140 95H1134V231H1140')+txt(1115,169,'N','md-small')+txt(1210,267,'1024 признака','md-small','text-anchor="middle"');
    for(let i=0;i<48;i++)svg+=rect(1155+i%12*10,302+Math.floor(i/12)*18,6,10,'md-r-value','fill="#8d9cb4"');
    svg+=txt(1210,402,'4 регистра','md-small','text-anchor="middle"')+`</g>`;
    svg+=mathAt(1127,448,225,'<mi>H</mi><mo>∈</mo><msup><mi mathvariant="double-struck">R</mi><mrow><mo>(</mo><mi>N</mi><mo>+</mo><mn>4</mn><mo>)</mo><mo>×</mo><mi>d</mi></mrow></msup>')+mathAt(1152,492,180,'<mi>d</mi><mo>=</mo><mn>1024</mn>');
    svg+=`<g class="md-packets">${Array.from({length:35},(_,i)=>rect(0,0,8,11,'',`fill="${col[i%5]}"`)).join('')}</g>`;
    update=t=>{
      root.querySelectorAll('.md-token').forEach((n,i)=>{const a=S((t-.15-i*.012)/.35);n.style.opacity=a;n.setAttribute('transform',`translate(${-35*(1-a)},0)`);n.querySelector('.md-pos').style.opacity=S((t-.65-i%7*.04)/.25);});
      root.querySelectorAll('.md-position').forEach((n,i)=>n.style.opacity=S((t-.65-i*.2)/.25));
      const routes=[...root.querySelectorAll('.md-route')];routes.forEach((p,k)=>{const l=p.getTotalLength();p.style.strokeDasharray=l;p.style.strokeDashoffset=l*(1-S((t-1.0-k*.05)/.7));});
      root.querySelectorAll('.md-packets rect').forEach((n,i)=>{const z=sat((t-1.05-Math.floor(i/5)*.045-i%5*.03)/.85),p=routes[i%5].getPointAtLength(z*routes[i%5].getTotalLength());n.setAttribute('transform',`translate(${p.x-4},${p.y-5})`);n.style.opacity=Math.sin(Math.PI*z);});
      root.querySelector('.md-registers').style.opacity=S((t-1.45)/.3);
      const pass=sat((t-2.0)/2.6),layer=Math.min(24,1+Math.floor(pass*24));root.querySelector('.md-layer-counter').textContent=layer+' / 24';
      root.querySelectorAll('.md-arch-stage').forEach((n,k)=>{const z=S((t-1.9-k*.14)/.25);n.style.opacity=.15+.85*z;n.classList.toggle('on',t>=2&&t<4.6&&Math.floor((t-2)*12)%4===k);});
      root.querySelectorAll('.md-attn-head').forEach((n,i)=>n.style.opacity=.3+.7*S((t-2.1-i*.012)/.2));
      root.querySelectorAll('.md-h-value').forEach((n,i)=>n.style.opacity=S((t-4.1-i*.006)/.35));
      root.querySelectorAll('.md-r-value').forEach((n,i)=>n.style.opacity=S((t-4.55-i*.004)/.3));
      root.querySelector('.md-output').style.opacity=.1+.9*S((t-4.1)/.4);
    };
  }else if(kind==='masked'){
    duration=8.4;
    const visible=new Set(Array.from({length:16},(_,i)=>(i*17+3)%64));
    svg=txt(24,28,'Маскирование')+txt(415,28,'Энкодер')+txt(695,28,'Декодер')+txt(1030,28,'Цели восстановления');
    for(let i=0;i<64;i++){
      const x=28+i%8*27,y=84+Math.floor(i/8)*27;
      svg+=`<g class="md-patch" data-visible="${visible.has(i)}" data-i="${i}">${rect(x,y,18,18,'md-patch-tile')}${path(`M${x+2} ${y+10}l3 -4 3 8 3 -6 3 2`,'md-tile-wave')}</g>`;
    }
    svg+=txt(28,337,'75% скрыто','md-mask-caption')+path('M260 185H406');
    svg+=`<g class="md-visible-copies">${[...visible].map((idx,i)=>rect(0,0,11,15,'',`fill="#5aa2ff" data-i="${idx}" data-order="${i}"`)).join('')}</g>`;
    svg+=`<g class="md-encoder-tokens">${Array.from({length:16},(_,i)=>rect(426+i%4*18,139+Math.floor(i/4)*24,10,16,'',`fill="#5aa2ff"`)).join('')}</g>`;
    svg+=path('M502 185H685');
    svg+=`<g class="md-hidden-copies">${Array.from({length:28},()=>rect(0,0,5,7,'',`fill="#b1cfff"`)).join('')}</g>`;
    for(let k=0;k<4;k++)svg+=rect(704+k*23,110,12,151,'md-decoder',`data-k="${k}" fill="${col[k]}"`);
    svg+=txt(705,301,'4 слоя','md-small')+path('M805 185C900 185 930 126 1010 126','md-branch')+path('M805 185C900 185 930 296 1010 296','md-branch');
    svg+=`<g class="md-signal-target">`+txt(1035,72,'Коды сигнала','md-caption');
    for(let i=0;i<64;i++)svg+=rect(1036+i%8*15,95+Math.floor(i/8)*14,9,8,'md-target-code',`data-i="${i}" fill="#5aa2ff"`);
    svg+=`</g><g class="md-stim-target">`+txt(1035,278,'Признаки стимула','md-caption');
    for(let j=0;j<3;j++)for(let i=0;i<12;i++)svg+=rect(1037+i*10,299+j*25,5,12,'md-feature',`data-i="${i}" data-j="${j}" fill="${[col[1],col[3],col[2]][j]}"`);
    svg+=txt(1035,399,'DINOv2 / w2v-BERT / Llama','md-small')+`</g>`;
    svg+=mathAt(24,414,270,'<mo>|</mo><mi>V</mi><mo>|</mo><mo>=</mo><mn>0.25</mn><mi>N</mi>');
    svg+=mathAt(375,359,280,`<mi>H</mi><mo>=</mo>${sub('E','θ')}<mo>(</mo>${sub('U','V')}<mo>)</mo>`);
    svg+=mathAt(690,393,280,`<mover><mi>Y</mi><mo>^</mo></mover><mo>=</mo>${sub('D','ψ')}<mo>(</mo><mi>H</mi><mo>)</mo>`);
    svg+=mathAt(1005,212,345,`${sub('ℒ','VQ')}<mo>=</mo><mo>−</mo><mi>log</mi>${sub('p','θ')}<mo>(</mo><mi>c</mi><mo>|</mo><mi>H</mi><mo>)</mo>`);
    svg+=mathAt(1005,426,345,`${sub('ℒ','MSE')}<mo>=</mo><mo>‖</mo><mover><mi>y</mi><mo>^</mo></mover><mo>−</mo><mi>y</mi><msubsup><mo>‖</mo><mn>2</mn><mn>2</mn></msubsup>`);
    update=t=>{
      root.querySelectorAll('.md-patch').forEach((n,i)=>{const keep=n.dataset.visible==='true',hide=S((t-.35-i*.004)/.3);n.querySelector('rect').style.fill=keep?'#5aa2ff':`rgba(79,142,213,${.8*(1-hide)+.035})`;n.querySelector('rect').style.stroke=keep?'#6daeff':'#36506d';n.querySelector('path').style.opacity=keep?.7:1-hide;});
      root.querySelectorAll('.md-visible-copies rect').forEach((n,i)=>{const idx=+n.dataset.i,z=S((t-.85-i*.025)/.85),x0=28+idx%8*27,y0=84+Math.floor(idx/8)*27,x1=426+i%4*18,y1=139+Math.floor(i/4)*24;n.setAttribute('transform',`translate(${x0+(x1-x0)*z},${y0+(y1-y0)*z})`);n.style.opacity=z>0&&z<1?'1':'0';});
      root.querySelector('.md-encoder-tokens').style.opacity=S((t-1.1)/.5);
      root.querySelectorAll('.md-hidden-copies rect').forEach((n,i)=>{const z=sat((t-1.65-i*.022)/.8);n.setAttribute('transform',`translate(${504+z*181},${185+Math.sin(i*2.4)*12*Math.sin(Math.PI*z)})`);n.style.opacity=Math.sin(Math.PI*z);});
      root.querySelectorAll('.md-decoder').forEach((n,k)=>{const a=S((t-2.25-k*.14)/.25);n.style.opacity=.12+.88*a;n.setAttribute('transform',`translate(0,${(1-a)*12})`);});
      root.querySelectorAll('.md-target-code').forEach((n,i)=>{n.style.opacity=.08+.92*S((t-3.0-i*.012)/.28);n.setAttribute('transform',`translate(${(1-S((t-3.0-i*.012)/.28))*-22},0)`);});
      root.querySelectorAll('.md-feature').forEach((n,i)=>{const p=S((t-3.65-i*.012)/.3);n.style.opacity=.08+.92*p;n.setAttribute('height',String(4+(i*7%13)*p));});
      root.querySelector('.md-signal-target').style.opacity=.3+.7*S((t-2.8)/.3);root.querySelector('.md-stim-target').style.opacity=.3+.7*S((t-3.4)/.3);
      root.querySelectorAll('.md-branch').forEach((p,i)=>{const l=p.getTotalLength();p.style.strokeDasharray=l;p.style.strokeDashoffset=l*(1-S((t-2.6-i*.3)/.55));});
    };
  }else{
    duration=8.0;
    const rows=['LP','Attentive probe','LoRA','Полная настройка'],scores=['0,5649','0,7045','0,7498','0,7552'];
    svg=txt(22,28,'Энкодер')+txt(330,28,'Обучаемая голова')+txt(1085,28,'EEG image AUC');
    rows.forEach((name,k)=>{
      const y=80+k*84;
      svg+=`<g class="md-adapt-row" data-k="${k}">${txt(22,y-12,name,'md-caption')}`;
      for(let i=0;i<32;i++)svg+=rect(24+i%8*11,y+Math.floor(i/8)*10,6,6,'md-weight',`data-i="${i}" data-k="${k}" fill="${k===3?'#2fd3bb':'#7289a7'}"`);
      svg+=txt(131,y+22,k===3?'Все веса':'Заморожен','md-small')+path(`M230 ${y+15}H325`);
      for(let i=0;i<24;i++)svg+=`<circle class="md-read-token" data-i="${i}" data-k="${k}" cx="${340+i%8*10}" cy="${y+Math.floor(i/8)*12}" r="2" fill="#8bbcff"/>`;
      svg+=path(`M430 ${y+15}H525`)+txt(548,y+22,k===0?'Усреднение':k===2?'Probe + адаптеры':'Внимание к токенам','md-caption');
      if(k===1||k===3)for(let i=0;i<6;i++)svg+=path(`M476 ${y+15}L${340+i*12} ${y+(i%3)*12}`,'md-query-line',`data-k="${k}" data-i="${i}"`);
      if(k===2){
        for(let i=0;i<8;i++){svg+=rect(767+i*5,y-2,3,33,'md-adapter','fill="#2fd3bb"');svg+=rect(823,y-2+i*5,33,3,'md-adapter','fill="#2fd3bb"');}
        svg+=txt(770,y+56,'A','md-small')+txt(836,y+56,'B','md-small');
      }
      svg+=path(`M890 ${y+15}H1060`)+txt(1093,y+28,scores[k],'md-score')+`</g>`;
    });
    svg+=`<g class="md-adapt-packets">${Array.from({length:32},(_,i)=>`<circle r="3" fill="${i%2?'#2fd3bb':'#a9cfff'}"/>`).join('')}</g>`;
    svg+=mathAt(323,426,275,qg)+mathAt(730,426,400,`<msup><mi>W</mi><mo>′</mo></msup><mo>=</mo><mi>W</mi><mo>+</mo><mfrac><mi>α</mi><mi>r</mi></mfrac><mi>B</mi><mi>A</mi>`);
    update=t=>{
      const stage=Math.min(3,Math.floor(t/1.6));
      root.querySelectorAll('.md-adapt-row').forEach((n,k)=>{n.style.opacity=t>=6.5||k===stage?1:.45;n.classList.toggle('on',k===stage);});
      root.querySelectorAll('.md-read-token').forEach((n,i)=>{const k=+n.dataset.k,j=+n.dataset.i,z=S((t-k*1.6-.15)/.55),x=340+j%8*10,y=80+k*84+Math.floor(j/8)*12;if(k===0){n.setAttribute('cx',String(x+(385-x)*z));n.setAttribute('cy',String(y+(95-y)*z));}else n.style.opacity=.25+.75*(.5+.5*Math.sin(j*1.7))*z;});
      root.querySelectorAll('.md-query-line').forEach((n,i)=>{const k=+n.dataset.k;n.style.opacity=.15+.75*S((t-k*1.6-.25-i%6*.025)/.35);});
      root.querySelectorAll('.md-adapter').forEach((n,i)=>{const z=S((t-3.3-i*.016)/.45);n.style.opacity=.1+.9*z;n.setAttribute('transform',`translate(0,${8*(1-z)})`);});
      root.querySelectorAll('.md-weight[data-k="3"]').forEach((n,i)=>{const z=S((t-4.9-i*.01)/.3);n.style.opacity=.18+.82*z;});
      root.querySelectorAll('.md-adapt-packets circle').forEach((n,i)=>{const k=Math.floor(i/8),z=sat((t-k*1.6-i%8*.045)/1.15);n.setAttribute('cx',String(232+z*827));n.setAttribute('cy',String(95+k*84));n.style.opacity=Math.sin(Math.PI*z);});
    };
  }
  root.innerHTML=`<div class="mechanism-space"><svg viewBox="0 0 1360 550" role="img" aria-label="Схема механизма статьи">${svg}</svg></div>`;
  return {plots:[],duration,update(t){t=Math.min(t,duration);root.dataset.finished=String(t>=duration);root.dataset.phase=String(Math.min(3,Math.floor(t/duration*4)));update(t);}};
};
