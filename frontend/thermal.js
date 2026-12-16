function labEntrances(d){
  function entrance(hot){
    const label=hot?"Thermal cycling":"Moisture transport";
    const action=d.active?"nav":hot?"new-thermal":"new";
    return `<button class="lab-entry-card ${hot?"heat-card":""}" data-action="${action}" data-value="${hot?"thermal":"setup"}">
      <div><small>${hot?"02  /  HEAT TRANSFER":"01  /  DIFFUSION"}</small><h2>${label}</h2>
      <p>${hot?"Heating, hold and air cooling":"Immersion and drying"}</p>
      <strong>${d.active?"Open lab":"Create study"} ${icon("arrow")}</strong></div>
      <div class="stack-art" aria-hidden="true">${[0,1,2,3,4].map(i=>`<i style="--layer:${i}"></i>`).join("")}</div></button>`;
  }
  return `<div class="lab-entries">${entrance(false)}${entrance(true)}</div>`;
}
const cycleLabels={ramp_min:"Ramp (min)",hold_min:"Hold (min)",cool_min:"Cooling (min)",target_c:"Target (°C)",
  initial_c:"Initial (°C)",ambient_c:"Ambient (°C)",thickness_mm:"Thickness (mm)"};
function cycleSetup(t,c){
  const input=(key,min,max,step=1)=>`<label>${cycleLabels[key]}<input class="input" name="${key}" type="number" required min="${min}" max="${max}" step="${step}" value="${safe(c[key])}"></label>`;
  return `<form class="cycle-settings stack" data-cycle>
    <div class="cycle-heading"><h2>Cycle setup</h2>${badge("SI units")}</div>
    <label>Cycle name<input class="input" name="name" required maxlength="100" value="${safe(c.name)}"></label>
    <label>Material<select name="material">${Object.entries(t.materials).map(([key,m])=>option(key,m.label,c.material)).join("")}</select></label>
    <div data-properties></div>
    <div class="lab-pair">${input("thickness_mm",1,25,.1)}${input("initial_c",20,95,.1)}</div>
    <h3>Chamber program</h3>
    <div class="lab-pair">${input("target_c",26,100,.1)}${input("ramp_min",1,120)}${input("hold_min",1,240)}${input("ambient_c",20,95,.1)}</div>
    <div class="lab-pair"><label>Cooling air<select name="cooling">${option("still","Still air",c.cooling)}${option("forced","Forced air",c.cooling)}</select></label>${input("cool_min",1,480)}</div>
    <small data-film></small><button class="btn hot-btn" type="submit">${icon("play")} Run thermal cycle</button>
    <small>Each run saves a new cycle. Changing setup leaves the displayed results unchanged until you run again.</small>
    </form>`;
}
function cycleName(t,c){
  return t.materials[c.material].label+" · "+fmt(c.thickness_mm,2)+" mm · "+(c.cooling==="forced"?"Forced air":"Still air");
}
function cycleKey(t,id){
  return t.runs.map((row,i)=>option(row.id,(i+1)+". "+row.config.name+" · "+cycleName(t,row.config),id)).join("");
}
function thermal(d){
  const t=d.thermal,r=t.result,c=t.config||t.defaults;
  const header=heading("Thermal Cycling","Heat a specimen, hold at a setpoint and track its return to ambient.",
    r?button("Lab notebook ("+t.notes.length+")","thermal-book","file"):"");
  if(!d.active)return header+empty("Choose a study","Create a study or open a saved one to start a thermal cycle.",button("New thermal study","new-thermal","plus","primary"));
  const key=d.active.id+":"+t.id;
  if(ui.hot?.key!==key)ui.hot={key,time:0,thermal:true,depth:8,speed:1000,mode:"bench",draft:{...c}};
  const h=ui.hot;
  const comparison=h.mode==="compare"&&t.peer;
  const labels=[["bench","Furnace"],["compare","Compare cycles"],["results","Analysis"]];
  const top=r?`<div class="heat-chooser">${segments(labels,h.mode,"thermal-mode")}
    <select aria-label="Saved thermal cycle" data-choose>${cycleKey(t,t.id)}</select></div>`:"";
  const stage=`<div class="oven">
    <div class="oven-fallback"><i></i><span>Through-thickness section · Lightweight mode</span></div>
    <canvas tabindex="0" aria-label="Furnace and cooling bay. Use arrow keys to orbit and plus or minus to zoom."></canvas>
    <div class="oven-label"><span>01 &nbsp; Heating chamber</span><span>02 &nbsp; Cooling bay</span></div>
    <div class="oven-controls">${[["ArrowLeft","↶","Rotate left"],["ArrowRight","↷","Rotate right"],["+","+","Zoom in"],["-","−","Zoom out"],["home","Reset","Reset camera"]].map(([k,label,title])=>`<button type="button" data-orbit="${k}" aria-label="${title}">${label}</button>`).join("")}</div>
    <label class="camera-switch"><input type="checkbox" data-camera-toggle ${h.thermal?"checked":""}> Thermal camera</label>
  </div>`;
  const intro=`<div class="cycle-heading pad"><div><h2>${r?safe(c.name):"Experiment preview"}</h2>
    <small data-sample>${safe(cycleName(t,c))}</small></div><span class="cycle-stage" data-stage>Ready</span></div>`;
  const content=h.mode==="results"?cycleAnalysis(t):comparison?cycleComparison(t):stage;
  const timed=r&&h.mode!=="results"&&(h.mode!=="compare"||comparison);
  return header+top+`<div class="thermal-grid"><div class="stack">
    <section class="card instrument thermal-panel">${intro}
      ${h.mode==="compare"&&!t.peer?empty("Save a second cycle","Change material, thickness or cooling air in Cycle setup, then run again."):content}
      ${timed?cycleTimeline(h,comparison):""}
      ${!r?`<div class="pad stack"><h2>Which cools sooner?</h2><p>Try the same glass plate in still air and forced air. A 220-minute cycle takes about 13 seconds to replay at 1000×.</p>
        <ol class="guide-list"><li>Choose a material and thickness.</li><li>Run the cycle and move the thermocouple through the plate.</li><li>Change one setting, run again and compare the two traces.</li></ol>
        <small>Preview at the initial temperature. The camera maps simulated temperatures to colour. Chamber lighting and equipment motion are illustrative.</small></div>`:""}
    </section>
    ${r?`<section class="card pad stack"><div class="cycle-heading"><h2>Research record</h2>${button("Record observation","thermal-note","file")}</div>
      <div class="actions">${[["pdf","Thermal PDF"],["series","History CSV"],["field","Field CSV"],["json","Run JSON"]].map(([v,name])=>button(name,"thermal-export","download","","data-value="+v)).join("")}</div>
      <small>CSV and JSON use the displayed frames. Metrics use every solver step.</small></section>`:""}
    ${callout("Model scope","A uniform plate exchanges heat through both faces. Edges, radiation and changes in material properties are omitted. The camera shows simulated temperatures, and the plate thickness is exaggerated. No phase changes or hardness predictions.")}
    </div><aside class="card pad">${cycleSetup(t,h.draft)}</aside></div>`;
}
function cycleTimeline(h,comparison){
  return `<div class="cycle-body stack"><div class="heat-timeline">
    <div class="actions">${iconButton("thermal-play","play","Play thermal cycle")}${iconButton("thermal-pause","pause","Pause thermal cycle")}${iconButton("thermal-reset","reset","Reset thermal cycle")}</div>
    <input type="range" aria-label="Cycle time" min="0" step="0.01" data-heat-time>
    <select aria-label="Thermal speed" data-rate>${[1,10,100,500,1000].map(v=>option(v,v+"×",h.speed)).join("")}</select></div>
    <div class="cycle-heading"><output data-clock></output><div class="actions jump-links">
    ${["Ramp","Hold","Cool","End"].map((v,i)=>`<button class="inline-link" type="button" data-jump="${i}">${v}</button>`).join("")}</div></div>
    ${comparison?"":`<div class="heat-values">${["Air","Surface","Core","Gap"].map(label=>`<div><small>${label}</small><strong data-sensor></strong></div>`).join("")}</div>
    <div class="section-pair"><div class="heat-strip" data-thermal-section><i></i></div>
      <div><label>Thermocouple <output data-depth></output><input type="range" min="0" max="63" value="${h.depth}" aria-label="Thermocouple depth" data-thermo></label>
      <small>Depth from the top face · cell centre</small></div></div>`}
    <div class="lab-legend">20 °C <i class="hot-scale"></i> 100 °C</div>
    <div class="heat-key">${comparison?"<b>Cycle A core</b><b>Cycle B core</b>":"<b>Core</b><b>Surface</b><b>Chamber / air</b>"}</div>
    <div class="thermal-plot"></div></div>`;
}
function cycleComparison(t){
  return `<div class="pad stack"><label>Compare against<select data-heat-peer>${t.runs.map((r,i)=>r.id===t.id?"":option(r.id,(i+1)+". "+r.config.name+" · "+cycleName(t,r.config),t.peer.id)).join("")}</select></label>
    <div class="lab-pair">${[t,t.peer].map((v,n)=>`<div class="stack"><b>${n?"B":"A"} · ${safe(v.config.name)}</b>
    <small>${safe(cycleName(t,v.config))}</small><div class="heat-strip"></div><strong data-compare-core></strong></div>`).join("")}</div>
    <div class="prediction"><h3>Which reaches ambient plus 5 °C sooner after transfer?</h3>
    <div class="actions">${["A","B","Tie"].map(a=>`<button class="btn" type="button" data-guess="${a}">${a}</button>`).join("")}</div>
    <p role="status" data-feedback></p></div><small>Shared elapsed time until the shorter run ends. Each section spans its own thickness. Cooling durations are relative to each transfer.</small></div>`;
}
function minutesLabel(v){return v===null?"Not reached":fmt(v,2)+" min";}
function cycleAnalysis(t){
  const r=t.result,m=r.metrics,c=t.config;
  return `<div class="pad stack">
    <h3>Temperature history</h3><div class="chart" data-chart="thermal-analysis"></div>
    <div class="lab-pair">${rowList([["Heat to target − 5 °C",minutesLabel(m.heat_to_5_min)],["Cool to ambient + 5 °C",minutesLabel(m.cool_to_5_min)],
      ["Transfer core",fmt(m.transfer_core_c)+" °C"],["Final core",fmt(m.end_core_c)+" °C"],["Peak gap",fmt(m.max_gap_c,4)+" °C"],["Peak time",minutesLabel(m.gap_time_min)]])}
    ${rowList([["Biot · heating",fmt(m.bi_heating,6)],["Biot · cooling",fmt(m.bi_cooling,6)],["Diffusivity",exp(m.alpha_m2_s)+" m²/s"],
      ["Heating rate",fmt(m.mean_heating_c_min,3)+" °C/min"],["Cooling rate",fmt(m.mean_cooling_c_min,3)+" °C/min"],["Lumped error",fmt(m.lumped_max_error_c,4)+" °C"]])}</div>
    <p class="small">Heating time starts at zero. Cooling time starts at transfer (${fmt(c.ramp_min+c.hold_min)} min). Rates are signed core averages over each period. The lumped error is the largest absolute difference between the uniform-temperature model and the simulated core.</p>
    ${callout("Numerical checks","64 finite volumes · 1 s implicit steps · maximum energy imbalance expressed as an equivalent temperature of "+exp(m.energy_residual_k)+" K. Numerical verification does not establish experimental accuracy.")}
    <small>${safe(r.properties.reference)} <a target="_blank" rel="noopener noreferrer" href="${safe(r.properties.url)}">Material source</a></small>
  </div>`;
}
function thermalFrame(r,c,time){
  const i=r.times.findIndex(x=>x>=time),b=i<0?r.times.length-1:i,a=Math.max(0,b-1);
  const f=b===a?0:Math.min(1,Math.max(0,(time-r.times[a])/(r.times[b]-r.times[a])));
  const blend=(x,y)=>x+(y-x)*f;
  const val=k=>blend(r[k][a],r[k][b]);
  const cooling=time>c.ramp_min+c.hold_min;
  return {field:r.profile[a].map((x,j)=>blend(x,r.profile[b][j])),core:val("core"),surface:val("surface"),
    air:cooling?c.ambient_c:val("air"),time,cooling,phase:cooling?"Air cooling":time>=c.ramp_min?"Holding":"Heating"};
}
function cycleGraph(panel,t,paired,end){
  const rows=paired?[[t.result,"core"],[t.peer.result,"core"]]:["core","surface","air"].map(k=>[t.result,k]);
  const paths=rows.map(([r,k],n)=>{
    const points=r.times.map((x,i)=>[x,r[k][i]]).filter(([x])=>x<=end);
    if(points.at(-1)[0]<end){
      const i=points.length;
      points.push([end,r[k][i-1]+(r[k][i]-r[k][i-1])*(end-r.times[i-1])/(r.times[i]-r.times[i-1])]);
    }
    return `<polyline fill="none" stroke="${["#ba461e","#5f4bb5","#64818c"][n]}" stroke-width="${n===2?1.6:2.4}" ${n===2?'stroke-dasharray="5 4"':""}
    points="${points.map(([x,y])=>(47+523*x/end).toFixed(2)+","+(153-1.62*(y-20)).toFixed(2)).join(" ")}"/>`;
  }).reverse().join("");
  panel.innerHTML=`<svg viewBox="0 0 590 190" role="img" aria-label="Temperature history in degrees Celsius over minutes">
    ${[20,40,60,80,100].map(v=>`<g transform="translate(0 ${153-1.62*(v-20)})"><text x="38" y="4" text-anchor="end">${v}°</text><path d="M47 0H570" stroke="#dce6eb"/></g>`).join("")}
    ${paths}<path data-cursor d="M0 16V154" stroke="#162e3b" stroke-width="1.5"/>
    <text x="47" y="176">0</text><text x="294" y="178" text-anchor="middle">Elapsed time (min)</text><text x="570" y="176" text-anchor="end">${fmt(end)}</text></svg>`;
}

