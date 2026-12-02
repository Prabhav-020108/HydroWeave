const icons = {
  home:'<path d="M3 10.5 12 3l9 7.5M5 9v11h5v-6h4v6h5V9"/>',
  sliders:'<path d="M5 3v18M12 3v18M19 3v18"/><rect x="3" y="7" width="4" height="4" rx="1" fill="white"/><rect x="10" y="14" width="4" height="4" rx="1" fill="white"/><rect x="17" y="7" width="4" height="4" rx="1" fill="white"/>',
  monitor:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4m-5-8 3-3 2 2 4-5"/>',
  chart:'<path d="M3 3v18h18M7 15l4-5 4 2 5-7"/><path d="M17 5h3v3"/>',
  file:'<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2ZM14 3v6h5M9 13h6m-6 4h6"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 4 16 4 16 0V5M4 12v6c0 4 16 4 16 0v-6"/>',
  flask:'<path d="M9 3h6m-5 0v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3m-6 12h8"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
  leaf:'<path d="M20 3c-2 0-10 1-13 5-3 4-1 8 3 8 7 0 10-8 10-13ZM4 21c3-6 6-9 11-13"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',
  drop:'<path d="M12 3c2 4 7 8 7 12a7 7 0 1 1-14 0c0-4 5-8 7-12Z"/>',
  stack:'<path d="m12 3 9 5-9 5-9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 15v5h16v-5"/>',
  download:'<path d="M12 4v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
  play:'<path d="m8 5 11 7-11 7Z" fill="currentColor"/>',
  pause:'<path d="M8 5v14m8-14v14" stroke-width="3"/>',
  reset:'<path d="M4 11a8 8 0 1 1 3 7M4 5v6h6"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
  more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  folder:'<path d="M3 7V5h7l2 2h9v12H3Z"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3v.1"/>'
};
const icon = name => '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">'+icons[name]+'</svg>';
const safe = value => String(value ?? "").replace(/[&<>"']/g, x => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
const fmt = (value, digits=2) => Number(value).toLocaleString("en-IN",{maximumFractionDigits:digits});
const exp = number => Number(number).toExponential(2);
const nav = [
  ["research","Research Workspace","home"],["setup","Experiment Setup","sliders"],
  ["lab","Virtual Lab","monitor"],["results","Results Studio","chart"],["reports","Reports","file"],
  ["data","Data & Sources","database"]
];
const ui = {drafts:{}, tab:"overview", view:"slab", frame:0, archived:false, evidence:"vapour", filter:{direction:"longitudinal",temperature:"20",condition:"dry",replicate:"1",layup:"8"}, compare:"", exportToken:null};
let plotPromise;
function plotly(){
  if (!plotPromise) plotPromise = new Promise((resolve,reject)=>{
    if (window.Plotly) {resolve(window.Plotly);return;}
    const script=document.createElement("script");
    script.src=new URL("app/static/plotly.min.js", window.location.href.split("?")[0]).href;
    script.onload=()=>resolve(window.Plotly);
    script.onerror=()=>{plotPromise=null;reject(new Error("Charts could not load."));};
    document.head.append(script);
  });
  return plotPromise;
}
function button(text,type,symbol,classes="",extra=""){
  return '<button type="button" class="btn '+classes+'" data-action="'+type+'" '+extra+'>'+ (symbol?icon(symbol):"")+safe(text)+'</button>';
}
function iconButton(type,symbol,label,classes="icon-button",extra=""){
  return '<button type="button" class="'+classes+'" title="'+safe(label)+'" aria-label="'+safe(label)+'" data-action="'+type+'" '+extra+'>'+icon(symbol)+'</button>';
}
function heading(title,description,actions=""){
  return '<header class="page-heading"><div><h1>'+safe(title)+'</h1><p>'+safe(description)+'</p></div><div class="actions">'+actions+'</div></header>';
}
function badge(label,tone=""){return '<span class="badge '+tone+'">'+safe(label)+'</span>';}
function callout(title,body,symbol="info",className=""){
  return '<div class="callout '+className+'"><span class="symbol">'+icon(symbol)+'</span><div>'+ (title?'<h3>'+safe(title)+'</h3>':"")+body+'</div></div>';
}
function metric(number,label,symbol,tone=""){
  return '<div class="card metric"><span class="symbol '+tone+'">'+icon(symbol)+'</span><div><strong>'+safe(fmt(number,0))+'</strong><small>'+safe(label)+'</small></div></div>';
}
function empty(title,description,action="",symbol="flask"){
  return '<section class="card empty"><div class="icon-group"><span class="symbol">'+icon(symbol)+'</span><div><h3>'+safe(title)+'</h3><p>'+safe(description)+'</p></div></div>'+action+'</section>';
}
function option(value,label,selected){return '<option value="'+safe(value)+'" '+(String(value)===String(selected)?"selected":"")+'>'+safe(label)+'</option>';}
function rowList(pairs){
  return '<dl class="kv">'+pairs.map(([k,v])=>'<dt>'+safe(k)+'</dt><dd>'+safe(v)+'</dd>').join("")+'</dl>';
}
function date(value){
  return new Date(value).toLocaleDateString("en-IN",{timeZone:"Asia/Kolkata",day:"numeric",month:"short",year:"numeric"});
}
function chartCard(title,id,caption="",classes=""){
  return '<section class="card chart-card"><h3>'+safe(title)+'</h3><div class="chart '+classes+'" data-chart="'+id+'"></div>'+
  (caption?'<p class="plot-caption">'+safe(caption)+'</p>':"")+'</section>';
}
function segments(values,selected,action){
  return '<div class="segments">'+values.map(([value,label])=>'<button class="seg" type="button" aria-pressed="'+(value===selected)+'" data-action="'+action+'" data-value="'+value+'">'+safe(label)+'</button>').join("")+'</div>';
}
function dataTable(headers,rows){
  return '<div class="scroll-table"><table><thead><tr>'+headers.map(cell=>'<th scope="col">'+safe(cell)+'</th>').join("")+
    '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(cell=>'<td>'+safe(cell)+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
}
function assetImage(d,name,alt){return '<img src="'+safe(d.assets[name])+'" alt="'+safe(alt)+'">';}
function shell(d,content){
  const initials=d.active?.author?.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase() || "R";
  return '<header class="topbar"><button class="brand" type="button" data-action="nav" data-value="research" aria-label="HydroWeave home">'+
    assetImage(d,"mark","")+'<span><strong>HYDROWEAVE</strong><small>Material Research Lab</small></span></button>'+
    '<div class="top-tools"><span class="top-study">'+icon("folder")+safe(d.active?.title || "Local workspace")+'</span>'+
    iconButton("help","help","Workspace help")+'<details class="menu-wrap"><summary class="avatar" aria-label="Workspace menu" style="display:grid;place-items:center">'+safe(initials)+'</summary>'+
    '<div class="menu"><button data-action="nav" data-value="research">Research Workspace</button><button data-action="nav" data-value="data">Data &amp; Sources</button></div></details></div></header>'+
    '<div class="shell"><aside class="sidebar"><div class="nav-label">Workspace</div>'+
    nav.map(([page,label,symbol],i)=>(i===5?'<hr class="nav-divider"><div class="nav-label">Resources</div>':"")+
    '<button class="nav-item" data-action="nav" data-value="'+page+'" aria-current="'+(d.page===page?"page":"false")+'" aria-label="'+label+'" title="'+label+'">'+icon(symbol)+'<span>'+label+'</span></button>').join("")+
    '<div class="side-bottom">'+icon("leaf")+'<strong>Flax composite research</strong><small>Moisture transport and material response</small></div></aside>'+
    '<main class="content">'+(d.notice && ui.dismissed!==d.notice.text?'<div role="status" class="callout notice '+(d.notice.error?"warn":"good")+'"><span>'+icon(d.notice.error?"info":"check")+' '+safe(d.notice.text)+'</span><button data-action="dismiss" aria-label="Dismiss notification">'+icon("close")+'</button></div>':"")+
    content+'</main></div><dialog id="hw-dialog" aria-labelledby="hw-dialog-title"></dialog><div class="busy" role="status" hidden></div>';
}
function research(d){
  const all=d.summaries.filter(s=>!s.archived), visible=d.summaries.filter(s=>ui.archived || !s.archived);
  const cards=visible.map(s=>{
    const menu='<details class="menu-wrap"><summary class="icon-button" aria-label="Manage '+safe(s.title)+'">'+icon("more")+'</summary><div class="menu">'+
      [["rename","Rename"],["duplicate","Duplicate"],["archive",s.archived?"Restore":"Archive"],["delete","Delete"]].map(([type,text])=>
      '<button class="'+(type==="delete"?"red":"")+'" data-action="'+type+'" data-id="'+s.id+'">'+text+'</button>').join("")+'</div></details>';
    return '<article class="card study-card"><div class="feature-body"><div class="study-title"><div><h3>'+safe(s.title)+'</h3><p class="small">'+safe(d.material)+' · '+safe(d.layups[s.layup])+'</p></div>'+menu+'</div>'+
      '<div class="small">Updated '+safe(date(s.updated))+' · '+(s.has_upload?"CSV attached":"Published dataset")+'</div><div class="feature-bottom">'+
      badge(s.archived?"Archived":s.runs?fmt(s.runs,0)+" completed "+(s.runs===1?"run":"runs"):"Draft",s.archived?"gray":s.runs?"":"blue")+
      iconButton("open","arrow","Open "+s.title,"circle-btn",'data-id="'+s.id+'"')+'</div></div></article>';
  }).join("");
  const features=[
    ["flax","Moisture Transport","Immersion kinetics and vapour sorption","vapour","Source measurements"],
    ["laminate","Hygroscopic Expansion","Longitudinal and transverse strain","expansion","Directional evidence"],
    ["micrograph","Mechanical Response","Tensile modulus across measured conditions","mechanics","Condition comparison"]
  ].map(([img,title,note,kind,label])=>'<article class="card feature">'+assetImage(d,img,"Illustrative composite material")+
    '<div class="feature-body"><h3>'+title+'</h3><p>'+note+'</p><div class="feature-bottom">'+badge(label,"blue")+
    iconButton("evidence_jump","arrow","View "+title,"circle-btn",'data-value="'+kind+'"')+'</div></div></article>').join("");
  return heading("Research Workspace","Start a study or resume your flax composite research.",
          button("Data Library","nav","database","",'data-value="data"')+button("New Research Study","new","plus","primary"))+
    '<div class="metric-grid">'+metric(all.length,"Active studies","flask")+metric(1,"Published dataset","database","blue")+
    metric(all.reduce((sum,s)=>sum+s.runs,0),"Completed simulations","check","green")+metric(4,"Evidence families","stack","gray")+'</div>'+
    '<div class="section-head"><h2>Recent Studies</h2>'+ (d.summaries.some(s=>s.archived)?
      button(ui.archived?"Hide archived":"Show archived","toggle_archive",null,"ghost"):"")+'</div>'+
    (cards?'<div class="grid3">'+cards+'</div>':empty("Create your first research study","Start with the published immersion experiment or attach your own measurements.",
      button("Start with published data","new","arrow","primary")))+
    '<section class="block-gap"><div class="section-head"><div><h2>Explore the Evidence</h2><small>University of Bristol experimental dataset · Version 2</small></div></div><div class="grid3">'+features+'</div></section>'+
    '<div class="block-gap">'+callout("About HydroWeave","Configure an exposure, run the diffusion solver, inspect the moisture field and export a reproducible report.","leaf")+'</div>';
}
function getDraft(d){
  return ui.drafts[d.active.id] ||= {...d.defaults,...d.active.draft};
}
function setup(d){
  if(!d.active) return heading("Experiment Setup","Configure your material and simulation parameters.")+
    empty("Open a research study","Experiment settings and uploads are saved with each study.",button("New Research Study","new","plus","primary"));
  const cfg=getDraft(d);
  const horizon=d.catalog.find(c=>c.layup===cfg.layup && c.phase===cfg.phase)?.last || 1372;
  const upload=d.active.upload;
  if(!upload && cfg.source==="upload")cfg.source="published";
  return heading("Experiment Setup","Configure the specimen, exposure and experimental measurements.",
    button("Research Brief","brief","file")+button("Save Scenario","save",null))+
    '<div class="form-grid"><div class="stack"><section class="card pad"><h2>Material Selection</h2>'+
    '<label class="label">Material system</label><div class="input" style="height:auto">'+safe(d.material)+'</div>'+
    (d.active.image?'<img class="material-image" alt="Attached specimen photograph" src="'+safe(d.active.image)+'">':
    '<img class="material-image" alt="Illustrative woven flax" src="'+safe(d.assets.flax)+'">')+
    '<input type="file" id="hw-image" accept="image/png,image/jpeg,image/webp" hidden>'+button("Upload Specimen Image","choose_image","upload","w-full")+
    '<p class="small" style="margin-top:6px">Specimen record only · PNG, JPEG or WebP</p></section>'+
    '<section class="card pad"><h2>Experimental Data</h2><button class="upload" data-action="csv_dialog">'+icon("upload")+'Upload or drop CSV<small>Map columns and validate units</small></button>'+
    '<p class="small" style="margin-top:8px">'+(upload?safe(upload.name)+" · "+upload.curves+" specimens":"Published Bristol data is available for all supported laminates.")+'</p>'+
    '<div class="actions" style="margin-top:8px">'+button("CSV Template","template","download","ghost")+
    (upload?button("Preview CSV","preview","file","ghost"):"")+
    button("Preview Published","preview_published","database","ghost")+'</div></section></div>'+
    '<div class="stack"><section class="card pad"><h2>Simulation Parameters</h2>'+
    '<label class="label" for="hw-name">Scenario name</label><input class="input" id="hw-name" data-config="name" maxlength="120" value="'+safe(cfg.name)+'">'+
    '<label class="label" for="hw-source">Measurement source</label><select id="hw-source" data-config="source">'+
    option("published","Bristol · Mendeley Data V2",cfg.source)+(upload?option("upload",upload.name,cfg.source):"")+'</select>'+
    '<label class="label" for="hw-phase">Exposure protocol</label><select id="hw-phase" data-config="phase">'+
    Object.entries(d.phases).map(([k,v])=>option(k,v,cfg.phase)).join("")+'</select>'+
    '<div class="condition"><div><small>Relative humidity</small><strong>'+ (cfg.source==="upload"?"User-supplied protocol":cfg.phase==="desorb"?"50% RH drying":"50% RH reference")+'</strong></div>'+
    '<div><small>Temperature</small><strong>'+ (cfg.source==="upload"?"User-supplied protocol":"23 °C reference")+'</strong></div></div>'+
    '<label class="label" for="hw-time">Exposure time (min)</label><div class="slider-combo"><input type="range" aria-label="Adjust exposure time" min="1" max="'+Math.max(horizon,cfg.source==="upload"&&upload?upload.horizon:0,Number(cfg.minutes)||0)+'" step="1" value="'+safe(cfg.minutes)+'" data-time-range>'+
    '<input class="input" type="number" min="1" max="100000" step="any" id="hw-time" data-config="minutes" value="'+safe(cfg.minutes)+'"></div>'+
    '<label class="label" for="hw-layup">Laminate configuration</label><select id="hw-layup" data-config="layup">'+Object.entries(d.layups).map(([k,v])=>option(k,v,cfg.layup)).join("")+'</select>'+
    '<label class="label" for="hw-thickness">Through-thickness (mm)</label><input class="input" type="number" id="hw-thickness" min="0.05" max="20" step="any" data-config="thickness_mm" value="'+safe(cfg.thickness_mm)+'">'+
    '<p class="small" style="margin-top:6px">Published nominal model thickness: '+d.nominal+' mm.</p></section>'+
    callout("Data Source",'Vapour RH setpoints are available as equilibrium observations in <button type="button" class="inline-link" data-action="evidence_jump" data-value="vapour">Data &amp; Sources</button>. The time solver uses immersion and desorption records.')+
    '</div><div class="stack"><section class="card pad"><h2>Specimen Preview</h2><img class="specimen-image" alt="Illustrative layered laminate coupon" src="'+safe(d.assets.specimen)+'">'+
    rowList([["Laminate",d.layups[cfg.layup]],["Thickness",(cfg.thickness_mm||"—")+" mm"],["Boundary","Two exposed faces"],["Source horizon",(cfg.source==="upload"&&upload?upload.horizon:horizon)+" min"]])+
    (Number(cfg.minutes)>(cfg.source==="upload"&&upload?upload.horizon:horizon)?badge("Time extrapolation","amber"):"")+'</section>'+
    '<section class="card pad"><div class="stack">'+button("Validate Inputs","validate","check","w-full")+button("Run Simulation","run","play","primary w-full")+'</div></section></div></div>';
}
function runPicker(d){
  return d.active?.scenarios?.length ? '<label class="small">Saved run <select data-run aria-label="Saved run">'+
    d.active.scenarios.map((r,i)=>option(r.id,(i+1)+". "+r.config.name,r.id===d.run_id?d.run_id:"")).join("")+'</select></label>':"";
}
function lab(d){
  if(!d.run) return heading("Virtual Laboratory","Simulate moisture transport through the laminate.")+
    empty("No simulation selected","Run an experiment to inspect the moisture field and play the solver timeline.",
      button("Open Experiment Setup","nav","arrow","primary",'data-value="setup"'),"monitor");
  const r=d.run, cfg=d.run_config;
  const controls=segments([["slab","3D slab view"],["heatmap","Cross-section"],["top","Top view"],["profile","Profile"],["uptake","Experimental vs Model"]],ui.view,"view");
  const visual=["slab","heatmap","top"].includes(ui.view);
  return heading("Virtual Laboratory","Inspect the computed moisture field at any time in the exposure.",
    '<span class="status">'+icon("check")+'Simulation completed</span>')+
    '<div class="lab-grid"><div class="stack"><section class="card"><div class="segment-wrap">'+controls+'</div><div class="viewer">'+
    (visual?'<span class="view-title">MOISTURE CHANGE · MASS %</span><canvas width="820" height="340" role="img" aria-label="Colour map of the numerical moisture field"></canvas>'+
      '<div class="scale"><div class="scale-bar"></div><div class="scale-values"><span data-scale-max></span><span data-scale-mid></span><span data-scale-min></span></div></div>':
      '<div class="chart tall" data-chart="'+ui.view+'"></div>')+'</div>'+
    '<div class="timeline"><div class="actions">'+iconButton("play","play","Play solver frames")+iconButton("pause","pause","Pause playback")+iconButton("reset","reset","Reset to time zero")+'</div>'+
    '<input type="range" min="0" max="'+(r.times.length-1)+'" step="1" value="'+ui.frame+'" aria-label="Simulation time" data-frame>'+
    '<output data-time></output></div></section>'+
    callout("Through-thickness diffusion","The cross-section and slab project a one-dimensional field uniformly across width. The top view displays the exposed face.")+'</div>'+
    '<aside class="stack"><section class="card pad"><h2>Simulation Overview</h2>'+runPicker(d)+
    '<dl class="kv"><dt>Moisture change</dt><dd data-average></dd><dt>Effective diffusivity</dt><dd>'+exp(r.diffusivity_mm2_s)+' mm²/s</dd>'+
    '<dt>Mass balance residual</dt><dd>'+exp(r.balance)+' pp</dd><dt>Analytical discrepancy</dt><dd>'+exp(r.benchmark)+' pp</dd>'+
    '<dt>Through-thickness cells</dt><dd>'+r.depth_mm.length+'</dd></dl></section>'+
    '<section class="card pad"><h2>Control Panel</h2>'+rowList([["Laminate",d.layups[cfg.layup]],["Exposure",d.phases[cfg.phase]],["Model","Fickian slab"]])+
    '<div class="stack">'+button("Results Studio","nav","chart","primary w-full",'data-value="results"')+
    button("Change Parameters","nav","sliders","w-full",'data-value="setup"')+'</div></section>'+
    r.warnings.map(w=>callout("",safe(w),"info","warn")).join("")+'</aside></div>';
}
function results(d){
  const r=d.run;
  if(!r) return heading("Results Studio","Explore comparisons, diagnostics and published evidence.")+
    empty("Run a simulation to see its results","Published sorption, expansion and tensile evidence is available independently.",
      button("Open Data Library","nav","database","primary",'data-value="data"'),"chart");
  const tabs=segments([["overview","Overview"],["vapour","Vapour Sorption"],["expansion","Expansion"],["mechanics","Mechanical Evidence"],["diagnostics","Diagnostics"],["compare","Scenario Comparison"]],ui.tab,"result_tab");
  let body;
  if(ui.tab==="overview"){
    body='<div class="analysis-grid">'+chartCard("Moisture Uptake","uptake",(r.doi?"Published":"User-supplied")+" measurements and numerical average.")+
      chartCard("Tensile Modulus","modulus","Source data across temperature and moisture states.")+
      chartCard("Model Comparison","models","Fickian reference and exploratory two-rate candidate.")+
      chartCard("Diffusivity Sensitivity","sensitivity","Envelope varies D by ±20%. No probability is assigned.")+'</div>';
  }else if(ui.tab==="diagnostics"){
    body='<div class="analysis-grid">'+chartCard("Residuals by Time","residual","Residual = measured minus fitted uptake.")+
      chartCard("Residuals by Fitted Value","residual_fit","Compare model errors across the fitted range.")+
      '<div class="card pad"><h2>Validation Summary</h2>'+rowList([["Fit specimens",r.train_ids.join(", ")],["Held-out specimens",r.heldout_ids.join(", ")||"Unavailable"],
      ["Fit RMSE",fmt(r.training.rmse)+" pp"],["Holdout RMSE",r.heldout?fmt(r.heldout.rmse)+" pp":"Unavailable"],
      ["Two-rate holdout RMSE",r.alternative?fmt(r.alternative.heldout.rmse)+" pp":"Unavailable"]])+
      '<p class="small">Validation splits by whole specimen curve and uses each specimen’s measured time-zero value.</p>'+
      (r.parameter_refit?rowList([["Refits omitting one curve each",r.parameter_refit.fits],
        ["Effective D range",r.parameter_refit.diffusivity_mm2_s.map(exp).join(" to ")+" mm²/s"],
        ["Equilibrium range",r.parameter_refit.surface_pct.map(v=>fmt(v,3)).join(" to ")+"%"]])+
        '<p class="small">Ranges show sensitivity to the fitted specimens.</p>':"")+'</div></div>'+
      '<div class="card pad block-gap"><div class="section-head"><h2>Measured and fitted records</h2>'+button("Download CSV","export","download","",'data-value="measured"')+'</div>'+
      dataTable(["Specimen","Time (min)","Measured (%)","Fitted (%)","Split","Source coordinate"],r.experimental.map(p=>
      [p.specimen,fmt(p.t),fmt(p.y,4),fmt(p.fitted,4),p.role,"row "+p.row+" / col "+p.column]))+
      '<p class="small" style="margin-top:8px">'+safe(r.experimental[0].file)+'</p></div>';
  }else if(ui.tab==="compare"){
    const candidates=d.comparisons.filter(c=>c.id!==d.run_id);
    const other=candidates.find(c=>c.id===ui.compare)||candidates[0];
    body=candidates.length?('<div class="card pad"><label class="label" for="hw-compare">Compare with saved run</label><select id="hw-compare">'+
      candidates.map(c=>option(c.id,c.config.name,other.id)).join("")+'</select></div><div class="block-gap">'+chartCard("Scenario Overlay","compare","Each curve uses its own measured reference state.")+'</div>'+
      '<div class="card pad block-gap" data-delta></div>'):empty("A second saved simulation is required","Change laminate or exposure protocol and run a second scenario in this study.",
      button("Set Up Another Exposure","nav","arrow","primary",'data-value="setup"'));
  }else{
    body=evidencePanel(d,ui.tab);
  }
  return heading("Results Studio","Explore source measurements, compare exposures and inspect model performance.",
    button("Export Report","nav","download","primary",'data-value="reports"'))+
    '<div class="segment-wrap" style="padding:0 0 12px">'+tabs+'</div><div class="results-grid"><div>'+body+'</div>'+
    '<aside class="stack"><section class="card pad"><h2>Run Selection</h2>'+runPicker(d)+rowList([["Laminate",d.layups[d.run_config.layup]],["Source",r.doi?"Mendeley V2":"User CSV"]])+'</section>'+
    '<section class="card pad"><h2>Key Results</h2>'+rowList([["End of run",fmt(r.times.at(-1))+" min"],["Final mean",fmt(r.average.at(-1))+"%"],["Held-out RMSE",r.heldout?fmt(r.heldout.rmse)+" pp":"Unavailable"]])+
    '<p class="small">'+(r.warnings.length?"Read the applicability notes below.":"The run uses the published phase and nominal geometry.")+'</p></section>'+
    '<section class="card pad"><h2>Compare Conditions</h2><p class="small" style="margin:7px 0 10px">Overlay saved runs at a common time.</p>'+
    button("Open Comparison","result_tab","chart","primary w-full",'data-value="compare"')+'</section>'+
    r.warnings.map(w=>callout("",safe(w),"info","warn")).join("")+'</aside></div>';
}
function evidencePanel(d,kind){
  const e=d.evidence;
  if(kind==="vapour"){
    const points=e.vapour.filter(p=>p.layup===ui.filter.layup);
    return '<div class="card pad"><label class="label" for="filter-layup">Laminate</label><select id="filter-layup" data-filter="layup">'+
      Object.entries(d.layups).map(([k,v])=>option(k,v,ui.filter.layup)).join("")+'</select></div><div class="block-gap">'+
      chartCard("Water-Vapour Sorption","vapour","Published moisture content relative to the dry reference. The source tables contain no time series.","tall")+'</div>'+
      '<div class="card pad block-gap"><h2>Published observations</h2>'+dataTable(["Specimen","Branch","RH (%)","Moisture (%)","CSV row / column"],
        points.map(p=>[p.specimen,p.branch,p.rh,fmt(p.y,4),p.row+" / "+p.column]))+'</div>';
  }
  if(kind==="expansion"){
    return '<div class="analysis-grid">'+chartCard("Longitudinal Expansion","expand_l","Published experimental points and descriptive linear fit.")+
      chartCard("Transverse Expansion","expand_t","Published experimental points and descriptive linear fit.")+'</div>'+
      '<div class="card pad block-gap"><h2>Directional Measurements</h2><p class="small">Unidirectional [90₈]. Processed source rows omit specimen IDs.</p>'+
      dataTable(["Moisture (%)","Longitudinal strain (%)","Transverse strain (%)","CSV row"],
      e.expansion.map(p=>[fmt(p.x,5),fmt(p.longitudinal,5),fmt(p.transverse,5),p.row]))+'</div>';
  }
  const analysis=d.modulus_analysis;
  return '<div class="analysis-grid">'+chartCard("Tensile Modulus by Temperature","modulus","Individual source values and condition means.")+
    '<div class="card pad"><h2>Stress–Strain Record</h2><p class="small" style="margin-top:6px">Choose a published tensile specimen.</p>'+
    [["direction","Direction",[["longitudinal","Longitudinal"],["transverse","Transverse"]]],
     ["temperature","Temperature (°C)",[20,40,60,80,100].map(x=>[x,x])],
     ["condition","Test environment",[["dry","50% RH"],["wet","Immersed"]]],
     ["replicate","Replicate",[1,2,3,4,5].map(x=>[x,x])]].map(([key,label,values])=>
      '<label class="label" for="filter-'+key+'">'+label+'</label><select id="filter-'+key+'" data-filter="'+key+'">'+values.map(([k,v])=>option(k,v,ui.filter[key])).join("")+'</select>').join("")+
      '<div style="margin-top:10px">'+button("Load Stress–Strain Curve","tensile","chart","primary")+'</div></div></div>'+
    (d.tensile?'<div class="block-gap">'+chartCard("Published Stress–Strain Curve","stress",
      d.tensile.file+" · "+fmt(d.tensile.points.length,0)+" of "+fmt(d.tensile.total,0)+" source rows displayed.","tall")+'</div>':"")+
    '<div class="card pad block-gap"><h2>Measured modulus</h2><p class="small">Unidirectional test specimens. The source covers recorded temperatures and moisture states.</p>'+
    dataTable(["Specimen","Direction","Temperature (°C)","Environment","Modulus (GPa)","CSV row"],e.mechanics.filter(p=>p.direction===ui.filter.direction)
      .map(p=>[p.specimen,p.direction,p.temperature,p.condition,fmt(p.y,4),p.row]))+'</div>'+
    '<div class="card pad block-gap"><h2>Exploratory modulus prediction</h2>'+
    '<p class="small">Log ridge model v'+safe(analysis.version)+' uses temperature within each measured direction and environment. All '+analysis.holdout_count+
    ' specimens at '+analysis.holdout_c+' °C were withheld. Results cover interpolation within this experiment.</p>'+
    dataTable(["Method","MAE (GPa)","RMSE (GPa)","R²"],[["Ridge",analysis.ridge],["Group mean",analysis.baseline]]
      .map(([label,m])=>[label,fmt(m.mae,3),fmt(m.rmse,3),fmt(m.r2,3)]))+
    '<p class="small">Omitting one training temperature at a time produced a refit range. The range contained '+fmt(100*analysis.refit_coverage,1)+
    '% of the held-out measurements, with mean width '+fmt(analysis.refit_mean_width_gpa,3)+' GPa. Probability coverage is uncalibrated.</p>'+
    dataTable(["Specimen","Environment","Measured (GPa)","Ridge (GPa)","Refit range (GPa)"],analysis.predictions
      .filter(p=>p.direction===ui.filter.direction).map(p=>[p.specimen,p.condition,fmt(p.y,4),fmt(p.predicted_gpa,4),
        fmt(p.refit_low_gpa,4)+" to "+fmt(p.refit_high_gpa,4)]))+'</div>';
}
function sources(d){
  const types=[["vapour","Vapour Sorption"],["expansion","Expansion"],["mechanics","Mechanical Evidence"],["files","Source Files"]];
  const content=ui.evidence==="files"?
    '<section class="card pad"><h2>Version 2 file inventory</h2><p class="small">'+fmt(d.counts.files,0)+' files listed in the archived source manifest.</p>'+
    '<div class="scroll-table"><table><thead><tr><th scope="col">File</th><th scope="col">Size (bytes)</th></tr></thead><tbody>'+
    d.manifest.map(f=>'<tr><td><a target="_blank" rel="noopener noreferrer" href="'+safe(f.url)+'">'+safe(f.file)+'</a></td><td>'+fmt(f.bytes,0)+'</td></tr>').join("")+
    '</tbody></table></div></section>':evidencePanel(d,ui.evidence);
  return heading("Data & Sources","Inspect the published flax-composite measurements and their provenance.",
    '<a class="btn primary" target="_blank" rel="noopener noreferrer" href="'+safe(d.data_url)+'">'+icon("database")+'Open Published Dataset</a>')+
    callout("University of Bristol · Mendeley Data V2","Li, Sun, Le Duigou, Guo, Rossiter, Liu, Leng and Scarpa (2022) · DOI "+safe(d.source_doi)+' · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>','database')+
    '<div class="section-head block-gap">'+segments(types,ui.evidence,"source_tab")+'</div>'+content;
}
function reports(d){
  if(!d.run) return heading("Reports","Export a technical record of your simulation and supporting evidence.")+
    empty("No completed run selected","Save a completed simulation before exporting its report.",button("Open Experiment Setup","nav","arrow","primary",'data-value="setup"'),"file");
  const r=d.run,cfg=d.run_config;
  return heading("Reports","Download your study’s results and traceable evidence.",
      button("Download Durability Passport","export","download","primary",'data-value="pdf"'))+
    '<div class="analysis-grid"><section class="card pad report-cover">'+icon("file")+'<h2>Durability Passport</h2><p class="muted">Study conditions, model parameters, validation metrics, moisture plots and reproducibility information.</p>'+
    rowList([["Study",d.active.title],["Run",cfg.name],["Exposure",d.phases[cfg.phase]],["Evidence",r.doi||"User-supplied CSV"]])+
    runPicker(d)+'</section><section class="card pad"><h2>Data Exports</h2><p class="small" style="margin:5px 0 12px">Files reflect the selected run and retain the source coordinates where applicable.</p><div class="report-list">'+
      [["series","Simulation Curve · CSV"],["measured","Measured vs Fitted · CSV"],["field","Moisture Field · CSV"],["json","Run and Settings · JSON"],
       ["vapour","Vapour Evidence · CSV"],["expansion","Expansion Evidence · CSV"],["mechanics","Mechanical Evidence · CSV"],
       ["modulus_validation","Modulus Holdout · CSV"]]
      .map(([kind,label])=>button(label,"export","download","",'data-value="'+kind+'"')).join("")+'</div></section></div>'+
    '<div class="block-gap">'+callout("Model assumptions",safe(d.boundary))+'</div>';
}

const COLORS={teal:"#087e74",blue:"#496b9e",purple:"#8266ae",orange:"#b47736",gray:"#6b818b"};
function line(name,x,y,color,extra={}){
  return {type:"scatter",mode:"lines",name:safe(name),x,y,line:{color,width:2},...extra};
}
function points(name,x,y,color,details,extra={}){
  return {type:"scatter",mode:"markers",name:safe(name),x,y,marker:{size:6,color,opacity:.72},customdata:details.map(safe),
      hovertemplate:"%{x:.4g}, %{y:.4g}<br>%{customdata}<extra>%{fullData.name}</extra>",...extra};
}
function source(p){
  return [p.specimen,p.file,"row "+p.row+(p.column?" · col "+p.column:"")].filter(Boolean).join(" · ");
}
function graph(root,id,series,xlabel,ylabel,layout={}){
  const target=root.querySelector('[data-chart="'+id+'"]');
  if(!target)return;
  if(!series.length){target.textContent="No series available for this selection.";return;}
  plotly().then(P=>{
    if(!target.isConnected)return;
    const axes={gridcolor:"#e8efef",zerolinecolor:"#dfe8ea",tickfont:{size:10},automargin:true};
    const settings={paper_bgcolor:"#fff",plot_bgcolor:"#fff",height:target.clientHeight,margin:{l:55,r:13,t:38,b:43},
      font:{family:"Inter, Segoe UI, sans-serif",color:"#46616a",size:11},xaxis:{...axes,title:{text:xlabel,font:{size:11}}},
      yaxis:{...axes,title:{text:ylabel,font:{size:11}}},legend:{orientation:"h",x:0,y:1.04,yanchor:"bottom",font:{size:9}},hovermode:"closest",...layout};
    P.react(target,series,settings,{responsive:true,displaylogo:false,displayModeBar:false}).catch(()=>{
      if(target.isConnected)target.textContent="This chart could not render.";
    });
  }).catch(()=>{if(target.isConnected)target.textContent="The local chart library could not load.";});
}
function linear(x,y){
  const mean=a=>a.reduce((sum,v)=>sum+v,0)/a.length;
  const xm=mean(x), ym=mean(y);
  const slope=x.reduce((s,v,i)=>s+(v-xm)*(y[i]-ym),0)/x.reduce((s,v)=>s+(v-xm)**2,0);
  const limits=[Math.min(...x),Math.max(...x)];
  return [limits,limits.map(v=>ym+slope*(v-xm))];
}
function charts(root,d){
  const r=d.run,e=d.evidence;
  if(r){
    const measurements=["fit","held-out"].map((role,i)=>{
      const rows=r.experimental.filter(p=>p.role===role);
      return points(role==="fit"?"Fit specimens":"Holdout",rows.map(p=>p.t),rows.map(p=>p.y),
        i?COLORS.orange:COLORS.blue,rows.map(source),i?{marker:{symbol:"diamond-open",size:7,color:COLORS.orange}}:{});
    }).filter(trace=>trace.x.length);
    graph(root,"uptake",[line("Simulation",r.times,r.average,COLORS.teal),...measurements],"Time (min)","Moisture change (%)");
    graph(root,"models",[line("Fickian baseline",r.times,r.average,COLORS.teal),
      ...(r.alternative?[line("Two-rate fit",r.times,r.alternative.values,COLORS.purple)]:[]),
      ...measurements.slice(-1)],"Time (min)","Moisture change (%)");
    graph(root,"sensitivity",[
      line("Lower scenario",r.times,r.sensitivity_low,COLORS.teal,{line:{width:0},showlegend:false,hoverinfo:"skip"}),
      line("D ±20% envelope",r.times,r.sensitivity_high,COLORS.teal,{line:{width:0},fill:"tonexty",fillcolor:"rgba(8,126,116,.16)"}),
      line("Nominal D",r.times,r.average,COLORS.teal),
    ],"Time (min)","Moisture change (%)");
    for(const [id,key,label] of [["residual","t","Time (min)"],["residual_fit","fitted","Fitted moisture change (%)"]]){
      graph(root,id,["fit","held-out"].map((role,i)=>{
        const rows=r.experimental.filter(p=>p.role===role);
        return points(role,rows.map(p=>p[key]),rows.map(p=>p.residual),i?COLORS.orange:COLORS.blue,rows.map(source));
      }).filter(trace=>trace.x.length),label,"Residual (percentage points)");
    }
    if(root.querySelector("[data-delta]")){
      const possible=d.comparisons.filter(p=>p.id!==d.run_id);
      const other=possible.find(c=>c.id===ui.compare)||possible[0];
      if(other){
        const overlap=Math.min(r.times.at(-1),other.times.at(-1));
        const value=(t,y)=>{
          const i=t.findIndex(x=>x>=overlap);
          if(i<=0)return y[0];
          return y[i-1]+(y[i]-y[i-1])*(overlap-t[i-1])/(t[i]-t[i-1]);
        };
        const difference=value(r.times,r.average)-value(other.times,other.average);
        graph(root,"compare",[line(d.run_config.name,r.times,r.average,COLORS.teal),line(other.config.name,other.times,other.average,COLORS.blue)],"Time (min)","Moisture change (%)");
        root.querySelector("[data-delta]").innerHTML='<h2>Difference at shared time</h2>'+rowList([["Common time",fmt(overlap)+" min"],
          ["Selected minus comparison",fmt(difference,3)+" pp"],["Selected exposure",d.phases[d.run_config.phase]],["Comparison exposure",d.phases[other.config.phase]]])+
          '<p class="small">Moisture changes use each curve’s recorded reference weight. Compare protocol, laminate and applicability along with the difference.</p>';
      }
    }
  }
  if(e){
    for(const [id,key] of [["expand_l","longitudinal"],["expand_t","transverse"]]){
      if(!root.querySelector('[data-chart="'+id+'"]'))continue;
      const x=e.expansion.map(p=>p.x), y=e.expansion.map(p=>p[key]);
      const [lx,ly]=linear(x,y);
      graph(root,id,[points("Published measurement",x,y,COLORS.blue,e.expansion.map(source)),
        line("Descriptive fit",lx,ly,COLORS.teal)],"Moisture content (%)","Strain (%)");
    }
    if(root.querySelector('[data-chart="vapour"]')){
      const rows=e.vapour.filter(p=>p.layup===ui.filter.layup);
      graph(root,"vapour",["Absorption","Desorption"].flatMap((branch,i)=>{
        const b=rows.filter(p=>p.branch===branch);
        const ticks=[...new Set(b.map(p=>p.rh))].sort((a,z)=>a-z);
        const mean=ticks.map(x=>{
          const group=b.filter(p=>p.rh===x);
          return group.reduce((s,p)=>s+p.y,0)/group.length;
        });
        const color=i?COLORS.purple:COLORS.teal;
        return [line(branch+" mean",ticks,mean,color),points(branch+" observations",b.map(p=>p.rh),b.map(p=>p.y),color,b.map(source),{showlegend:false})];
      }),"Relative humidity (%)","Moisture content (%)");
    }
    if(root.querySelector('[data-chart="modulus"]')){
      const rows=e.mechanics.filter(p=>p.direction===ui.filter.direction);
      const series=["50% RH","Immersed"].flatMap((condition,i)=>{
        const group=rows.filter(p=>p.condition===condition);
        const color=i?COLORS.purple:COLORS.teal;
        const means=[20,40,60,80,100].map(t=>{
          const slices=group.filter(p=>p.temperature===t);
          return slices.reduce((s,p)=>s+p.y,0)/slices.length;
        });
        return [line(condition+" mean",[20,40,60,80,100],means,color),points(condition,group.map(p=>p.temperature),group.map(p=>p.y),color,group.map(source),{showlegend:false})];
      });
      graph(root,"modulus",series,"Temperature (°C)","Tensile modulus (GPa)");
    }
    if(d.tensile){
      graph(root,"stress",[line("Published stress–strain",d.tensile.points.map(p=>p.x),d.tensile.points.map(p=>p.y),COLORS.teal,{
        customdata:d.tensile.points.map(p=>p.row),hovertemplate:"Strain %{x:.5f}<br>Stress %{y:.3f} MPa<br>CSV row %{customdata}<extra></extra>"
      })],"Strain (dimensionless)","Stress (MPa)");
    }
  }
}
const heat=["#173266","#2568be","#1ba8b2","#54c587","#f4d968","#e87739","#af362c"].map(hex=>[1,3,5].map(index=>parseInt(hex.slice(index,index+2),16)));
function heatColor(f,shade=1){
  const t=Math.min(Math.max(f,0),1)*(heat.length-1), a=Math.min(heat.length-2,Math.floor(t));
  return "rgb("+heat[a].map((v,i)=>Math.round((v+(heat[a+1][i]-v)*(t-a))*shade)).join(",")+")";
}
function updateFrame(root,d){
  const r=d.run;
  if(!r || !root.querySelector("[data-frame]"))return;
  const index=Math.min(ui.frame,r.times.length-1);
  const values=r.profile[index];
  root.querySelector("[data-frame]").value=index;
  root.querySelector("[data-time]").textContent=fmt(r.times[index],1)+" / "+fmt(r.times.at(-1),1)+" min";
  root.querySelector("[data-average]").textContent=fmt(r.average[index],3)+"%";
  if(ui.view==="profile"){
    graph(root,"profile",[line("Numerical simulation",r.depth_mm,values,COLORS.teal)],"Depth (mm)","Moisture change (%)",
      {yaxis:{range:[Math.min(r.initial,r.surface),Math.max(r.initial,r.surface)],gridcolor:"#e8efef",title:{text:"Moisture change (%)"}}});
    return;
  }
  if(ui.view==="uptake")return;
  const canvas=root.querySelector("canvas");
  if(!canvas)return;
  const context=canvas.getContext("2d");
  const min=Math.min(r.initial,r.surface), max=Math.max(r.initial,r.surface);
  root.querySelector("[data-scale-min]").textContent=fmt(min)+"%";
  root.querySelector("[data-scale-max]").textContent=fmt(max)+"%";
  root.querySelector("[data-scale-mid]").textContent=fmt((max+min)/2)+"%";
  canvas.setAttribute("aria-label","Numerical moisture field at "+fmt(r.times[index])+" minutes. Average "+fmt(r.average[index],3)+" percent.");
  const fraction=v=>(v-min)/(max-min||1);
  function fill(vertices,color){
    context.fillStyle=color;
    context.beginPath();
    vertices.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));
    context.closePath();
    context.fill();
  }
  context.clearRect(0,0,canvas.width,canvas.height);
  const face=index===0?r.initial:r.surface;
  context.save();
  context.shadowColor="#123a4b32";
  context.shadowBlur=25;
  context.shadowOffsetY=9;
  if(ui.view==="slab")fill([[131,167],[490,109],[644,204],[644,266],[292,326],[131,229]],"#ddebeb");
  if(ui.view==="top")fill([[125,70],[645,70],[645,287],[125,287]],"#ddebeb");
  if(ui.view==="heatmap")fill([[125,84],[645,84],[645,272],[125,272]],"#ddebeb");
  context.restore();
  if(ui.view==="top"){
    context.fillStyle=heatColor(fraction(face));
    context.fillRect(125,70,520,217);
  }else if(ui.view==="heatmap"){
    values.forEach((v,i)=>{
      context.fillStyle=heatColor(fraction(v));
      context.fillRect(125,84+i*(188/values.length),520,188/values.length+.6);
    });
  }else{
    fill([[131,167],[490,109],[644,204],[292,264]],heatColor(fraction(face)));
    values.forEach((v,i)=>{
      const a=i*62/values.length,b=(i+1)*62/values.length+.6;
      fill([[131,167+a],[292,264+a],[292,264+b],[131,167+b]],heatColor(fraction(v),.88));
      fill([[292,264+a],[644,204+a],[644,204+b],[292,264+b]],heatColor(fraction(v),.94));
    });
    context.strokeStyle="#f7ffff57";
    context.lineWidth=1;
    [[[131,167],[490,109],[644,204],[292,264],[131,167]],[[292,264],[292,326]]].forEach(vertices=>{
      context.beginPath();
      vertices.forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));
      context.stroke();
    });
  }
  if(ui.view==="heatmap"){
    context.font="13px Segoe UI, sans-serif";context.fillStyle="#41616b";
    context.fillText("0.00 mm",126,75);
    context.fillText(fmt(d.run_config.thickness_mm,3)+" mm",126,292);
  }
}
function download(bytes,type,file){
  const url=URL.createObjectURL(new Blob([bytes],{type}));
  const link=document.createElement("a");
  link.href=url; link.download=file;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}
