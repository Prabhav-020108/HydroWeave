function benchPanel(d){
  const dry=d.run_config.phase==="desorb",r=d.run;
  return `<div class="bench-top"><div><h2>${dry?"Conditioning chamber":"Immersion bath"}</h2>
    <small>${dry?"50% RH · Cycle 10":"Water immersion"} · ${safe(d.layups[d.run_config.layup])} · ${fmt(d.run_config.thickness_mm,4)} mm</small></div>
    ${button(dry?"Place specimen":"Immerse specimen","lab-immerse","flask","primary")}</div>
    <div class="bench-stage">
      <div class="bench-fallback"><div class="sample-section"></div><small>Loading 3D bench…</small></div>
      <canvas tabindex="0" aria-label="3D laminate. Arrow keys rotate, plus and minus zoom."></canvas>
      <span class="bench-tag"></span><div class="depth-guide">Top face <i></i> Midplane <i></i> Bottom face</div>
    </div>
    <div class="bench-tools"><div class="actions" data-camera>
      <button class="btn" type="button" data-move="left" aria-label="Rotate left">↶</button>
      <button class="btn" type="button" data-move="right" aria-label="Rotate right">↷</button>
      <button class="btn" type="button" data-move="in" aria-label="Zoom in">+</button>
      <button class="btn" type="button" data-move="out" aria-label="Zoom out">−</button>
      <button class="btn" type="button" data-move="reset">Reset camera</button>
      <label><input type="checkbox" data-layers> Separate plies</label></div>
      <small data-hint>Drag to orbit · Scroll to zoom · Play to start exposure</small>
      ${labLegend(Math.min(r.initial,r.surface),Math.max(r.initial,r.surface))}
      <div class="sample-section" data-cut></div>
      <small>Live section · top to bottom · ${r.depth_mm.length} computed cells</small>
      <details class="lab-guide"><summary>Guided experiment · Follow water through the laminate</summary>
        <ol class="guide-list"><li>Choose a saved specimen and inspect its plies. Use Balance to check the published reference mass.</li>
        <li>Play the exposure, then pause while the two faces differ from the centre.</li>
        <li>Open Moisture probes. Predict the larger change, then move A and B to opposite faces.</li>
        <li>Record the readings and compare the whole-specimen average against held-out data in Results Studio. Download the Durability Passport from Reports.</li></ol></details>
    </div>`;
}

