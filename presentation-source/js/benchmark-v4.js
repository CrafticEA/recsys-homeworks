/* v4: explicit model families, simultaneous task atlas and a labelled RecSys
 * research scenario. All measured values come from the frozen NeuralBench data.
 * The wearable/personalized-ranking route is a hypothesis, not a UBM experiment.
 */
window.createBenchmarkV4=deps=>{
  const {plot,reveal,clamp,ru,esc}=deps,base=window.createBenchmarkV2(deps);
  const D=window.RECSYS_DATA,OURS='Universal Brain Model',WHITE='#eef3fc';
  const C={eeg:'#5aa2ff',meg:'#2fd3bb',fmri:'#f472b6'},L={eeg:'EEG',meg:'MEG',fmri:'fMRI'};
  const kinds=['image','video','speech','word','sentence','music'];
  const names={image:'Изображения',video:'Видео',speech:'Речь',word:'Слова',sentence:'Предложения',music:'Музыка'};
  async function retrievalProfiles(root){
    const scene=await base.retrievalProfiles(root);
    root.querySelectorAll('.profile-panel').forEach((panel,k)=>{
      const P=D.comparison[k];
      panel.querySelector('.bench-panel-head span').textContent='IMAGE RETRIEVAL';
      panel.querySelector('.v2-opponent:not(.foundation) small').textContent=P.device==='fmri'?'Transformer с нуля':'CNN с нуля';
      panel.querySelector('.v2-opponent.foundation small').textContent='Предобученный энкодер';
      panel.querySelector('.v2-basic').outerHTML='<div class="v4-basic-models">'+P.basics.map(r=>`<div><span>${r.name==='Handcrafted'?'Признаки + ridge':r.name==='FmriLinear'?'Линейная модель':r.name==='FmriMlp'?'MLP':'EEGNet, CNN'}</span><b>${ru(r.mean,4)}</b></div>`).join('')+'</div>';
    });
    return scene;
  }
  async function retrievalAdaptation(root){
    const scene=await base.retrievalAdaptation(root),update=scene.update;
    await Promise.all(scene.plots.map(el=>Plotly.relayout(el,{
      'xaxis.ticktext':['Linear<br>probing','Attentive<br>probing','LoRA','Full<br>fine-tuning'],
      'xaxis.tickfont.size':el.clientWidth<350?10:12,'xaxis.range':[-.35,3.35],
      'margin.b':48,'margin.r':25
    })));
    root.querySelectorAll('.adapt-panel').forEach((panel,k)=>{
      const a=D.comparison[k].adaptation[OURS],gap=a[3].mean-a[2].mean;
      panel.querySelector('.adapt-readout').classList.add('v4-adapt-readout');
      panel.querySelector('.adapt-readout').innerHTML=`<div class="v4-adapt-values">${[1,2,3].map(i=>`<div data-regime="${i}"><span>${['','Attentive probing','LoRA','Full fine-tuning'][i]}</span><b>${ru(a[i].mean,4)}</b></div>`).join('')}</div><div class="v4-adapt-gap"><span>LoRA → Full fine-tuning</span><b>${ru(gap,4)} <small>AUC</small></b></div>`;
    });
    // The original animated cursor is retained; the three key results remain
    // visible together instead of being overwritten by the current phase.
    const rows=[...root.querySelectorAll('.v4-adapt-readout')].map(n=>n.innerHTML);
    return {...scene,update(t){update(t);root.querySelectorAll('.adapt-readout').forEach((n,k)=>{
      n.innerHTML=rows[k];n.querySelectorAll('[data-regime]').forEach(x=>x.classList.toggle('on',+x.dataset.regime===+root.dataset.phase));
      n.querySelector('.v4-adapt-gap').style.opacity=String(.35+.65*clamp((t-5.8)/.8));
    });}};
  }
  async function retrievalAtlas(root){
    root.innerHTML=`<div class="v4-atlas-layout"><div class="v4-atlas-left"><div class="v4-atlas-totals"><div><b>${D.summary.higherMean}<small> / ${D.summary.n}</small></b><span>выше лучшей модели под задачу</span></div><div><b>${D.summary.higherAll}<small> / ${D.summary.n}</small></b><span>выше соперников всех семейств</span></div></div><div class="v4-atlas-plot bench-plot"></div></div><div class="v4-atlas-table"><div class="v4-atlas-header"><span>Контент</span>${['eeg','meg','fmri'].map(d=>`<b style="color:${C[d]}">${L[d]}</b>`).join('')}</div>${kinds.map(task=>`<div class="v4-atlas-row" data-content="${task}"><span>${names[task]}</span>${['eeg','meg','fmri'].map(dev=>{const r=D.retrievalTasks.find(r=>r.task===task&&r.device===dev);return r?`<div class="v4-atlas-cell ${r.delta<0?'negative':''}" style="--device:${C[dev]}" title="${esc(r.classic.name)}: ${ru(r.classic.mean,4)}; UBM: ${ru(r.ours.mean,4)}; Δ ${ru(r.delta,4)}"><b>${ru(r.ours.mean,4)}</b><small>${r.delta>0?'+':''}${ru(r.delta,4)}</small></div>`:'<div class="v4-atlas-cell absent" aria-label="В выбранном срезе нет этой задачи">—</div>';}).join('')}</div>`).join('')}<div class="v4-atlas-key"><span>UBM AUC</span><span>Δ к лучшей модели под задачу</span></div></div></div>`;
    const el=root.querySelector('.v4-atlas-plot'),traces=['eeg','meg','fmri'].map(dev=>{
      const rows=D.retrievalTasks.filter(r=>r.device===dev);
      return {type:'scatter',mode:'markers',name:L[dev],x:rows.map(r=>r.classic.mean),y:rows.map(r=>r.ours.mean),
        marker:{size:rows.map(r=>r.task==='image'?11:8),color:C[dev],line:{color:'#0b0e13',width:1.2},symbol:dev==='eeg'?'circle':dev==='meg'?'diamond':'square'},
        error_x:{type:'data',array:rows.map(r=>r.classic.sd),color:C[dev],thickness:1,width:2},error_y:{type:'data',array:rows.map(r=>r.ours.sd),color:C[dev],thickness:1,width:2},
        hovertemplate:rows.map(r=>`<b>${L[dev]}, ${names[r.task]}</b><br>UBM: ${ru(r.ours.mean,4)} ± ${ru(r.ours.sd,4)}<br>${esc(r.classic.name)}: ${ru(r.classic.mean,4)} ± ${ru(r.classic.sd,4)}<extra></extra>`)};
    });
    await plot(el,traces,{margin:{l:55,r:15,t:16,b:48},showlegend:true,legend:{orientation:'h',x:.05,y:1.1,font:{size:10}},
      xaxis:{range:[.49,.98],dtick:.1,title:{text:'Лучшая модель под задачу, AUC',font:{size:11}},gridcolor:'#ffffff10',zeroline:false,fixedrange:true},
      yaxis:{range:[.49,.98],dtick:.1,title:{text:'UBM, AUC',font:{size:11}},gridcolor:'#ffffff10',zeroline:false,fixedrange:true},
      shapes:[{type:'line',x0:.49,y0:.49,x1:.98,y1:.98,line:{color:'#8190a366',width:1,dash:'dot'}}],
      annotations:[{x:.505,y:.965,text:'UBM выше',xanchor:'left',showarrow:false,font:{size:11,color:WHITE}}]});
    const dots=[...el.querySelectorAll('.scatterlayer .trace')].flatMap((trace,k)=>[...trace.querySelectorAll('.point')].map((node,i)=>({node,row:D.retrievalTasks.filter(r=>r.device===['eeg','meg','fmri'][k])[i]})));
    return {plots:[el],duration:9.2,update(t){const phase=Math.min(5,Math.floor(Math.max(0,t-1.0)/1.2)),kind=kinds[phase];root.dataset.phase=String(phase);
      root.querySelectorAll('.v4-atlas-row').forEach(n=>n.classList.toggle('focused',n.dataset.content===kind&&t<8.5));
      dots.forEach(({node,row},i)=>{node.style.opacity=String(clamp((t-i*.025)/.5)*(t>=8.5||row.task===kind?1:.4));node.style.strokeWidth=row.task===kind&&t<8.5?'2.5px':'1.2px';});
    }};
  }
  async function recSysOutlook(root){
    const tx=(x,y,s,cls='v4-out-text',extra='')=>`<text x="${x}" y="${y}" class="${cls}" ${extra}>${s}</text>`;
    const path=(d,cls='v4-out-wire')=>`<path d="${d}" class="${cls}"/>`;
    let s='<defs><marker id="v4-out-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8" fill="#8ac0ff"/></marker></defs>';
    s+=tx(35,38,'ИЗМЕРЕННЫЙ РЕЗУЛЬТАТ','v4-out-eyebrow')+tx(35,76,'Image retrieval','v4-out-label');
    D.comparison.forEach((P,i)=>{const y=117+i*77;
      s+=`<g class="v4-out-result" data-i="${i}">${tx(35,y,L[P.device],'v4-out-device',`style="fill:${C[P.device]}"`)}${tx(111,y+4,'+'+ru(P.image[0].mean-P.image[2].mean,4),'v4-out-number')}${tx(285,y,'AUC','v4-out-small')}${tx(111,y+28,'к '+P.image[2].name,'v4-out-small')}</g>`;
      s+=path(`M340 ${y-8}C430 ${y-8} 415 168 493 168`,'v4-out-proof-route');
    });
    s+=`<g class="v4-out-core">${path('M493 168H523')}`;
    for(let i=0;i<95;i++){const a=i*2.39996323,r=16+Math.sqrt(i/95)*77,x=625+Math.cos(a)*r,y=168+Math.sin(a)*r*.65;s+=`<circle class="v4-out-particle" cx="${x}" cy="${y}" r="${i%7?1.7:2.5}"/>`;}
    s+=tx(625,176,'UBM','v4-out-core-name','text-anchor="middle"')+tx(625,273,'LoRA ≈ Full fine-tuning','v4-out-label','text-anchor="middle"')+tx(625,307,'Разрыв 0,0054–0,0067 AUC','v4-out-small','text-anchor="middle"')+'</g>';
    s+=tx(940,76,'Шесть видов контента','v4-out-label');
    kinds.forEach((k,i)=>{const x=940+(i%2)*202,y=116+Math.floor(i/2)*62;s+=`<g class="v4-out-content" data-i="${i}"><rect x="${x}" y="${y}" width="175" height="42" rx="5"/>${tx(x+13,y+27,names[k])}</g>`;});
    s+=path('M727 168H900','v4-out-proof-route')+tx(940,331,'13/16 выше лучшей модели под задачу','v4-out-small');
    s+=path('M35 370H1325','v4-out-divider');
    s+=tx(35,411,'ПЕРСПЕКТИВА RECSYS','v4-out-eyebrow')+tx(1325,411,'Сценарий для проверки','v4-out-small','text-anchor="end"');
    s+='<g class="v4-out-future">';
    s+=path('M69 514V489C69 442 136 440 143 484L156 506H142V539H112V561','v4-out-head')+path('M70 480Q105 456 140 480','v4-out-band');
    for(let i=0;i<5;i++)s+=`<circle cx="${78+i*13}" cy="${477-Math.sin(i/4*Math.PI)*9}" r="3" class="v4-out-electrode"/>`;
    s+=tx(35,593,'Носимый EEG','v4-out-label');
    const blocks=[{x:220,w:185,a:'Общий',b:'энкодер'},{x:475,w:185,a:'Контекстный',b:'вектор'},{x:730,w:255,a:'Персональный',b:'ранжировщик'},{x:1090,w:225,a:'Каталог',b:'контента'}];
    blocks.forEach(b=>s+=`<rect class="v4-out-future-block" x="${b.x}" y="474" width="${b.w}" height="72" rx="6"/>${tx(b.x+b.w/2,504,b.a,'v4-out-text','text-anchor="middle"')}${tx(b.x+b.w/2,529,b.b,'v4-out-text','text-anchor="middle"')}`);
    ['M157 510H216','M409 510H471','M664 510H726','M1086 510H989'].forEach(d=>s+=path(d,'v4-out-future-route'));
    s+=path('M857 611V550','v4-out-history-route')+tx(857,642,'История взаимодействий','v4-out-small','text-anchor="middle"')+'</g>';
    root.innerHTML=`<div class="v3-space v4-outlook"><svg viewBox="0 0 1360 680" role="img" aria-label="Результаты image retrieval и LoRA измерены в NeuralBench. Нижняя пунктирная схема — будущий сценарий EEG-контекста вместе с историей взаимодействий для персонального ранжирования.">${s}</svg></div>`;
    const routes=[...root.querySelectorAll('.v4-out-proof-route,.v4-out-future-route,.v4-out-history-route')];
    return {plots:[],duration:9.5,update(t){root.dataset.phase=String(Math.min(4,Math.floor(t/1.8)));
      root.querySelectorAll('.v4-out-result').forEach((n,i)=>n.style.opacity=String(clamp((t-i*.3)/.6)));
      root.querySelectorAll('.v4-out-particle').forEach((n,i)=>n.style.opacity=String(clamp((t-.8-i*.009)/.6)*(.35+(i%5)*.13)));
      root.querySelectorAll('.v4-out-content').forEach((n,i)=>n.style.opacity=String(clamp((t-1.6-i*.15)/.45)));
      root.querySelector('.v4-out-future').style.opacity=String(.12+.88*clamp((t-3.7)/.8));
      routes.forEach((p,i)=>{const z=clamp((t-(i<4?.3+i*.2:4.2+(i-4)*.35))/.7);if(p.classList.contains('v4-out-proof-route'))reveal(p,p.getTotalLength(),z);else p.style.opacity=String(z);});
    }};
  }
  return {...base,retrievalProfiles,retrievalAdaptation,retrievalAtlas,recSysOutlook};
};
