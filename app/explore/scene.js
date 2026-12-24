import * as THREE from '../../public/portfolio-city/vendor/three.module.js';
import { WIDTH, HEIGHT, PARK_HEIGHT } from './city';

// An orthographic, fixed-angle stage. Z on the ground projects to 0.6 screen
// units, elevation to -0.8. Invert that projection when draping the illustration.
function position(x, y, elevation) {
  return [x, elevation, (y + 0.8 * elevation) / 0.6];
}

function cityModel(texture, landmarks, height) {
  const vertices = [], uvs = [], indices = [];
  function surface(points, lift) {
    const offset = vertices.length / 3;
    for (const [x,y] of points) {
      vertices.push(...position(x, y, lift(y)));
      uvs.push(x / WIDTH, 1 - y / height);
    }
    THREE.ShapeUtils.triangulateShape(points.map(([x,y]) => new THREE.Vector2(x,y)), [])
      .forEach(face => indices.push(...face.map(i => i + offset)));
  }
  surface([[0,0],[WIDTH,0],[WIDTH,height],[0,height]], () => 0);
  for (const {shape, y, centerY} of landmarks) {
    const foot = centerY * 2 - y;
    surface(shape, screenY => 1 + (foot - screenY) * .94);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide }));
}

// Localized fountain jets, reflections in the canal and drifting blossom petals.
// Positions are updated in one GPU buffer, with no image deformation.
function atmosphere() {
  const particles = [];
  const colors = [];
  function emit(color, sample) {
    particles.push(sample);
    colors.push(...new THREE.Color(color).toArray());
  }
  for (let i = 0; i < 80; i++) {
    const angle = i * 2.4, radius = 6 + i % 5 * 4;
    emit(i % 2 ? '#b6faff' : '#ffffff', t => {
      const u = (t * 1.1 + i * .163) % 1;
      const height = 4 * u * (1-u) * (40 - radius);
      return [740 + Math.cos(angle) * u * radius, height, 514 / .6 + Math.sin(angle) * u * radius];
    });
  }
  for (const [x,y,w,h] of [[907,795,80,17],[986,744,62,17],[1043,706,56,15],[1101,677,39,10],[1316,563,50,17],[1396,535,43,12]]) {
    for (let i=0; i<30; i++) {
      const a = i * 7.11;
      emit(i%3 ? '#fff5c5' : '#b6f7ff', t => {
        const dx = Math.cos(a) * w + 2 * Math.sin(t*2+a);
        return Math.sin(a*7+t*3) < .55 ? [0,-500,0] : position(x+dx, y-dx*.32+Math.sin(a*5)*h, 1);
      });
    }
  }
  for (const [x,y] of [[151,522],[388,65],[1239,157],[593,826],[1168,727],[261,32],[1329,949]]) {
    for (let i=0; i<16; i++) {
      emit(i%2 ? '#ffbad9' : '#fff0dd', t => {
        const u = (i*.119 + t*(.14+i*.003)) % 1;
        return position(x + i*6 + 35*u + 8*Math.sin(u*9+i), y + u*100 + Math.cos(i*3)*24, 140 - u*80);
      });
    }
  }
  const geometry = new THREE.BufferGeometry();
  const buffer = new THREE.BufferAttribute(new Float32Array(particles.length * 3),3);
  buffer.setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position',buffer);
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const mesh = new THREE.Points(geometry, new THREE.PointsMaterial({ vertexColors:true, sizeAttenuation:false, transparent:true, opacity:.88, depthWrite:false }));
  mesh.frustumCulled = false;
  return { mesh, update(t, size) {
    mesh.material.size = size;
    particles.forEach((p,i) => buffer.setXYZ(i,...p(t)));
    buffer.needsUpdate = true;
  }};
}

export function createScene(canvas, image, park, landmarks) {
  const context = canvas.getContext('webgl2', { alpha:false, antialias:false });
  if (!context) return null;
  const renderer = new THREE.WebGLRenderer({canvas, context});
  renderer.setPixelRatio(Math.min(1.5, window.devicePixelRatio));
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,.1,5500);
  camera.position.set(0,1800,2400);
  camera.lookAt(0,0,0);
  const texture = new THREE.Texture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.needsUpdate = true;
  const buildings = cityModel(texture, landmarks, park ? PARK_HEIGHT : HEIGHT);
  const fx = park ? null : atmosphere();
  scene.add(buildings);
  if (fx) scene.add(fx.mesh);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let width, height, scale, timer;
  function draw() {
    if (document.hidden || !width || context.isContextLost()) return;
    if (fx) fx.mesh.visible = !motion.matches;
    if (fx && !motion.matches) fx.update(performance.now()/1000, Math.max(1,scale*1.7)*renderer.getPixelRatio());
    renderer.render(scene,camera);
  }
  function animate(){
    clearInterval(timer);
    if (fx && !motion.matches && !document.hidden) timer = setInterval(draw, 1000 / 24);
    draw();
  }
  document.addEventListener('visibilitychange',animate);
  motion.addEventListener('change',animate);
  animate();
  return {
    draw(view,w,h) {
      if (width!==w || height!==h) renderer.setSize(w,h,false);
      width=w; height=h; scale=view.zoom;
      camera.left=-w/(2*scale); camera.right=-camera.left;
      camera.top=h/(2*scale); camera.bottom=-camera.top;
      camera.position.set(view.x,1800,2400+view.y/.6);
      camera.updateProjectionMatrix();
      draw();
    },
    dispose() {
      document.removeEventListener('visibilitychange',animate);
      motion.removeEventListener('change',animate);
      clearInterval(timer);
      for (const mesh of scene.children) {
        mesh.geometry.dispose(); mesh.material.dispose();
      }
      texture.dispose(); renderer.dispose();
    }
  };
}
