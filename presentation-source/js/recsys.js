/* NeuralBench figures adapted for the slide deck.
 * Sources: vendor/neuralbench-landing.js: rdPolar/rdPlot, renderAdaptRanks,
 * renderCapability. Selections and normalization are reproduced in
 * scripts/extract_benchmark.py. Plotly 3.0.1 (MIT) is vendored locally.
 * Deck additions: Russian labels, UBM emphasis, entrance and focus animations.
 */
(() => {
  'use strict';
  const D=window.RECSYS_DATA, OURS='Universal Brain Model';
  const COLORS={eeg:'#5aa2ff',meg:'#2fd3bb',fmri:'#f472b6'}, LABEL={eeg:'EEG',meg:'MEG',fmri:'fMRI'};
  const WHITE='#eef3fc', MUTED='#8190a3', GRID='#ffffff12', OTHER=['#6c83ab','#a891c3'];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ru=(n,d=2)=>n.toFixed(d).replace('.',',');
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const CAT={'Vision':'зрение','Audition & language':'слух и язык','Motor':'движение','Executive function':'контроль','States':'состояния','Clinical':'клиника','Traits':'признаки'};
  const clamp=x=>Math.max(0,Math.min(1,x));
  const masks=new WeakMap();let maskId=0;
  function reveal(path,len,progress){
    // Reveal through a separate mask: the measured path keeps its original
    // dash pattern throughout the animation, including the clean-level segment.
    let m=masks.get(path);
    if(!m){
      const ns='http://www.w3.org/2000/svg',svg=path.ownerSVGElement;
      let defs=svg.querySelector('defs');if(!defs){defs=document.createElementNS(ns,'defs');svg.prepend(defs);}
      const mask=document.createElementNS(ns,'mask'),stroke=document.createElementNS(ns,'path');
      const id='deck-line-reveal-'+(++maskId);mask.id=id;
      mask.setAttribute('maskUnits','userSpaceOnUse');
      stroke.setAttribute('d',path.getAttribute('d'));stroke.setAttribute('fill','none');stroke.setAttribute('stroke','white');stroke.setAttribute('stroke-width',String(parseFloat(getComputedStyle(path).strokeWidth)+4));stroke.setAttribute('stroke-linecap','round');
      mask.append(stroke);defs.append(mask);m={id,stroke,mask,d:null};masks.set(path,m);
    }
    const d=path.getAttribute('d');if(m.d!==d){m.d=d;m.stroke.setAttribute('d',d);const b=path.getBBox();for(const [k,v] of Object.entries({x:b.x-10,y:b.y-10,width:b.width+20,height:b.height+20}))m.mask.setAttribute(k,v);}
    m.stroke.style.strokeDasharray=`${len} ${len}`;
    m.stroke.style.strokeDashoffset=String(len*(1-progress));
    if(progress>=1)path.removeAttribute('mask');else path.setAttribute('mask',`url(#${m.id})`);
  }
  const tasksWord=n=>n%10===1&&n%100!==11?'задача':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'задачи':'задач';
  let current=null, token=0, raf=0, elapsed=0, last=0, paused=false, failure=null;
  const config={responsive:false,displayModeBar:false,displaylogo:false,scrollZoom:false,showTips:false};
  function fit(root){
    if(!root.classList.contains('bench-stage'))return;
    const slide=root.closest('.slide'),visual=root.closest('.visual'),card=root.closest('figure');
    const vpad=e=>{const s=getComputedStyle(e);return parseFloat(s.paddingTop)+parseFloat(s.paddingBottom);};
    const caption=card.querySelector('figcaption');
    const extra=[...slide.children].filter(e=>e!==visual&&!e.classList.contains('slide-heading')).reduce((n,e)=>{const s=getComputedStyle(e);return n+e.getBoundingClientRect().height+parseFloat(s.marginTop)+parseFloat(s.marginBottom);},0);
    const available=slide.clientHeight-vpad(slide)-slide.querySelector('.slide-heading').getBoundingClientRect().height
      -extra-vpad(visual)-vpad(card)
      -(caption?caption.getBoundingClientRect().height+parseFloat(getComputedStyle(caption).marginTop):0);
    root.style.height=Math.max(270,Math.floor(available)-2)+'px';
  }
  function layout(el,extra={}){return {width:Math.max(240,el.clientWidth),height:Math.max(180,el.clientHeight),paper_bgcolor:'rgba(0,0,0,0)',plot_bgcolor:'rgba(0,0,0,0)',font:{family:'Inter, sans-serif',color:MUTED,size:12},hoverlabel:{bgcolor:'#141921',bordercolor:'#ffffff30',font:{family:'Inter',color:WHITE}},margin:{l:30,r:30,t:15,b:35},showlegend:false,...extra};}
  async function plot(el,data,extra){await Plotly.newPlot(el,data,layout(el,extra),config);return el;}
  function lineLegend(name,col,dash=false){return `<span><i style="--ink:${col};${dash?'border-top-style:dashed':''}"></i>${esc(name)}</span>`;}
  // Adapted rdPlot(): task-relative polar profiles with colored domain sectors.
  async function profiles(root){
    root.innerHTML='<div class="profile-grid">'+D.profiles.map((P,i)=>{
      const r=D.retrieval[i],col=COLORS[P.device];
      return `<div class="profile-panel" style="--device:${col}"><div class="bench-panel-head"><b>${LABEL[P.device]}</b><span>${P.spokes.length} ${tasksWord(P.spokes.length)}, AP-FT</span></div><div class="polar-plot bench-plot"></div><div class="bench-legend">${P.names.map((n,j)=>lineLegend(n,j?OTHER[j-1]:WHITE,!!j)).join('')}</div><div class="retrieval-result"><span>IMAGE RETRIEVAL, AUC</span><div><b>${ru(r.ours,4)}</b><small>± ${ru(r.oursSD,4)}</small><em>vs ${ru(r.other,4)}<small>${esc(r.baseline)}, ± ${ru(r.otherSD,4)}</small></em></div></div></div>`;
    }).join('')+'</div>';
    const nodes=[...root.querySelectorAll('.polar-plot')], targets=[],orbits=[];
    await Promise.all(nodes.map(async(el,pi)=>{
      const P=D.profiles[pi],sp=P.spokes,step=360/sp.length,theta=sp.map((_,i)=>(i+.5)*step),traces=[];
      const groups=[...new Set(sp.map(x=>x.group))];
      groups.forEach((g,gi)=>{
        const th=sp.map((x,i)=>x.group===g?theta[i]:null).filter(x=>x!==null);
        traces.push({type:'barpolar',r:th.map(()=>100),base:0,theta:th,width:th.map(()=>step),marker:{color:COLORS[P.device],opacity:gi%2?.035:.075,line:{width:0}},hoverinfo:'skip'});
        traces.push({type:'barpolar',r:th.map(()=>3),base:103,theta:th,width:th.map(()=>step*.96),marker:{color:COLORS[P.device],opacity:gi%2?.35:.85,line:{width:0}},hoverinfo:'skip'});
      });
      // Same null handling and closing rule as the source rdPlot().
      [...P.names].reverse().forEach((name,ri)=>{
        const j=P.names.indexOf(name),vals=sp.map(x=>x.values[name]),closed=vals[0]!==null&&vals.at(-1)!==null;
        const th=closed?[...theta,theta[0]]:theta,r=closed?[...vals,vals[0]]:vals;
        traces.push({type:'scatterpolar',mode:'lines+markers',name,theta:th,r,connectgaps:false,
          line:{color:j?OTHER[j-1]:WHITE,width:j?1.5:2.8,dash:j?'dash':'solid'},marker:{size:j?3:4,color:j?OTHER[j-1]:WHITE},
          text:(closed?[...sp,sp[0]]:sp).map(x=>`<b>${esc(name)}</b><br>${esc(x.task)}: ${ru(x.values[name]||0,1)}% лучшего результата`),hovertemplate:'%{text}<extra></extra>'});
      });
      const labels=groups.map(g=>{const ix=sp.map((x,i)=>x.group===g?i:-1).filter(i=>i>=0);return {th:theta[ix[Math.floor((ix.length-1)/2)]],text:CAT[g]||g};});
      traces.push({type:'scatterpolar',mode:'text',r:labels.map(()=>119),theta:labels.map(x=>x.th),text:labels.map(x=>x.text),textfont:{size:el.clientWidth>480?13:10.5,color:MUTED},hoverinfo:'skip'});
      const image=sp.findIndex(x=>x.task==='image');
      if(image>=0) traces.push({type:'scatterpolar',mode:'lines+markers',r:[0,sp[image].values[OURS]],theta:[theta[image],theta[image]],line:{color:COLORS[P.device],width:2},marker:{size:[0,11],color:COLORS[P.device],line:{color:WHITE,width:1.5}},hovertemplate:'Image retrieval<extra></extra>'});
      await plot(el,traces,{margin:{l:9,r:9,t:5,b:5},polar:{bgcolor:'rgba(0,0,0,0)',radialaxis:{range:[0,140],tickvals:[25,50,75,100],ticktext:['25','50','75','100%'],tickfont:{size:9,color:'#637084'},showline:false,gridcolor:GRID,angle:90,tickangle:90,fixedrange:true},angularaxis:{rotation:90,direction:'clockwise',thetaunit:'degrees',tickmode:'array',tickvals:theta,showticklabels:false,ticks:'',gridcolor:'#ffffff08',showline:false}}});
      const paths=[...el.querySelectorAll('.scatterlayer .trace path.js-line')];
      paths.forEach((p,i)=>{const len=p.getTotalLength();targets.push({p,len,start:.35+pi*.35+i*.13});});
      if(paths[2]){const p=paths[2],orb=document.createElementNS('http://www.w3.org/2000/svg','circle');orb.setAttribute('r','3');orb.setAttribute('fill',WHITE);orb.style.cssText='pointer-events:none;filter:drop-shadow(0 0 4px #b5d7ff)';p.parentNode.append(orb);orbits.push({p,orb,len:p.getTotalLength(),pi});}
    }));
    return {update(t){targets.forEach(({p,len,start})=>reveal(p,len,clamp((t-start)/2.5)));orbits.forEach(({p,orb,len,pi})=>{const q=p.getPointAtLength(((t*.035+pi/3)%1)*len);orb.setAttribute('cx',q.x);orb.setAttribute('cy',q.y);orb.style.opacity=t>3?'.85':'0';});root.dataset.phase=String(Math.floor(t/5)%3);[...root.querySelectorAll('.profile-panel')].forEach((p,i)=>p.classList.toggle('focused',Math.floor(Math.max(0,t-4)/5)%3===i));},plots:nodes};
  }
  // Adapted renderAdaptRanks(): foundation models that ran all four strategies.
  async function ranks(root){
    const P=D.ranks.eeg,ST=P.strategies,names=P.names,N=names.length;
    const R=ST.map((_,i)=>Object.fromEntries([...names].sort((a,b)=>P.scores[b][i]-P.scores[a][i]).map((m,k)=>[m,k+1])));
    root.innerHTML=`<div class="rank-topline"><span>EEG, ${N} базовых моделей</span><div class="rank-live"><i></i><b></b><small></small></div><span>МЕСТО В РЕЙТИНГЕ ↑</span></div><div class="rank-plot bench-plot"></div><div class="rank-stages">${['Заморожен, linear probe','Заморожен, attentive probe','LoRA, rank 8','Полная адаптация'].map((s,i)=>`<span data-rank-stage="${i}"><i>${String(i+1).padStart(2,'0')}</i>${s}</span>`).join('')}</div>`;
    const el=root.querySelector('.rank-plot'),traces=[],annotations=[];
    const short=m=>m===OURS?'UBM':m;
    names.filter(m=>m!==OURS).concat(OURS).forEach((m,mi)=>{
      const ours=m===OURS,stable=R[0][m]===R[1][m],col=ours?WHITE:stable?'#5187c2':'#526073';
      traces.push({type:'scatter',mode:'lines+markers',name:m,x:[0,1,2,3],y:ST.map((_,i)=>R[i][m]),
        line:{color:col,width:ours?4:1.25},marker:{size:ours?10:4.5,color:col,line:{color:ours?'#5aa2ff':col,width:ours?2:0}},
        customdata:P.scores[m],text:ST.map((_,i)=>['linear probe','attentive probe','LoRA','AP-FT'][i]),hovertemplate:`<b>${esc(m)}</b><br>%{text}: место %{y} / ${N}<br>NB-EEG score: %{customdata}<extra></extra>`});
      for(const i of [0,3]) annotations.push({x:i===0?-.08:3.08,y:R[i][m],xanchor:i===0?'right':'left',showarrow:false,text:esc(short(m)),font:{size:el.clientWidth>1450?13:11,color:ours?WHITE:MUTED},yshift:0});
    });
    for(let i=0;i<4;i++)traces.push({type:'scatter',mode:'lines',x:[i,i],y:[.5,N+.5],line:{color:'#ffffff0c',width:1,dash:'dot'},hoverinfo:'skip'});
    // Put the vertical guides behind the data.
    traces.unshift(...traces.splice(-4));
    await plot(el,traces,{margin:{l:0,r:0,t:12,b:10},annotations,xaxis:{range:[-.95,3.95],showgrid:false,showticklabels:false,zeroline:false,fixedrange:true},yaxis:{range:[N+.7,.15],visible:false,fixedrange:true},hovermode:'closest'});
    const lines=[...el.querySelectorAll('.scatterlayer .trace path.js-line')].slice(4),lengths=lines.map(p=>p.getTotalLength());
    const points=[...el.querySelectorAll('.scatterlayer .trace .points')];
    const guide=document.createElement('div');guide.className='rank-cursor';guide.innerHTML='<i></i><b></b>';el.append(guide);
    const stages=[...root.querySelectorAll('[data-rank-stage]')],live=root.querySelector('.rank-live'),heading=live.querySelector('b'),num=live.querySelector('small');
    return {duration:9.5,update(t){const stage=Math.min(3,Math.floor(Math.max(0,t-1.4)/1.8));root.dataset.phase=String(stage);stages.forEach((s,i)=>s.classList.toggle('on',i===stage));heading.textContent=['Linear probe','Attentive probe','LoRA, rank 8','Полная адаптация'][stage];num.textContent='UBM: '+ru(P.scores[OURS][stage],1)+' NB-EEG';lines.forEach((p,i)=>reveal(p,lengths[i],clamp((t-.3-i*.045)/3)));points.forEach((p,i)=>p.style.opacity=clamp((t-.5-i*.03)/2));guide.style.left=(el._fullLayout.xaxis.l2p(stage)+el._fullLayout.margin.l)+'px';guide.style.top=el._fullLayout.margin.t+'px';guide.style.height=el._fullLayout.yaxis._length+'px';guide.querySelector('b').style.top=el._fullLayout.yaxis.l2p(1)+'px';guide.style.opacity=t>3?'1':'0';},plots:[el]};
  }
  // Adapted renderCapability(): evenly spaced levels; clean channel count after a break.
  async function capability(root){
    const models=[OURS,'SimpleConvTimeAgg','Handcrafted'],colors=[WHITE,'#5aa2ff','#a891c3'];
    root.innerHTML='<div class="capability-grid">'+[['fewshot','Мало обучающих данных','Доля обучающей выборки'],['spatial','Мало входных каналов','Число каналов']].map(([key,title,axis])=>`<div class="cap-panel"><div class="bench-panel-head"><b>${title}</b><span>EEG Lite, 8 задач</span></div><div class="cap-plot bench-plot" data-sweep="${key}"></div><div class="cap-readout"></div><div class="cap-axis">${axis}</div></div>`).join('')+'</div><div class="bench-legend capability-legend">'+models.map((m,i)=>lineLegend(m,colors[i])).join('')+'</div>';
    const plots=[...root.querySelectorAll('.cap-plot')],motions=[];
    await Promise.all(plots.map(async(el,ci)=>{
      const sw=ci?D.spatial:D.fewshot,brk=!!ci,pos=brk?[0,1,2,4]:[0,1,2,3],labels=ci?['2','4','8','все']:['1%','3%','10%','100%'];
      const traces=[];
      if(sw.chance)traces.push({type:'scatter',mode:'lines',x:pos,y:pos.map(()=>sw.chance.reduce((s,n)=>s+n,0)/sw.chance.length*100),line:{color:'#6c7889',width:1,dash:'dot'},hoverinfo:'skip'});
      [...models].reverse().forEach(m=>{
        const j=models.indexOf(m),y=sw.models[m].y.map(v=>v*100),mk={size:j?6:9,color:colors[j],line:{color:'#0c0e12',width:1.5}},cut=brk?3:4;
        traces.push({type:'scatter',mode:'lines+markers',name:m,x:pos.slice(0,cut),y:y.slice(0,cut),text:labels.slice(0,cut),line:{color:colors[j],width:j?2:3.2},marker:mk,hovertemplate:`<b>${esc(m)}</b><br>%{text}: %{y:.2f}<extra></extra>`});
        if(brk)traces.push({type:'scatter',mode:'lines+markers',name:m,x:pos.slice(2),y:y.slice(2),text:labels.slice(2),line:{color:colors[j],width:j?2:3.2,dash:'dot'},marker:{...mk,size:[0,mk.size]},hovertemplate:`<b>${esc(m)}</b><br>%{text}: %{y:.2f}<extra></extra>`});
      });
      const shapes=[];
      await plot(el,traces,{margin:{l:45,r:22,t:22,b:35},shapes,xaxis:{range:[-.18,pos.at(-1)+.3],tickvals:pos,ticktext:labels,tickfont:{size:13,color:'#c7d0de'},showgrid:false,zeroline:false,showline:true,linecolor:'#ffffff24',fixedrange:true},yaxis:{range:[0,45],dtick:10,tickfont:{size:11},title:{text:'Нормированный score',font:{size:11},standoff:6},gridcolor:GRID,zeroline:false,fixedrange:true}});
      const overlay=document.createElement('div');overlay.className='cap-cursor';overlay.innerHTML='<i></i>'+models.map((_,i)=>`<b style="--ink:${colors[i]}"></b>`).join('');el.append(overlay);
      const tracesDOM=[...el.querySelectorAll('.scatterlayer .trace')].slice(sw.chance?1:0);
      const paths=tracesDOM.flatMap(n=>[...n.querySelectorAll('path.js-line')]);
      const points=tracesDOM.flatMap(n=>[...n.querySelectorAll('.points')]);
      motions.push({el,sw,pos,labels,overlay,readout:el.nextElementSibling,paths,points,lens:paths.map(p=>p.getTotalLength())});
    }));
    return {duration:9.5,update(t){const stage=Math.min(3,Math.floor(Math.max(0,t-1.4)/1.8));root.dataset.phase=String(stage);motions.forEach(({el,sw,pos,labels,overlay,readout,paths,points,lens})=>{
      paths.forEach((p)=>reveal(p,p.getTotalLength(),clamp((t-.1)/1.1)));
      points.forEach(p=>p.style.opacity=clamp((t-1.0)/.25));
      const x=el._fullLayout.xaxis.l2p(pos[stage])+el._fullLayout.margin.l;overlay.style.left=x+'px';overlay.style.top=el._fullLayout.margin.t+'px';overlay.style.height=el._fullLayout.yaxis._length+'px';
      [...overlay.querySelectorAll('b')].forEach((n,j)=>n.style.top=el._fullLayout.yaxis.l2p(sw.models[models[j]].y[stage]*100)+'px');
      const key=el.dataset.sweep==='fewshot'?labels[stage]+' данных':['2 канала','4 канала','8 каналов','все каналы'][stage];
      readout.innerHTML=`<span>${key}</span>`+models.map((m,j)=>`<b style="color:${colors[j]}">${ru(sw.models[m].y[stage]*100,2)}<small>${j?m:'UBM'}</small></b>`).join('');
    });},plots};
  }
  // The conclusion reuses the site's particle vocabulary; this is decorative geometry.
  async function recap(root){
    root.innerHTML='<canvas aria-hidden="true"></canvas><div class="recap-labels"><div><span>01 / RETRIEVAL</span><b>Точнее кандидаты</b><p>Выше AUC на EEG, MEG и fMRI</p></div><div><span>02 / АДАПТАЦИЯ</span><b>Гибкая настройка</b><p>Probe → LoRA → полная адаптация</p></div><div><span>03 / МАЛЫЕ ДАННЫЕ</span><b>Полезное предобучение</b><p>Сильнее при 1% данных EEG Lite</p></div></div>';
    const c=root.querySelector('canvas'),ctx=c.getContext('2d'),labels=[...root.querySelectorAll('.recap-labels>div')];
    const pts=Array.from({length:270},(_,i)=>({a:i*2.39996323,r:Math.sqrt((i%90)/90),group:Math.floor(i/90)}));
    function draw(t){const w=root.clientWidth,h=root.clientHeight,dpr=Math.min(devicePixelRatio,2);if(c.width!==Math.round(w*dpr)||c.height!==Math.round(h*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(h*dpr);}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const radius=Math.min(w/7,h*.42),cy=h*.34;const centers=[w/6,w/2,w*5/6],colors=['#5aa2ff','#2fd3bb','#f472b6'];
      pts.forEach((p,i)=>{const enter=clamp((t-p.group*.5)/2),a=p.a+t*.045*(p.group%2?-1:1),r=radius*p.r, x=centers[p.group]+Math.cos(a)*r,y=cy+Math.sin(a)*r*.54;ctx.globalAlpha=enter*(.25+.65*(1-p.r*.5));ctx.fillStyle=colors[p.group];ctx.beginPath();ctx.arc(x,y,i%8?1.3:2,0,Math.PI*2);ctx.fill();if(i%3===0){const b=a+.45;ctx.globalAlpha=.12*enter;ctx.strokeStyle=colors[p.group];ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(centers[p.group]+Math.cos(b)*r,cy+Math.sin(b)*r*.54);ctx.stroke();}});ctx.globalAlpha=1;labels.forEach((n,i)=>n.style.opacity=clamp((t-i*.45)/1.2));}
    return {update:draw,plots:[]};
  }
  const builders={profiles,ranks,capability,recap,...window.createBenchmarkV4({plot,reveal,clamp,ru,esc,lineLegend}),wearableRecSys:window.createWearablesV4({clamp,reveal}),encoderDetail:r=>window.buildEncoderV3(r),pretrainDetail:r=>window.buildPretrainV3(r),adaptationDetail:r=>window.buildAdaptV3(r)};
  function tick(now){raf=0;if(!current||paused)return;if(!document.hidden){elapsed+=last?(now-last)/1000:0;current.update(reduced?(current.duration||25):elapsed);}last=now;if(!reduced&&(!current.duration||elapsed<current.duration))raf=requestAnimationFrame(tick);}
  function stop(){token++;cancelAnimationFrame(raf);raf=0;last=0;current?.plots.forEach(p=>Plotly.purge(p));current=null;}
  async function enter(slide){stop();const root=slide.querySelector('[data-rec]');if(!root)return;const id=token;elapsed=0;failure=null;root.dataset.ready='false';root.removeAttribute('data-error');fit(root);try{const result=await builders[root.dataset.rec](root);if(id!==token){result.plots.forEach(p=>Plotly.purge(p));return;}current={...result,root};root.dataset.ready='true';current.update(reduced?(current.duration||25):0);if(!paused&&!reduced)raf=requestAnimationFrame(tick);}catch(e){if(id===token){failure=String(e);root.dataset.error=failure;console.error('Benchmark scene:',e);}}}
  let resizeFrame=0;
  async function resizeCurrent(){
    const view=current;if(!view)return;
    // Resizing an old, tall SVG can temporarily expose the slide's scrollbar.
    // Remeasure after Plotly finishes, so removing that scrollbar cannot leave
    // a plot ten pixels narrower than its container.
    for(let pass=0;pass<3;pass++){
      if(current!==view)return;
      fit(view.root);
      const jobs=view.plots.flatMap(p=>{
        const w=p.clientWidth,h=p.clientHeight;
        return w>0&&h>0&&p._fullLayout&&(Math.abs(w-p._fullLayout.width)>1||Math.abs(h-p._fullLayout.height)>1)
          ? [Plotly.relayout(p,{width:w,height:h})] : [];
      });
      if(!jobs.length)return;
      try{await Promise.all(jobs);}catch(e){if(current===view)console.error('Benchmark resize:',e);return;}
    }
  }
  function scheduleResize(){cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{
    resizeCurrent();
  });}
  addEventListener('resize',scheduleResize);
  // A scrollbar can disappear on the following paint. Observe the container,
  // but defer every write to RAF to avoid ResizeObserver feedback warnings.
  const ro=new ResizeObserver(scheduleResize);
  document.querySelectorAll('[data-rec]').forEach(p=>ro.observe(p));
  window.RecScenes={enter,stop,pause(on){paused=on;last=0;if(on){cancelAnimationFrame(raf);raf=0;}else if(current&&!reduced&&!raf)raf=requestAnimationFrame(tick);},state:()=>({running:!!raf,elapsed,paused,ready:!!current,error:failure,type:current?.root.dataset.rec})};
  document.addEventListener('visibilitychange',()=>{last=0;});
})();
