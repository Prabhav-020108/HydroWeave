// Station selection is local to a saved run. Only explicit notebook saves write to SQLite.
const labStations=[
  ["bench","3D bench"],["probes","Moisture probes"],["compare","Compare runs"],
  ["balance","Balance"],["tensile","Tensile test"],["swell","Swelling"],
  ["micro","Microscope"],["fields","Field views"]
];
function lab(d){
  if(!d.run)return heading("Virtual Laboratory","Simulate moisture transport through the laminate.")+
    empty("No simulation selected","Run an experiment to open the laboratory.",
      button("Open Experiment Setup","nav","arrow","primary",'data-value="setup"'),"monitor");
  const r=d.run,c=d.run_config,key=d.active.id+d.run_id;
  if(ui.lab?.key!==key){
    ui.frame=0;
    ui.lab={key,station:"bench",speed:1,probes:[3,Math.floor((r.depth_mm.length-1)/2)],
      immersed:false,massIndex:0,swell:0,tension:0,zoom:1};
  }
  const s=ui.lab.station;
  const timed=["bench","fields","probes","compare"].includes(s);
  const stations={bench:benchPanel,fields:fieldViewer,probes:probePanel,compare:comparePanel,
    balance:balancePanel,tensile:tensilePanel,swell:swellingPanel,micro:microPanel};
  const timeline=`<div class="timeline">
    <div class="actions">${iconButton("play","play","Play solver frames")}${iconButton("pause","pause","Pause playback")}${iconButton("reset","reset","Reset to time zero")}</div>
    <input type="range" min="0" max="${r.times.length-1}" step="1" value="${ui.frame}" aria-label="Simulation time" data-frame>
    <output data-time></output><select aria-label="Playback speed" data-speed>${[.5,1,2,4].map(n=>option(n,n+"×",ui.lab.speed)).join("")}</select></div>`;
  const readout=timed?`<dl class="kv"><dt>Moisture change</dt><dd data-average></dd>
    <dt>Effective diffusivity</dt><dd>${exp(r.diffusivity_mm2_s)} mm²/s</dd></dl>`:"";
  return heading("Virtual Laboratory","Explore a simulated exposure or inspect published measurements.",
    button("Lab notebook ("+d.observations.length+")","lab-book","file"))+
    `<div class="stations">${segments(labStations,s,"lab-station")}</div>
    <div class="lab-grid workbench"><div class="stack"><section class="card instrument">
    ${stations[s](d)}${timed&&(s!=="compare"||d.peer)?timeline:""}</section>
    ${timed?callout("Through-thickness diffusion","The same 1D field extends across the width. Both faces are exposed. Thickness is exaggerated for visibility."):""}
    </div><aside class="stack"><section class="card pad">
    <h2>Specimen rack</h2>${runPicker(d)}
    ${rowList([["Laminate",d.layups[c.layup]],["Thickness",fmt(c.thickness_mm,4)+" mm"],["Exposure",d.phases[c.phase]]])}
    ${readout}<details><summary>Solver checks</summary>${rowList([["Mass balance residual",exp(r.balance)+" pp"],
      ["Analytical discrepancy",exp(r.benchmark)+" pp"],["Through-thickness cells",r.depth_mm.length]])}</details>
    </section><section class="card pad stack">
    ${button("Record observation","lab-record","file","primary w-full")}
    ${button("Results Studio","nav","chart","w-full",'data-value="results"')}
    ${button("Change Parameters","nav","sliders","w-full",'data-value="setup"')}
    </section>${r.warnings.map(w=>callout("",safe(w),"info","warn")).join("")}</aside></div>`;
}

