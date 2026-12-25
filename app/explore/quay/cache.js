import * as T from '../../../public/portfolio-city/vendor/three.module.js';

// Attribute offsets are 4-byte aligned so no vertex data needs to be copied on startup.
export function unpack(buffer){
 const length=new DataView(buffer).getUint32(0,true);
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length)));
 const base=4+Math.ceil(length/4)*4;
 const cache=new Map();
 for(const [id,kind,arrays] of meta){
   const g=new T.BufferGeometry();
   for(const [key,offset,n] of arrays){
     if(key==='index')g.setIndex(new T.BufferAttribute(new Uint32Array(buffer,base+offset,n),1));
     else g.setAttribute(key,new T.BufferAttribute(new Float32Array(buffer,base+offset,n),3));
   }
   if(!cache.has(id))cache.set(id,[]);
   cache.get(id).push([kind,g]);
 }
 return cache;
}

export async function readCache(){
 if(typeof DecompressionStream==='undefined')return null;
 try{
   const r=await fetch('/quay/venues.mesh');
   if(!r.ok||!r.body)return null;
   return unpack(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
 }catch{return null}
}