function modal(root,title,body,onSubmit,label="Confirm",style="primary"){
  const dialog=root.querySelector("dialog");
  dialog.innerHTML='<header><h2 id="hw-dialog-title">'+safe(title)+'</h2><button type="button" class="icon-button" aria-label="Close dialog">'+icon("close")+'</button></header>'+
    '<form>'+body+(onSubmit?'<div class="actions"><button class="btn '+style+'" type="submit">'+safe(label)+'</button></div>':"")+'</form>';
  dialog.querySelector("header button").onclick=()=>dialog.close();
  if(onSubmit)dialog.querySelector("form").onsubmit=event=>{
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget),dialog);
  };
  dialog.showModal();
}
function field(label,name,value="",placeholder=""){
  return '<label class="label" for="modal-'+name+'">'+label+'</label><input class="input" name="'+name+'" id="modal-'+name+
    '" value="'+safe(value)+'" placeholder="'+safe(placeholder)+'" maxlength="100" '+(name==="title"?"required":"")+'>';
}
function interpretBrief(text,draft,d){
  const cfg={...draft}, notes=[];
  const lower=text.toLowerCase();
  if(/desorb|drying/.test(lower))cfg.phase="desorb";
  else if(/cycle\s*(10|ten)|tenth/.test(lower))cfg.phase="cycle10";
  else if(/immers|first cycle|cycle\s*1\b/.test(lower))cfg.phase="cycle1";
  const time=lower.match(/(\d+(?:\.\d+)?)\s*(minutes?|mins?|hours?|hrs?|days?)\b/);
  if(time)cfg.minutes=Number(time[1])*(time[2].startsWith("d")?1440:time[2].startsWith("h")?60:1);
  const thickness=lower.match(/(\d+(?:\.\d+)?)\s*mm\b/);
  if(thickness)cfg.thickness_mm=Number(thickness[1]);
  const layup=Object.entries(d.layups).find(([,label])=>text.includes(label));
  if(layup)cfg.layup=layup[0];
  if(/vapou?r|humidity|\d+\s*%|°c|temperature/.test(lower))notes.push("Review the requested humidity and temperature. The transient model uses the recorded immersion or 50% RH desorption protocols.");
  if(/strength|modulus|mechanical/.test(lower))notes.push("Open Mechanical Evidence to inspect observed conditions.");
  if(!time && !thickness && !layup && cfg.phase===draft.phase)notes.push("The brief did not specify a new supported simulation parameter.");
  return {cfg,notes};
}
export default function component({parentElement,data:d,setTriggerValue}){
  const root=parentElement.querySelector("#hydroweave");
  root.hydroCleanup?.();
  const oldPage=ui.lastPage;
  if(oldPage!==d.page)ui.dismissed=null;
  ui.lastPage=d.page;
  if(ui.lastRun!==d.run_id){ui.frame=0;ui.lastRun=d.run_id;}
  let timer=null, pending=false;
  let click, change, input, dragover, drop;

  const send=(type,fields={})=>{
    if(pending)return;
    pending=true;
    const loader=root.querySelector(".busy");
    loader.hidden=false;
    loader.textContent=({run:"Fitting measurement curves and solving diffusion…",validate:"Validating inputs…",upload:"Validating CSV…",
      export:"Preparing download…",tensile:"Reading the source file…"})[type]||"Updating workspace…";
    root.querySelectorAll("main button").forEach(b=>b.disabled=true);
    setTriggerValue("action",{type,...fields});
  };
  function render(){
    const views={research,setup,lab,results,reports,data:sources};
    root.innerHTML=shell(d,(views[d.page]||research)(d));
    charts(root,d);
    if(d.page==="lab"&&d.run)updateFrame(root,d);
    if(d.export&&ui.exportToken!==d.export.token){
      ui.exportToken=d.export.token;
      const bytes=Uint8Array.from(atob(d.export.data),char=>char.charCodeAt(0));
      download(bytes,d.export.mime,d.export.filename);
    }
  }
  function csvDialog(file){
    if(file && (!file.name.toLowerCase().endsWith(".csv")||file.size>512000)){
      modal(root,"CSV file required","<p>Choose a UTF-8 .csv file under 500 KB.</p>");
      return;
    }
    modal(root,"Import Experimental CSV",
      '<label class="label" for="modal-csv">CSV file · UTF-8</label>'+
      (file?'<p>'+safe(file.name)+'</p>':'<input id="modal-csv" type="file" name="csv" accept=".csv,text/csv" required>')+
      '<p class="small" style="margin-top:8px">Use exact header names and confirm time is in minutes and uptake is percent mass change.</p>'+
      field("Time column (min)","time_min","time_min")+field("Uptake column (%)","uptake_pct","uptake_pct")+
      field("Specimen ID column","specimen_id","specimen_id")+
      '<label class="label"><input type="checkbox" required> I confirm the measurements use minutes and percent.</label>',
      async (form,dialog)=>{
        const chosen=file||form.get("csv");
        if(!chosen || !chosen.name.toLowerCase().endsWith(".csv") || chosen.size>512000){
          dialog.close();
          modal(root,"CSV file required","<p>Choose a UTF-8 .csv file under 500 KB.</p>");
          return;
        }
        let content;
        try{content=new TextDecoder("utf-8",{fatal:true}).decode(await chosen.arrayBuffer());}
        catch{dialog.close();modal(root,"Encoding error","<p>Save the CSV as UTF-8 and try again.</p>");return;}
        dialog.close();
        if(d.active)getDraft(d).source="upload";
        send("upload",{filename:chosen.name,content,mapping:Object.fromEntries(["time_min","uptake_pct","specimen_id"].map(k=>[k,form.get(k)]))});
      },"Validate and Attach");
  }
  click=event=>{
    const item=event.target.closest("[data-action]");
    if(!item||item.disabled||pending)return;
    const action=item.dataset.action,value=item.dataset.value,id=item.dataset.id;
    if(action==="nav"){if(value!==d.page)send("navigate",{page:value});return;}
    if(action==="dismiss"){ui.dismissed=d.notice?.text;item.closest(".notice").remove();return;}
    if(action==="evidence_jump"){
      ui.evidence=value;
      if(d.page==="data")render();else send("navigate",{page:"data"});
      return;
    }
    if(action==="new"){
      modal(root,"New Research Study",field("Study title","title",item.textContent.includes("published")?"Flax Composite Ageing":"","Flax Composite Ageing")+
        field("Researcher or team (optional)","author","","Your name or lab"),
        (form,dialog)=>{dialog.close();send("create",{title:form.get("title"),author:form.get("author")});},"Create Study");
      return;
    }
    if(action==="help"){
      modal(root,"Using HydroWeave","<p>Create a study, choose a published exposure, then run the simulation. Use Virtual Lab to inspect the solved field and Results Studio to review evidence and fit diagnostics.</p>"+
        '<p style="margin-top:9px">Reports exports your selected run. Data &amp; Sources opens the dataset independently of any simulation.</p>');
      return;
    }
    if(action==="open"){delete ui.drafts[id];send("open",{id});return;}
    if(action==="toggle_archive"){ui.archived=!ui.archived;render();return;}
    if(action==="rename"||action==="delete"){
      const study=d.summaries.find(s=>s.id===id);
      const title=action==="rename"?"Rename study":"Delete study";
      modal(root,title,action==="rename"?field("Study title","title",study.title):
        "<p>This permanently deletes <strong>"+safe(study.title)+"</strong> and its saved runs.</p>",
        (form,dialog)=>{dialog.close();send(action,{id,title:form.get("title")});},action==="rename"?"Save Name":"Delete Study",action==="rename"?"primary":"danger");
      return;
    }
    if(["duplicate","archive"].includes(action)){send(action,{id});return;}
    if(["save","validate","run"].includes(action)){
      const config=getDraft(d);
      if(!config.name.trim() || config.minutes==="" || config.thickness_mm===""){
        modal(root,"Complete the scenario","<p>Enter the scenario name, exposure time and laminate thickness.</p>");
        return;
      }
      send(action,{config});
      return;
    }
    if(action==="brief"){
      modal(root,"Research Brief",
        '<label class="label" for="hw-brief">Describe the experiment</label><textarea id="hw-brief" name="brief" required maxlength="700" rows="4" placeholder="Compare cycle 10 immersion for 12 hours…"></textarea>'+
        '<p class="small">The brief creates editable settings for you to review before simulation.</p>',
        (form,dialog)=>{
          const {cfg,notes}=interpretBrief(form.get("brief"),getDraft(d),d);
          dialog.close();
          const summary=rowList([["Exposure",d.phases[cfg.phase]],["Time",fmt(cfg.minutes)+" min"],["Thickness",fmt(cfg.thickness_mm)+" mm"],["Laminate",d.layups[cfg.layup]]]);
          modal(root,"Review Draft Parameters",summary+notes.map(n=>'<p class="small">'+safe(n)+'</p>').join(""),
            (_,confirmation)=>{confirmation.close();ui.drafts[d.active.id]=cfg;render();},"Apply to Setup");
        },"Interpret Brief");
      return;
    }
    if(action==="choose_image"){root.querySelector("#hw-image").click();return;}
    if(action==="csv_dialog"){csvDialog();return;}
    if(action==="template"){download(d.template,"text/csv","hydroweave-experiment-template.csv");return;}
    if(action==="preview" || action==="preview_published"){
      const cfg=getDraft(d);
      const data=action==="preview"?d.active.upload:d.catalog.find(c=>c.layup===cfg.layup && c.phase===cfg.phase);
      const rows=data.preview;
      const filename=data.name || rows[0].file;
      modal(root,action==="preview"?"Uploaded Measurements":"Published Measurements",
        '<p class="small">'+safe(filename)+'</p>'+dataTable(["Specimen","Time (min)","Moisture change (%)","CSV row / column"],
          rows.map(p=>[p.specimen,p.t,fmt(p.y,5),p.row+" / "+p.column])));
      return;
    }
    if(action==="export"){send("export",{id:d.run_id,format:value});return;}
    if(action==="tensile"){
      const f=ui.filter;
      send("tensile",{direction:f.direction,temperature:f.temperature,condition:f.condition,replicate:f.replicate});
      return;
    }
    if(action==="pause"||action==="reset"||action==="view"){clearInterval(timer);timer=null;}
    if(action==="pause")return;
    if(action==="reset"){ui.frame=0;updateFrame(root,d);return;}
    if(action==="view"){ui.view=value;render();return;}
    if(action==="result_tab"){ui.tab=value;render();return;}
    if(action==="source_tab"){ui.evidence=value;render();return;}
    if(action==="play"){
      if(timer || !d.run)return;
      if(ui.frame===d.run.times.length-1)ui.frame=0;
      updateFrame(root,d);
      timer=setInterval(()=>{
        if(!root.isConnected||ui.frame===d.run.times.length-1){clearInterval(timer);timer=null;return;}
        ui.frame++;
        updateFrame(root,d);
      },ui.view==="profile"?155:85);
    }
  };
  change=event=>{
    const element=event.target;
    if(element.matches("[data-run]")){send("select_run",{id:element.value});return;}
    if(element.matches("[data-filter]")){
      ui.filter[element.dataset.filter]=element.value;
      render();
      return;
    }
    if(element.id==="hw-compare"){ui.compare=element.value;render();return;}
    if(element.id==="hw-image"){
      const file=element.files[0];
      if(!file)return;
      if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>3000000){
        modal(root,"Unsupported specimen image","<p>Choose a PNG, JPEG or WebP image under 3 MB.</p>");
        return;
      }
      const reader=new FileReader();
      reader.onload=()=>send("image",{contents:String(reader.result).split(",")[1]});
      reader.onerror=()=>modal(root,"Image unavailable","<p>The specimen image could not be read.</p>");
      reader.readAsDataURL(file);
      return;
    }
    if(element.matches("select[data-config]")){
      const cfg=getDraft(d), key=element.dataset.config;
      cfg[key]=element.value;
      if(["source","phase","layup"].includes(key)){
        cfg.minutes=cfg.source==="upload"&&d.active.upload?d.active.upload.horizon:d.catalog.find(c=>c.layup===cfg.layup&&c.phase===cfg.phase)?.last||1372;
      }
      render();
    }
  };
  input=event=>{
    const element=event.target;
    if(element.matches("[data-frame]")){ui.frame=Number(element.value);updateFrame(root,d);return;}
    if(element.matches("[data-time-range]")){
      getDraft(d).minutes=element.value;
      root.querySelector('[data-config="minutes"]').value=element.value;
      return;
    }
    if(element.matches("input[data-config]")){
      getDraft(d)[element.dataset.config]=element.value;
      if(element.dataset.config==="minutes"){
        const slider=root.querySelector("[data-time-range]");
        if(Number(element.value)>Number(slider.max))slider.max=element.value;
        slider.value=element.value;
      }
    }
  };
  dragover=event=>{if(event.target.closest(".upload"))event.preventDefault();};
  drop=event=>{
    if(event.target.closest(".upload")){
      event.preventDefault();
      if(event.dataTransfer.files[0])csvDialog(event.dataTransfer.files[0]);
    }
  };
  render();
  if(oldPage!==d.page){
    const panel=document.querySelector('[data-testid="stMain"]');
    if(panel)panel.scrollTop=0;
    window.scrollTo(0,0);
  }
  root.addEventListener("click",click);
  root.addEventListener("change",change);
  root.addEventListener("input",input);
  root.addEventListener("dragover",dragover);
  root.addEventListener("drop",drop);
  const teardown=()=>{
    clearInterval(timer);
    root.removeEventListener("click",click);
    root.removeEventListener("change",change);
    root.removeEventListener("input",input);
    root.removeEventListener("dragover",dragover);
    root.removeEventListener("drop",drop);
    if(root.hydroCleanup===teardown){
      delete root.hydroCleanup;
      if(window.Plotly)root.querySelectorAll(".js-plotly-plot").forEach(el=>window.Plotly.purge(el));
    }
  };
  root.hydroCleanup=teardown;
  return teardown;
}
