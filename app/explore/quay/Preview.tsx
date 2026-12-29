'use client';

import {useEffect, useRef, useState, type ReactNode} from 'react';
import {Pause, Play} from 'lucide-react';
import css from './postcard.module.css';

const names:Record<string,string>={'hex-grid':'邊境集結','hex-rain':'雨夜商店街',casino:'娛樂城精華'};
const clips = new Set(['hex-grid','miffy','mimi','eris','variety','visual-novel','borrowed-dawn','fruit-slot','print-ledger','hex-rain','casino']);

export function Preview({id,active,covered,children}:{id:string;active:boolean;covered:boolean;children:ReactNode}) {
  if(!active||!clips.has(id))return children;
  return <Playback key={id} id={id} covered={covered}>{children}</Playback>
}

function Playback({id,covered,children}:{id:string;covered:boolean;children:ReactNode}){
  const video=useRef<HTMLVideoElement>(null);
  const [playing,play]=useState(false);
  const [loaded,ready]=useState(false);
  const [failed,fail]=useState(false);
  const [manual,choose]=useState<boolean|null>(null);
  useEffect(()=>{
    const el=video.current;
    if(!el||failed)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const save=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
    let shown=false, disposed=false;
    let timer:ReturnType<typeof setTimeout>;
    function sync(){
      clearTimeout(timer);
      if(!el||disposed)return;
      if(covered||!shown||document.hidden||el.closest('aside')?.querySelector('dialog[open]')||
        !(manual??(!reduce.matches&&!save))){
        el.pause();
        return;
      }
      // Delay automatic requests so passing over a label does not fetch its movie.
      timer=setTimeout(()=>{
        if(!el.hasAttribute('src'))el.src='/project-previews/motion/'+id+'.mp4';
        el.play().catch(()=>{if(!disposed)play(false)});
      },manual?0:260);
    }
    const observer=new IntersectionObserver(([entry])=>{shown=entry.intersectionRatio>.25;sync()},{threshold:[0,.25]});
    observer.observe(el);
    const modal=el.closest('aside')?.querySelector('dialog');
    const changes=new MutationObserver(sync);
    if(modal)changes.observe(modal,{attributes:true,attributeFilter:['open']});
    reduce.addEventListener('change',sync);
    document.addEventListener('visibilitychange',sync);
    return ()=>{
      disposed=true;clearTimeout(timer);
      observer.disconnect();changes.disconnect();el.pause();
      document.removeEventListener('visibilitychange',sync);
      reduce.removeEventListener('change',sync);
    };
  },[manual,id,covered,failed]);

  if(failed)return children;
  return <div className={css.media}>
    {children}
    <video ref={video} muted loop playsInline preload="none" aria-hidden="true"
      data-visible={loaded} onPlaying={()=>{ready(true);play(true)}} onPause={()=>play(false)} onError={()=>fail(true)}/>
    <button className={css.movie} aria-label={(playing?'暫停':'播放')+(names[id]??'動態預覽')}
      onClick={()=>choose(!playing)}>
      {playing?<Pause size={14} fill="currentColor"/>:<Play size={14} fill="currentColor"/>}
      <span>{playing?'暫停':'播放'}預覽</span>
    </button>
  </div>
}
