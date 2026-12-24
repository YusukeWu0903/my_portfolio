import { useEffect } from 'react';
import Image from 'next/image';
import { casinoGames, casinoId, shortcutIcon } from './lots';
import type { shortcutLayout } from './shortcutLayout';
import styles from './shortcuts.module.css';

type Props = {
  layout: ReturnType<typeof shortcutLayout>;
  onClose: () => void;
};

export default function CasinoShortcuts({layout, onClose}:Props) {
  const { size, positions, zone, touch } = layout;
  useEffect(()=>{
    let timer=0;
    function track(event:PointerEvent) {
      const {clientX:x,clientY:y}=event;
      const site=(event.target as Element).closest<HTMLElement>('[data-site]');
      if(event.pointerType!=='mouse' || event.buttons) return onClose();
      if(x>=zone.left && x<=zone.right && y>=zone.top && y<=zone.bottom &&
          (!site || site.dataset.site===casinoId)){
        clearTimeout(timer);
        timer=0;
      } else if(!timer) timer=window.setTimeout(onClose,280);
    }
    const controller=new AbortController();
    const {signal}=controller;
    if (!touch) {
      window.addEventListener('pointermove',track,{signal});
      document.documentElement.addEventListener('pointerleave',onClose,{signal});
    }
    window.addEventListener('resize',onClose,{signal});
    window.addEventListener('blur',onClose,{signal});
    return ()=>{ clearTimeout(timer); controller.abort(); };
  },[zone,touch,onClose]);

  return <nav className={styles.shortcuts} data-touch={touch} aria-label="娛樂城遊戲捷徑">
    {casinoGames.map((game,i)=>{
      const {x,y}=positions[i];
      return <a draggable={false} key={game.id} href={'/open/'+game.id} target="_blank" rel="noopener noreferrer"
        aria-label={'直接試玩'+game.casino.name}
        style={{left:x,top:y,width:size+8,height:size+8}}>
        <span className={styles.face} style={{animationDelay:Math.min(100,Math.floor(i/2)*18)+'ms'}}>
          <Image draggable={false} src={shortcutIcon(game)} width={size} height={size} alt="" loading="eager" />
        </span>
        <span className={styles.tip} data-edge={x<80?'left':x>layout.width-80?'right':undefined}>
          {game.casino.name} <b>↗</b>
        </span>
      </a>;
    })}
  </nav>;
}
