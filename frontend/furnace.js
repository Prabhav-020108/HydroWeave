// Geometry and lights are illustrative. Temperatures control only the labelled false-colour view.
const heatStops=["#29165a","#4935ae","#9162d4","#d86190","#f27345","#ffb536","#fff4ab"];
function thermalColour(c){
  const t=Math.min(6,Math.max(0,(c-20)*6/80)),i=Math.min(5,Math.floor(t));
  const rgb=[1,3,5].map(n=>{
    const a=parseInt(heatStops[i].slice(n,n+2),16),b=parseInt(heatStops[i+1].slice(n,n+2),16);
    return Math.round(a+(b-a)*(t-i));
  });
  return "rgb("+rgb.join(",")+")";
}
function thermalStrip(values){
  return "linear-gradient(to bottom,"+values.map(thermalColour).join(",")+")";
}
function mountFurnace(root,config){
  const canvas=root.querySelector(".oven canvas"),fallback=root.querySelector(".oven-fallback");
  let current,engine,closed=false;
  function unavailable(){
    if(closed)return;
    engine?.stop();
    engine=null;
    canvas.hidden=true;
    fallback.hidden=false;
    root.querySelector(".oven-controls").hidden=true;
  }
  async function start(){
    try{
      const ctx=canvas.getContext("webgl2",{alpha:true,antialias:true});
      if(!ctx){unavailable();return;}
      const T=await import(new URL("app/static/three.module.min.js",location.href.split("?")[0]).href);
      if(closed){ctx.getExtension("WEBGL_lose_context")?.loseContext();return;}
      engine=furnaceScene(T,canvas,ctx,config);
      fallback.hidden=true;
      if(current)engine.draw(current);
      canvas.addEventListener("webglcontextlost",unavailable);
    }catch(err){console.warn("Using thermal section",err);unavailable();}
  }
  start();
  return {
    draw(frame){
      current=frame;
      fallback.querySelector("i").style.background=thermalStrip(frame.field);
      engine?.draw(frame);
    },
    stop(){
      closed=true;
      canvas.removeEventListener("webglcontextlost",unavailable);
      engine?.stop();
    }
  };
}