function labClick(root,d,action,value,render,send){
  const l=ui.lab;
  if(action==="lab-station"){
    if(value!==l.station){
      if([value,l.station].includes("compare"))ui.frame=0;
      l.station=value;
      render();
    }
  }else if(action==="lab-immerse"){
    l.immersed=!l.immersed;
    ui.frame=0;
    updateFrame(root,d);
  }else if(action==="lab-record"){
    const reading=l.reading;
    modal(root,"Record observation",`<p class="lab-entry">${safe(reading)}</p>
      <label class="label" for="lab-note">Notes (optional)</label><textarea id="lab-note" name="note" maxlength="1500"></textarea>`,
      (form,dialog)=>{dialog.close();send("observation",{id:d.run_id,reading,note:form.get("note")});},"Save observation");
  }else if(action==="lab-book"){
    const c=d.run_config;
    const header=[d.active.title,c.name+" · "+d.layups[c.layup]+" · "+c.thickness_mm+" mm",d.phases[c.phase]+" · "+c.minutes+" min",
      "Transport source: "+(d.run.doi||"Uploaded CSV"),"Published station data: "+d.source_doi,...d.run.warnings].join("\n");
    const entries=d.observations.map(o=>[o.time,o.reading,o.note].filter(Boolean).join("\n"));
    modal(root,"Lab notebook",`<div class="lab-entry">${safe(header)}</div>`+
      (entries.length?entries.map(e=>`<hr><p class="lab-entry">${safe(e)}</p>`).join(""):
        "<p>Use Record observation to save the current reading with a note.</p>"),
      (_,dialog)=>{
        download([header,...entries].join("\n\n"),"text/plain;charset=utf-8","HydroWeave-"+d.run_id+".txt");
        dialog.close();
      },"Download summary");
  }
}

function mountLab(root,d,render,send,pause){
  const l=ui.lab,card=root.querySelector(".instrument");
  l.reading="";
  if(l.station==="bench")root.bench=createBench(card,d);
  if(l.station==="probes")mountProbes(card,d,pause);
  if(l.station==="compare"&&d.peer){
    card.querySelector("[data-peer]").onchange=e=>{pause();ui.frame=0;send("lab_peer",{id:e.target.value});};
  }
  if(l.station==="balance")mountBalance(card,d,render);
  if(l.station==="swell")mountSwelling(card,d);
  if(l.station==="micro")mountMicro(card);
  if(l.station==="tensile")mountTensile(card,d);
  updateFrame(root,d);
  if(!l.reading){
    root.querySelector('[data-action="lab-record"]').disabled=true;
    root.querySelector("[data-average]")?.replaceChildren("—");
  }
}

