/* Three optional explanations of mechanisms described in UBM §§2/A.4 and
 * NeuralBench adaptation configs. Geometry is schematic; all numeric results
 * are measured values. No generated embedding coordinates are presented as data. */
window.buildMechanismVariant=async(root,kind)=>{
  const C=['#5aa2ff','#2fd3bb','#a283f2','#f472b6','#fb9a50'];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x);};
  const text=(x,y,s,cls='m-label',extra='')=>`<text x="${x}" y="${y}" class="${cls}" ${extra}>${s}</text>`;
  const path=(d,cls='m-rail',extra='')=>`<path d="${d}" class="${cls}" ${extra}/>`;
  const dots=(x,y,n,col,cls='m-dot')=>Array.from({length:n},(_,i)=>`<circle class="${cls}" cx="${x+i%8*9}" cy="${y+Math.floor(i/8)*10}" r="2" fill="${col}"/>`).join('');
  const M=s=>`<math>${s}</math>`;
  const sub=(a,b)=>`<msub><mi>${a}</mi><mi>${b}</mi></msub>`;
  let svg='',facts='',duration=21,labels=[];
  if(kind==='tokens'){
    svg=text(20,25,'УСТРОЙСТВА')+text(355,25,'ПРОСТРАНСТВО + ВРЕМЯ')+text(755,25,'ОБЩИЙ TRANSFORMER')+text(1165,25,'ПРИЗНАКИ');
    ['EEG','MEG','iEEG','fMRI','fNIRS'].forEach((name,k)=>{
      const y=82+k*67,col=C[k];
      svg+=`<g class="m-input" data-k="${k}" style="--ink:${col}">${text(20,y+4,name,'m-device')}`;
      svg+=path(Array.from({length:60},(_,i)=>`${i?'L':'M'}${95+i*2.7} ${y+Math.sin(i*.35+k)*8+Math.sin(i*.74)*3}`).join(''),'m-wave');
      svg+=path(`M265 ${y}H340 Q370 ${y} 390 ${y}`,'m-flow')+text(275,y-15,k<3?'CNN':'LINEAR','m-tiny');
      for(let j=0;j<7;j++)svg+=`<rect class="m-token" data-k="${k}" x="${390+j*23}" y="${y-10}" width="15" height="20" rx="2" fill="${col}"/>`;
      svg+=path(`M565 ${y} C650 ${y} 680 216 766 216`,'m-route',`data-k="${k}" stroke="${col}"`)+`</g>`;
    });
    svg+=`<g class="m-encoder">`;
    for(let i=0;i<180;i++){
      const a=i*2.399963,r=94*Math.sqrt(i/180),x=879+Math.cos(a)*r,y=216+Math.sin(a)*r*.85;
      svg+=`<circle class="m-node" cx="${x}" cy="${y}" r="${i%13?1.6:2.7}" fill="${C[i%5]}"/>`;
      if(i%4===0)svg+=path(`M${x} ${y}L${879+Math.cos(a+.6)*r} ${216+Math.sin(a+.6)*r*.85}`,'m-edge');
    }
    svg+=`</g>`+text(879,344,'Контекстные представления','m-caption','text-anchor="middle"')+path('M990 216H1140','m-flow');
    svg+=dots(1173,178,64,'#b7d6ff')+text(1170,290,'Выход H','m-caption');
    ['Время','3D-позиция','Тип датчика','Устройство'].forEach((s,i)=>svg+=text(385+i*69,400,s,'m-embedding',`data-k="${i}" text-anchor="middle"`));
    svg+=`<g class="m-particles">${Array.from({length:45},(_,i)=>`<circle r="${i%5?2:3}" fill="${C[i%5]}"/>`).join('')}</g>`;
    facts=`<div class="mechanism-equation">${M(`<mi>U</mi><mo>=</mo>${sub('P','d')}<mo>(</mo><mi>X</mi><mo>)</mo><mo>+</mo>${sub('E','time')}<mo>+</mo>${sub('E','3D')}<mo>+</mo>${sub('E','sensor')}<mo>+</mo>${sub('E','device')}`)}</div><div class="mechanism-equation">${M(`<mi>H</mi><mo>=</mo>${sub('E','θ')}<mo>(</mo><mi>U</mi><mo>)</mo>`)}</div>`;
    labels=['Патчи сигнала','Позиционные признаки','Общее внимание','Представления H'];
  }else if(kind==='masked'){
    duration=23;
    svg=text(20,25,'01 / МАСКИРОВАНИЕ')+text(440,25,'02 / ЭНКОДЕР')+text(755,25,'03 / ДЕКОДЕР')+text(1090,25,'04 / ЦЕЛИ');
    for(let i=0;i<64;i++){
      const visible=i%4===0;
      svg+=`<rect class="m-patch ${visible?'visible':'masked'}" data-i="${i}" x="${25+i%8*29}" y="${86+Math.floor(i/8)*29}" width="19" height="19" rx="2"/>`;
    }
    svg+=text(25,356,'16 видимых / 48 скрытых','m-caption')+path('M280 195H435','m-flow');
    svg+=`<g class="m-mask-encoder">${dots(464,138,16,C[0])}</g>`+text(445,272,'Энкодер','m-caption')+text(445,300,'25% токенов','m-caption')+path('M555 195H730','m-flow');
    for(let k=0;k<4;k++)svg+=`<g class="m-decoder-layer" data-k="${k}"><rect x="${743+k*25}" y="115" width="13" height="160" rx="3" fill="${C[k]}" opacity=".55"/></g>`;
    svg+=text(743,315,'4 слоя','m-caption')+path('M862 195C950 195 970 125 1070 125','m-branch')+path('M862 195C950 195 970 288 1070 288','m-branch');
    svg+=`<g class="m-target" data-k="0">${text(1090,95,'НЕЙРОСИГНАЛ','m-caption')}${dots(1090,120,56,C[0])}${text(1090,211,'VQ-коды / MSE','m-caption')}</g>`;
    svg+=`<g class="m-target" data-k="1">${text(1090,265,'СТИМУЛ','m-caption')}${dots(1090,288,48,C[1])}${text(1090,370,'DINOv2, w2v-BERT, Llama','m-caption')}</g>`;
    svg+=`<g class="m-particles">${Array.from({length:28},()=>'<circle r="2.3" fill="#a6cfff"/>').join('')}</g>`;
    facts=`<div class="mechanism-equation">${M(`${sub('ℒ','VQ')}<mo>=</mo><mo>−</mo><mi>log</mi><mi>p</mi><mo>(</mo><mi>c</mi><mo>|</mo><mi>H</mi><mo>)</mo>`)}</div><div class="mechanism-equation">${M(`${sub('ℒ','MSE')}<mo>=</mo><mo>‖</mo><mover><mi>y</mi><mo>^</mo></mover><mo>−</mo><mi>y</mi><msup><mo>‖</mo><mn>2</mn></msup>`)}</div><div class="mechanism-ablation"><b>112 / 132</b><small>Выигрыш от предобучения</small><b>77 / 132</b><small>Выигрыш от стимулов</small></div>`;
    labels=['Скрытые фрагменты','Видимые токены','Сигнал и стимул','Восстановленные цели'];
  }else{
    duration=20;
    svg=text(20,25,'ОДИН ПРЕДОБУЧЕННЫЙ ЭНКОДЕР')+text(1065,25,'EEG IMAGE, AUC');
    const routeLabels=['LP, mean + linear','AP, attentive probe','LoRA, rank 8','AP-FT, все веса'],vals=['0,5649','0,7045','0,7498','0,7552'];
    for(let k=0;k<4;k++){
      const y=86+k*83;
      svg+=`<g class="m-strategy" data-k="${k}">${text(20,y-15,routeLabels[k],'m-caption')}`;
      svg+=`<g class="m-weight-grid ${k===3?'trainable':'frozen'}">`;
      for(let i=0;i<32;i++)svg+=`<rect x="${24+i%8*10}" y="${y+Math.floor(i/8)*10}" width="6" height="6" rx="1"/>`;
      svg+=`</g>`+path(`M126 ${y+16}H365`,'m-flow')+text(160,y+9,k===3?'Eθ, настройка':'Eθ, заморожен','m-caption');
      svg+=`<g class="m-probe" transform="translate(390 ${y-4})">${dots(0,0,k?40:8,k?'#2fd3bb':'#5aa2ff')}</g>`;
      svg+=text(500,y+22,k===0?'Среднее токенов':k===2?'Обучаемая поправка BA':'Взвешивание токенов','m-caption');
      if(k===2){
        for(let a=0;a<8;a++)svg+=`<rect class="m-lora-cell" x="${735+a*6}" y="${y-1}" width="3" height="32" fill="#2fd3bb"/>`;
        svg+=text(790,y+22,'r = 8','m-caption');
      }
      svg+=path(`M830 ${y+16}H1050`,'m-flow')+text(1090,y+29,vals[k],'m-score')+`</g>`;
    }
    svg+=`<g class="m-particles">${Array.from({length:32},(_,i)=>`<circle r="2.5" fill="${i%2?'#2fd3bb':'#a7caff'}"/>`).join('')}</g>`;
    facts=`<div class="mechanism-equation">${M(`<mi>q</mi><mo>=</mo>${sub('g','φ')}<mo>(</mo><mi>H</mi><mo>)</mo>`)}</div><div class="mechanism-equation">${M(`<msup><mi>W</mi><mo>′</mo></msup><mo>=</mo><mi>W</mi><mo>+</mo><mi>B</mi><mi>A</mi><mspace width="1em"/><mtext>rank</mtext><mo>(</mo><mi>B</mi><mi>A</mi><mo>)</mo><mo>≤</mo><mn>8</mn>`)}</div><div class="mechanism-ablation"><b>Δ AUC 0,0054</b><small>LoRA к полной настройке</small></div>`;
    labels=['Среднее токенов','Attentive probe','Адаптеры LoRA','Все веса энкодера'];
  }
  root.innerHTML=`<div class="mechanism-space"><svg viewBox="0 0 1360 425" role="img" aria-label="Схематическая анимация механизма из статьи">${svg}</svg></div><div class="mechanism-facts">${facts}</div>`;
  const particles=[...root.querySelectorAll('.m-particles circle')];
  const routes=[...root.querySelectorAll('.m-route')];
  return {plots:[],duration,update(t){
    const cycle=Math.min(t,duration),p=Math.min(.99999,cycle/duration);
    root.dataset.phase=String(Math.floor(p*4));root.dataset.finished=String(t>=duration);
    if(kind==='tokens'){
      const stage=Math.floor(p*4);
      root.querySelectorAll('.m-input').forEach((n,k)=>n.style.opacity=String(.5+.5*ease((cycle-k*.8)/2)));
      root.querySelectorAll('.m-token').forEach((n,i)=>{n.style.opacity=String(.25+.75*ease((cycle-2-i*.025)/2));n.setAttribute('transform',`translate(${(1-ease((cycle-1-i*.03)/2))*-35},0)`);});
      root.querySelectorAll('.m-embedding').forEach((n,k)=>{n.style.opacity=String(ease((cycle-4-k*.8)/1));n.style.fill=cycle>=4+k*.8?'#dce8f8':'#627996';});
      routes.forEach((n,k)=>{const l=n.getTotalLength();n.style.strokeDasharray=l;n.style.strokeDashoffset=l*(1-ease((cycle-4-k*.4)/5));});
      root.querySelector('.m-encoder').setAttribute('transform',`rotate(${Math.sin(cycle*.16)*4} 879 216)`);
      particles.forEach((n,i)=>{
        const k=i%5,z=clamp((cycle-6-Math.floor(i/5)*.24-k*.1)/5);
        const route=routes[k],q=route.getPointAtLength(z*route.getTotalLength());
        n.setAttribute('cx',q.x);n.setAttribute('cy',q.y);n.style.opacity=String(Math.sin(Math.PI*z));
      });
    }else if(kind==='masked'){
      root.querySelectorAll('.m-patch').forEach((n,i)=>{
        const vis=i%4===0,reconstruct=ease((cycle-13-i*.035)/4);
        n.style.fill=vis?'#5aa2ff':`rgba(47,211,187,${.04+.72*reconstruct})`;
        n.style.stroke=vis?'#8bbdff':'#47627c';n.style.opacity=vis?'1':String(.35+.65*reconstruct);
      });
      root.querySelectorAll('.m-decoder-layer').forEach((n,k)=>n.style.opacity=String(.2+.8*ease((cycle-7-k*.7)/1.5)));
      root.querySelectorAll('.m-target').forEach((n,k)=>n.style.opacity=String(.25+.75*ease((cycle-10-k*2)/3)));
      particles.forEach((n,i)=>{const z=clamp((cycle-3-i*.1)/10);n.setAttribute('cx',280+z*780);n.setAttribute('cy',195+(z>.75?(i%2?1:-1)*ease((z-.75)/.25)*80:0));n.style.opacity=String(Math.sin(Math.PI*z));});
    }else{
      const stage=Math.floor(p*4);
      root.querySelectorAll('.m-strategy').forEach((n,k)=>{n.classList.toggle('on',stage===k);n.style.opacity=String(t>=duration?1:k===stage?1:.4);});
      root.querySelectorAll('.m-lora-cell').forEach((n,i)=>n.style.opacity=String(.2+.8*ease((cycle-10-i*.12)/2)));
      particles.forEach((n,i)=>{const k=Math.floor(i/8),z=clamp((cycle-k*5-i%8*.14)/3.3);n.setAttribute('cx',127+z*922);n.setAttribute('cy',102+k*83);n.style.opacity=String(Math.sin(Math.PI*z)*.85);});
    }
  }};
};
