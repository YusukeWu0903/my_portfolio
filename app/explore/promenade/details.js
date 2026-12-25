import * as T from '../../../public/portfolio-city/vendor/three.module.js';

const rects=[[3,6,505,506],[588,4,952,510],[1082,4,1470,510],[14,532,501,1005],[537,628,979,927],[1045,621,1512,934]];
const tau=Math.PI*2;
export async function load(district=null){
 const loader=new T.TextureLoader();
 const [grass,atlas,poster,mesh]=await Promise.all([
   ...[district?'/quay/grass.webp':'/promenade/grass.png',district?'/quay/woodland.webp':'/promenade/woodland.png','/project-previews/visual-novel-20261024.jpg'].map(u=>loader.loadAsync(u)),
   fetch('/promenade/theatre.bin').then(r=>{if(!r.ok)throw Error('theatre');return r.arrayBuffer()})
 ]);
 for(const map of [grass,atlas,poster]){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
 grass.wrapS=grass.wrapT=T.RepeatWrapping;
 let seed=77;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 let plant,sky,ground;
 const clock={value:0},owned=[grass,atlas,poster];
 function canvasMap(w,h,draw){
   const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;owned.push(t);return t;
 }
 function dress({scene,mid,box,part,disc,beam,shapes}){
   function place(g,m,x,y,z){
     const obj=new T.Mesh(g,m);obj.position.set(x,y,z);scene.add(obj);return obj
   }
   const shade=canvasMap(128,128,c=>{
    const a=c.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#122824bf');a.addColorStop(.58,'#172c2b59');a.addColorStop(1,'#172c2b00');c.fillStyle=a;c.fillRect(0,0,128,128)
   });
   ground=shade;
   const shadows=new T.InstancedMesh(shapes.tuft,new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),2100);
   shadows.count=0;shadows.frustumCulled=false;scene.add(shadows);
   const dummy=new T.Object3D();
   function shadow(x,z,w,d){
    dummy.position.set(x,.074,z);dummy.scale.set(w,1,d);dummy.updateMatrix();shadows.setMatrixAt(shadows.count++,dummy.matrix)
   }
   const grove=district?.grove(scene,atlas,rects,clock);
   const foliage=rects.map(([x,y,X,Y])=>{
     const map=atlas.clone();map.offset.set(x/1536,1-Y/1024);map.repeat.set((X-x)/1536,(Y-y)/1024);
     map.magFilter=T.NearestFilter;map.needsUpdate=true;owned.push(map);
     const m=new T.SpriteMaterial({map,alphaTest:.48,transparent:false});
     m.onBeforeCompile=s=>{
       s.uniforms.time=clock;
       s.vertexShader='uniform float time;\n'+s.vertexShader.replace('mvPosition.xy += rotatedPosition;', 'mvPosition.xy += rotatedPosition; mvPosition.x += scale.x * .0065 * uv.y * uv.y * sin(time * 1.55 + modelMatrix[3].x + uv.y*3.);')
     };
     return m
   });
   plant=(x,z,h,i,y=.12)=>{
     if(grove)grove.plant(x,y,z,h,i,rand()>.5);
     else{
     const sprite=new T.Sprite(foliage[i]);
     const [l,b,r,t]=rects[i];sprite.center.set(.5,.042);sprite.position.set(x,.12,z);
     sprite.scale.set(h*(r-l)/(t-b)*(rand()>.5?1:-1),h,1);scene.add(sprite);}
     if(y>.3)return;
     shadow(x+h*.09,z-h*.06,h*1.05,h*.61);if(h>3){shadow(x+h*.37,z-h*.27,h*1.23,h*.87);shadow(x,z,h*.38,h*.24)}
   };
   // Reflected skyline and warm horizon for the curved glass.
   sky=canvasMap(512,256,c=>{
     const gradient=c.createLinearGradient(0,0,0,256);
     ['#214255','#ffd7a0','#93d9f9','#497bc4'].forEach((v,i)=>gradient.addColorStop([0,.46,.55,1][i],v));
     c.fillStyle=gradient;c.fillRect(0,0,512,256);
     for(let i=0;i<90;i++){c.fillStyle=i%2?'#314c54':'#59848b';c.fillRect(rand()*512,120+rand()*21,7+rand()*22,72)}
   });sky.mapping=T.EquirectangularReflectionMapping;
   if(district)district.init({scene,plant,shadow,canvasMap,sky,grove,mid,clock});
   const binary=new DataView(mesh);
   for(let pos=0;pos<mesh.byteLength;){
     const color=binary.getUint32(pos,true),count=binary.getUint32(pos+4,true);pos+=8;
     const data=new T.InterleavedBuffer(new Float32Array(mesh,pos,count*6),6);pos+=count*24;
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.InterleavedBufferAttribute(data,3,0));
     g.setAttribute('normal',new T.InterleavedBufferAttribute(data,3,3));
     const glass=color===0x40778a;
     const mat=new T.MeshStandardMaterial({color,roughness:glass?.13:.68,metalness:glass?.54:.08,envMap:glass?sky:null,envMapIntensity:1.65});
     if(color===0xffca72||color===0xfff9d1){mat.emissive.setHex(color);mat.emissiveIntensity=.9}
     if(glass)mat.onBeforeCompile=s=>{
       s.vertexShader='varying vec3 localPane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalPane=position;');
       s.fragmentShader='varying vec3 localPane;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
         float height=fract((localPane.y-.28)/2.93);
         float k=fract((localPane.x+localPane.z*.62-localPane.y*.47)*.33+normalize(vViewPosition).x*.38);
         float slant=1.-smoothstep(.05,.065,abs(k-.33));
         slant+=.54*(1.-smoothstep(.009,.02,abs(k-.45)));
         totalEmissiveRadiance+=vec3(.13,.29,.36)*(.74*height*height+.56*slant);
         totalEmissiveRadiance+=vec3(.55,.26,.09)*smoothstep(.77,.81,height);
       `);
     }
     const o=place(g,mat,17,0,-12);o.castShadow=o.receiveShadow=true
   }
   for(let j=0;j<3;j++){
     const spr=new T.Sprite(foliage[4]);spr.position.set(13.9,7.1,-13.85+j*1.66);spr.scale.set(1.74,1.02,1);scene.add(spr)
   }
   shadow(17,-12,16,12);
   const panel=(x,y,z,w,h,map)=>place(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}),x,y,z);
   panel(16.23,4.65,-8.225,2.96,1.88,poster);
   panel(13.12,4.61,-8.056,.84,4.8,canvasMap(96,512,c=>{
     c.fillStyle='#c63422';c.fillRect(0,0,96,512);c.fillStyle='#fff4bf';c.font='bold 76px Arial';c.textAlign='center';
     [...'CINEMA'].forEach((s,i)=>c.fillText(s,48,69+i*83))
   }));
   // Canal follows the collision strips. Normalized cross-channel UVs drive bank shade and caustics.
   const vertices=[],uv=[],index=[];
   for(let z=-156;z<=156;z+=2){
     const x=mid(z),n=vertices.length/3;
     vertices.push(x-2.83,-.69,z,x+2.83,-.69,z);uv.push(0,z,1,z);
     if(z===156)break;
     index.push(n,n+2,n+1,n+2,n+3,n+1);
     const X=mid(z+2);
     for(const side of [-1,1]){
       const a=x+side*2.81,b=X+side*2.81;
       beam(a,z,b,z+2,.44,-.46,1.12,0x716f69);
       beam(a,z,b,z+2,.62,.109,.17,0xe8d9b9);
       beam(a+side*.92,z,b+side*.92,z+2,1.26,.026,.048,0xbfae9c);
       if(Math.abs(z)>42||[-8,-6,6,8,20,22].includes(z))continue;
       for(const y of [.51,.91])beam(a,z,b,z+2,.071,y,.068,y>.8?0x915738:0x365453,true);
       disc(a,.55,z,.123,1.03,0x305051);
       if(rand()>.54)plant(a+side*1.89,z,1+rand()*.8,4);
       if(rand()>.72)plant(a-side*.31,z,.71,5);
     }
   }
   const geo=new T.BufferGeometry();geo.setIndex(index);geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.computeVertexNormals();
   const river=new T.MeshStandardMaterial({roughness:.25,color:0xffffff});
   river.onBeforeCompile=s=>{
    s.uniforms.time=clock;
    s.vertexShader='varying vec2 flow;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nflow=uv;');
    s.fragmentShader='uniform float time;varying vec2 flow;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      float x=flow.x,y=flow.y;
      float d=min(x,1.-x);
      float w=sin(38.*x+sin(y*4.+time))*sin(y*12.-time*1.8)+.6*sin(17.*x+13.*y+time);
      float ripple=sin(26.*y+4.*sin(x*12.+time)+time*2.);
      vec3 sea=mix(vec3(.012,.115,.155),vec3(.055,.5,.51),smoothstep(0.,.26,d+.034*w));
      sea+=vec3(.11,.23,.22)*(.38+.25*w+.14*ripple);
      sea+=vec3(.52,.64,.56)*smoothstep(1.68,2.1,w+.7*ripple);
      sea+=vec3(.42,.61,.54)*(1.-smoothstep(0.,.012,abs(d-.043-.013*w)));
      diffuseColor.rgb=sea;`)
   };place(geo,river,0,0,0).receiveShadow=true;
   for(const z of [-7,8,22]){
     const x=mid(z);
     box(5,.028,z,16,.17,3.12,0xb8a891);
     for(let i=-13;i<=13;i++)box(x+i*.31,.144,z,.298,.095,3.03,[0xc38c62,0xae704c,0xd19d6c][i%3+1]||0xca9263);
     for(const s of [-1,1]){
       const Z=z+s*1.45;
       box(x,-.02,Z,8.5,.39,.23,0x1d4a4e);
       box(x,1.2,Z,8.49,.14,.19,0x8d4b2c);
       for(const y of [.49,.8])box(x,y,Z,8.32,.06,.08,0x255453);
       for(let i=-8;i<=8;i++)box(x+i*.51,.66,Z,.075,1,.075,0x284448);
       for(const e of [-4,4]){
         box(x+e,.6,Z,.39,1.2,.39,0xeaddc4);box(x+e,1.24,Z,.49,.14,.49,0x284448);
         box(x+e,1.49,Z,.28,.37,.28,0xffdd8f);box(x+e,1.72,Z,.41,.1,.41,0x284448)
       }
     }
   }
   // Street furniture frames the entrance while leaving the steps clear.
   for(const x of [13.35,20.83]){
     box(x,.44,-8.04,1.53,.49,.78,0x384951);
     for(let k=0;k<6;k++)box(x-.65+k*.26,.45,-7.635,.219,.42,.047,0xc78a57);
     plant(x,-8.04,1.24,4);
     for(let k=0;k<18;k++)part('ball',x+rand()*1.3-.65,.72+rand()*.26,-7.85+rand()*.31,.15,.17,.16,k%3?0xff9076:0xffddae);
   }
   for(let i=0;i<2;i++){
     const x=14.83+i*.32;
     box(x,.71,-6.24,.08,1.36,.74,0x584233,.13,0,i?.13:-.13);
   }
   box(14.99,1.39,-6.24,.22,.14,.92,0xd29461);
   for(const z of [-7,8,22]){
     const x=mid(z);
     for(const side of [-1,1]){
       // Bridge landings close the gap between the timber deck and the paths.
       for(let k=0;k<4;k++)box(x+side*(4.27+.38*k),.098,z,.37,.106,2.88,0xe1d4bb);
     }
   }
   // Staggered radial paving, flowering borders, bronze lamps and curved seat wall.
   for(let j=0;j<6;j++){
     const count=88+j*3,r=8.73+j*.51;
     for(let i=0;i<count;i++){
       const a=(i+.5*(j%2))*tau/count;
       part('box',-6+r*Math.cos(a),.045,2+r*Math.sin(a),.515,.07,tau*r/count+.004,
         j===0||j===5?0xa59e91:[0xe9d9bd,0xd8c8b2,0xe7d8c9,0xd6c4a7][Math.floor(rand()*4)],-a,0,0,false)
     }
   }
   for(let i=0;i<84;i++){
     const a=i*tau/84,dx=Math.cos(a),dz=Math.sin(a),x=-6+dx*8,z=2+dz*8;
     if(i%21>3&&i%21<18){
       plant(x,z,1.05+rand()*.58,4);
       for(let j=0;j<7;j++){
         const X=x+rand()-.5,Z=z+rand()-.5;
         part('ball',X,.42+rand()*.4,Z,.19,.18,.2,[0xe85366,0xffbbc2,0xffc467,0xffffff][i%4])
       }
     }
     if(i%14===4){
       disc(x,1.51,z,.105,3,0x193941);disc(x,.37,z,.23,.73,0x275056);
       for(const y of [.12,.78,2.8,3.46])disc(x,y,z,y>2?.48:.31,.09,0xab7c44);
       disc(x,3.14,z,.37,.55,0xffebb0);part('cone',x,3.55,z,.67,.23,.67,0x1c3740)
     }
   }
   for(let j=0;j<34;j++){
     const a=j*tau/34;
     box(-6+2.29*cos(a),.28,2+2.29*sin(a),.85,.49,.46,0xbca687,-a);
     box(-6+2.29*cos(a),.57,2+2.29*sin(a),.97,.12,.46,0xb57245,-a);
   }
   for(const [x,z] of [[-10,6.8],[-2,6.8],[-11,-3]]){
     shadow(x,z,4,1.88);
     for(const s of [-1,1]){
       box(x+s*1.1,.36,z,.13,.71,.85,0x243845);
       box(x+s*1.1,.97,z-.35,.13,1.14,.12,0x243845);
     }
     for(let i=0;i<4;i++)box(x,.69,z-.32+i*.218,3,.11,.2,0xc87a45);
     for(let i=0;i<3;i++)box(x,.94+i*.238,z-.43,3,.208,.095,0xba6a39)
   }
   for(const [x,z] of [[-13,-9],[-16,6],[-11,13],[-4,14],[1,-10],[22,-3],[24,-5],[11,5],[23,-8]]){
     plant(x,z,4.3+rand()*1.8,2);plant(x+.45,z+.25,1.5,4)
   }
   for(let i=0;i<45;i++){
     const a=rand()*tau,r=3.6+rand()*3.5;
     if(i%4===0)plant(-6+r*cos(a),2+r*sin(a),.51+rand()*.45,4)
   }
 }
 const {sin,cos}=Math;
 return {dress,district,tree(x,z,s){if(x===13&&z===-3)return;plant(x,z,s>2?9.7:s*4.83,s>2?0:rand()<.58?3:2)},
   lawn(o){
     const g=o.geometry,p=g.getAttribute('position'),u=[];
     for(let i=0;i<p.count;i++)u.push(p.getX(i)/29,p.getZ(i)/29);
     g.setAttribute('uv',new T.Float32BufferAttribute(u,2));o.material.map=grass;o.material.color.setHex(0xf2fff8);o.material.emissive.setHex(0x344920);o.material.emissiveIntensity=.48
   },
   feet(i){
     const m=new T.Mesh(new T.PlaneGeometry(i>6?1.15:1.36,.7).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:ground,transparent:true,depthWrite:false}));
     return m
   },
   update(t){clock.value=t},
   dispose(){owned.forEach(m=>m.dispose())}
 };
}