// Align both profiles in physical minutes, interpolating only between computed frames.
function sampleLabRun(r,time){
  const hi=r.times.findIndex(t=>t>=time);
  if(hi===0)return {profile:r.profile[0],average:r.average[0]};
  const j=hi<0?r.times.length-1:hi;
  const a=hi<0?1:(time-r.times[j-1])/(r.times[j]-r.times[j-1]);
  const blend=(v,i)=>v+a*(r.profile[j][i]-v);
  return {profile:r.profile[j-1].map(blend),average:r.average[j-1]+a*(r.average[j]-r.average[j-1])};
}
function updateStation(root,d,i){
  const l=ui.lab,r=d.run,paired=l.station==="compare";
  const end=paired?Math.min(r.times.at(-1),d.peer.times.at(-1)):r.times.at(-1);
  const time=paired?end*i/(r.times.length-1):r.times[i];
  const primary=paired?sampleLabRun(r,time):null;
  const avg=paired?primary.average:r.average[i];
  root.querySelector("[data-time]").textContent=fmt(time,2)+" / "+fmt(end,2)+" min";
  root.querySelector("[data-average]").textContent=fmt(avg,3)+"%";
  l.reading=`Simulated · ${fmt(time,4)} min · Average ${fmt(avg,4)}%`;
  if(l.station==="bench"){
    if(i)l.immersed=true;
    root.bench.update(i,l.immersed);
  }
  if(l.station==="probes")updateProbes(root,d,i);
  if(paired)updateCompare(root,d,time,primary);
  return l.station!=="fields";
}
function strip(values,min,max){
  return "linear-gradient(to bottom,"+values.map(v=>heatColor((v-min)/(max-min||1))).join(",")+")";
}
function labLegend(min,max){
  return `<div class="lab-legend">${fmt(min)}% <i></i> ${fmt(max)}% <span>Moisture change</span></div>`;
}
function probePanel(d){
  const r=d.run;
  return `<div class="pad stack">
    <div><h2>Inside the laminate</h2><p class="small">Drag A and B through the section, or use the depth sliders. Each reading samples one simulated cell.</p></div>
    <div class="sample-section" data-section>${["A","B"].map((name,n)=>`<span data-pin="${n}"><b>${name}</b></span>`).join("")}</div>
    ${labLegend(Math.min(r.initial,r.surface),Math.max(r.initial,r.surface))}
    <div class="lab-pair">${["A","B"].map((name,n)=>`<label class="probe-value">Probe ${name} <output></output>
      <input type="range" aria-label="Probe ${name} depth" min="0" max="${r.depth_mm.length-1}" value="${ui.lab.probes[n]}" data-probe="${n}"></label>`).join("")}</div>
    <div class="lab-trace" data-history></div>
    <div class="prediction"><h3>Which probe will change more from its initial value?</h3>
    <p class="small">Predict the larger absolute change after the first 10% of exposure.</p>
    <div class="actions">${["A","B","Tie"].map(x=>`<button type="button" class="btn" data-predict="${x}">${x}</button>`).join("")}</div>
    <p role="status" data-answer></p></div></div>`;
}
function mountProbes(card,d,pause){
  const l=ui.lab,section=card.querySelector("[data-section]"),N=d.run.depth_mm.length;
  const sliders=card.querySelectorAll("[data-probe]");
  function place(n,j){
    l.probes[n]=j;
    sliders[n].value=j;
    card.querySelector("[data-answer]").textContent="";
    updateFrame(card.closest("main"),d);
  }
  sliders.forEach((slider,n)=>slider.oninput=()=>place(n,Number(slider.value)));
  section.onpointerdown=e=>{
    const rect=section.getBoundingClientRect();
    const n=Number(e.target.closest("[data-pin]")?.dataset.pin??(e.clientX<rect.left+rect.width/2?0:1));
    const move=ev=>place(n,Math.max(0,Math.min(N-1,Math.floor((ev.clientY-rect.top)*N/rect.height))));
    section.setPointerCapture(e.pointerId);
    section.onpointermove=move;
    section.onlostpointercapture=()=>{section.onpointermove=null;};
    move(e);
  };
  card.querySelectorAll("[data-predict]").forEach(btn=>btn.onclick=()=>{
    pause();
    const r=d.run;
    ui.frame=Math.round((r.times.length-1)/10);
    const [a,b]=l.probes.map(j=>Math.abs(r.profile[ui.frame][j]-r.initial));
    const answer=Math.abs(a-b)<1e-8?"Tie":a>b?"A":"B";
    card.querySelector("[data-answer]").textContent=`${btn.dataset.predict===answer?"Correct.":"Result: "+answer+"."} At ${fmt(r.times[ui.frame])} min, A changed by ${fmt(a,5)} and B by ${fmt(b,5)} percentage points. Both exposed faces drive diffusion.`;
    updateFrame(card.closest("main"),d);
  });
}
function updateProbes(root,d,i){
  const r=d.run,l=ui.lab;
  root.querySelector("[data-section]").style.background=strip(r.profile[i],Math.min(r.initial,r.surface),Math.max(r.initial,r.surface));
  l.probes.forEach((j,n)=>{
    root.querySelector('[data-pin="'+n+'"]').style.top=(j+.5)*100/r.depth_mm.length+"%";
    const reading=fmt(r.depth_mm[j],6)+" mm · "+fmt(r.profile[i][j],4)+"%";
    root.querySelectorAll(".probe-value output")[n].textContent=reading;
    root.querySelectorAll("[data-probe]")[n].setAttribute("aria-valuetext",reading);
    l.reading+="\n"+(n?"B":"A")+" · "+reading;
  });
  const traces=l.probes.map(j=>r.profile.map((v,k)=>[r.times[k],v[j]]));
  root.querySelector("[data-history]").innerHTML=traceSvg(traces,i,"Time (min)","Moisture (%)");
  const answer=root.querySelector("[data-answer]").textContent;
  if(answer)l.reading+="\n"+answer;
}