function furnaceScene(T,canvas,context,config){
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(2,devicePixelRatio||1));
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-7,7,4,-4,.1,60);
  const steel=(color,metalness=.52)=>new T.MeshStandardMaterial({color,metalness,roughness:.38});
  const flat=color=>new T.MeshBasicMaterial({color});
  const black=steel(0x15202f),slate=steel(0x40556e),chrome=steel(0xb4c7d0),ceramic=steel(0x9c7255,.1);
  const copper=steel(0xab5324),amber=flat(0xffa43a),blue=flat(0x4ddbea),dark=flat(0x0a1020);
  function mesh(parent,geo,mat,x,y,z){
    const m=new T.Mesh(geo,mat);
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(parent,mat,x,y,z,w,h,d)=>mesh(parent,new T.BoxGeometry(w,h,d),mat,x,y,z);
  const ring=(parent,mat,x,y,z,r,t)=>mesh(parent,new T.TorusGeometry(r,t,8,48),mat,x,y,z);
  scene.add(new T.HemisphereLight(0xe7f3ff,0x756788,1.95));
  const key=new T.DirectionalLight(0xffffff,2.4);
  key.position.set(4,8,6);scene.add(key);
  const warm=new T.PointLight(0xff8235,17,6,1.8);
  warm.position.set(-2.52,.6,.35);scene.add(warm);
  const cool=new T.PointLight(0x62bbff,14,6,1.7);
  cool.position.set(2.9,1,1);scene.add(cool);

  // Refractory chamber, frame, heating elements and transfer rails.
  box(scene,black,0,-1.72,0,11.1,.4,4.4);
  box(scene,slate,0,-1.49,0,10.95,.10,4.25);
  box(scene,chrome,0,-1.64,2.205,10.72,.025,.01);
  for(const x of [-4.7,4.7])for(const z of [-1.6,1.6])box(scene,black,x,-2,z,.75,.25,.5);
  const oven=new T.Group();
  oven.position.x=-2.63;scene.add(oven);
  box(oven,slate,0,.25,-1.79,5.36,3.7,.35);
  box(oven,ceramic,0,.18,-1.55,4.75,3.10,.14);
  box(oven,slate,0,1.94,0,5.36,.36,3.94);
  box(oven,black,0,1.89,1.96,5.36,.46,.12);
  box(oven,amber,0,1.685,2.025,4.64,.032,.02);
  for(const x of [-2.52,2.52]){
    box(oven,slate,x,.16,-.55,.32,3.25,2.86);
    box(oven,black,x,.15,1.8,.32,3.16,.41);
    box(oven,chrome,x,.15,2.015,.055,3.01,.015);
    for(const y of [-1.27,1.55])ring(oven,chrome,x,y,2.04,.06,.018);
  }
  for(let j=0;j<8;j++){
    const y=-1.03+j*.34;
    box(oven,copper,0,y,-1.405,4.47,.158,.145);
    box(oven,amber,0,y,-1.318,4.36,.045,.04);
  }
  for(let x=-1.9;x<2.1;x+=.19)box(oven,slate,x,2.133,-.15,.09,.028,2.35);
  for(const z of [-.9,.9]){
    box(scene,black,0,-1.16,z,10.12,.55,.32);
    box(scene,chrome,0,-.854,z,10.18,.085,.24);
  }
  // The cooling bay is open at the front. Fans rotate in forced-air runs only.
  const fans=[];
  box(scene,black,2.65,-.015,-1.76,4.98,2.94,.32);
  for(const x of [1.48,3.82]){
    const group=new T.Group();
    group.position.set(x,.06,-1.39);scene.add(group);fans.push(group);
    ring(scene,chrome,x,.06,-1.42,1.02,.065);
    ring(scene,blue,x,.06,-1.34,.94,.016);
    for(let i=0;i<8;i++){
      const blade=new T.Group();group.add(blade);
      blade.rotation.z=i*Math.PI/4;
      const wing=box(blade,slate,0,.53,0,.32,.73,.095);
      wing.rotation.y=.55;wing.rotation.z=.23;
    }
    mesh(group,new T.CylinderGeometry(.25,.25,.24,32),chrome,0,0,.08).rotation.x=Math.PI/2;
    ring(group,blue,0,0,.205,.145,.02);
  }
  for(let x=.5;x<5;x+=.18)box(scene,black,x,-1.417,0,.095,.042,3);
  const tray=new T.Group();scene.add(tray);
  tray.position.x=-2.63;
  box(tray,black,0,-.716,.23,4.22,.14,2.92);
  box(tray,chrome,0,-.61,.23,4.05,.075,2.85);
  box(tray,black,0,-.49,.25,3.72,.16,2.56);
  const face=flat(0x6644bb);
  const tex=document.createElement("canvas");
  tex.width=1;tex.height=64;
  const texture=new T.CanvasTexture(tex),ctx=tex.getContext("2d");
  texture.colorSpace=T.SRGBColorSpace;texture.minFilter=texture.magFilter=T.NearestFilter;
  const edges=new T.MeshBasicMaterial({map:texture});
  const physical=steel({steel:0x8d9aa8,aluminium:0xc6d1db,glass:0x619caa}[config.material],.25);
  const height=.25+config.thickness_mm*.026;
  const sample=box(tray,physical,0,height/2-.385,.31,3.46,height,2.26);
  const pointer=flat(0xf9f6ea);
  box(tray,pointer,0,-.505,1.544,.58,.032,.03);
  const rim=ring(tray,chrome,0,height-.35,.24,.122,.034);
  rim.rotation.x=Math.PI/2;
  const sensor=mesh(tray,new T.CylinderGeometry(.036,.036,.7,16),chrome,0,height-.02,.24);
  mesh(tray,new T.SphereGeometry(.074,16,8),blue,0,sensor.position.y+.35,.24);

  let yaw=.23,pitch=.245,zoom=1;
  function paint(){
    camera.position.set(15*Math.sin(yaw)*Math.cos(pitch),15*Math.sin(pitch),15*Math.cos(yaw)*Math.cos(pitch));
    camera.zoom=zoom;camera.lookAt(0,0,0);camera.updateProjectionMatrix();
    renderer.render(scene,camera);
  }
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const size=Math.max(7.3,12.9*h/w);
    camera.top=size/2;camera.bottom=-size/2;
    camera.left=-size*w/h/2;camera.right=-camera.left;
    renderer.setSize(w,h,false);paint();
  }
  const watch=new ResizeObserver(resize);watch.observe(canvas);resize();
  function move(dx,dy,factor=1){
    yaw=Math.max(-1.2,Math.min(1.2,yaw+dx));pitch=Math.max(.02,Math.min(1.12,pitch+dy));
    zoom=Math.max(.7,Math.min(2.6,zoom*factor));paint();
  }
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    let x=e.clientX,y=e.clientY;
    canvas.onpointermove=p=>{move((x-p.clientX)*.009,(p.clientY-y)*.009);x=p.clientX;y=p.clientY;};
    canvas.onlostpointercapture=()=>{canvas.onpointermove=null;};
  };
  const commands={ArrowLeft:[-.15,0],ArrowRight:[.15,0],ArrowDown:[0,-.1],ArrowUp:[0,.1],"+":[0,0,1.2],"-":[0,0,.83]};
  canvas.onkeydown=e=>{if(commands[e.key]){e.preventDefault();move(...commands[e.key]);}};
  canvas.closest(".oven").querySelectorAll("[data-orbit]").forEach(b=>b.onclick=()=>{
    const cmd=commands[b.dataset.orbit];
    if(cmd)move(...cmd);else{yaw=.23;pitch=.245;zoom=1;paint();}
  });
  let raf=0,destination=tray.position.x;
  function slide(){
    tray.position.x+=(destination-tray.position.x)*.18;
    if(Math.abs(destination-tray.position.x)<.01){tray.position.x=destination;raf=0;}
    else raf=requestAnimationFrame(slide);
    paint();
  }
  return {
    draw({field,surface,air,cooling,time,thermal}){
      const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
      destination=cooling?2.6:-2.63;
      if(reduced)tray.position.x=destination;
      if(!raf&&tray.position.x!==destination)raf=requestAnimationFrame(slide);
      warm.intensity=cooling?3:4+.2*(air-20);
      amber.color.setHex(cooling?0x7e4128:0xffa43a);
      if(config.cooling==="forced"&&!reduced)fans.forEach(f=>f.rotation.z=cooling?time*1.55:0);
      face.color.setStyle(thermalColour(surface));
      field.forEach((v,i)=>{ctx.fillStyle=thermalColour(v);ctx.fillRect(0,i,1,1);});
      texture.needsUpdate=true;
      sample.material=thermal?[edges,edges,face,face,edges,edges]:physical;
      paint();
    },
    stop(){
      cancelAnimationFrame(raf);watch.disconnect();
      const materials=new Set([edges,face,physical]);
      scene.traverse(obj=>{
        obj.geometry?.dispose();
        if(obj.material)[obj.material].flat().forEach(m=>materials.add(m));
      });
      materials.forEach(m=>m.dispose());texture.dispose();
      renderer.dispose();renderer.forceContextLoss();
    }
  };
}
