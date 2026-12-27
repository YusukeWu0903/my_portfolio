// node app/explore/quay/bake.mjs
import { readFileSync,writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { pathToFileURL } from 'node:url';
import * as T from '../../../public/portfolio-city/vendor/three.module.js';
import { createDistrict } from './district.js';

export function bake(){
 const world=JSON.parse(readFileSync(new URL('../garden/world.json',import.meta.url)));
 const scene=new T.Scene(),district=createDistrict();
 district.init({scene,sky:null,plant(){},shadow(){},canvasMap:()=>null,grove:{finish(){}}});
 for(const s of world.solids.filter(s=>s.kind==='house')){
   district.venue({id:s.name,x:(s.X+s.x)/2,z:(s.Z+s.z)/2,w:s.X-s.x,d:s.Z-s.z,h:s.top});
 }
 // All three gardens use local coordinates. Their site positions remain dynamic.
 district.finish(Array.from({length:3},()=>[0,0]));
 const train=new T.Group();scene.add(train);district.train(train);
 const meta=[],parts=[];let offset=0;
 scene.traverse(obj=>{
   if(!obj.isMesh||!obj.name)return;
   const g=obj.geometry,arrays=[];
   for(const [key,a] of Object.entries({...g.attributes,index:g.index})){
     const raw=key==='index'?new Uint32Array(a.array):a.array;
     arrays.push([key,offset,raw.length]);parts.push(Buffer.from(raw.buffer,raw.byteOffset,raw.byteLength));
     offset+=raw.byteLength;
   }
   meta.push([obj.parent.name,obj.name,arrays]);
 });
 const header=Buffer.from(JSON.stringify(meta)),start=Buffer.alloc(4+Math.ceil(header.length/4)*4);
 start.writeUInt32LE(header.length);header.copy(start,4);
 return Buffer.concat([start,...parts]);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const packed=gzipSync(bake(),{level:7});
 writeFileSync(new URL('../../../public/quay/venues.mesh',import.meta.url),packed);
 console.log('Mesh bytes',packed.length)
}