// Use fixed axes for the entire playback, drawing only the observed prefix.
function traceSvg(series,i,xlabel,ylabel){
  const all=series.flat(),xs=all.map(p=>p[0]),ys=all.map(p=>p[1]);
  const x0=Math.min(0,...xs),x1=Math.max(...xs),y0=Math.min(0,...ys),y1=Math.max(...ys);
  const x=v=>52+484*(v-x0)/(x1-x0||1),y=v=>126-99*(v-y0)/(y1-y0||1);
  return `<svg viewBox="0 0 560 163" role="img" aria-label="${ylabel} versus ${xlabel}">
    <path d="M52 27H536 M52 76H536 M52 126H536" stroke="#d0e2e3"/>
    <text x="52" y="14">${ylabel}</text><text x="48" y="32" text-anchor="end">${fmt(y1)}</text>
    <text x="48" y="130" text-anchor="end">${fmt(y0)}</text><text x="52" y="148">${fmt(x0,4)}</text>
    <text x="536" y="148" text-anchor="end">${fmt(x1,4)}</text><text x="290" y="154" text-anchor="middle">${xlabel}</text>
    ${series.map((data,n)=>{
      const color=n?"#bc5622":"#087e74",last=data[i];
      const points=data.slice(0,i+1).map(([u,v])=>x(u).toFixed(2)+","+y(v).toFixed(2)).join(" ");
      return `<polyline points="${points}" fill="none" stroke="${color}" stroke-width="2.5" ${n?'stroke-dasharray="6 3"':""}/>
        <circle cx="${x(last[0])}" cy="${y(last[1])}" r="4" fill="${color}"/>`;
    }).join("")}</svg>`;
}

function comparePanel(d){
  const p=d.peer,r=d.run;
  if(!p)return empty("Add a second specimen","Run another scenario in this study to play both fields together.",
    button("Open Experiment Setup","nav","arrow","primary",'data-value="setup"'));
  return `<div class="pad stack"><h2>Side-by-side exposure</h2>
    <label>Second run<select data-peer>${d.active.scenarios.map((row,i)=>row.id===d.run_id?"":option(row.id,(i+1)+". "+row.config.name,p.id)).join("")}</select></label>
    <div class="lab-pair">${[d.run_config,p.config].map((c,n)=>`<div class="stack"><h3>${n?"B":"A"} · ${safe(c.name)}</h3>
       <small>${safe(d.layups[c.layup])} · ${fmt(c.thickness_mm,4)} mm · ${safe(d.phases[c.phase])}</small>
       <div class="sample-section" data-dual></div><strong data-dual-avg></strong></div>`).join("")}</div>
    ${labLegend(Math.min(r.initial,r.surface,p.initial,p.surface),Math.max(r.initial,r.surface,p.initial,p.surface))}
    <strong data-difference></strong><p class="small">Sections use relative depth and a shared colour scale. Readings interpolate between simulated frames up to the shorter duration. Check reference states before interpreting differences.</p>
    ${p.warnings.map(w=>callout("Run B",safe(w),"info","warn")).join("")}</div>`;
}
function updateCompare(root,d,time,primary){
  const a=d.run,b=d.peer;
  const [u,v]=[primary,sampleLabRun(b,time)].map((f,n)=>{
    root.querySelectorAll("[data-dual]")[n].style.background=strip(f.profile,Math.min(a.initial,a.surface,b.initial,b.surface),Math.max(a.initial,a.surface,b.initial,b.surface));
    root.querySelectorAll("[data-dual-avg]")[n].textContent="Mean "+fmt(f.average,4)+"%";
    return f.average;
  });
  const delta="A − B · "+fmt(u-v,4)+" percentage points";
  root.querySelector("[data-difference]").textContent=delta;
  const c=b.config;
  ui.lab.reading+="\nCompared with "+c.name+" ("+b.id+") · "+fmt(v,4)+"%\n"+
    d.layups[c.layup]+" · "+c.thickness_mm+" mm · "+d.phases[c.phase]+"\n"+delta;
}

