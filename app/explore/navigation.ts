import { bounds, startView, clamp, WIDTH, HEIGHT, PARK_HEIGHT, parkArtwork, landmarks as previousLots, artwork, type View, type Landmark } from './city';
import { casinoId, parkLots } from './park/lots';
import { animatePark } from './park/life';

export type PickAction = 'hover' | 'activate' | 'touch-building';

export function navigate(
  root: HTMLElement, mini: HTMLElement,
  onPick: (id: string | null, action: PickAction) => void,
  onMove: () => void,
  onStatus: (status: 'ready'|'flat'|'failed') => void,
  park = false,
) {
  const landmarks = park ? parkLots : previousLots;
  const height = park ? PARK_HEIGHT : HEIGHT;
  const canvas = root.querySelector('canvas')!;
  const actors = root.querySelector<HTMLElement>('[data-life]');
  let stopLife: (() => void) | undefined;
  function initial(w: number, h: number) {
    if (!park) return startView(w,h);
    return bounds({ x:w<680 ? 743 : 748, y:502, zoom:Math.max(w/1074, h/728, .91) },w,h,height);
  }
  const plane = root.querySelector<HTMLElement>('[data-street]')!;
  const labels = Array.from(root.querySelectorAll<HTMLButtonElement>('button[data-site]'));
  const viewport = mini.querySelector('rect')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let w = root.clientWidth, h = root.clientHeight, view = initial(w,h);
  // Frame both wings and the fountain. Keep the entrance readable on phones.
  const plazaZoom = () => Math.max(w/1290,h/1180);
  if (park && location.hash==='#riverside') {
    view = bounds({x:871,y:1210,zoom:plazaZoom()},w,h,height);
  }
  let scene: ReturnType<typeof import('./scene').createScene> = null;
  let disposed = false, frame = 0, hoverTimer = 0, hoverId = '';
  let nextView: View | null = null;
  function paint(next: View) {
    view = bounds(next,w,h,height);
    const {x,y,zoom} = view;
    const left = w/2 - x*zoom, top = h/2 - y*zoom;
    plane.style.transform = `translate3d(${left}px,${top}px,0) scale(${zoom})`;
    if (actors) actors.style.transform = plane.style.transform;
    labels.forEach((button,i) => {
      const lot = landmarks[i];
      const px = left + lot.x*zoom, py = top + lot.y*zoom;
      const middle = top + lot.centerY*zoom;
      const visible = px >= -8 && px <= w+8 && middle > 44 && py < h-48;
      button.hidden = !visible;
      if (!visible) return;
      const edge = button.offsetWidth/2+7;
      const anchor = clamp(px,edge,w-edge);
      const ceiling = px < 310 || px > w-184 ? 120 : 63;
      const floor = anchor < 95 && w < 680 ? h-178 : anchor > w-164 ? h-(w < 680 ? 132 : 216) : h-20;
      const yPos = clamp(py, ceiling, Math.max(ceiling, floor));
      button.style.transform = `translate3d(${anchor}px,${yPos}px,0) translate(-50%,-100%)`;
    });
    viewport.setAttribute('x',String(-left/zoom));
    viewport.setAttribute('y',String(-top/zoom));
    viewport.setAttribute('width',String(w/zoom));
    viewport.setAttribute('height',String(h/zoom));
    scene?.draw(view,w,h);
  }
  function stop() {
    cancelAnimationFrame(frame);
    nextView = null;
    clearTimeout(hoverTimer);
    hoverId = '';
  }
  function fly(next: View) {
    stop();
    const from = view, to = bounds(next,w,h,height);
    if (reduced.matches) return paint(to);
    nextView = to;
    const start = performance.now();
    function tick(time: number) {
      const u = clamp((time-start)/520,0,1);
      const f = u*u*(3-2*u);
      paint({ x:from.x+(to.x-from.x)*f, y:from.y+(to.y-from.y)*f, zoom:from.zoom+(to.zoom-from.zoom)*f });
      if (u < 1) frame = requestAnimationFrame(tick);
      else nextView = null;
    }
    frame = requestAnimationFrame(tick);
  }
  const image = new Image();
  function fallback() { canvas.hidden = true; onStatus('flat'); }
  image.src = park ? parkArtwork : artwork;
  image.decode().then(async () => {
    if (disposed) return;
    plane.style.backgroundImage = `url("${image.src}")`;
    onStatus('flat');
    if (actors) stopLife = animatePark(actors.querySelector('canvas')!);
    try {
      const stage = await import('./scene');
      if (disposed) return;
      scene = stage.createScene(canvas,image,park,landmarks);
      if (scene) {
        paint(view);
        canvas.hidden = false;
        onStatus('ready');
      }
    } catch (error) { console.warn('City rendering fallback',error); if (!disposed) fallback(); }
  }, () => { if (!disposed) onStatus('failed'); });
  const controller = new AbortController();
  const {signal} = controller;
  canvas.addEventListener('webglcontextlost',fallback,{signal});
  canvas.addEventListener('webglcontextrestored',() => {
    if (scene) { paint(view); canvas.hidden = false; onStatus('ready'); }
  },{signal});
  function resize() {
    stop();
    w=root.clientWidth; h=root.clientHeight;
    paint(view);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  paint(view);
  function zoomAt(factor: number, px=w/2, py=h/2) {
    const base = nextView ?? view;
    const zoom = bounds({...base,zoom:base.zoom*factor},w,h,height).zoom;
    const delta = 1/base.zoom-1/zoom;
    fly({ x:base.x+(px-w/2)*delta, y:base.y+(py-h/2)*delta, zoom });
  }
  const pointers = new Map<number,{x:number;y:number}>();
  let startX=0,startY=0, moved=false, selected='', distance=0;
  let action: PickAction = 'activate';
  let shortcut = false;
  const site = (target: EventTarget | null) => (target as Element)?.closest<HTMLElement>('[data-site]')?.dataset.site || '';
  const gap = () => {
    const [a,b] = [...pointers.values()];
    return Math.max(1, Math.hypot(a.x-b.x,a.y-b.y));
  };
  root.addEventListener('pointerdown',e => {
    if (e.button!==0) return;
    stop();
    // Let the native link receive a tap. Capture only once it becomes a pan.
    const link = (e.target as Element).closest('a');
    if (!link) root.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, {x:e.clientX,y:e.clientY});
    if (pointers.size===1) {
      startX=e.clientX; startY=e.clientY; moved=false; selected=site(e.target); shortcut=!!link;
      // Pointer capture retargets pointerup to the map. Remember the original
      // surface so a tap on the text or game count always opens the hall.
      action=e.pointerType!=='mouse' && e.target instanceof SVGPolygonElement ? 'touch-building' : 'activate';
    } else {
      distance=gap(); moved=true; if (!shortcut) onMove();
    }
  },{signal});
  // The map owns pan and pinch. A native fling can swallow the first tap
  // on the search or menu button after a fast swipe in mobile Chromium.
  if (park) root.addEventListener('touchmove', e => {
    if (e.cancelable) e.preventDefault();
  },{signal,passive:false});
  root.addEventListener('pointermove', e => {
    const point = pointers.get(e.pointerId);
    if (!point) {
      if (e.pointerType!=='mouse' || pointers.size || nextView) return;
      const id = site(e.target);
      if (id===hoverId) return;
      hoverId=id;
      clearTimeout(hoverTimer);
      if (id) hoverTimer=window.setTimeout(() => onPick(id,'hover'),park && id===casinoId ? 125 : 260);
      return;
    }
    if (!moved && Math.hypot(e.clientX-startX,e.clientY-startY)<6) return;
    if (!moved) {
      if (shortcut) root.setPointerCapture(e.pointerId);
      moved=true;
      // Keep the original touch target mounted until release so all touchmove
      // events reach the map, even when the gesture starts on a shortcut.
      if (!shortcut) onMove();
    }
    root.dataset.dragging='true';
    const dx=e.clientX-point.x, dy=e.clientY-point.y;
    point.x=e.clientX; point.y=e.clientY;
    if (pointers.size===2) {
      const [a,b] = [...pointers.values()];
      const nextDistance = gap();
      const zoom = bounds({...view,zoom:view.zoom*nextDistance/distance},w,h,height).zoom;
      const delta = 1/view.zoom-1/zoom;
      paint({x:view.x+((a.x+b.x-w)/2)*delta-dx/(2*view.zoom),
        y:view.y+((a.y+b.y-h)/2)*delta-dy/(2*view.zoom),zoom});
      distance=nextDistance;
    } else if (pointers.size===1) {
      paint({...view,x:view.x-dx/view.zoom,y:view.y-dy/view.zoom});
    }
  },{signal});
  function release(e: PointerEvent) {
    if (e.type==='lostpointercapture' && root.hasPointerCapture(e.pointerId)) return;
    if (!pointers.delete(e.pointerId)) return;
    if (!pointers.size) {
      delete root.dataset.dragging;
      if (shortcut && moved) onMove();
      if (e.type==='pointerup' && !shortcut && !moved && Math.hypot(e.clientX-startX,e.clientY-startY)<6)
        onPick(selected || null,action);
    }
  }
  for (const event of ['pointerup','pointercancel','lostpointercapture'] as const)
    root.addEventListener(event, release, {signal});
  root.addEventListener('pointerleave',() => { clearTimeout(hoverTimer); hoverId=''; },{signal});
  root.addEventListener('wheel',e => {
    if (e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    onMove();
    zoomAt(Math.exp(-clamp(e.deltaY,-120,120)*.002),e.clientX,e.clientY);
  },{signal,passive:false});
  root.addEventListener('keydown',e => {
    const directions: Record<string,number[]> = {ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    const dir=directions[e.key];
    if (!dir) return;
    e.preventDefault(); onMove();
    const base=nextView ?? view;
    fly({...base,x:base.x+dir[0]*w*.24/base.zoom,y:base.y+dir[1]*h*.24/base.zoom});
  },{signal});
  function locate(e: PointerEvent) {
    const box = mini.getBoundingClientRect();
    paint({...view,x:WIDTH*(e.clientX-box.left)/box.width,y:height*(e.clientY-box.top)/box.height});
  }
  mini.addEventListener('pointerdown',e => {
    if (e.button!==0) return;
    stop(); onMove(); mini.setPointerCapture(e.pointerId); locate(e);
  },{signal});
  mini.addEventListener('pointermove',e => {
    if (mini.hasPointerCapture(e.pointerId)) locate(e);
  },{signal});
  return {
    frameCasino() {
      paint({...view,x:871,y:1210,zoom:plazaZoom()});
    },
    focus(lot: Landmark) {
      const zoom = park && lot.project.casino ? plazaZoom() : Math.max(view.zoom,initial(w,h).zoom);
      fly({x:lot.x,y:lot.centerY+(w<680 ? h*.18/zoom : 0),zoom});
    },
    home() { onMove(); fly(initial(w,h)); },
    zoom(factor: number) { onMove(); zoomAt(factor); },
    stop,
    dispose() {
      disposed=true; stop(); controller.abort(); observer.disconnect(); stopLife?.(); scene?.dispose();
    },
  };
}
