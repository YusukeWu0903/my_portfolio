'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { ArrowUpRight, ChevronRight, Expand, X } from 'lucide-react';
import type { DawnEntry } from '../../data/borrowedDawn';
import styles from './dawn.module.css';

const source = (file: string) => '/project-previews/borrowed-dawn/'+file+'.webp';
type Screen = DawnEntry['screens'][number];

function Evidence({ entry, playUrl, campaignUrl }: {entry: DawnEntry; playUrl: string; campaignUrl: string}) {
  const [frame, setFrame] = useState(0);
  const screen: Screen = entry.screens[frame];
  const dialog = useRef<HTMLDialogElement>(null);
  const href = entry.practice ? campaignUrl+'&practice='+entry.practice : playUrl;
  return <>
    <div className={styles.frameBar}>
      <span>{entry.day.replaceAll('-', '.')}　/　實機畫面</span>
      {entry.screens.length > 1 && <div role="group" aria-label="比較實機畫面">
        {entry.screens.map(({label},i) => <button key={label} aria-pressed={frame===i} onClick={()=>setFrame(i)}>{label}</button>)}
      </div>}
    </div>
    <button type="button" className={styles.frame} aria-label={'放大'+screen.label} onClick={()=>dialog.current?.showModal()}>
      <Image unoptimized src={source(screen.file)} alt={screen.alt} fill sizes="(max-width:820px) 95vw, 700px" />
      <span><Expand size={18}/></span>
    </button>
    <dialog ref={dialog} aria-label={screen.label} className={styles.dialog} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
      <div><Image unoptimized fill src={source(screen.file)} sizes="100vw" alt={screen.alt}/></div>
      <button onClick={()=>dialog.current?.close()} aria-label="關閉大圖"><X/></button>
    </dialog>
    <dl className={styles.notes}>
      <div><dt>試玩發現</dt><dd>{entry.discovery}</dd></div>
      <div><dt>我的決定</dt><dd>{entry.decision}</dd></div>
      <div><dt>AI 實作</dt><dd>{entry.implementation}</dd></div>
    </dl>
    <div className={styles.try}><p>{entry.experiment}</p>
      <a href={href} target="_blank" rel="noopener noreferrer">{entry.action}<ArrowUpRight size={17}/></a>
    </div>
  </>;
}

type Props = { entries: DawnEntry[]; playUrl: string; campaignUrl: string };

export default function Notebook({entries, playUrl, campaignUrl}: Props) {
  const [current, select] = useState('first-roll');
  return <div className={styles.book}>
    {entries.map((entry,i)=>{
      const open = entry.id === current;
      return <div key={entry.id} className={styles.row}>
        <h3 className={styles.index} style={{gridRow:i+1}}>
          <button aria-expanded={open} aria-controls={'note-'+entry.id} id={'log-'+entry.id}
            onClick={event=>{
              if(open) return;
              const el=event.currentTarget;
              select(entry.id);
              requestAnimationFrame(()=>{
                const start=el.closest('section');
                if(window.matchMedia('(max-width: 820px)').matches)
                  el.scrollIntoView({block:'start'});
                else if(start && start.getBoundingClientRect().top < -180) start.scrollIntoView({block:'start'});
              });
            }}>
            <span>{String(i+1).padStart(2,'0')}</span>
            <span><time dateTime={entry.day}>{entry.day.slice(5).replace('-',' / ')}</time>{entry.title}</span>
            <ChevronRight aria-hidden size={18}/>
          </button>
        </h3>
        <article className={styles.entry} id={'note-'+entry.id} aria-labelledby={'log-'+entry.id}
          hidden={!open} style={{gridRow:'1 / span '+entries.length}}>
          {open && <Evidence entry={entry} playUrl={playUrl} campaignUrl={campaignUrl}/>}
        </article>
      </div>;
    })}
  </div>;
}
