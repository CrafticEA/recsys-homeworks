/* UBM v3. Paper §2, §A.4, Table S5; adaptation §A.1.7.
 * Coordinates, signals, weight colours and attention links are schematic.
 * Retrieval AUC values come from the archived NeuralBench data, not this animation.
 */
(() => {
  const sat=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=sat(x);return x*x*(3-2*x);};
  const ns='http://www.w3.org/2000/svg',C=['#5aa2ff','#2fd3bb','#a283f2','#f472b6','#fb9a50'];
  const sub=(a,b)=>`<msub><mi>${a}</mi><mtext>${b}</mtext></msub>`;
  const tx=(x,y,s,cls='v3-text',extra='')=>`<text x="${x}" y="${y}" class="${cls}" ${extra}>${s}</text>`;
  const rc=(x,y,w,h,cls='',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" class="${cls}" ${extra}/>`;
  const wire=(d,cls='v3-wire',extra='')=>`<path d="${d}" class="${cls}" ${extra}/>`;
  const math=(x,y,w,body,extra='')=>`<foreignObject x="${x}" y="${y}" width="${w}" height="62" ${extra}><div xmlns="http://www.w3.org/1999/xhtml" class="v3-math"><math display="block">${body}</math></div></foreignObject>`;
  const asset=p=>typeof ASSETS!=='undefined'?(ASSETS[p]||p):p;
  const wave=(x,y,w,h,k=0,n=120,start=0,end=n-1)=>Array.from({length:n},(_,i)=>{const a=start+(end-start)*i/(n-1);return `${i?'L':'M'}${x+w*i/(n-1)} ${y+h*(Math.sin(a*.32+k)*.55+Math.sin(a*.79+k*.3)*.25+Math.cos(a*.13)*.2)}`;}).join('');
  function drawPath(p,progress){const l=p.getTotalLength();p.style.strokeDasharray=`${l} ${l}`;p.style.strokeDashoffset=String(l*(1-sat(progress)));}
  function moveAlong(n,p,z){const q=p.getPointAtLength(sat(z)*p.getTotalLength());n.setAttribute('transform',`translate(${q.x},${q.y})`);n.style.opacity=z>0&&z<1?'1':'0';}
  const flowDefs=id=>`<defs><marker id="${id}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8" fill="#8ac0ff"/></marker></defs>`;
  const svg=(body,label)=>`<div class="v3-space"><svg viewBox="0 0 1360 610" role="img" aria-label="${label}">${body}</svg></div>`;
  function block(x,y,scale=1,layers=24,title='UBM large'){
    let s=rc(0,0,215,390,'v3-block-frame')+tx(107,25,title,'v3-small','text-anchor="middle"');
    s+=wire('M107 38V62 M107 90V121 M107 181V212 M107 234V253 M107 281V307 M107 340V361');
    s+=wire('M107 44H12V223H96 M107 242H12V371H96','v3-residual');
    s+=`<g class="v3-op" data-op="0">${rc(34,62,146,28,'v3-norm')}${tx(107,81,'RMSNorm','v3-block-label','text-anchor="middle"')}</g>`;
    s+=`<g class="v3-op" data-op="1">${rc(34,121,146,60,'v3-attention')}${tx(107,141,'Внимание','v3-block-label','text-anchor="middle"')}${tx(107,158,'16 голов','v3-small','text-anchor="middle"')}`;
    for(let i=0;i<16;i++)s+=rc(48+i%8*15,166+Math.floor(i/8)*6,10,3,'v3-head',`fill="${C[i%5]}"`);
    s+='</g>';
    for(const yy of [223,371])s+=`<circle class="v3-plus" cx="107" cy="${yy}" r="10"/>${tx(107,yy+5,'+','v3-block-label','text-anchor="middle"')}`;
    s+=`<g class="v3-op" data-op="2">${rc(34,253,146,28,'v3-norm')}${tx(107,272,'RMSNorm','v3-block-label','text-anchor="middle"')}</g>`;
    s+=`<g class="v3-op" data-op="3">${rc(34,307,146,33,'v3-gate')}${tx(107,329,'SwiGLU','v3-block-label','text-anchor="middle"')}</g>`;
    for(let i=0;i<layers;i++)s+=rc(202,60+i*304.8/layers,5,layers===4?66:8,'v3-layer-tick',`data-i="${i}"`);
    s+=`<text x="107" y="414" text-anchor="middle" class="v3-counter">1/${layers} слоя</text>`;
    return `<g class="v3-transformer ${layers===4?'v3-decoder-transformer':'v3-encoder-transformer'}" data-layers="${layers}" transform="translate(${x},${y}) scale(${scale})">${s}</g>`;
  }
  function animateBlock(root,t,start=6.2,selector='.v3-encoder-transformer',span=2.1){
    root.querySelectorAll(selector).forEach(b=>{
      const max=+b.dataset.layers,p=sat((t-start)/span),layer=Math.min(max,1+Math.floor(p*max));
      b.querySelector('.v3-counter').textContent=layer+'/'+max+' слоя';
      b.querySelectorAll('.v3-layer-tick').forEach(n=>n.classList.toggle('done',+n.dataset.i<layer));
      b.querySelectorAll('.v3-op').forEach(n=>{n.style.opacity=.28+.72*ease((t-start-+n.dataset.op*.1)/.25);n.classList.toggle('working',t>=start&&t<start+span&&Math.floor((t-start)*12)%4===+n.dataset.op);});
    });
  }
  window.buildEncoderV3=async root=>{
    let s=flowDefs('v3-encoder-arrow');
    s+=tx(20,77,'EEG, 8 секунд','v3-label')+tx(283,77,'Токенизатор','v3-label')+tx(535,77,'Позиционные признаки','v3-label')+tx(968,77,'Общий Transformer','v3-label')+tx(1200,77,'Выход','v3-label');
    s+=`<g class="v3-recording">${rc(18,96,212,220,'v3-window')}`;
    for(let i=0;i<=16;i++)s+=wire(`M${24+i*12.5} 100V310`,'v3-gridline');
    for(let k=0;k<8;k++)s+=wire(wave(24,114+k*25,200,7,k,256),'v3-signal');
    s+=rc(74,180,12.5,23,'v3-selected-patch')+tx(20,343,'64 канала, 200 Гц','v3-small')+tx(74,326,'0,5 с','v3-small')+'</g>';
    s+=math(18,368,235,'<mi>X</mi><mo>∈</mo><msup><mi mathvariant="double-struck">R</mi><mrow><mn>64</mn><mo>×</mo><mn>1600</mn></mrow></msup>');
    s+=`<g class="v3-patch-zoom">${rc(280,103,192,42,'v3-window')}${wire(wave(285,124,182,12,3,100,64,80),'v3-signal')}${tx(283,165,'100 отсчётов','v3-small')}</g>`;
    s+=wire('M86 192C160 192 207 124 279 124','v3-patch-route');
    s+=`<g class="v3-convolutions">`;
    for(let k=0;k<4;k++){
      s+=`<g class="v3-conv" data-k="${k}">${rc(286+k*43,195,27,84,'v3-conv-frame')}${tx(299+k*43,187,String([9,7,3,3][k]),'v3-small','text-anchor="middle"')}`;
      for(let j=0;j<8;j++)s+=rc(290+k*43,201+j*9,19,5,'v3-conv-cell',`data-i="${j}"`);
      s+=rc(286+k*43,197,27,18,'v3-kernel',`data-k="${k}"`)+`</g>`;
    }
    s+=tx(283,303,'4 Conv1D','v3-text')+tx(283,328,'GroupNorm + GELU','v3-small')+'</g>';
    s+=wire('M447 237H482','v3-token-route')+`<g class="v3-single-token">`;
    for(let i=0;i<12;i++)s+=rc(483,182+i*10,12,7,'v3-vector-bit',`data-i="${i}"`);
    s+='</g>'+math(277,368,235,`${sub('P','EEG')}<mo>(</mo>${sub('x','i')}<mo>)</mo><mo>∈</mo><msup><mi mathvariant="double-struck">R</mi><mn>1024</mn></msup>`);
    s+=`<g class="v3-positions"><image href="${asset('assets/heads/eeg.webp')}" x="532" y="99" width="105" height="99" preserveAspectRatio="xMidYMid meet"/><circle class="v3-location" cx="589" cy="133" r="5"/>${tx(533,218,'MNI (x, y, z)','v3-small')}`;
    s+=wire(wave(676,131,117,13,1,80),'v3-pos-wave')+wire('M678 160H798','v3-gridline')+wire('M721 155V165','v3-time-mark')+tx(674,193,'t = 2,25 с','v3-small');
    s+=tx(535,251,'Датчик','v3-chip')+tx(745,251,'Устройство','v3-chip');
    s+=wire('M589 222V270H675 M721 200V270H675 M493 237H515V270H675 M784 254V270H675','v3-position-links');
    s+=`<circle class="v3-plus" cx="675" cy="270" r="12"/>${tx(675,276,'+','v3-block-label','text-anchor="middle"')}</g>`;
    s+=math(528,281,300,`${sub('u','i')}<mo>=</mo>${sub('P','d')}<mo>(</mo>${sub('x','i')}<mo>)</mo><mo>+</mo>${sub('e','t')}<mo>+</mo>${sub('e','xyz')}<mo>+</mo>${sub('e','s')}<mo>+</mo>${sub('e','d')}`,'class="v3-position-formula"');
    s+=tx(535,366,'1024 токена','v3-small');
    const keep=new Set(Array.from({length:16},(_,i)=>(i*17+3)%64));
    s+='<g class="v3-token-field">';
    for(let i=0;i<64;i++){const x=535+i%16*17,y=382+Math.floor(i/16)*21;s+=`<g class="v3-source-token" data-visible="${keep.has(i)}" data-i="${i}">${rc(x,y,12,15,'v3-token-body')}${rc(x,y,12,3,'v3-token-position')}</g>`;}
    s+='</g>'+tx(535,493,'75% скрыто','v3-mask-label')+math(533,516,286,'<mo>|</mo><mi>V</mi><mo>|</mo><mo>=</mo><mn>256</mn>','class="v3-visible-formula"');
    s+='<g class="v3-visible-flight">';
    [...keep].forEach((idx,i)=>s+=rc(0,0,12,9,'v3-flight-token',`data-from="${idx}" data-order="${i}"`));s+='</g>';
    s+=`<g class="v3-packed">${rc(822,141,94,240,'v3-sequence-frame')}${tx(869,164,'256 видимых','v3-sequence-label','text-anchor="middle"')}`;
    for(let i=0;i<16;i++)s+=rc(843+i%2*24,184+Math.floor(i/2)*16,13,9,'v3-packed-token',`data-i="${i}"`);
    s+=tx(869,336,'4 регистра','v3-register-label','text-anchor="middle"');
    for(let i=0;i<4;i++)s+=`<g class="v3-register" data-i="${i}">${rc(834+i*18,353,13,11,'v3-register-cell')}</g>`;
    s+=tx(869,408,'260 токенов','v3-small','text-anchor="middle"')+'</g>';
    s+=wire('M916 258H941V129H1075V153','v3-encoder-route','marker-end="url(#v3-encoder-arrow)"');
    s+=block(968,91);
    s+=wire('M1075 472H1193V329H1203','v3-output-route','marker-end="url(#v3-encoder-arrow)"');
    s+='<g class="v3-output-matrix">'+tx(1196,220,'256 нейротокенов','v3-small');
    for(let i=0;i<80;i++)s+=rc(1203+i%10*12,247+Math.floor(i/10)*20,7,12,'v3-output-cell',`data-i="${i}" fill="${C[i%5]}"`);
    s+=tx(1196,432,'1024 признака','v3-small')+math(1187,480,172,'<mi>H</mi><mo>∈</mo><msup><mi mathvariant="double-struck">R</mi><mrow><mn>256</mn><mo>×</mo><mn>1024</mn></mrow></msup>')+'</g>';
    s+=math(943,527,410,`<mi>Z</mi><mo>=</mo><mi>H</mi><mo>+</mo><mtext>Attn</mtext><mo>(</mo><mtext>RMSNorm</mtext><mo>(</mo><mi>H</mi><mo>)</mo><mo>)</mo>`,'class="v3-block-equation"');
    s+=math(943,565,410,`<msup><mi>H</mi><mo>′</mo></msup><mo>=</mo><mi>Z</mi><mo>+</mo><mtext>SwiGLU</mtext><mo>(</mo><mtext>RMSNorm</mtext><mo>(</mo><mi>Z</mi><mo>)</mo><mo>)</mo>`,'class="v3-block-equation"');
    s+='<g class="v3-metadata-routes" visibility="hidden">'+['M493 237H515V270H675','M589 222V270H675','M721 200V270H675','M784 254V270H675'].map(d=>wire(d)).join('')+'</g>';
    s+='<g class="v3-metadata-packets">'+Array.from({length:20},(_,i)=>`<circle r="3" fill="${C[Math.floor(i/5)]}"/>`).join('')+'</g>';
    s+='<g class="v3-encoder-origin-routes" visibility="hidden">';
    for(let i=0;i<12;i++){
      const x0=i<8?849+i%2*24:840+(i-8)*18,y0=i<8?188+Math.floor(i/2)*32:358;
      s+=wire(`M${x0} ${y0}H906V258H941V129H1075V153`);
    }
    s+='</g>';
    s+='<g class="v3-encoder-packets">'+Array.from({length:12},(_,i)=>`<circle r="3" fill="${i<8?'#94c6ff':'#d0d5e0'}"/>`).join('')+'</g>';
    root.innerHTML=svg(s,'Предобучение UBM large на окне EEG: патчи, свёрточный токенизатор, позиционные признаки, маска, четыре регистра и общий Transformer.');
    Object.assign(root.dataset,{activeDevice:'eeg',inputTokens:'1024',visibleTokens:'256',registers:'4',sequenceTokens:'260'});
    const patchRoute=root.querySelector('.v3-patch-route'),encRoute=root.querySelector('.v3-encoder-route'),outRoute=root.querySelector('.v3-output-route');
    return {plots:[],duration:10.8,update(t){t=Math.min(t,10.8);root.dataset.phase=String(Math.min(8,Math.floor(t/1.1)));root.dataset.finished=String(t>=10.8);
      root.querySelector('.v3-patch-zoom').style.opacity=ease((t-.35)/.45);drawPath(patchRoute,ease((t-.3)/.55));
      root.querySelector('.v3-selected-patch').style.opacity=.35+.65*ease(t/.3);
      root.querySelectorAll('.v3-conv').forEach((n,k)=>{const a=ease((t-.85-k*.18)/.35);n.style.opacity=.2+.8*a;const kernel=n.querySelector('.v3-kernel');kernel.setAttribute('y',197+sat((t-1.0-k*.16)/.65)*61);kernel.style.opacity=t>1+k*.16&&t<1.85+k*.16?'1':'0';});
      root.querySelectorAll('.v3-vector-bit').forEach((n,i)=>n.style.opacity=.08+.92*ease((t-1.55-i*.025)/.3));
      root.querySelector('.v3-positions').style.opacity=.08+.92*ease((t-2.0)/.4);
      root.querySelector('.v3-position-formula').style.opacity=ease((t-2.1)/.4);
      root.querySelectorAll('.v3-source-token').forEach((n,i)=>{const show=ease((t-2.45-i*.008)/.3),mask=ease((t-3.35-i*.003)/.32),visible=n.dataset.visible==='true';n.style.opacity=show;n.querySelector('.v3-token-body').style.fill=visible?'#5aa2ff':`rgba(90,162,255,${.85*(1-mask)+.025})`;n.querySelector('.v3-token-position').style.opacity=visible?1:1-mask;});
      root.querySelector('.v3-mask-label').style.opacity=ease((t-3.4)/.3);
      root.querySelector('.v3-visible-formula').style.opacity=ease((t-3.65)/.3);root.querySelector('.v3-packed').style.opacity=ease((t-4.1)/.4);
      const metaRoutes=root.querySelectorAll('.v3-metadata-routes path');root.querySelectorAll('.v3-metadata-packets circle').forEach((n,i)=>moveAlong(n,metaRoutes[Math.floor(i/5)],sat((t-2.05-Math.floor(i/5)*.12-i%5*.055)/.55)));
      root.querySelectorAll('.v3-visible-flight rect').forEach(n=>{const i=+n.dataset.order,idx=+n.dataset.from,z=ease((t-4.1-i*.025)/.75),x0=535+idx%16*17,y0=382+Math.floor(idx/16)*21,x1=843+i%2*24,y1=184+Math.floor(i/2)*16;n.setAttribute('transform',`translate(${x0+(x1-x0)*z},${y0+(y1-y0)*z})`);n.style.opacity=z>0&&z<1?'1':'0';});
      root.querySelectorAll('.v3-packed-token').forEach((n,i)=>n.style.opacity=ease((t-4.7-i*.025)/.25));
      root.querySelectorAll('.v3-register').forEach((n,i)=>{const p=ease((t-5.3-i*.09)/.4);n.style.opacity=p;n.setAttribute('transform',`translate(${-45*(1-p)},${45*(1-p)})`);});
      drawPath(encRoute,ease((t-5.85)/.55));animateBlock(root,t,6.6);
      const origins=root.querySelectorAll('.v3-encoder-origin-routes path');
      root.querySelectorAll('.v3-encoder-packets circle').forEach((n,i)=>moveAlong(n,origins[i],sat((t-5.85-i*.035)/.7)));
      drawPath(outRoute,ease((t-8.7)/.45));root.querySelector('.v3-output-matrix').style.opacity=.06+.94*ease((t-8.85)/.4);
      root.querySelectorAll('.v3-output-cell').forEach((n,i)=>n.style.opacity=ease((t-8.95-i*.006)/.3));
    }};
  };

  window.buildPretrainV3=async root=>{
    let s=flowDefs('v3-pretrain-arrow')+tx(25,49,'Видимые патчи','v3-label')+tx(330,49,'Энкодер','v3-label')+tx(535,49,'Сборка последовательности','v3-label')+tx(780,49,'Декодер','v3-label')+tx(1040,49,'Цели обучения','v3-label');
    const keep=new Set(Array.from({length:16},(_,i)=>(17*i+3)%64));
    for(let i=0;i<64;i++){const x=28+i%8*22,y=129+Math.floor(i/8)*24;s+=`<g class="v3-pre-patch" data-keep="${keep.has(i)}">${rc(x,y,15,17,'v3-pre-patch-body')}${wire(wave(x+2,y+8,11,4,i,16),'v3-pre-wave')}</g>`;}
    s+=tx(28,353,'1024 → 256','v3-text')+tx(28,381,'75% скрыто','v3-small');
    s+=wire('M214 218H289V141.54H418.81V161.46','v3-pre-input','marker-end="url(#v3-pretrain-arrow)"')+block(330,110,.83);
    s+='<g class="v3-pre-registers">';for(let i=0;i<4;i++)s+=rc(252+i*14,408,9,13,'v3-register-cell');
    s+=tx(248,446,'4 регистра','v3-register-label')+wire('M278 408V218','v3-pre-register-route')+'<circle cx="278" cy="218" r="5" class="v3-input-join"/>'+tx(256,119,'260 токенов','v3-small')+'</g>';
    s+=wire('M278 408V218H289V141.54H418.81V161.46','v3-pre-register-flow','visibility="hidden"');
    s+=wire('M418.81 426.23H518V141H530','v3-pre-latent','marker-end="url(#v3-pretrain-arrow)"');
    s+='<g class="v3-pre-latents">'+tx(535,91,'Признаки H','v3-small');
    for(let i=0;i<24;i++)s+=rc(535+i%4*13,107+Math.floor(i/4)*15,7,10,'v3-pre-latent-cell');
    s+=tx(527,219,'1024 → 512','v3-small')+'</g>';
    s+=wire('M584 141H626','v3-pre-restore-input','marker-end="url(#v3-pretrain-arrow)"');
    s+='<g class="v3-pre-restored">';
    for(let i=0;i<64;i++)s+=rc(632+i%8*11,107+Math.floor(i/8)*11,8,8,keep.has(i)?'v3-restored-visible':'v3-restored-mask',`data-i="${i}"`);
    s+=tx(628,219,'Позиции + маски','v3-small')+'</g>';
    s+='<g class="v3-pre-stim-mask">'+tx(628,260,'Маска стимула','v3-small');
    for(let i=0;i<16;i++)s+=rc(632+i%8*11,280+Math.floor(i/8)*13,8,9,'v3-stim-mask-token');
    s+='</g>'+wire('M724 292H753V141','v3-pre-stim-input');
    s+=wire('M724 141H868.81V161.46','v3-pre-decoder-input','marker-end="url(#v3-pretrain-arrow)"')+block(780,110,.83,4,'512 признаков');
    s+=wire('M868.81 426.23H993V267','v3-pre-decoder-output','marker-end="url(#v3-pretrain-arrow)"');
    s+=wire('M993 267C1008 267 994 136 1021 136','v3-pre-target-path','marker-end="url(#v3-pretrain-arrow)"')+wire('M993 267C1008 267 994 397 1021 397','v3-pre-target-path','marker-end="url(#v3-pretrain-arrow)"');
    s+='<g class="v3-pre-brain-target">'+tx(1040,96,'VQ-коды','v3-text');
    for(let i=0;i<48;i++)s+=rc(1043+i%12*16,116+Math.floor(i/12)*20,10,12,'v3-pre-code',`data-i="${i}"`);
    s+=tx(1040,222,'Масштаб патча','v3-small')+wire(wave(1041,253,182,14,2),'v3-pre-scale');
    s+=math(1024,274,325,`${sub('ℒ','brain')}<mo>=</mo>${sub('ℒ','VQ')}<mo>+</mo>${sub('ℒ','scale')}`)+'</g>';
    s+='<g class="v3-pre-stim-target">'+tx(1040,365,'Признаки изображения','v3-text');
    for(let i=0;i<16;i++){const h=12+i*11%31;s+=rc(1044+i*12,402-h,5,h,'v3-pre-pred',`data-i="${i}"`)+rc(1050+i*12,402-h*.85,3,h*.85,'v3-pre-truth',`data-i="${i}"`);}
    s+=`<image href="${asset('assets/retrieval_nod/n01697457_2736.webp')}" x="1039" y="442" width="42" height="42" preserveAspectRatio="xMidYMid slice"/>`+tx(1094,458,'DINOv2-L','v3-small')+tx(1094,480,'Заморожен','v3-small');
    s+=math(1025,505,325,`${sub('ℒ','stim')}<mo>=</mo><mo>‖</mo><mover><mi>y</mi><mo>^</mo></mover><mo>−</mo><mi>y</mi><msubsup><mo>‖</mo><mn>2</mn><mn>2</mn></msubsup>`)+'</g>';
    s+=math(25,506,270,'<mi>H</mi><mo>=</mo><msub><mi>E</mi><mi>θ</mi></msub><mo>(</mo><msub><mi>U</mi><mi>V</mi></msub><mo>)</mo>');
    s+=math(742,506,250,'<mover><mi>Y</mi><mo>^</mo></mover><mo>=</mo><msub><mi>D</mi><mi>ψ</mi></msub><mo>(</mo><mi>H</mi><mo>)</mo>');
    s+='<g class="v3-pre-packets">'+Array.from({length:35},(_,i)=>`<circle r="3" fill="${i%7===1?'#c5cbd6':'#9ccaff'}"/>`).join('')+'</g>';
    root.innerHTML=svg(s,'Предобучение на EEG: видимые нейротокены и четыре регистра, энкодер UBM, четыре слоя декодера, цели нейросигнала и изображения.');
    const paths=[root.querySelector('.v3-pre-input'),root.querySelector('.v3-pre-register-route'),root.querySelector('.v3-pre-latent'),root.querySelector('.v3-pre-decoder-input'),root.querySelector('.v3-pre-decoder-output'),...root.querySelectorAll('.v3-pre-target-path')];
    return {plots:[],duration:9.6,update(t){t=Math.min(t,9.6);root.dataset.finished=String(t>=9.6);root.dataset.phase=String(Math.min(4,Math.floor(t/1.7)));
      root.querySelectorAll('.v3-pre-patch').forEach((n,i)=>{const m=ease((t-.3-i*.004)/.3),k=n.dataset.keep==='true';n.querySelector('rect').style.fill=k?'#5aa2ff':`rgba(90,162,255,${.8*(1-m)+.025})`;n.querySelector('path').style.opacity=k?'.8':1-m;});
      root.querySelector('.v3-pre-registers').style.opacity=ease((t-.4)/.3);drawPath(paths[0],ease((t-.65)/.55));drawPath(paths[1],ease((t-.45)/.55));animateBlock(root,t,1.3);
      drawPath(paths[2],ease((t-3.2)/.6));root.querySelectorAll('.v3-pre-latent-cell').forEach((n,i)=>n.style.opacity=ease((t-3.45-i*.015)/.25));
      drawPath(root.querySelector('.v3-pre-restore-input'),ease((t-3.7)/.4));
      root.querySelectorAll('.v3-pre-restored rect').forEach((n,i)=>{const z=ease((t-3.8-i*.006)/.3);n.style.opacity=.15+.85*z;if(n.classList.contains('v3-restored-visible'))n.setAttribute('transform',`translate(${-44*(1-z)},0)`);});
      root.querySelector('.v3-pre-stim-mask').style.opacity=.15+.85*ease((t-3.85)/.4);drawPath(root.querySelector('.v3-pre-stim-input'),ease((t-3.95)/.4));
      drawPath(paths[3],ease((t-3.9)/.5));animateBlock(root,t,4.4,'.v3-decoder-transformer',1.25);
      paths.slice(4).forEach((p,i)=>drawPath(p,ease((t-5.6-i*.2)/.55)));
      root.querySelector('.v3-pre-brain-target').style.opacity=.1+.9*ease((t-6.1)/.4);root.querySelectorAll('.v3-pre-code').forEach((n,i)=>n.style.opacity=ease((t-6.2-i*.012)/.3));
      root.querySelector('.v3-pre-stim-target').style.opacity=.1+.9*ease((t-6.7)/.4);root.querySelectorAll('.v3-pre-pred,.v3-pre-truth').forEach((n,i)=>n.style.opacity=ease((t-6.9-i*.015)/.3));
      const starts=[.7,.45,3.2,3.95,5.6,6.0,6.2],registerFlow=root.querySelector('.v3-pre-register-flow');
      root.querySelectorAll('.v3-pre-packets circle').forEach((n,i)=>{const j=i%7,z=sat((t-starts[j]-Math.floor(i/7)*.065)/.75);moveAlong(n,j===1?registerFlow:paths[j],z);});
    }};
  };

  window.buildAdaptV3=async root=>{
    const names=['LP','AP','LoRA','FT'],titles=['Линейная голова','Внимание к токенам','Низкоранговые адаптеры','Полная настройка'],xs=[22,362,702,1042];
    let s='<defs><marker id="v3-flow-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8" fill="#78aff0"/></marker><marker id="v3-update-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8" fill="#2fd3bb"/></marker></defs>';
    s+=rc(527,15,306,44,'v3-checkpoint')+tx(680,43,'Одна предобученная UBM','v3-text','text-anchor="middle"');
    s+=rc(1030,24,9,9,'v3-fixed-cell')+tx(1048,33,'Фиксировано','v3-small')+rc(1195,24,9,9,'v3-trained-cell')+tx(1213,33,'Обучается','v3-small');
    xs.forEach((x,k)=>{
      const c=x+148,attentive=k>0;
      s+=`<g class="v3-method-lane" data-method="${names[k]}" data-k="${k}">`;
      if(k)s+=wire(`M${x-13} 117V651`,'v3-divider');
      s+=wire(`M680 60V78H${c}V99`,'v3-method-fork');
      s+=tx(c,119,titles[k],'v3-method-title','text-anchor="middle"');
      s+=rc(x+12,141,272,210,'v3-lane-encoder')+tx(x+25,163,'Энкодер, 24 слоя','v3-small')+tx(x+270,163,k===2?'W фиксирована':k===3?'Все веса':'Фиксирован','v3-lane-state','text-anchor="end"');
      for(let i=0;i<24;i++)s+=rc(x+31+i%12*19,179+Math.floor(i/12)*12,13,6,'v3-lane-layer',`data-i="${i}"`);
      s+=wire(`M${x+44} 224H${x+117} M${x+178} 224H${x+240}`,'v3-lane-projection');
      for(let i=0;i<36;i++)s+=rc(x+125+i%6*7,206+Math.floor(i/6)*7,4,4,'v3-lane-weight',`data-i="${i}"`);
      s+=tx(x+146,266,'W','v3-small','text-anchor="middle"');
      if(k===2){
        s+=wire(`M${x+55} 224V285H${x+83} M${x+108} 285H${x+134} M${x+160} 285H${x+240}V234`,'v3-lane-lora');
        for(let i=0;i<8;i++)s+=rc(x+83,274+i*3.2,25,2,'v3-lane-adapter',`data-i="${i}"`)+rc(x+135+i*3.2,274,2,25,'v3-lane-adapter',`data-i="${i}"`);
        s+=tx(x+95,315,'A','v3-small','text-anchor="middle"')+tx(x+146,315,'B','v3-small','text-anchor="middle"')+tx(x+222,315,'rank 8','v3-small','text-anchor="middle"');
        s+=`<circle class="v3-plus" cx="${x+240}" cy="224" r="8"/>${tx(x+240,229,'+','v3-block-label','text-anchor="middle"')}`;
      }else s+=tx(c,300,'Проекция внимания','v3-small','text-anchor="middle"');
      s+=rc(x+20,369,268,159,'v3-readout-frame');
      s+=wire(`M${c} 352V383`,'v3-lane-latent');
      s+=tx(x+31,390,'H','v3-small');
      for(let i=0;i<24;i++)s+=rc(c-53+i%8*14,389+Math.floor(i/8)*13,8,9,'v3-lane-token',`data-i="${i}" data-x="${c-53+i%8*14}" data-y="${389+Math.floor(i/8)*13}"`);
      for(let i=0;i<12;i++){
        const px=c-49+i%6*17,py=393+Math.floor(i/6)*26;
        s+=wire(`M${px} ${py}Q${px} ${439+i%3*3} ${c} 463`,attentive?'v3-lane-attention':'v3-lane-mean');
      }
      s+='<g class="v3-reading-packets">'+Array.from({length:12},()=>`<circle r="2.3" fill="${attentive?'#6be8d0':'#b8d7ff'}"/>`).join('')+'</g>';
      if(attentive){s+=rc(c-15,448,30,30,'v3-lane-query')+tx(c,469,'a','v3-block-label','text-anchor="middle"')+tx(x+31,453,'Обучаемый','v3-small')+tx(x+31,472,'запрос','v3-small');}
      else s+=`<circle cx="${c}" cy="463" r="10" class="v3-mean-node"/>`+tx(x+31,469,'Среднее','v3-small');
      s+=math(x+30,474,244,attentive?'<mi>h</mi><mo>=</mo><mtext>Attn</mtext><mo>(</mo><mi>a</mi><mo>,</mo><mi>H</mi><mo>)</mo>':'<mi>h</mi><mo>=</mo><mfrac><mn>1</mn><mi>N</mi></mfrac><munderover><mo>∑</mo><mrow><mi>i</mi><mo>=</mo><mn>1</mn></mrow><mi>N</mi></munderover><msub><mi>h</mi><mi>i</mi></msub>','class="v3-lane-formula"');
      s+=wire(`M${c} 529V547`,'v3-lane-readout')+rc(c-66,547,132,33,'v3-lane-linear')+tx(c,569,'Линейный слой','v3-block-label','text-anchor="middle"');
      s+=wire(`M${c} 581V600`,'v3-lane-prediction');
      for(let i=0;i<8;i++){const h=11+(i*7%21);s+=rc(c-41+i*11,628-h,5,h,'v3-lane-output',`data-i="${i}"`);}
      s+=tx(c,651,'Вектор запроса q','v3-small','text-anchor="middle"');
      s+=wire(`M${c} 633H${x+310}V563H${c+67}`,'v3-lane-head-update');
      if(attentive)s+=wire(`M${x+310} 563V463H${c+16}`,'v3-lane-probe-update');
      if(k===2)s+=wire(`M${x+310} 463V285H${x+163}`,'v3-lane-encoder-update');
      if(k===3)s+=wire(`M${x+310} 463V173H${x+274}`,'v3-lane-encoder-update');
      s+='<g class="v3-forward-packets">'+Array.from({length:18},()=>'<circle r="2.6" fill="#a8d1ff"/>').join('')+'</g>';
      s+='<g class="v3-backward-packets">'+Array.from({length:15},()=>'<circle r="2.7" fill="#51e4c9"/>').join('')+'</g>';
      s+='</g>';
    });
    s+=math(749,310,280,'<msup><mi>W</mi><mo>′</mo></msup><mo>=</mo><mi>W</mi><mo>+</mo><mfrac><mi>α</mi><mi>r</mi></mfrac><mi>B</mi><mi>A</mi>','class="v3-lane-formula v3-composed-lora-formula"');
    s+=wire('M720 681H1323','v3-warmup-track')+wire('M720 681H937','v3-warmup-probe')+wire('M937 681H1323','v3-warmup-joint')+tx(720,707,'3 эпохи: только голова','v3-warmup-label')+tx(1000,707,'Затем: совместная настройка','v3-warmup-label');
    root.innerHTML=svg(s,'Четыре параллельных режима адаптации одной UBM: линейная голова, внимание к токенам, низкоранговые адаптеры, полная настройка. В каждой ветке признаки токенов агрегируются в h, линейный слой выдаёт вектор запроса q. Серые веса фиксированы, зелёные обучаются.').replace('1360 610','1360 730');
    Object.assign(root.dataset,{composition:'parallel',methods:names.join(' ')});
    const lanes=[...root.querySelectorAll('.v3-method-lane')];
    return {plots:[],duration:11.2,update(t){t=Math.min(t,11.2);root.dataset.phase=String(Math.min(5,Math.floor(t/1.65)));root.dataset.finished=String(t>=11.2);
      lanes.forEach((lane,k)=>{
        const x=xs[k],c=x+148,read=ease((t-3.0)/.85),training=ease((t-5.3)/.65),joint=ease((t-7)/.8),full=k===3;
        lane.querySelectorAll('.v3-lane-token').forEach((n,i)=>{
          n.style.opacity=String(.6+.4*ease((t-2.7-i*.02)/.4));
        });
        const reads=[...lane.querySelectorAll('.v3-lane-attention,.v3-lane-mean')];
        reads.forEach((p,i)=>{const weight=k===0?.6:.12+(i*7%11)/12;drawPath(p,ease((t-3.1-i*.025)/.6));p.style.opacity=String(.08+.8*weight*read);p.style.strokeWidth=String(k===0?1:.6+1.5*weight*read);});
        lane.querySelectorAll('.v3-reading-packets circle').forEach((n,i)=>moveAlong(n,reads[i],sat((t-3.35-i*.035)/.7)));
        lane.querySelectorAll('.v3-lane-layer,.v3-lane-weight').forEach((n,i)=>{
          n.style.fill=full&&joint>0?'#2fd3bb':'#7489a8';n.style.opacity=String(full?.5+.5*joint:.65+.25*ease((t-1.2-i*.01)/.5));
        });
        lane.querySelector('.v3-lane-encoder').classList.toggle('trainable',full&&joint>0);
        lane.querySelectorAll('.v3-lane-adapter').forEach((n,i)=>n.style.opacity=String(.45+.55*ease((t-7-i*.02)/.6)));
        lane.querySelectorAll('.v3-lane-linear,.v3-lane-query').forEach(n=>n.classList.toggle('updated',training>0));
        lane.querySelectorAll('.v3-lane-output').forEach((n,i)=>n.style.opacity=String(.35+.65*ease((t-4.3-i*.035)/.6)));
        const paths=[lane.querySelector('.v3-method-fork'),lane.querySelector('.v3-lane-projection'),lane.querySelector('.v3-lane-latent'),lane.querySelector('.v3-lane-readout'),lane.querySelector('.v3-lane-prediction'),lane.querySelector('.v3-lane-lora')];
        const starts=[.25,1.3,2.4,3.8,4.35,1.65];
        lane.querySelectorAll('.v3-forward-packets circle').forEach((n,i)=>{
          const pi=i%6,p=paths[pi];if(!p){n.style.opacity='0';return;}moveAlong(n,p,sat((t-starts[pi]-Math.floor(i/6)*.09)/.65));
        });
        const gradients=[lane.querySelector('.v3-lane-head-update'),lane.querySelector('.v3-lane-probe-update'),lane.querySelector('.v3-lane-encoder-update')];
        gradients.forEach((p,i)=>{if(!p)return;const z=ease((t-(i===2?7:5.3+i*.3))/.75);drawPath(p,z);p.style.opacity=String(.85*z);});
        lane.querySelectorAll('.v3-backward-packets circle').forEach((n,i)=>{const gi=i%3,p=gradients[gi];if(!p){n.style.opacity='0';return;}moveAlong(n,p,sat((t-(gi===2?7:5.3+gi*.3)-Math.floor(i/3)*.07)/.85));});
      });
      drawPath(root.querySelector('.v3-warmup-probe'),ease((t-5.3)/.8));drawPath(root.querySelector('.v3-warmup-joint'),ease((t-7)/1.4));
    }};
  };

})();
