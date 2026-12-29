'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Expand, GalleryVerticalEnd, MapPin, Pause, Play, Star, X } from 'lucide-react';
import { projectAction, type PortfolioProject } from '../../data/projects';
import { battlefields } from '../../data/battlefields';
import { varietyGames } from '../../data/variety';
import { galleryFloors, galleryId } from '../park/lots';
import {Preview} from './Preview';
import { venues } from './venues';
import styles from './postcard.module.css';

type Props = {
  enhanced?: boolean;
  covered?: boolean;
  site: string;
  project?: PortfolioProject;
  left: boolean;
  close: () => void;
  changeFloor: (id: string) => void;
  openHall: () => void;
  hold: (source: string, active: boolean) => void;
  tour: 'off' | 'running' | 'paused';
  toggleTour: () => void;
  visit: (id: string) => void;
};

// Short, visitor-facing copy for the map. New entries fall back to the catalogue.
const captions: Record<string, string> = {
  'material-library': '用聲音找素材。透過 YAMNet 辨識音訊特徵，在影音庫裡篩選並預覽片段。',
  pivotlens: '從均線轉折和成交量篩選台股，對照 K 線與歷史訊號，看看每次入選後的走勢。',
  'print-ledger': '用一筆模擬訂單試算紙材和印量，從開單、完工一路操作到月底對帳。',
  'visual-novel': '跟著對話走進故事，看劇本如何串起角色演出、場景切換與背景音效。',
  'borrowed-dawn': '用六顆骰子召喚守軍。今天借一顆骰守住城門，明天開戰就少一顆。試玩第一章，或讀我和 AI 一起調整戰鬥的過程。',
  'hex-grid': '在「邊境集結」指揮騎兵衝鋒，或到「雨夜商店街」踩著車頂連跳獵妖。',
  miffy: '切換六種口形，調整 Miffy 的頭部、身體和髮絲，觀察全身動作如何連動。',
  mimi: '看看 Mimi 的肩膀、裙襬和髮梢如何擺動，再試試她先閉眼、再嘟嘴的表情。',
  eris: '移動游標，看看 Eris 的視線如何跟隨。分層立繪讓呼吸、眨眼與姿勢各自變化。',
};

function Postmark() {
  return <svg viewBox="0 0 100 52" fill="none" className={styles.stamp} aria-hidden="true" stroke="currentColor" strokeWidth="1.6">
    <g transform="rotate(-12 71 26)">
      <circle cx="71" cy="26" r="23"/><circle cx="71" cy="26" r="20" strokeDasharray="1 2.6"/>
      <circle cx="77" cy="17" r="3.6" fill="currentColor" stroke="none"/>
      <path d="M54 26h34M54 31h3a7 7 0 0 1 14 0a7 7 0 0 1 14 0h3M56 24l6-7 5 6 4-3 4 4"/>
      <path d="M57 35q4-2 8 0t8 0 8 0 5 0M61 39q4-2 8 0t8 0 5 0"/>
    </g>
    {[17,23,29].map(y => <path key={y} d={'M2 '+y+'q12 -5 24 0t24 0'} />)}
  </svg>;
}