function massRows(d){
  return d.run.experimental.filter(p=>p.specimen===ui.lab.specimen);
}
function balancePanel(d){
  if(d.run_config.source==="upload")return empty("Mass records unavailable","Uploaded percentage curves omit the reference and measured masses. Select a published run on the specimen rack.");
  const ids=[...new Set(d.run.experimental.map(p=>p.specimen))];
  const l=ui.lab;
  l.specimen??=ids[0];
  const rows=massRows(d);
  return `<div class="pad stack"><div><h2>Weigh a specimen</h2>
    <p class="small">Published masses at the recorded times, independent of simulated geometry and duration.</p></div>
    <label>Published specimen<select data-mass-id>${ids.map(id=>option(id,id,l.specimen)).join("")}</select></label>
    <div class="balance-art"><div class="pan"><i></i></div><div class="scale-body"><output data-weight></output></div></div>
    <div class="actions"><button type="button" class="btn" data-ref>Weigh reference</button><button type="button" class="btn primary" data-weigh>Weigh exposed specimen</button></div>
    <label>Recorded time · <strong data-mass-time></strong><input aria-label="Mass record" type="range" min="0" max="${rows.length-1}" value="${l.massIndex}" data-mass></label>
    <p data-gain></p><small data-mass-source></small></div>`;
}
function mountBalance(card,d,render){
  if(!card.querySelector("[data-mass]"))return;
  const l=ui.lab,rows=massRows(d);
  function weigh(reference){
    const p=rows[l.massIndex],m=reference?p.reference_mg:p.mass_mg;
    const gain=100*(p.mass_mg-p.reference_mg)/p.reference_mg;
    const result=reference?"50% RH reference mass":`100 × (${p.mass_mg} − ${p.reference_mg}) / ${p.reference_mg} = ${fmt(gain,5)}% mass change`;
    card.querySelector("[data-weight]").textContent=m+" mg";
    card.querySelector("[data-gain]").textContent=result;
    card.querySelector("[data-mass-time]").textContent=p.t+" min";
    const origin=p.specimen+" · "+p.file+" · row "+p.row+" · column "+(reference?2:p.column);
    card.querySelector("[data-mass-source]").textContent=origin;
    l.reading="Measured · "+origin+"\n"+(reference?"Reference":p.t+" min")+" · "+m+" mg\n"+result;
  }
  card.querySelector("[data-mass-id]").onchange=e=>{l.specimen=e.target.value;l.massIndex=0;render();};
  card.querySelector("[data-ref]").onclick=()=>weigh(true);
  card.querySelector("[data-weigh]").onclick=()=>weigh(false);
  card.querySelector("[data-mass]").oninput=e=>{l.massIndex=Number(e.target.value);weigh(false);};
  weigh(false);
}

