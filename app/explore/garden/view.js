import * as T from '../../../public/portfolio-city/vendor/three.module.js';
import {build,lots} from './model';
import {pedestrian,cat,rabbit} from '../park/sprites';
import {route} from '../park/motion';

const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
export function start(canvas,layer,onPick,onDismiss,art,onArrival=()=>{},enhanced=false){
 const quay=art?.district;
 const renderer=new T.WebGLRenderer({canvas,antialias:!quay,alpha:false,powerPreference:'high-performance'});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
 const scene=new T.Scene();scene.background=new T.Color(0xabe1d7);
 scene.add(new T.HemisphereLight(0xfff7df,0xffe2d4,1.84));
 const sun=new T.DirectionalLight(0xffefce,2.18);sun.position.set(-32,55,19);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-62,right:62,bottom:-58,top:58,near:1,far:157});
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00026;sun.shadow.normalBias=.045;scene.add(sun);
 if(art){sun.intensity=1.85;sun.position.set(-36,46,28);scene.children[0].intensity=1.47}
 const city=build(scene,art);
 const cam=new T.OrthographicCamera(-1,1,1,-1,.1,320),ray=new T.Raycaster();
 const paths=[
 [[-35,-22],[-35,-18],[-30,-13],[-19,-13],[-14,-9],[-12,-6]],
 [[-24,0],[-24,2],[-16,2],[-14,8]],
 [[-6,-8],[-3,-7],[17,-7],[27,-7],[34,-12]],
 [[13,8],[21,8],[30,6],[30,4]],
 [[-21,27],[-14,27],[-10,22],[9,22],[9,28]],
 [[-38,11],[-31,11],[-26,10],[-13,9],[-6,12],[0,10],[-3,8],[19,8]],
 [[21,8],[25,13],[26,21],[26,28],[18,30]],
 [[-11,3],[-10,5],[-7,6],[-4,6]], [[-4,-3],[-1,-2],[0,2],[-1,5]]
 ];
 const actors=paths.map((points,i)=>{
   const c=document.createElement('canvas');c.width=48;c.height=48;
   const ctx=c.getContext('2d');const tex=new T.CanvasTexture(c);tex.magFilter=T.NearestFilter;tex.minFilter=T.NearestFilter;tex.generateMipmaps=false;tex.colorSpace=T.SRGBColorSpace;
   const s=new T.Sprite(new T.SpriteMaterial({map:tex,alphaTest:.25,transparent:false}));
   s.scale.setScalar(3.85);s.center.set(.5,.14);scene.add(s);
   const feet=art?.feet(i);if(feet)scene.add(feet);
   const walk=route(points,1.75+i%3*.35,2);
   return t=>{
    const p=walk(t+i*5);s.position.set(p.x,.27,p.y);feet?.position.set(p.x,Math.abs(p.x-5)<8&&[-7,8,22].some(z=>Math.abs(z-p.y)<1.54)?.21:.094,p.y);ctx.clearRect(0,0,48,48);
    const pose={...p,x:24,y:41,distance:p.distance*11};
    if(i===7)cat(ctx,pose,t);else if(i===8)rabbit(ctx,pose,t);else pedestrian(ctx,pose,i%5);tex.needsUpdate=true
   }
 });
 const water=new T.InstancedMesh(new T.BoxGeometry(1,.025,.065),new T.MeshBasicMaterial({color:0xe2fff7}),175);
 const scratch=new T.Object3D();water.frustumCulled=false;scene.add(water);water.visible=!art;
 const target=new T.WebGLRenderTarget(1,1,{samples:2});
 const post=new T.Scene(),screenCam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{frame:{value:target.texture},stepSize:{value:new T.Vector2()}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`uniform sampler2D frame;uniform vec2 stepSize;varying vec2 v;
   void main(){
    float d=smoothstep(.30,.53,abs(v.y-.5));vec2 s=stepSize*d*2.25;
    vec3 c=texture2D(frame,v).rgb*.36;
    c+=.16*(texture2D(frame,v+s).rgb+texture2D(frame,v-s).rgb+texture2D(frame,v+vec2(-s.x,s.y)).rgb+texture2D(frame,v+vec2(s.x,-s.y)).rgb);
    c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.09);
    gl_FragColor=vec4(c*(1.04-.29*dot(v-.5,v-.5)),1.);
    #include <colorspace_fragment>
   }`
 }));post.add(quad);
 let w=1,h=1,unit=1,raf=0,prev=0,t=0,dirty=true,overview=false;
 const labels=[...layer.querySelectorAll('button[data-lot]')].map(el=>({el,lot:lots.find(l=>l.id===el.dataset.lot)}));
 const overviewPose=()=>enhanced&&canvas.clientWidth<720&&canvas.clientHeight>500
   ? {x:0,z:-4.4,a:-.22,scale:.83,tilt:.69}
   : {x:0,z:-3.8,a:-.13,scale:1,tilt:.82};
 const initial=enhanced?overviewPose():quay?(canvas.clientWidth<720?{x:3,z:-4.4,a:-.28,scale:1.28,tilt:.69}:null):art?{x:3,z:-5.7,a:-.32,scale:canvas.clientWidth<720?1.43:2.04,tilt:.63}:null;
 const current=initial?{...initial}:{x:0,z:-3.8,a:-.13,scale:1,tilt:.82},goal={...current};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function resize(){
   // The observer also reports the initial size. It must not dismiss a bookmarked postcard.
   if (w===canvas.clientWidth && h===canvas.clientHeight) return;
   w=canvas.clientWidth;h=canvas.clientHeight;
   const ratio=Math.min(1.65,devicePixelRatio,Math.sqrt(2400000/(w*h)));
   renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);target.setSize(Math.round(w*ratio),Math.round(h*ratio));
   quad.material.uniforms.stepSize.value.set(1/w,1/h);dirty=true;onDismiss('resize')
 }
 const obs=new ResizeObserver(resize);obs.observe(canvas);resize();
 const projected=new T.Vector3();
 let framed=null;
 const baseUnit=()=>Math.max(h/96,w/155,Math.min(w/92,h/70),Math.min(w/44,h/82));
 function unframe(){framed=null;dirty=true}
 // Frame the landmark in the remaining map area, even after the user rotates.
 // The camera's local right and down axes are orthogonal on the ground plane.
 function frame(id,overlay){
   const lot=lots.find(l=>l.id===id);
   if(!lot||w>900||!quay)return unframe();
   framed=lot;
   const side=(overlay.tagName==='ASIDE'||(enhanced&&overlay.tagName==='NAV'))&&w>=558&&(h<=500||(w>640&&w>h));
   const space=side?w-overlay.offsetWidth-12:w;
   const cx=side?(overlay.dataset.left==='true'?w-space/2:space/2):w/2;
   const top=h<=500?62:116;
   const bottom=side?h-(h<=500?110:70):overlay.offsetTop;
   const tilt=.64, s=Math.sin(tilt), c=Math.cos(tilt);
   const roof=(lot.h+1.1)*c+lot.d*.5*s;
   const depth=lot.d*.5*s;
   const pixels=Math.max(.75*baseUnit(),Math.min(2.12*baseUnit(),(space-28)/(lot.w+4),(bottom-top-54)/(roof+depth)));
   const groundY=(top+42+bottom+pixels*(roof-depth))/2;
   const dx=(cx-w/2)/pixels, dz=(groundY-h/2)/(pixels*s);
   const sin=Math.sin(goal.a),cos=Math.cos(goal.a);
   Object.assign(goal,{x:lot.x-dx*cos-dz*sin,z:lot.z+dx*sin-dz*cos,scale:pixels/baseUnit(),tilt});
   overview=false;dirty=true;
 }
 function project(){
   unit=baseUnit()*current.scale;
   cam.left=-w/unit/2;cam.right=-cam.left;cam.top=h/unit/2;cam.bottom=-cam.top;
   const {x,z,a,tilt}=current, r=100*Math.cos(tilt);
   cam.position.set(x+Math.sin(a)*r,100*Math.sin(tilt),z+Math.cos(a)*r);
   cam.lookAt(x,0,z);cam.updateProjectionMatrix();cam.updateMatrixWorld();
   const taken=[];
   for(const {el,lot} of labels){
     if(framed&&framed!==lot){el.hidden=true;continue}
     projected.set(lot.x,lot.h+1.1,lot.z).project(cam);
     const lift=quay?Math.max(0,unit*(lot.d*.5*Math.sin(tilt)-.56)+6):0;
     const px=(1+projected.x)*w/2;
     let py=(1-projected.y)*h/2-lift;
     if(quay&&lot.id==='variety'&&current.scale<2.35)py+=Math.min(26,unit*1.65);
     const top=framed&&h<=500?60:w<=900?108:70;
     const visible=px>0&&px<w&&(framed===lot||py+lift>top-50&&py<h-41&&(!quay||current.scale<2.35||Math.abs(px-w/2)<w*.39&&py<h*.61));
     el.hidden=!visible;if(!visible) continue;
     let x=clamp(px,el.offsetWidth/2+7,w-el.offsetWidth/2-7),y=Math.max(top+el.offsetHeight,py);
     for(const b of taken)if(Math.abs(x-b.x)<(b.width+el.offsetWidth)/2+5&&Math.abs(y-b.y)<39)y=b.y+41;
     taken.push({x,y,width:el.offsetWidth});el.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(y)+'px,0) translate(-50%,-100%)';
   }
 }
 let wasStopped=null;
 function tick(now){
   raf=requestAnimationFrame(tick);
   if(document.hidden)return;
   const moving=dirty||Math.abs(goal.a-current.a)>.001||Math.abs(goal.scale-current.scale)>.002||Math.abs(goal.z-current.z)+Math.abs(goal.x-current.x)>.01;
   if(now-prev<(quay&&moving?14:32)&&!dirty)return;
   const dt=Math.min(.25,(now-prev)/1000);prev=now;t+=dt;
   let animate=false;
   for(const k of Object.keys(current)){
    const d=goal[k]-current[k];if(Math.abs(d)>.0001){current[k]+=d*(reduced.matches?1:1-Math.exp(-dt*10));animate=true}
   }
   if(dirty||animate)project();
   else if(reduced.matches){wasStopped=null;return}
   dirty=false;
   const time=reduced.matches?3:t;
   art?.update(time,cam);
   const stopped=city.move(time);
   // Only a moving train reaching the platform triggers a bell, never a static preview.
   if(quay&&!reduced.matches&&wasStopped===false&&stopped)onArrival();
   wasStopped=reduced.matches?null:stopped;
   actors.forEach(f=>f(time));
   for(let i=0;!art&&i<175;i++){
     const z=(i*.531+time*.8)%90-45;
     scratch.position.set(5+3*Math.cos(.16*z)-.075*z+Math.sin(87*i)*1.94,-.675,z);
     scratch.scale.x=.33+.28*Math.sin(i+time*3);scratch.updateMatrix();water.setMatrixAt(i,scratch.matrix)
   }
   water.instanceMatrix.needsUpdate=true;
   renderer.setRenderTarget(target);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(post,screenCam);
 }
 const ac=new AbortController(),opt={signal:ac.signal};
 // The canvas already handles pan and pinch through pointer events. Prevent a native
 // fling from suppressing the first click on the controls after a fast swipe.
 if(quay)canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{...opt,passive:false});
 const pointers=new Map();let drag=false,pick='',prevHover='',gap=0;
 function targetAt(e){
   const rect=canvas.getBoundingClientRect();
   ray.setFromCamera({x:2*(e.clientX-rect.left)/w-1,y:1-2*(e.clientY-rect.top)/h},cam);
   return ray.intersectObjects(city.hit,false)[0]?.object.name||'';
 }
 function zoom(f){goal.scale=clamp(goal.scale*f,.82,art?4.6:3.4);onDismiss()}
 function pan(dx,dy){
   const s=Math.sin(current.a),c=Math.cos(current.a);dy/=Math.sin(current.tilt);
   goal.x=clamp(current.x-(dx*c+dy*s)/unit,-36,42);goal.z=clamp(current.z-(-dx*s+dy*c)/unit,-28,29);
   current.x=goal.x;current.z=goal.z;dirty=true;
 }
 const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 function pointerDown(e){
    const fromLabel=e.currentTarget===layer;
    if(fromLabel&&e.pointerType==='mouse')return;
    const capture=fromLabel?e.target.closest('[data-lot]'):canvas;
    if(!capture)return;
    capture.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
    drag=pointers.size>1;pick=fromLabel?'':targetAt(e);if(drag)gap=distance();
    if((!fromLabel&&!pick)||drag)onDismiss()
 }
 function pointerMove(e){
   const p=pointers.get(e.pointerId);
   if(!p){
     if(e.currentTarget===layer||e.pointerType!=='mouse')return;
     const id=targetAt(e);canvas.style.cursor=id?'pointer':'grab';
     if(id!==prevHover){prevHover=id;if(id||quay)onPick(id,'hover')}
     return;
   }
   const dx=e.clientX-p.x,dy=e.clientY-p.y;if(!drag&&Math.hypot(dx,dy)<5)return;
   if(!drag)onDismiss();drag=true;p.x=e.clientX;p.y=e.clientY;
   if(pointers.size===2){const next=distance();zoom(next/Math.max(1,gap));gap=next}
   else if(e.shiftKey||e.buttons===2)goal.a+=dx*.008;
   else pan(dx,dy);
 }
 function pointerUp(e){
   if(!pointers.delete(e.pointerId))return;
   if(!drag&&pick&&pick===targetAt(e))onPick(pick,e.pointerType==='mouse'?'click':'tap');
 }
 // Let a touch start over a marker. A stationary tap still uses the native button.
 for(const surface of enhanced?[canvas,layer]:[canvas]){
   surface.addEventListener('pointerdown',pointerDown,opt);
   surface.addEventListener('pointermove',pointerMove,opt);
   surface.addEventListener('pointerup',pointerUp,opt);
   surface.addEventListener('pointercancel',e=>pointers.delete(e.pointerId),opt);
 }
 if(enhanced)layer.addEventListener('click',e=>{
   if(drag&&e.detail&&e.pointerType!=='mouse'){
     e.preventDefault();
     e.stopPropagation();
   }
 },opt);
 // React starts the label's onPointerEnter timer as pointerout bubbles to the root.
 // Clear the canvas hover here, before that handoff. Native pointerleave fires too late.
 canvas.addEventListener('pointerout',()=>{prevHover='';if(quay)onPick('','hover')},opt);
 canvas.addEventListener('contextmenu',e=>e.preventDefault(),opt);
 canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0012))},{...opt,passive:false});
 window.addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]')||e.target.tagName==='INPUT')return;
   const dir={ArrowUp:[0,74],ArrowDown:[0,-74],ArrowLeft:[74,0],ArrowRight:[-74,0]}[e.key];
   if(dir){e.preventDefault();pan(...dir);onDismiss()}
 },opt);
 project();raf=requestAnimationFrame(tick);
 return {
  frame,unframe,
  zoom,rotate(dir){onDismiss();goal.a+=dir*Math.PI/6},
  aerial(){onDismiss();overview=!overview;goal.tilt=overview?1.42:.82;goal.scale=overview?.88:1},
  home(){onDismiss();overview=false;Object.assign(goal,overviewPose())},
  focusFortress(x,z){
   // Keep the whole gate above the bottom sheet or beside its desktop counterpart.
   const bottom=(w<=640 || (w<=900 && w<h)) && !(w>=558 && h<=500);
   const scale=bottom?(h<670?1.25:1.55):2.05;
   const pixels=unit/current.scale*scale, tilt=.66;
   const right=bottom?0:w*(w<=900?.234:.166)/pixels;
   const down=bottom?(h*.21/pixels-3.8*Math.cos(tilt))/Math.sin(tilt):-4;
   const c=Math.cos(goal.a),s=Math.sin(goal.a);
   Object.assign(goal,{x:x-c*right+s*down,z:z+s*right+c*down,scale,tilt});
   overview=false;
  },
  focus(x,z,scale=1.5){Object.assign(goal,{x,z,scale,tilt:art?.59:.82});
   if(quay&&scale>=3){
     const lot=lots.find(l=>l.x===x&&l.z===z);
     const offset=(lot?.h||8)*.65;
     goal.x-=offset*Math.sin(goal.a);goal.z-=offset*Math.cos(goal.a);
     goal.scale=Math.min(scale,w/(unit/current.scale*((lot?.w||12)+5)),h/(unit/current.scale*22));
   }else if(art&&x===17&&z===-12){
     goal.x-=5.4*Math.sin(goal.a);goal.z-=5.4*Math.cos(goal.a);
     goal.scale=Math.min(scale,w/(unit/current.scale*12.6))
   }
   if(quay&&scale<2&&z===-19){goal.z-=3;goal.tilt=.74}
   if(quay&&scale<2&&z===-12)goal.tilt=.75;
   if(art&&x===-6&&z===2){goal.z-=2.25;goal.scale=Math.min(scale,w/(unit/current.scale*14.6))}
   overview=false},
  dispose(){art?.dispose();cancelAnimationFrame(raf);ac.abort();obs.disconnect();for(const group of [scene,post])group.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose();if(m.isInstancedMesh)m.dispose()});sun.shadow.dispose();target.dispose();renderer.dispose()}
 };
}