function mountThermal(root,d,send,render){
  const t=d.thermal,h=ui.hot,c=t.config||t.defaults,r=t.result;
  const find=s=>root.querySelector(s),all=s=>root.querySelectorAll(s);
  const form=find("[data-cycle]"),paired=h.mode==="compare"&&t.peer;
  const furnace=find(".oven")?mountFurnace(root,c):null;
  const end=r?Math.min(r.times.at(-1),paired?paired.result.times.at(-1):Infinity):0;
  const switchAt=c.ramp_min+c.hold_min;
  h.time=Math.min(end,h.time);
  let raf,reading="",last=0;
  const slider=find("[data-heat-time]");
  function stop(){cancelAnimationFrame(raf);raf=null;}
  root.thermalCleanup=()=>{stop();furnace?.stop();};
  function updateSetup(){
    h.draft=Object.fromEntries(new FormData(form));
    const m=t.materials[h.draft.material];
    find("[data-properties]").innerHTML=`<div class="heat-properties"><b>${m.rho} kg/m³</b><b>${m.k} W/m·K</b><b>${m.cp} J/kg·K</b></div>
      <small>Density · Conductivity · Specific heat</small> <a class="small" href="${safe(m.url)}" target="_blank" rel="noopener noreferrer">Source</a>`;
    find("[data-film]").textContent="Assumed heat transfer coefficients · 50 W/m²·K heating, "+(h.draft.cooling==="forced"?50:10)+" W/m²·K cooling.";
    if(!r){
      const initial=Number(h.draft.initial_c)||25;
      find("[data-sample]").textContent=cycleName(t,h.draft);
      furnace.draw({field:Array(64).fill(initial),surface:initial,air:initial,cooling:false,time:0,thermal:h.thermal});
    }
  }
  form.oninput=updateSetup;
  form.onsubmit=e=>{e.preventDefault();stop();updateSetup();send("thermal_run",{config:h.draft});};
  updateSetup();
  if(find("[data-camera-toggle]"))find("[data-camera-toggle]").onchange=e=>{h.thermal=e.target.checked;r?draw():updateSetup();};
  if(!r)return;
  find("[data-choose]").onchange=e=>{stop();send("thermal_select",{id:e.target.value});};
  if(paired){
    find("[data-heat-peer]").onchange=e=>{stop();h.time=0;send("thermal_peer",{id:e.target.value});};
    all("[data-guess]").forEach(btn=>btn.onclick=()=>{
      const [a,b]=[r,paired.result].map(run=>run.metrics.cool_to_5_min);
      const winner=a===null||b===null?null:Math.abs(a-b)<.005?"Tie":a<b?"A":"B";
      find("[data-feedback]").textContent=(winner===null?"Incomplete cooling window.":winner===btn.dataset.guess?"Correct.":"Result · "+winner+".")+
        " A · "+minutesLabel(a)+" / B · "+minutesLabel(b)+". Compare one factor at a time.";
    });
  }
  if(h.mode==="results"){
    graph(root,"thermal-analysis",["core","surface","air","lumped"].map((k,n)=>line(["Core","Surface","Air","Lumped"][n],r.times,r[k],["#bb451f","#5b48a8","#67818f","#148579"][n])),
      "Time (min)","Temperature (°C)");
  }
  if(slider){
    slider.max=end;
    slider.oninput=()=>{stop();h.time=Number(slider.value);draw();};
    find("[data-rate]").onchange=e=>{h.speed=Number(e.target.value);};
    all("[data-jump]").forEach(b=>{
      const mark=[0,c.ramp_min,switchAt+1/60,end][Number(b.dataset.jump)];
      b.disabled=mark>end;
      b.onclick=()=>{stop();h.time=mark;draw();};
    });
    cycleGraph(find(".thermal-plot"),t,paired,end);
    if(!paired){
      find("[data-thermo]").oninput=e=>{h.depth=Number(e.target.value);draw();};
      const strip=find("[data-thermal-section]");
      strip.onpointerdown=e=>{
        strip.setPointerCapture(e.pointerId);
        const box=strip.getBoundingClientRect();
        const move=ev=>{
          h.depth=Math.min(63,Math.max(0,Math.floor((ev.clientY-box.top)*64/box.height)));
          find("[data-thermo]").value=h.depth;draw();
        };
        strip.onpointermove=move;
        strip.onlostpointercapture=()=>{strip.onpointermove=null;};
        move(e);
      };
    }
  }
  function draw(){
    const f=thermalFrame(r,c,h.time);
    const temp=v=>fmt(v,2)+" °C";
    const phrase=cycleName(t,c)+"\n"+f.phase+" · "+fmt(h.time,3)+" min · Core "+temp(f.core)+" · Surface "+temp(f.surface);
    reading="Simulation · "+phrase;
    find("[data-stage]").textContent=slider?f.phase:"Cycle summary";
    if(!slider){
      reading=cycleName(t,c)+" · Peak gap "+temp(r.metrics.max_gap_c)+" · Cooling to within 5 °C "+minutesLabel(r.metrics.cool_to_5_min);
      return;
    }
    slider.value=h.time;
    const seconds=Math.round(h.time*60);
    find("[data-clock]").textContent=Math.floor(seconds/60)+" min "+String(seconds%60).padStart(2,"0")+" s / "+fmt(end)+" min";
    find("[data-cursor]").setAttribute("transform","translate("+(47+523*h.time/end)+" 0)");
    if(paired){
      const g=thermalFrame(paired.result,paired.config,h.time);
      [f,g].forEach((frame,n)=>{
        all(".heat-strip")[n].style.background=thermalStrip(frame.field);
        all("[data-compare-core]")[n].textContent=frame.phase+" · "+temp(frame.core);
      });
      reading+="\nB · "+paired.config.name+" · "+cycleName(t,paired.config)+" · Core "+temp(g.core);
    }else{
      furnace.draw({...f,thermal:h.thermal});
      const strip=find("[data-thermal-section]");
      strip.style.background=thermalStrip(f.field);
      strip.firstElementChild.style.top=(h.depth+.5)*100/64+"%";
      const probe=fmt(r.depth_mm[h.depth],4)+" mm · "+temp(f.field[h.depth]);
      find("[data-depth]").textContent=probe;
      find("[data-thermo]").setAttribute("aria-valuetext",probe);
      reading+="\nThermocouple · "+probe;
      all("[data-sensor]").forEach((el,i)=>el.textContent=temp([f.air,f.surface,f.core,Math.abs(f.surface-f.core)][i]));
    }
  }
  function tick(now){
    h.time=Math.min(end,h.time+Math.max(0,now-last)*h.speed/60000);
    last=now;draw();
    if(h.time<end)raf=requestAnimationFrame(tick);else stop();
  }
  draw();
  all('[data-action^="thermal-"]').forEach(btn=>btn.onclick=()=>{
    stop();
    const action=btn.dataset.action,key=btn.dataset.value;
    if(action==="thermal-play"){
      if(h.time>=end)h.time=0;
      last=performance.now();raf=requestAnimationFrame(tick);
    }else if(action==="thermal-reset"){h.time=0;draw();}
    else if(action==="thermal-mode"){h.mode=key;render();}
    else if(action==="thermal-export"){send("thermal_export",{format:key,id:t.id});}
    else if(action==="thermal-note"){
      modal(root,"Record observation",`<p class="lab-entry">${safe(reading)}</p><label>Notes (optional)<textarea name="note" maxlength="1500"></textarea></label>`,
        (values,dialog)=>{dialog.close();send("observation",{id:t.id,reading,note:values.get("note")});},"Save observation");
    }else if(action==="thermal-book"){
      const lines=[d.active.title+" / "+c.name+" · "+cycleName(t,c),...t.notes.map(o=>o.time+"\n"+o.reading+"\n"+o.note)];
      modal(root,"Lab notebook",`<div class="lab-entry">${safe(lines.join("\n\n"))}</div>`,
        (_,dialog)=>{download(lines.join("\n\n"),"text/plain;charset=utf-8","thermal-notebook.txt");dialog.close();},"Download summary");
    }
  });
}