function tensilePanel(d){
  const f=ui.filter,t=d.tensile;
  const selected=(f.direction==="longitudinal"?"L":"W")+"-"+f.temperature+"-"+f.condition+"-"+f.replicate;
  const loaded=t?.file.endsWith("/"+selected+".csv")&&t.points.length;
  const filters=[["direction","Direction",[["longitudinal","Longitudinal"],["transverse","Transverse"]]],
    ["temperature","Temperature",[20,40,60,80,100].map(v=>[v,v+" °C"])],["condition","Environment",[["dry","50% RH"],["wet","Immersed"]]],
    ["replicate","Replicate",[1,2,3,4,5].map(v=>[v,v])]];
  return `<div class="pad stack"><div><h2>Tensile test replay</h2><p class="small">Separate unidirectional specimen. The machine follows recorded strain in source order with exaggerated displacement. Playback speed is illustrative.</p></div>
    <div class="lab-pair">${filters.map(([key,label,values])=>`<label>${label}<select data-filter="${key}">${values.map(([v,name])=>option(v,name,f[key])).join("")}</select></label>`).join("")}</div>
    ${button("Load specimen "+selected,"tensile","chart",loaded?"":"primary")}
    ${loaded?`<div class="test-rig">
      <svg viewBox="0 0 180 238" role="img" aria-label="Illustrative tensile frame">
        <defs><linearGradient id="rail"><stop stop-color="#516f7c"/><stop offset=".43" stop-color="#d6e6eb"/><stop offset="1" stop-color="#527381"/></linearGradient></defs>
        <path fill="url(#rail)" d="M20 14h14v204H20zM146 14h14v204h-14z"/>
        <rect x="9" y="6" width="162" height="14" rx="3" fill="#28424d"/>
        <path fill="#334f60" d="M8 208h164v24H8zM71 177h38v31H71z"/>
        <rect x="82" y="88" width="16" height="90" fill="#bd8f50" data-coupon/>
        <g data-grip><rect x="12" y="56" width="156" height="24" rx="4" fill="#087e74"/><path fill="#334f60" d="M71 80h38v22H71z"/></g>
      </svg><div><div class="lab-trace" data-stress></div><strong data-load></strong></div></div>
      <div class="actions"><button type="button" class="btn primary" data-pull>Start test</button>
      <button type="button" class="btn" data-rewind>Rewind</button><output data-position></output></div>
      <input type="range" aria-label="Tensile record" min="0" max="${t.points.length-1}" data-tension>
      <small>${safe(t.file)} · ${t.points.length} displayed of ${t.total} source readings</small>`:""}</div>`;
}
function mountTensile(card,d){
  const slider=card.querySelector("[data-tension]");
  if(!slider)return;
  const l=ui.lab,t=d.tensile,points=t.points,curve=points.map(p=>[p.x,p.y]);
  const start=card.querySelector("[data-pull]");
  const max=Math.max(1e-10,...points.map(p=>Math.abs(p.x)));
  if(l.curve!==t.file){l.curve=t.file;l.tension=0;}
  function draw(index){
    l.tension=index;
    slider.value=index;
    const p=points[index],stretch=32*p.x/max;
    card.querySelector("[data-grip]").setAttribute("transform","translate(0 "+(-stretch)+")");
    const coupon=card.querySelector("[data-coupon]");
    coupon.setAttribute("y",96-stretch);
    coupon.setAttribute("height",82+stretch);
    card.querySelector("[data-stress]").innerHTML=traceSvg([curve],index,"Strain","Stress (MPa)");
    card.querySelector("[data-position]").textContent="CSV row "+p.row;
    const load="Strain "+fmt(p.x,8)+" · "+fmt(p.y,5)+" MPa";
    card.querySelector("[data-load]").textContent=load;
    l.reading="Measured · "+t.file+" · row "+p.row+"\n"+load;
  }
  let timer;
  function stop(){clearInterval(timer);timer=null;start.textContent="Start test";}
  card.stopTest=stop;
  start.onclick=()=>{
    if(timer){stop();return;}
    if(l.tension===points.length-1)draw(0);
    start.textContent="Pause test";
    timer=setInterval(()=>{
      if(!card.isConnected){stop();return;}
      draw(Math.min(points.length-1,l.tension+Math.ceil(points.length/240)));
      if(l.tension===points.length-1)stop();
    },50);
  };
  slider.oninput=()=>{stop();draw(Number(slider.value));};
  card.querySelector("[data-rewind]").onclick=()=>{stop();draw(0);};
  draw(l.tension);
}
function swellingPanel(d){
  return `<div class="pad stack"><h2>Directional swelling</h2>
    <p class="small">Published [90₈] measurements from separate samples. Each step is a source row. The dashed outline shows the reference dimensions.</p>
    <svg viewBox="0 0 540 290" class="swell-sheet" role="img" aria-label="Exaggerated longitudinal and transverse expansion">
      <defs><pattern id="yarn" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#d8b278"/><path d="M0 1H6M0 4H6" stroke="#ad8249"/></pattern></defs>
      <rect x="99" y="90" width="342" height="110" fill="url(#yarn)" data-swell-sheet/>
      <rect x="99" y="90" width="342" height="110" stroke="#18303a" fill="none" stroke-dasharray="5 4" stroke-width="2"/>
      <text x="270" y="268" text-anchor="middle">↔ Longitudinal</text><text transform="translate(45 145) rotate(-90)" text-anchor="middle">↔ Transverse</text>
    </svg>
    <strong data-strain></strong><label>Measured moisture · <output data-content></output>
    <input aria-label="Expansion row" type="range" min="0" max="${d.expansion.length-1}" value="${ui.lab.swell}" data-swell></label>
    <label><input type="checkbox" checked data-exaggerate> Magnify dimensional changes 20×</label>
    <small data-swell-source></small></div>`;
}
function mountSwelling(card,d){
  const slider=card.querySelector("[data-swell]"),magnify=card.querySelector("[data-exaggerate]");
  function draw(){
    ui.lab.swell=Number(slider.value);
    const p=d.expansion[ui.lab.swell],factor=magnify.checked?20:1;
    const width=342*(1+factor*p.longitudinal/100),height=110*(1+factor*p.transverse/100);
    const sheet=card.querySelector("[data-swell-sheet]");
    for(const [k,v] of Object.entries({width,height,x:270-width/2,y:145-height/2}))sheet.setAttribute(k,v);
    const strain=`Longitudinal ${p.longitudinal}% · Transverse ${p.transverse}%`;
    card.querySelector("[data-strain]").textContent=strain;
    card.querySelector("[data-content]").textContent=p.x+"%";
    card.querySelector("[data-swell-source]").textContent=p.file+" · CSV row "+p.row;
    ui.lab.reading=`Measured [90₈] · ${p.file} · row ${p.row}\nMoisture ${p.x}% · ${strain}`;
  }
  slider.oninput=magnify.onchange=draw;
  draw();
}

