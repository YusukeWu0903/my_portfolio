import * as T from '../../../public/portfolio-city/vendor/three.module.js';

// Geometry is baked into a handful of indexed meshes per plot, not one draw per window.
const up=new T.Vector3(0,1,0);
function rounded(w,h,d,r){
  const a=w/2,b=d/2;
  r=Math.min(r,a-.001,b-.001);
  if(r<=0)return new T.BoxGeometry(w,h,d);
  const p=new T.Shape();
  p.moveTo(a-r,b);
  p.lineTo(r-a,b);p.absarc(r-a,b-r,r,Math.PI/2,Math.PI);
  p.lineTo(-a,r-b);p.absarc(r-a,r-b,r,Math.PI,1.5*Math.PI);
  p.lineTo(a-r,-b);p.absarc(a-r,r-b,r,1.5*Math.PI,2*Math.PI);
  p.lineTo(a,b-r);p.absarc(a-r,b-r,r,0,Math.PI/2);
  return new T.ExtrudeGeometry(p,{depth:h,curveSegments:4,bevelEnabled:false}).rotateX(-Math.PI/2).translate(0,-h/2,0);
}

export function architecture({scene,sky,plant,shadow,canvasMap,cache}){
  const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(.5,12,8);
  const materials={
    wall:new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.06}),
    glass:new T.MeshStandardMaterial({color:0x366479,roughness:.16,metalness:.43,envMap:sky,envMapIntensity:1.65}),
    lit:new T.MeshBasicMaterial({color:0xffe1a0}),
  };
  materials.glass.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 pane;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npane=position;');
    s.fragmentShader='varying vec3 pane;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
      float y=fract((pane.y-.22)/3.);
      float line=fract(.31*(pane.x+.66*pane.z-.48*pane.y)+.46*normalize(vViewPosition).x);
      float streak=1.-smoothstep(.045,.062,abs(line-.33))+.45*(1.-smoothstep(.008,.017,abs(line-.42)));
      totalEmissiveRadiance+=vec3(.14,.31,.42)*(.52*y*y+.68*streak);
      totalEmissiveRadiance+=vec3(.38,.18,.06)*smoothstep(.87,.91,y);
    `);
  };
  const color=new T.Color(),obj=new T.Object3D(),v=new T.Vector3(),n=new T.Matrix3();
  const css=c=>'#'+c.toString(16).padStart(6,'0');
  return function build(lot,painter){
    const parent=new T.Group();parent.name=lot.id;parent.position.set(lot.x,0,lot.z);scene.add(parent);
    const pools=new Map();
    function add(g,x,y,z,w,h,d,c,ry=0,rz=0,rx=0,q=null){
      const kind=typeof c==='number'?'wall':c;
      if(!materials[kind]||![x,y,z,w,h,d,ry,rz,rx].every(Number.isFinite))throw Error('Invalid part at '+lot.id);
      if(!pools.has(kind))pools.set(kind,{pos:[],norm:[],colors:[],indices:[]});
      const {pos,norm,colors,indices}=pools.get(kind);
      obj.position.set(x,y,z);obj.scale.set(w,h,d);
      if(q)obj.quaternion.copy(q);else obj.rotation.set(rx,ry,rz,'YXZ');
      obj.updateMatrix();n.getNormalMatrix(obj.matrix);
      const base=pos.length/3,attrs=g.attributes;
      if(kind==='wall')color.setHex(c);
      for(let i=0;i<attrs.position.count;i++){
        v.fromBufferAttribute(attrs.position,i).applyMatrix4(obj.matrix);pos.push(v.x,v.y,v.z);
        v.fromBufferAttribute(attrs.normal,i).applyNormalMatrix(n);norm.push(v.x,v.y,v.z);
        if(kind==='wall')colors.push(color.r,color.g,color.b);
      }
      if(g.index){for(const j of g.index.array)indices.push(base+j)}
      else for(let j=0;j<attrs.position.count;j++)indices.push(base+j)
    }
    const kit={
      w:lot.w,d:lot.d,h:lot.h,
      box:(...a)=>add(cube,...a),ball:(...a)=>add(orb,...a),
      round(x,y,z,w,h,d,c,r=.3,ry=0){
        const g=rounded(w,h,d,r);add(g,x,y,z,1,1,1,c,ry);g.dispose();
      },
      cyl(x,y,z,d,h,c,top=d,sides=24,ry=0,rz=0,rx=0){
        const g=new T.CylinderGeometry(top/2,d/2,h,sides);
        add(g,x,y,z,1,1,1,c,ry,rz,rx);g.dispose();
      },
      beam(x,y,z,X,Y,Z,w,c){
        const dir=new T.Vector3(X-x,Y-y,Z-z),len=dir.length();
        if(len>1e-5)add(cube,(x+X)/2,(y+Y)/2,(z+Z)/2,w,len,w,c,0,0,0,new T.Quaternion().setFromUnitVectors(up,dir.normalize()));
      },
      plant:(x,y,z,h,i=4)=>plant(lot.x+x,lot.z+z,h,i,y),
      shadow:(x,z,w,d)=>shadow(lot.x+x,lot.z+z,w,d),
      sign(x,y,z,w,h,label,bg,ink,ry=0){
        const W=Math.min(768,Math.max(96,Math.round(w*102))),H=Math.min(768,Math.max(96,Math.round(h*102)));
        const tex=canvasMap(W,H,ctx=>{
          if(bg!=null){ctx.fillStyle=css(bg);ctx.fillRect(0,0,W,H)}
          const lines=label.split('\n');
          ctx.font='900 100px "Segoe UI", "Microsoft JhengHei", sans-serif';
          const width=Math.max(...lines.map(l=>ctx.measureText(l).width));
          const size=Math.min(H*.84/lines.length,90*W/width);
          ctx.font='900 '+size+'px "Segoe UI", "Microsoft JhengHei", sans-serif';
          ctx.fillStyle=css(ink);ctx.textAlign='center';ctx.textBaseline='middle';
          lines.forEach((s,i)=>ctx.fillText(s,W/2,H*(i+.5)/lines.length,W*.96));
        });
        const sign=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,alphaTest:.4}));
        sign.position.set(x,y,z);sign.rotation.y=ry;parent.add(sign)
      }
    };
    // Reuse prebuilt positions and normals. Signage, greenery and shadows are scene-dependent.
    const baked=cache?.get(lot.id);
    if(baked){
      const skip=()=>{};
      for(const key of ['round','box','beam','cyl','ball'])kit[key]=skip;
    }
    painter(kit,lot.id);
    function attach(kind,g){
      const mesh=new T.Mesh(g,materials[kind]);mesh.name=kind;
      mesh.castShadow=mesh.receiveShadow=kind!=='lit';parent.add(mesh);
    }
    if(baked){
      for(const [kind,g] of baked)attach(kind,g);
      return parent;
    }
    for(const [kind,batch] of pools){
      const g=new T.BufferGeometry();g.setIndex(batch.indices);
      g.setAttribute('position',new T.Float32BufferAttribute(batch.pos,3));
      g.setAttribute('normal',new T.Float32BufferAttribute(batch.norm,3));
      if(batch.colors.length)g.setAttribute('color',new T.Float32BufferAttribute(batch.colors,3));
      attach(kind,g)
    }
    return parent;
  }
}