// Keep the renderer local to the currently mounted station. No external textures or CDN.
function createBench(card,d){
  const canvas=card.querySelector("canvas"),fallback=card.querySelector(".bench-fallback");
  const action=card.querySelector('[data-action="lab-immerse"]');
  const guide=card.querySelector(".depth-guide");
  const dry=d.run_config.phase==="desorb",r=d.run;
  const low=Math.min(r.initial,r.surface),high=Math.max(r.initial,r.surface);
  let scene=null,index=0,inside=false,disposed=false;
  function unavailable(){
    if(disposed)return;
    scene?.dispose();
    scene=null;
    canvas.hidden=true;
    fallback.hidden=false;
    fallback.querySelector("small").textContent="Lightweight section · 3D rendering unavailable";
    card.querySelector("[data-camera]").hidden=true;
    card.querySelector("[data-hint]").textContent="Use Play or the timeline to inspect the computed field.";
  }
  function update(i,exposed){
    index=i;
    inside=exposed;
    const gradient=strip(r.profile[i],low,high);
    card.querySelector("[data-cut]").style.background=gradient;
    guide.hidden=!card.querySelector("[data-layers]").checked||canvas.hidden;
    fallback.querySelector(".sample-section").style.background=gradient;
    action.innerHTML=icon(exposed?"reset":"flask")+(exposed?"Lift &amp; reset":dry?"Place specimen":"Immerse specimen");
    card.querySelector(".bench-tag").textContent=exposed?(dry?"In chamber":"Immersed"):"Ready to inspect";
    scene?.paint(i,inside);
  }
  async function load(){
    const context=canvas.getContext("webgl2",{antialias:true,alpha:true});
    if(!context){unavailable();return;}
    try{
      const url=new URL("app/static/three.module.min.js",window.location.href.split("?")[0]);
      const T=await import(url.href);
      if(disposed)return;
      scene=makeScene(T,card,canvas,context,r,dry,low,high);
      fallback.hidden=true;
      scene.paint(index,inside);
      canvas.addEventListener("webglcontextlost",unavailable);
    }catch(error){
      console.warn("3D bench unavailable",error);
      unavailable();
    }
  }
  load();
  return {update,dispose(){
    disposed=true;
    canvas.removeEventListener("webglcontextlost",unavailable);
    scene?.dispose();
  }};
}
function makeScene(T,card,canvas,context,r,dry,low,high){
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-5,5,4,-4,.1,60);
  const material=(color,props={})=>new T.MeshStandardMaterial({color,roughness:.48,...props});
  function box(parent,x,y,z,w,h,depth,mat){
    const obj=new T.Mesh(new T.BoxGeometry(w,h,depth),mat);
    obj.position.set(x,y,z);
    parent.add(obj);
    return obj;
  }
  scene.add(new T.HemisphereLight(0xffffff,0xcbe1ef,1.95));
  const light=new T.DirectionalLight(0xfff9eb,2.1);
  light.position.set(-4,8,5);
  scene.add(light);
  const steel=material(0x37525e,{metalness:.42}),rim=material(0x9dbfc4,{metalness:.38});
  const teal=material(0x087e74);
  box(scene,0,-1.39,0,6.5,.34,3.82,steel);
  box(scene,0,-1.18,0,6.32,.08,3.64,rim);
  box(scene,0,-1.38,1.92,2.45,.07,.025,teal);
  for(const sign of [-1,1]){
    for(const z of [-1.45,1.45])box(scene,sign*2.7,-1.63,z,.54,.18,.5,steel);
    box(scene,0,.82,sign*1.74,6.12,.055,.065,rim);
    box(scene,sign*3.04,.82,0,.065,.055,3.52,rim);
    for(const z of [-1.74,1.74])box(scene,sign*3.04,-.155,z,.046,1.94,.046,rim);
  }
  const glass=material(0x8eced8,{transparent:true,opacity:.085,depthWrite:false,side:T.DoubleSide});
  box(scene,0,-.16,0,6.08,1.96,3.48,glass);
  if(!dry){
    const water=material(0x199acb,{transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
    box(scene,0,-.39,0,6.03,1.49,3.43,water);
    const line=material(0x55bccf);
    for(const side of [-1,1])box(scene,0,.357,side*1.72,6.05,.016,.02,line);
  }else{
    for(let i=0;i<12;i++)box(scene,-2.45+i*.44,-1.07,0,.07,.09,3.3,steel);
  }
  for(let j=0;j<9;j++)box(scene,-2.72,-.98+j*.19,1.749,j%2?.16:.33,.022,.012,steel);

  // Map slab depth to eight visual plies. Colour each side from the actual cell values.
  const coupon=new T.Group();
  scene.add(coupon);
  const count=8,per=r.depth_mm.length/count;
  const layers=Array.from({length:count},()=>{
    const tex=document.createElement("canvas");
    tex.width=1;tex.height=per;
    const map=new T.CanvasTexture(tex);
    map.colorSpace=T.SRGBColorSpace;
    map.minFilter=map.magFilter=T.NearestFilter;
    map.generateMipmaps=false;
    const edge=new T.MeshBasicMaterial({map});
    const top=material(0xffffff),bottom=material(0xffffff);
    const mesh=box(coupon,0,0,0,4.22,.088,2.04,[edge,edge,top,bottom,edge,edge]);
    return {mesh,top,bottom,map,ctx:tex.getContext("2d")};
  });
  let azimuth=.56,elevation=.42,zoom=1,expanded=false,target=1.63,raf=0;
  coupon.position.y=target;
  function draw(){
    camera.position.set(12*Math.sin(azimuth)*Math.cos(elevation),.43+12*Math.sin(elevation),12*Math.cos(azimuth)*Math.cos(elevation));
    camera.lookAt(0,.43,0);
    camera.zoom=zoom;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  function size(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const height=Math.max(6.75,8.35*h/w);
    camera.top=height/2;camera.bottom=-height/2;
    camera.left=-height*w/h/2;camera.right=-camera.left;
    renderer.setSize(w,h,false);
    draw();
  }
  const resize=new ResizeObserver(size);
  resize.observe(canvas);
  size();
  function animate(){
    const delta=target-coupon.position.y;
    coupon.position.y+=delta*.18;
    if(Math.abs(delta)<.005){coupon.position.y=target;raf=0;}
    else raf=requestAnimationFrame(animate);
    draw();
  }
  function paint(index,inside){
    const values=r.profile[index],face=index?r.surface:r.initial;
    const color=v=>heatColor((v-low)/(high-low||1));
    layers.forEach(({mesh,top,bottom,map,ctx},p)=>{
      mesh.position.y=(3.5-p)*(expanded?.203:.089);
      top.color.setStyle(color(p===0?face:values[p*per]));
      bottom.color.setStyle(color(p===count-1?face:values[(p+1)*per-1]));
      for(let k=0;k<per;k++){
        ctx.fillStyle=color(values[p*per+k]);
        ctx.fillRect(0,k,1,1);
      }
      map.needsUpdate=true;
    });
    target=inside?-.39:1.63;
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)coupon.position.y=target;
    if(!raf&&coupon.position.y!==target)raf=requestAnimationFrame(animate);
    draw();
  }
  function move(key){
    if(key==="reset"){azimuth=.56;elevation=.42;zoom=1;}
    if(key==="left")azimuth-=.25;
    if(key==="right")azimuth+=.25;
    if(key==="up")elevation+=.15;
    if(key==="down")elevation-=.15;
    if(key==="in")zoom*=1.15;
    if(key==="out")zoom/=1.15;
    zoom=Math.min(2.75,Math.max(.64,zoom));
    elevation=Math.min(1.48,Math.max(.025,elevation));
    draw();
  }
  card.querySelectorAll("[data-move]").forEach(b=>b.onclick=()=>move(b.dataset.move));
  card.querySelector("[data-layers]").onchange=e=>{
    expanded=e.target.checked;
    card.querySelector(".depth-guide").hidden=!expanded;
    paint(ui.frame,ui.lab.immersed);
  };
  canvas.onkeydown=e=>{
    const key={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down","+":"in","=":"in","-":"out"}[e.key];
    if(key){e.preventDefault();move(key);}
  };
  canvas.onwheel=e=>{e.preventDefault();move(e.deltaY<0?"in":"out");};
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    let x=e.clientX,y=e.clientY;
    canvas.onpointermove=ev=>{
      azimuth-=(ev.clientX-x)*.009;
      elevation+=(ev.clientY-y)*.009;
      x=ev.clientX;y=ev.clientY;
      move();
    };
    canvas.onlostpointercapture=()=>{canvas.onpointermove=null;};
  };
  return {paint,dispose(){
    cancelAnimationFrame(raf);
    resize.disconnect();
    const materials=new Set();
    scene.traverse(obj=>{
      obj.geometry?.dispose();
      if(obj.material)[obj.material].flat().forEach(m=>materials.add(m));
    });
    materials.forEach(m=>{m.map?.dispose();m.dispose();});
    renderer.dispose();
    renderer.forceContextLoss();
  }};
}