function microPanel(){
  const fibres=Array.from({length:42},(_,i)=>{
    const x=35+76*(i%7)+(i%3)*5,y=14+58*Math.floor(i/7),r=16+(i*17)%12;
    return `<g transform="translate(${x} ${y}) rotate(${i*73})">
      <ellipse rx="${r}" ry="${r*.83}" fill="#d3a663" stroke="#674527" stroke-width="3"/>
      <ellipse rx="${r*.8}" ry="${r*.63}" fill="none" stroke="#f6d39e" stroke-width="3"/>
      <ellipse rx="${r*.32}" ry="${r*.2}" fill="#765836"/></g>`;
  }).join("");
  return `<div class="pad stack"><h2>Fibre cross-section</h2>
    <p class="small">Illustration only. This schematic has no calibrated length scale or local transport measurements.</p>
    <svg class="micro-lens" viewBox="0 0 540 320" role="img" aria-label="Flax fibres embedded in epoxy"><g data-lens>
    <rect width="540" height="320" fill="#265763"/>${fibres}
    <circle data-focus fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="4 3"/></g></svg>
    <label>Zoom <output data-zoom-label></output><input aria-label="Zoom" type="range" min="1" max="4" value="${ui.lab.zoom}" step=".25" data-zoom></label>
    <div class="actions">${["Flax fibre","Epoxy matrix","Interface"].map((v,i)=>`<button type="button" class="btn" data-region="${i}">${v}</button>`).join("")}</div>
    <p data-explain></p></div>`;
}
function mountMicro(card){
  const items=[[273,130,15,"Flax fibre · Plant fibres can absorb water and swell. The darker centre illustrates the lumen."],
    [302,155,12,"Epoxy matrix · The polymer surrounds the fibres. HydroWeave models the laminate with one effective diffusivity."],
    [256,130,7,"Interface · Fibre and resin meet here. The slab model does not resolve transport along individual interfaces."]];
  let selected=0;
  function draw(){
    const [x,y,r,text]=items[selected],z=ui.lab.zoom;
    card.querySelector("[data-lens]").setAttribute("transform",`translate(${x*(1-z)} ${y*(1-z)}) scale(${z})`);
    const circle=card.querySelector("[data-focus]");
    for(const [key,v] of Object.entries({cx:x,cy:y,r}))circle.setAttribute(key,v);
    card.querySelector("[data-explain]").textContent=text;
    card.querySelector("[data-zoom-label]").textContent=z+"×";
    card.querySelectorAll("[data-region]").forEach((btn,i)=>btn.setAttribute("aria-pressed",i===selected));
    ui.lab.reading="Illustration · "+text;
  }
  card.querySelector("[data-zoom]").oninput=e=>{ui.lab.zoom=Number(e.target.value);draw();};
  card.querySelectorAll("[data-region]").forEach((btn,i)=>btn.onclick=()=>{selected=i;draw();});
  draw();
}