export default function QuayPostcard({ enhanced=false, covered=false, site, project, left, close, changeFloor, openHall, hold, tour, toggleTour, visit }: Props) {
  const photo = useRef<HTMLDialogElement>(null);
  const contents = useRef<HTMLDivElement>(null);
  const number = venues.findIndex(([id]) => id === site);
  const venue = venues[number];
  const paired = enhanced && project?.id === 'hex-grid';
  const gallery = site === galleryId;
  const dawn = site === 'borrowed-dawn';
  const heading = project?.title ?? '綜藝攝影棚';

  useEffect(() => () => {
    hold('postcard-pointer', false);
    hold('postcard-focus', false);
    hold('postcard-photo', false);
  }, [hold]);

  if (!venue) return null;
  return <aside aria-label="作品明信片" className={styles.card} data-left={left} data-kind={venue[3]} data-dawn={dawn || undefined} data-paired={paired || undefined}
    onPointerOver={e => {
      if (e.pointerType === 'mouse') hold('postcard-pointer', !(e.target as Element).closest('[data-tour-toggle]'));
    }}
    onPointerLeave={() => hold('postcard-pointer', false)}
    onFocus={e => hold('postcard-focus', !e.target.closest('[data-tour-toggle]'))}
    onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) hold('postcard-focus', false); }}>
    <header className={styles.header}>
      <MapPin aria-hidden="true"/>{venue[2]}
      <span className={styles.number}>No. {String(number + 1).padStart(2, '0')}</span>
      {project?.featured && <span className={styles.featured}><Star fill="currentColor" aria-hidden="true"/>{dawn ? '開發中' : '代表作'}</span>}
      {tour !== 'off' ? <button type="button" data-tour-toggle="" className={styles.playback}
        aria-label={tour === 'running' ? '暫停導覽' : '繼續導覽'} onClick={toggleTour}>
        {tour === 'running' ? <><Pause aria-hidden="true"/>暫停</> : <><Play aria-hidden="true"/>繼續</>}
      </button> : <nav aria-label="切換場館" className={styles.steps}>
        <button type="button" aria-label="上一館" onClick={() => visit(venues[(number + venues.length - 1) % venues.length][0])}><ChevronLeft/></button>
        <button type="button" aria-label="下一館" onClick={() => visit(venues[(number + 1) % venues.length][0])}><ChevronRight/></button>
      </nav>}
      <button type="button" className={styles.close} aria-label="關閉" onClick={close}><X/></button>
    </header>
    <div ref={contents} className={styles.scroll} key={site}>
      {paired ? <div className={styles.fields} role="group" aria-label="選擇戰場直接試玩">
        {battlefields(project).map(field =>
          <Preview key={field.id} active covered={covered} id={field.id==='frontier'?'hex-grid':'hex-rain'}>
            <a href={'/open/hex-grid?field='+field.id} target="_blank" rel="noopener noreferrer"
              aria-label={'試玩'+field.name}>
              <span className={styles.scene}>
                <Image src={field.image} alt={field.alt} fill sizes="230px"/>
              </span>
              <strong>{field.name}<ArrowUpRight aria-hidden/></strong>
            </a>
          </Preview>
        )}
      </div> : <Preview id={project?.id??site} active={enhanced} covered={covered}>
      {dawn && project?.caseStudy ? <Link className={styles.photo} href={project.caseStudy} aria-label="閱讀借來的明天作品介紹與開發手記">
        <Image key={project.id} fill sizes="(max-width: 500px) 96vw, 450px" src={project.image} alt={project.imageAlt}
          loading="eager" onLoad={e => { e.currentTarget.dataset.ready = 'true'; }}
          onError={e => { e.currentTarget.dataset.ready = 'false'; }}/>
        <span><ArrowRight/></span>
      </Link> : project ? <button type="button" className={styles.photo} aria-label="放大作品預覽"
        onClick={() => { photo.current?.showModal(); hold('postcard-photo', true); }}>
        <Image key={project.id} fill sizes="(max-width: 500px) 96vw, 450px" src={project.image} alt={project.imageAlt}
          loading="eager" onLoad={e => { e.currentTarget.dataset.ready = 'true'; }}
          onError={e => { e.currentTarget.dataset.ready = 'false'; }}/>
        <span><Expand/></span>
      </button> : <Link className={styles.studio} href="/variety" aria-label="進入綜藝攝影棚">
        {varietyGames.map(game => <Image key={game.id} src={game.image} width={160} height={90}
          alt={game.title} sizes="150px"/>)}
      </Link>}
      </Preview>}
      {gallery && <nav data-floors="" aria-label="角色館樓層" className={styles.floors}>
        {galleryFloors.map((f, i) => <button type="button" key={f.id}
          aria-pressed={project?.id === f.id} onClick={() => {
            if (contents.current) contents.current.scrollTop = 0;
            changeFloor(f.id);
          }}>{i+1}F {f.name}</button>)}
      </nav>}
      <div className={styles.copy} key={project?.id}>
        <h2>{heading}</h2>
        <p>{project ? (captions[project.id] ?? project.casino?.tagline ?? project.description)
          : '《明日之星》週末綜藝開錄！挑一款節目，和來賓拚長打、比記憶，或是一起搶金蛋。'}</p>
        {project && <div className={styles.tech}>{project.tags.slice(0,3).map(tag => <span key={tag}>{tag}</span>)}</div>}
      </div>
    </div>
    {!project && <footer className={styles.actions}>
      <Postmark/>
      <Link href="/variety">挑選節目・{varietyGames.length} 款試玩 <ArrowRight/></Link>
    </footer>}
    {dawn && project?.caseStudy && <footer className={styles.actions}>
      <a href={'/open/'+project.id} target="_blank" rel="noopener noreferrer">試玩五天 <ArrowUpRight/></a>
      <Link href={project.caseStudy}>介紹與開發手記 <ArrowRight/></Link>
    </footer>}
    {!dawn && project && <footer className={styles.actions}>
      {project.casino && <button type="button" onClick={openHall}>全部遊戲</button>}
      {project.caseStudy && <Link href={project.caseStudy}>專案介紹</Link>}
      {!project.caseStudy && !project.casino && <Postmark/>}
      <a href={'/open/'+project.id} target="_blank" rel="noopener noreferrer">{paired?'戰場介紹與下載':projectAction(project)} <ArrowUpRight/></a>
    </footer>}
    {!paired && !dawn && project && <dialog ref={photo} className={styles.lightbox} aria-label={heading+'大圖'}
      onKeyDown={e => e.stopPropagation()} onClose={() => hold('postcard-photo', false)}
      onClick={e => { if (e.target === e.currentTarget) photo.current?.close(); }}>
      <div className={styles.enlarged}><Image src={project.image} unoptimized alt={project.imageAlt} fill/></div>
      <div className={styles.caption}><GalleryVerticalEnd/>{heading}
        <button type="button" aria-label="關閉大圖" onClick={() => photo.current?.close()}><X/></button>
      </div>
    </dialog>}
  </aside>;
}
