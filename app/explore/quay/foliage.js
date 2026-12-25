import * as T from '../../../public/portfolio-city/vendor/three.module.js';

// A single camera-facing quad batch keeps the grove, verge and flowers depth-tested.
export function grove(scene,atlas,rects,clock){
 const origin=[],size=[],atlasRect=[];
 function plant(x,y,z,h,index,flip){
   const [l,b,r,t]=rects[index];
   origin.push(x,y,z);size.push(h*(r-l)/(t-b),h);
   atlasRect.push((flip?r:l)/1536,1-t/1024,(flip?-1:1)*(r-l)/1536,(t-b)/1024);
 }
 function finish(){
   const g=new T.InstancedBufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));
   g.setIndex([0,1,2,1,3,2]);
   for(const [k,a,n] of [['origin',origin,3],['dims',size,2],['atlasRect',atlasRect,4]])g.setAttribute(k,new T.InstancedBufferAttribute(new Float32Array(a),n));
   g.instanceCount=origin.length/3;
   atlas.magFilter=T.NearestFilter;
   const m=new T.ShaderMaterial({
     uniforms:{leaves:{value:atlas},time:clock},
     vertexShader:`attribute vec3 origin;attribute vec2 dims;attribute vec4 atlasRect;
       uniform float time;varying vec2 vTex;
       void main(){
         vTex=atlasRect.xy+(position.xy+vec2(.5,0.))*atlasRect.zw;
         vec4 p=modelViewMatrix*vec4(origin,1.);
         p.xy+=dims*(position.xy-vec2(0.,.042));
         p.x+=dims.x*.007*position.y*position.y*sin(time*1.55+origin.x+position.y*3.);
         gl_Position=projectionMatrix*p;
       }`,
     fragmentShader:`varying vec2 vTex;uniform sampler2D leaves;
       void main(){
         vec4 c=texture2D(leaves,vTex);
         if(c.a<.48)discard;
         gl_FragColor=vec4(c.rgb,1.);
         #include <colorspace_fragment>
       }`
   });
   const plants=new T.Mesh(g,m);plants.frustumCulled=false;scene.add(plants)
 }
 return {plant,finish}
}
