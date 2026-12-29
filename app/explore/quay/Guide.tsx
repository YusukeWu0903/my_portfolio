'use client';

import Image from 'next/image';
import {useLayoutEffect, useRef, useState} from 'react';
import {ArrowUpRight, BookOpen, Check, ChevronRight, CodeXml, Compass, ExternalLink, LocateFixed, Map, Star, X} from 'lucide-react';
import {battlefields} from '../../data/battlefields';
import {creator} from '../../data/creator';
import {projects} from '../../data/projects';
import {varietyGames} from '../../data/variety';
import {galleryFloors, casinoGames, parkSiteId} from '../park/lots';
import {directoryTitle, venues} from './venues';
import css from './guide.module.css';

const tabs = [
  ['all','全部作品','全部'],['featured','代表作品','代表作'],
  ['games','遊戲開發','遊戲'],['tools','程式工具','工具'],['art','互動美術','美術']
] as const;
type Tab = typeof tabs[number][0];
export type Section = Tab | 'profile';

const works = projects.filter(p=>venues.some(([id])=>parkSiteId(p.id)===id));
const hex = works.find(p=>p.id==='hex-grid');
const skills = [
  ['遊戲開發','Unity 6 · C# · Godot 4 · GDScript','games'],
  ['程式工具','Python · Streamlit · Next.js · SQLite','tools'],
  ['互動美術','WebGL · 角色分層 · 動態立繪','art']
] as const;
const stops = venues.map(([id,title,,kind])=>({
  id, title, kind, site:id,
  image:(id==='variety'?varietyGames[0]?.image:works.find(p=>p.id===id)?.image)??'',
  note:kind==='casino'?casinoGames.length+' 款':kind==='gallery'?galleryFloors.length+' 層':id==='variety'?varietyGames.length+' 款':''
}));
function results(tab:Tab) {
  if(tab==='all')return stops;
  const cards = works.filter(p=>tab==='featured'?p.featured:p.category===tab).map(p=>{
    const site=parkSiteId(p.id);
    const floor=galleryFloors.findIndex(f=>f.id===p.id);
    return {id:p.id,site,kind:venues.find(v=>v[0]===site)![3],title:p.casino?.name??p.title.split(' · ')[0],image:p.image,
      note:p.id==='borrowed-dawn'?'開發中':floor>=0?(floor+1)+'F':p.featured?'代表作':''};
  });
  if(tab==='games') cards.splice(2,0,stops.find(s=>s.id==='variety')!);
  return cards;
}

type Props = {
  section: Section;
  current: string;
  seen: string[];
  onSelect: (id:string, specific:boolean)=>void;
  onClose: ()=>void;
  onHome: ()=>void;
};

export default function Guide({section,current,seen,onSelect,onHome,onClose}:Props){
  const [page,show]=useState(section);
  const modal=useRef<HTMLDialogElement>(null);
  const heading=useRef<HTMLHeadingElement>(null);
  const [expanded,expand]=useState(false);
  const profile=page==='profile';
  const cards=profile?[]:results(page);
  useLayoutEffect(()=>{
    const d=modal.current!;
    d.showModal();
    heading.current?.focus({preventScroll:true});
    return ()=>d.close();
  },[profile]);
  return <dialog ref={modal} className={css.modal} data-profile={profile} aria-labelledby="guide-heading"
    onCancel={onClose} onKeyDown={e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();onClose()}}}
    onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
    {profile?<section className={css.profile}>
      <div className={css.banner}>
        <button aria-label="關閉名片" onClick={onClose}><X/></button>
        <span>Y.</span>
        <h2 tabIndex={-1} ref={heading} id="guide-heading">{creator.name}</h2>
        <p>{creator.focus}</p>
        <svg viewBox="0 0 210 104" fill="none" aria-hidden="true">
          <circle cx="143" cy="42" r="30" fill="#ffda89"/>
          <path d="M0 78H54V48H69V56H80V33H96V62H104V47H115V77H135V65H149V52H162V32L171 22L180 32V57H195V43H210V104H0Z" fill="#317166"/>
          <g stroke="#bde1c5" strokeWidth="2"><path d="M18 94H52C62 55 116 55 126 94H212M35 70H210M56 69V51M124 69V51M52 51H60M120 51H128M76 99H104M150 86H177M158 81H191"/></g>
        </svg>
      </div>
      <div className={css.bio}>
        <p>我把遊戲、工具和角色做成能親手操作的作品。你可以指揮一場戰棋、用聲音找素材，或讓筆下的人物動起來。</p>
        <button className={css.primary} onClick={()=>show('featured')}><Star size={18}/>看代表作品<ChevronRight size={19}/></button>
        <button className={css.line} aria-expanded={expanded} onClick={()=>expand(!expanded)}><CodeXml size={19}/>技術能力<ChevronRight size={18}/></button>
        {expanded&&<div className={css.skills}>{skills.map(([label,tech,id])=><button key={id} onClick={()=>show(id)}>
          <strong>{label}</strong><small>{tech}</small><ChevronRight size={17}/>
        </button>)}</div>}
        <a className={css.line} href={creator.github} target="_blank" rel="noopener noreferrer"><ExternalLink size={17}/>GitHub<ArrowUpRight size={17}/></a>
      </div>
    </section>:<section className={css.paper}>
      <header>
        <h2 tabIndex={-1} ref={heading} id="guide-heading"><Map size={20}/>{directoryTitle}</h2>
        <span className={css.count}><Compass aria-hidden size={15}/>已探索 {seen.length} / {venues.length}</span>
        <button title="回到中央" aria-label="回到中央" onClick={onHome}><LocateFixed size={18}/><span>回到中央</span></button>
        <button aria-label="關閉索引" onClick={onClose}><X size={21}/></button>
      </header>
      <div className={css.tabs} role="group" aria-label="作品分類">{tabs.map(([key,name,short])=>
        <button key={key} aria-pressed={page===key} aria-label={name} onClick={()=>show(key)}>
          {key==='featured'&&<Star size={14} fill="currentColor"/>}
          <span>{name}</span><b>{short}</b>
        </button>
      )}</div>
      <ol className={css.grid} key={page} data-page={page} aria-label={tabs.find(t=>t[0]===page)?.[1]}>
        {cards.map(({id,site,image,title,note,kind})=>{
          const i=venues.findIndex(v=>v[0]===site);
          return <li key={id} data-kind={kind}>
            <button aria-label={title} aria-current={(page==='all'?parkSiteId(current)===site:current===id)?'location':undefined} onClick={()=>onSelect(id,page!=='all')}>
              <span className={css.thumb}>
                {site==='hex-grid' && hex ? <>
                  <span className={css.twins}>
                    {battlefields(hex).map(field=><span key={field.id}>
                      <Image src={field.image} alt={field.name} fill sizes="145px"/>
                    </span>)}
                  </span>
                  <small>雙戰場</small>
                </>:<>
                  {image&&<Image src={image} alt="" fill sizes="(max-width: 557px) 45vw, 280px"/>}
                  {note&&<small>{note}</small>}
                </>}
              </span>
              <span className={css.label}>
                {page==='all'?<b>{String(i+1).padStart(2,'0')}</b>:page==='featured'&&<Star size={15} fill="currentColor"/>}
                <span>{title}</span>
                {page==='all'&&seen.includes(site)?<Check aria-label="已探索" size={17}/>:<ChevronRight size={16}/>}
              </span>
            </button>
          </li>
        })}
      </ol>
      {page==='featured'&&<p className={css.note}><BookOpen size={15}/>選擇作品，可從明信片閱讀專案介紹與開發手記。</p>}
    </section>}
  </dialog>
}
