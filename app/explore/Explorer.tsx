'use client';

import { preload } from 'react-dom';
import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import Link from 'next/link';
import LayoutLink from '../LayoutLink';
import Image from 'next/image';
import { ArrowUpRight, Check, Crosshair, Hand, LayoutGrid, Menu, Minus, Pause, Play, Plus, Search, X } from 'lucide-react';
import { projectAction, projects } from '../data/projects';
import { creator } from '../data/creator';
import { useIdleProjectPreview } from '../useIdleProjectPreview';
import { artwork, colors, categories, HEIGHT, PARK_HEIGHT, parkArtwork, landmarks as previousLots, WIDTH } from './city';
import { navigate, type PickAction } from './navigation';
import styles from './explore.module.css';

import CasinoShortcuts from './park/CasinoShortcuts';
import { shortcutLayout } from './park/shortcutLayout';
import CasinoHall from './park/CasinoHall';
import { casinoGames, casinoId, casinoName, galleryFloors, galleryId, galleryName, parkLots, parkSiteId, parkTourIds } from './park/lots';
const oldIds = previousLots.map(lot => lot.project.id);
type Status = 'loading' | 'ready' | 'flat' | 'failed';

export default function Explorer({park = false}: {park?:boolean}) {
  const height = park ? PARK_HEIGHT : HEIGHT;
  preload(park ? parkArtwork : artwork, { as: 'image', fetchPriority: 'high' });
  const landmarks = park ? parkLots : previousLots;
  const tourIds = park ? parkTourIds : oldIds;
  const siteId = (id: string) => park ? parkSiteId(id) : id;
  const root = useRef<HTMLDivElement>(null);
  const mini = useRef<HTMLDivElement>(null);
  const camera = useRef<ReturnType<typeof navigate> | null>(null);
  const [status,setStatus] = useState<Status>('loading');
  const [panel,setPanel] = useState<'menu'|'find'|null>(null);
  const [hall,setHall] = useState(false);
  const [shortcuts,setShortcuts] = useState<ReturnType<typeof shortcutLayout> | null>(null);
  const closeShortcuts = useCallback(() => setShortcuts(null),[]);
  const [query,setQuery] = useState('');
  const [selection,setSelection] = useState<{id:string; pinned:boolean; left:boolean} | null>(null);
  const [tour,setTour] = useState(true);
  const [welcome,setWelcome] = useState(true);
  const active = projects.find(project => project.id===selection?.id);
  const activeSite = active && siteId(active.id);
  const inGallery = park && activeSite===galleryId;
  const floor = (id:string) => park ? galleryFloors.findIndex(f=>f.id===id)+1 : 0;
  const ready = status==='ready'||status==='flat';
  const results = projects.filter(project =>
    [project.title,project.id,categories[project.category],...project.tags,
      project.casino ? casinoName+' 賭場 休閒博弈' : '',
      floor(project.id) ? galleryName+' 角色館 動態立繪 '+floor(project.id)+'F' : '']
      .join(' ').toLowerCase().includes(query.trim().toLowerCase()));

  function reveal(id: string, pinned: boolean) {
    const lot = landmarks.find(lot => lot.project.id===siteId(id));
    closeShortcuts();
    if (lot) camera.current?.focus(lot);
    setSelection({id,pinned,left: (lot?.x ?? 0) > WIDTH*.58});
    setPanel(null);
  }
  const {hold,recordActivity} = useIdleProjectPreview(tourIds,
    ready && !shortcuts && !hall && tour && !welcome && !panel && !selection?.pinned,
    id => reveal(id,false));

  function dismiss() {
    closeShortcuts();
    setPanel(null);
    setSelection(null);
    hold('card',false);
    hold('building',false);
    recordActivity();
  }
  function enterHall() {
    camera.current?.stop();
    dismiss();
    window.history.pushState({casinoHall:true}, '', '#casino');
    setHall(true);
  }
  function exitHall() {
    if (window.history.state?.casinoHall) window.history.back();
    else {
      window.history.replaceState(null, '', window.location.pathname+window.location.search);
      setHall(false);
    }
  }
  useEffect(() => {
    if (!park) return;
    const sync = () => setHall(window.location.hash==='#casino');
    window.addEventListener('popstate',sync);
    const initial = requestAnimationFrame(() => {
      if (window.location.hash==='#riverside') { setTour(false); setWelcome(false); }
      sync();
    });
    return () => { cancelAnimationFrame(initial); window.removeEventListener('popstate',sync); };
  },[park]);

  // A landmark passing under a stationary cursor during a tour isn't user input.
  const onPick = useEffectEvent((id: string|null, action: PickAction) => {
    if (hall) return;
    const hover = action==='hover';
    const casino = park && id===casinoId;
    if (hover && (panel || (selection?.pinned && !casino))) return;
    if (!casino) closeShortcuts();
    if (!hover) camera.current?.stop();
    else hold('building',true);
    if (panel || !id) { dismiss(); return; }
    if (casino) {
      if (action==='activate') { enterHall(); return; }
      const touch = action==='touch-building';
      const building = root.current?.querySelector('polygon[data-site="'+id+'"]');
      const label = root.current?.querySelector<HTMLButtonElement>('button[data-site="'+id+'"]');
      if (building && label && mini.current) {
        if (touch && label.hidden) camera.current?.frameCasino();
        setSelection(null);
        hold('card',false);
        setShortcuts(shortcutLayout(casinoGames.length,building.getBoundingClientRect(),
          label.getBoundingClientRect(),mini.current.getBoundingClientRect(),window.innerWidth,window.innerHeight,touch));
      }
      return;
    }
    if (inGallery && id===galleryId && active) {
      if (!hover) setSelection({id:active.id, pinned:true, left:!!selection?.left});
      return;
    }
    const label = root.current?.querySelector<HTMLButtonElement>('button[data-site="'+id+'"]');
    const left = (label?.getBoundingClientRect().left ?? 0) > window.innerWidth/2;
    if (!hover && window.innerWidth < 680) {
      reveal(id,true);
    } else setSelection({id,pinned:!hover,left});
    recordActivity();
  });
  const onMove = useEffectEvent(dismiss);
  useEffect(() => {
    const controller = navigate(root.current!,mini.current!,onPick,onMove,setStatus,park);
    camera.current = controller;
    const timer = window.setTimeout(() => setWelcome(false),park ? 13500 : 5500);
    return () => {
      clearTimeout(timer);
      controller.dispose();
      camera.current=null;
    };
  },[park]);
  useEffect(() => {
    const release = () => hold('drag',false);
    window.addEventListener('pointerup',release);
    window.addEventListener('pointercancel',release);
    window.addEventListener('blur',release);
    return () => {
      window.removeEventListener('pointerup',release);
      window.removeEventListener('pointercancel',release);
      window.removeEventListener('blur',release);
    };
  },[hold]);
  function togglePanel(next: 'find'|'menu') {
    camera.current?.stop();
    dismiss();
    setQuery('');
    setPanel(panel===next ? null : next);
  }
  function toggleTour() {
    camera.current?.stop();
    dismiss();
    setWelcome(false);
    setTour(!tour);
  }

  return <main id="projects" className={styles.page} data-renderer={status}
    onPointerDownCapture={() => { hold('drag',true); recordActivity(); }}
    onKeyDown={e => { if (!hall && e.key==='Escape') { camera.current?.stop(); dismiss(); } }}
    onFocusCapture={e => hold('keyboard',e.target.matches(':focus-visible'))}
    onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) hold('keyboard',false); }}>
    <div className={styles.map} ref={root} tabIndex={0} role="region" aria-label="城市地圖，可拖曳或使用方向鍵移動"

      onPointerOut={e => { if ((e.target as Element).closest('[data-site]')) hold('building',false); }}>
      <div data-street="" className={styles.street} style={{width:WIDTH,height}}>
        <svg viewBox={`0 0 ${WIDTH} ${height}`} aria-hidden="true">
          {landmarks.map(({project,shape}) => <polygon key={project.id} data-site={project.id}
            points={shape.map(p=>p.join(',')).join(' ')} />)}
        </svg>
      </div>
      <canvas aria-hidden="true" hidden />
      {park && <div className={styles.actors} data-life="" style={{width:WIDTH,height}} aria-hidden="true">
        <canvas width={WIDTH} height={height} />
        <svg className={styles.pressSign} viewBox="0 0 80 72">
          <g transform="translate(4 0) skewY(8)" stroke="#49243b" strokeWidth="2" strokeLinejoin="round">
            <rect x="13" y="6" width="48" height="51" rx="4" fill="#924858"/>
            <rect x="16" y="3" width="48" height="51" rx="4" fill="#fff5da"/>
            <path d="M22 10h36M22 15h23" stroke="#bd8e7f"/>
            <rect x="2" y="23" width="70" height="29" rx="5" fill="#984255"/>
            <rect x="5" y="20" width="70" height="29" rx="5" fill="#ffd9ad"/>
            <path d="M10 24h60" stroke="#fff6dd"/>
            <circle cx="66" cy="29" r="2.7" fill="#1caa9e"/>
            <path fill="#653346" d="M13 34h53v9H13z"/>
            <path fill="#fffbed" d="M19 39h42l-5 19H14z"/>
            <path d="M25 44l-2 9m11-9-2 9m11-9-2 9m11-9-2 9" stroke="#302739" strokeWidth="6"/>
            <path d="M25 44l-2 9" stroke="#00acce" strokeWidth="6"/>
            <path d="M34 44l-2 9" stroke="#f36287" strokeWidth="6"/>
            <path d="M43 44l-2 9" stroke="#ffbf28" strokeWidth="6"/>
          </g>
        </svg>
      </div>}
      {landmarks.map(({project,name}) => <button key={project.id} type="button" data-site={project.id}
        className={styles.pin} aria-pressed={project.id===activeSite}
        onClick={e => { if (e.detail===0) { if (park && project.casino) enterHall(); else reveal(project.id,true); } }}>
        <i style={{background:colors[project.category]}}/>{name}
        {park && project.casino && <span className={styles.gameCount}>{casinoGames.length} 款</span>}
        {park && project.id===galleryId && <span className={styles.levels}>{inGallery && active ? floor(active.id)+'F' : galleryFloors.length+' 層'}</span>}
      </button>)}
      {shortcuts && !hall && !panel && <CasinoShortcuts layout={shortcuts} onClose={closeShortcuts}/>}
    </div>
    <div className={styles.brand}><strong>Y.</strong> YUSUKE <span>/</span> PORTFOLIO</div>
    <div className={styles.tools}>
      <button aria-label="搜尋作品" title="搜尋作品" aria-expanded={panel==='find'} onClick={() => togglePanel('find')}><Search/></button>
      <button aria-label="版型與選單" title="版型與選單" aria-expanded={panel==='menu'} onClick={() => togglePanel('menu')}>{panel==='menu'?<X/>:<Menu/>}</button>
    </div>
    {panel==='menu' && <nav className={styles.panel} aria-label="城市選單">
      <h2>版型切換</h2>
      <LayoutLink href="/"><LayoutGrid size={17}/>河岸八館・首頁</LayoutLink>
      <button onClick={() => setPanel(null)}><Check size={18}/>{park ? '河畔公園' : 'HD-2D 城市探索'}</button>
      <LayoutLink href={park ? '/explore' : '/explore/park'}><LayoutGrid size={17}/>{park ? 'HD-2D 城市探索' : '河畔公園・動態街區'}</LayoutLink>
      <LayoutLink href="/classic"><LayoutGrid size={17}/>原版作品街區與其他版型</LayoutLink>
      <a href={creator.github} target="_blank" rel="noopener noreferrer">YUSUKE 的 GitHub <ArrowUpRight size={16}/></a>
    </nav>}
    {panel==='find' && <section className={styles.panel} aria-label="所有作品">
      <div className={styles.input}><Search size={17}/><input autoFocus aria-label="搜尋作品名稱或技術" placeholder="搜尋作品名稱或技術" value={query} onChange={e=>setQuery(e.target.value)}/><button aria-label="關閉搜尋" onClick={dismiss}><X size={19}/></button></div>
      <h2>作品索引　{results.length} / {projects.length}</h2>
      {results.map(project => <button key={project.id} onClick={() => reveal(project.id,true)}>
        <i style={{background:colors[project.category]}}/>{project.title}
        {!!floor(project.id) && <span className={styles.levels}>{floor(project.id)}F</span>}
      </button>)}
      {!results.length && <p>沒有符合的作品，試試「遊戲」或「美術」。</p>}
    </section>}
    <div className={styles.controls}>
      <button title="放大" aria-label="放大" onClick={() => camera.current?.zoom(1.28)}><Plus/></button>
      <button title="縮小" aria-label="縮小" onClick={() => camera.current?.zoom(1/1.28)}><Minus/></button>
      <button title="回到中央廣場" aria-label="回到中央廣場" onClick={() => camera.current?.home()}><Crosshair/></button>
    </div>
    <div className={styles.mini} style={{aspectRatio:WIDTH/height}} ref={mini} title="拖曳小地圖快速定位">
      <svg viewBox={`0 0 ${WIDTH} ${height}`} aria-label="小地圖" role="img">
        {park ? <>
          <path fill="#82b6b8" d="M0 1230L1536 527V612L0 1338Z"/>
          <path stroke="#eee9d9" strokeWidth="31" fill="none" d="M0 566L1394 0M118 515L363 858M1107 835L913 735L1160 593L1307 305L1040 293M189 288L432 255L534 303M387 534L658 602L842 469L928 557L1064 481M460 750L642 732L750 732L907 702M1127 846Q1240 959 1040 1030L1090 1240L875 1405"/>
        </> : <><path fill="#82b6b8" d="M1536 457L1190 565L1010 680L745 823L680 1024H771L821 884L1142 704L1333 579L1536 507Z"/>
        <g stroke="#eee9d9" strokeWidth="37" fill="none">
          <path d="M-10 381L433 188L364 -20M-10 708L564 520L862 479L1120 -10M188 1040L413 815L872 581L1520 270M60 -20L835 346L1316 144L1536 54M118 278L490 544L720 856L1195 1040M1508 995L1353 690L965 555L720 487L453 710M749 0L831 209L1480 332"/>
        </g></>}
        <rect fill="#fff9da4a" stroke="#fffef7" strokeWidth="22" rx="30"/>
        {landmarks.map(({project,x,centerY}) => <circle key={project.id} cx={x} cy={centerY}
          r={activeSite===project.id?59:39} fill={park && project.casino?'#f9bc42':colors[project.category]} stroke="white" strokeWidth="15"/>)}
      </svg>
    </div>
    <button className={styles.tour} aria-label={tour?'暫停自動導覽':'開啟自動導覽'} title={tour?'暫停自動導覽':'開啟自動導覽'} onClick={toggleTour}>
      {welcome ? <><Hand size={18}/>{park?'拖曳探索公園':'拖曳探索城市'}</> : <>{tour?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}{tour?'暫停導覽':'開啟導覽'}</>}
    </button>
    {active && <article className={styles.card} data-gallery={inGallery} data-left={selection?.left} data-south={activeSite==='water-sort'||activeSite==='eris'||!!active.casino} aria-label={active.title+'作品卡片'}
      onPointerMove={() => hold('card',true)} onPointerLeave={() => hold('card',false)}>
      <div className={styles.preview} data-paper={active.id==='print-ledger'}>
        <Image key={active.id} src={active.image} fill sizes="(max-width: 680px) 95vw, 330px" alt={active.imageAlt}
          style={{objectFit:inGallery?'contain':active.imageFit||'cover',objectPosition:inGallery?'center':active.imagePosition||'center'}}/>
        <button aria-label="關閉作品卡片" onClick={dismiss}><X size={18}/></button>
      </div>
      <div className={styles.body}>
        {inGallery ? <div className={styles.floors} role="group" aria-label="角色立繪館樓層">
          {galleryFloors.map(({id,name},i)=><button key={id} type="button" aria-pressed={id===active.id}
            onClick={() => {
              setSelection({id,pinned:true,left:!!selection?.left});
              recordActivity();
            }}><span>{i+1}F</span> {name}</button>)}
        </div> : <small><i style={{background:colors[active.category]}}/>{categories[active.category]}　/　{active.badge}</small>}
        <h2>{active.title}</h2>
        <p>{active.description}</p>
        <div className={styles.actions}>
          {park && active.casino && <button className={styles.allGames} onClick={enterHall}>全部遊戲</button>}
          {active.caseStudy && <Link href={active.caseStudy}>專案介紹</Link>}
          <a href={'/open/'+active.id} target="_blank" rel="noopener noreferrer">{projectAction(active)} <ArrowUpRight size={15}/></a>
        </div>
      </div>
    </article>}
    {hall && <CasinoHall onExit={exitHall}/>}
    {!ready && !panel && !active && <div className={styles.status} role="status">{status==='failed'
      ? <button onClick={()=>togglePanel('find')}>地圖載入失敗，查看作品索引</button> : '正在走進作品街區…'}</div>}
  </main>;
}
