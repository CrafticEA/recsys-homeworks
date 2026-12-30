/* Consumer-device examples are sourced in research/wearables-2026-12-11.md.
 * The lower diagram is a proposed RecSys experiment, not a UBM benchmark.
 * Waveforms, embeddings, scores and the mixed ranking are illustrative.
 */
window.createWearablesV4=({clamp,reveal})=>{
  const asset=p=>typeof ASSETS!=='undefined'&&ASSETS[p]||p;
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  return async function wearableRecSys(root){
    const text=(x,y,s,cls='',attrs='')=>`<text x="${x}" y="${y}" class="wear-text ${cls}" ${attrs}>${s}</text>`;
    const line=(d,cls='',attrs='')=>`<path d="${d}" class="wear-wire ${cls}" ${attrs}/>`;
    const devices=[
      {name:'Muse S Athena',file:'muse-athena.webp',url:'https://choosemuse.com/products/muse-s-athena',detail:'4 EEG-канала',access:'Сырой EEG через SDK',color:'#75aeff'},
      {name:'Neurable One',file:'neurable-one.jpg',url:'https://www.neurable.com/products/neurable-one',detail:'12 EEG-сенсоров',access:'Research Kit: лист ожидания',color:'#b9a2ff'},
      {name:'FRENZ Brainband',file:'frenz-brainband.png',url:'https://frenzband.com/',detail:'Персональный плейлист',access:'Данные и API для партнёров',color:'#48dac3'}
    ];
    let s=`<defs>
      <radialGradient id="wear-orb"><stop stop-color="#3889eb" stop-opacity=".2"/><stop offset="1" stop-color="#3889eb" stop-opacity="0"/></radialGradient>
      <linearGradient id="wear-signal"><stop stop-color="#5aa2ff" stop-opacity=".2"/><stop offset=".5" stop-color="#9bc9ff"/><stop offset="1" stop-color="#5aa2ff" stop-opacity=".4"/></linearGradient>
      <marker id="wear-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8" fill="#6d9fcc"/></marker>
    </defs>`;
    devices.forEach((d,i)=>{
      const x=22+i*448;
      s+=`<g class="wear-device" data-device="${i}" style="--device:${d.color}">
        <ellipse class="wear-device-glow" cx="${x+89}" cy="106" rx="103" ry="70"/>
        <image class="wear-product" href="${asset('assets/wearables/'+d.file)}" x="${x}" y="20" width="180" height="170" preserveAspectRatio="xMidYMid meet"/>
        <a href="${d.url}" target="_blank" rel="noopener noreferrer" aria-label="${d.name}: официальный сайт">
          ${text(x+195,77,d.name+' ↗','wear-device-name')}
        </a>
        ${text(x+195,112,d.detail,'wear-device-detail')}
        ${text(x+195,143,d.access,'wear-device-access')}
        <path class="wear-device-baseline" d="M${x+16} 207H${x+402}"/>
      </g>`;
    });
    s+=text(36,261,'СЦЕНАРИЙ ИНТЕГРАЦИИ','wear-kicker');
    s+=text(1304,261,'Проверка: NDCG@k / Recall@k','wear-evaluation','text-anchor="end"');
    s+=text(50,339,'EEG','wear-node-label');
    for(let j=0;j<3;j++){
      let d='';
      for(let i=0;i<=150;i++){
        const x=50+i*1.35,y=380+j*37+Math.sin(i*.22+j)*7+Math.sin(i*.58+j*.7)*3.2+Math.sin(i*.08)*3;
        d+=(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2);
      }
      s+=line(d,'wear-eeg',`data-channel="${j}"`);
    }
    s+=text(50,526,'Выбранное устройство','wear-small');
    s+=line('M270 421H333','wear-forward wear-input');
    s+=`<g class="wear-encoder"><circle cx="430" cy="421" r="109" fill="url(#wear-orb)"/>`;
    const particles=[];
    for(let i=0;i<164;i++){
      const a=i*2.39996323,r=24+Math.sqrt(i/164)*69;
      const x=430+Math.cos(a)*r,y=421+Math.sin(a)*r*.77;
      particles.push({x,y,i});
      s+=`<circle class="wear-brain-dot" cx="${x}" cy="${y}" r="${i%11?1.7:2.7}"/>`;
      if(i%4===0){const b=a+.28;s+=`<path class="wear-brain-edge" d="M${x} ${y}L${430+Math.cos(b)*r} ${421+Math.sin(b)*r*.77}"/>`;}
    }
    s+=text(430,431,'UBM','wear-ubm','text-anchor="middle"')+'</g>';
    s+=text(430,526,'Общий энкодер','wear-node-label','text-anchor="middle"');
    s+=line('M526 421H589','wear-forward wear-embedding-route');
    for(let i=0;i<10;i++)s+=`<rect class="wear-feature" x="${612+i*7}" y="${385+((i*3)%7)*5}" width="4" height="${32+((i*5)%9)*5}" rx="2"/>`;
    s+=text(646,526,'Нейропризнаки','wear-node-label','text-anchor="middle"');
    s+=line('M705 421H776','wear-forward wear-ranker-route');
    s+=`<g class="wear-ranker"><rect class="wear-ranker-box" x="790" y="375" width="225" height="93" rx="7"/>
      ${text(902.5,414,'Персональное','wear-ranker-text','text-anchor="middle"')}
      ${text(902.5,443,'ранжирование','wear-ranker-text','text-anchor="middle"')}
      <path class="wear-ranker-sweep" d="M808 461H997"/>
    </g>`;
    s+=line('M902 590V484','wear-forward wear-history-route');
    s+=`<g class="wear-history">`+line('M799 591H1005','wear-history-axis');
    for(let i=0;i<6;i++)s+=`<g class="wear-history-event"><rect x="${806+i*35}" y="${580-(i%3)*7}" width="14" height="14" rx="${i%2?7:2}"/><path d="M${813+i*35} 598V607"/></g>`;
    s+=text(902,639,'История взаимодействий','wear-node-label','text-anchor="middle"')+'</g>';
    s+=line('M1030 421H1081','wear-forward wear-output-route');
    s+=text(1213,307,'Мультимодальная выдача','wear-node-label','text-anchor="middle"');
    for(let i=0;i<3;i++)s+=text(1090,394+i*99,String(i+1),'wear-rank-number','text-anchor="end"');
    const candidates=[{type:'music',name:'Музыка',color:'#4cdbbe'},{type:'video',name:'Видео',color:'#7eb7ff'},{type:'text',name:'Статья',color:'#bfa2ff'}];
    candidates.forEach((c,i)=>{
      s+=`<g class="wear-candidate" data-kind="${c.type}" style="--content:${c.color}" transform="translate(0 ${i*99})">
        <rect class="wear-candidate-box" x="1104" y="344" width="216" height="81" rx="6"/>
        <rect class="wear-content-icon-bg" x="1116" y="357" width="53" height="53" rx="4"/>
        ${text(1183,391,c.name,'wear-candidate-label')}`;
      if(c.type==='music')for(let j=0;j<9;j++)s+=`<rect class="wear-music-bar" x="${1123+j*4.5}" y="${372-(j%3)*3}" width="2.3" height="${21+(j%3)*6}" rx="1"/>`;
      if(c.type==='video')s+=`<path class="wear-video-mountain" d="M1121 397L1136 373L1147 387L1157 378L1165 397Z"/><path class="wear-video-play" d="M1138 370L1150 378L1138 386Z"/><path class="wear-video-progress" d="M1123 404H1163"/>`;
      if(c.type==='text')for(let j=0;j<5;j++)s+=`<path class="wear-text-line" d="M1125 ${369+j*7}H${j===4?1145:1161}"/>`;
      s+='</g>';
    });
    const streams=[
      {start:1.0,end:3.3,from:[260,421],to:[403,421],color:'#82baff'},
      {start:3.1,end:5.0,from:[493,421],to:[675,421],color:'#82baff'},
      {start:5.6,end:7.7,from:[699,421],to:[897,421],color:'#82baff'},
      {start:5.0,end:7.2,from:[902,586],to:[902,484],color:'#b8a1fa'},
      {start:7.3,end:9.1,from:[1029,421],to:[1095,421],color:'#4cdbbe'}
    ];
    streams.forEach((v,k)=>{for(let i=0;i<16;i++)s+=`<circle class="wear-flow-particle" data-stream="${k}" data-i="${i}" r="${i%5?1.7:2.5}" fill="${v.color}"/>`;});
    root.innerHTML=`<div class="wear-scene"><svg viewBox="0 0 1360 680" role="img" aria-label="Muse S Athena, Neurable One и FRENZ Brainband — коммерческие устройства с EEG. Снизу предлагаемый эксперимент: EEG, общий энкодер UBM, нейропризнаки вместе с историей взаимодействий и персональное ранжирование музыки, видео и текста. Совместимость и рекомендательное качество на этих устройствах ещё не измерены.">${s}</svg></div>`;
    const waves=[...root.querySelectorAll('.wear-eeg')],routes=[...root.querySelectorAll('.wear-forward')];
    const dots=[...root.querySelectorAll('.wear-brain-dot')],edges=[...root.querySelectorAll('.wear-brain-edge')];
    const features=[...root.querySelectorAll('.wear-feature')],events=[...root.querySelectorAll('.wear-history-event')];
    const cards=[...root.querySelectorAll('.wear-candidate')],products=[...root.querySelectorAll('.wear-device')];
    const moving=[...root.querySelectorAll('.wear-flow-particle')];
    const starts=[.9,3.0,5.6,4.7,7.3];
    const lengths=routes.map(p=>p.getTotalLength()),waveLengths=waves.map(p=>p.getTotalLength());
    return {plots:[],duration:11.2,update(t){
      root.dataset.phase=String(t<1.6?0:t<3.6?1:t<5?2:t<7.3?3:t<9.5?4:5);
      root.dataset.finished=String(t>=11.2);
      products.forEach((g,i)=>{
        const a=smooth((t-i*.18)/.55);g.style.opacity=String(.5+.5*a);
        g.querySelector('.wear-device-glow').style.opacity=String(.07+.22*Math.max(0,1-Math.abs(t-(.8+i*.5))/.8));
      });
      waves.forEach((p,i)=>{reveal(p,waveLengths[i],clamp((t-.35-i*.1)/1.0));p.style.opacity=String(.45+.5*clamp((t-1.0)/.7));});
      routes.forEach((p,i)=>reveal(p,lengths[i],clamp((t-starts[i])/.65)));
      dots.forEach((p,i)=>{const a=clamp((t-1.5-i*.007)/.55);p.style.opacity=String((.15+.7*a)*(.55+(i%5)*.11));});
      edges.forEach((p,i)=>p.style.opacity=String(.22*clamp((t-2.0-i*.02)/.7)));
      features.forEach((p,i)=>{const a=clamp((t-3.45-i*.07)/.45);p.style.opacity=String(.18+.82*a);p.setAttribute('transform',`translate(0 ${(1-a)*12})`);});
      events.forEach((p,i)=>p.style.opacity=String(.25+.75*clamp((t-4.1-i*.11)/.4)));
      root.querySelector('.wear-ranker-box').style.stroke=t>=6.3?'#6194c7':'#29445f';
      reveal(root.querySelector('.wear-ranker-sweep'),189,clamp((t-6.0)/.7));
      // Fade between row assignments instead of flying full-width cards
      // through each other. Every visible card keeps its own clear row.
      const orderBefore=[2,0,1],change=clamp((t-8.0)/.9),visibility=Math.abs(change*2-1);
      cards.forEach((p,i)=>{
        const row=change<.5?orderBefore[i]:i;
        p.setAttribute('transform',`translate(${((1-visibility)*8).toFixed(3)} ${row*99})`);
        p.style.opacity=String((.4+.6*clamp((t-7.3-i*.13)/.6))*visibility);
        p.querySelector('.wear-candidate-box').style.strokeOpacity=String(.32+.45*clamp((t-9.4-i*.2)/.4));
      });
      root.querySelectorAll('.wear-music-bar').forEach((p,i)=>{
        const a=clamp((t-7.6)/2),h=19+(Math.sin(i*1.8+Math.min(t,10)*3)*.5+.5)*17;
        p.setAttribute('y',String(383-h/2));p.setAttribute('height',String(h));p.style.opacity=String(.5+.5*a);
      });
      reveal(root.querySelector('.wear-video-progress'),40,clamp((t-7.6)/2.0));
      root.querySelectorAll('.wear-text-line').forEach((p,i)=>p.style.opacity=String(.25+.7*clamp((t-7.7-i*.09)/.4)));
      moving.forEach(p=>{
        const v=streams[+p.dataset.stream],i=+p.dataset.i,span=(v.end-v.start)*.52;
        const z=(t-v.start-i*.045)/span,at=clamp(z);
        p.setAttribute('cx',String(v.from[0]+(v.to[0]-v.from[0])*at));p.setAttribute('cy',String(v.from[1]+(v.to[1]-v.from[1])*at));
        p.style.opacity=z>0&&z<1?String(Math.sin(z*Math.PI)*.95):'0';
      });
    }};
  };
};
