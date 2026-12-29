'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import Link from 'next/link';
import LayoutLink from '../../LayoutLink';
import Image from 'next/image';
import { Plus,Minus,RotateCw,RotateCcw,Map,LocateFixed,Search,X,Menu,Pause,Play,ArrowUpRight,Volume2,VolumeX,LoaderCircle,LayoutGrid } from 'lucide-react';
import {projects,projectAction} from '../../data/projects';
import {varietyGames} from '../../data/variety';
import {creator} from '../../data/creator';
import {casinoGames,casinoId,galleryFloors,galleryId,parkSiteId,shortcutIcon} from '../park/lots';
import CasinoHall from '../park/CasinoHall';
import {useIdleProjectPreview} from '../../useIdleProjectPreview';
import Guide, {type Section} from '../quay/Guide';
import {useExploration} from '../quay/useExploration';
import QuayTour from '../quay/QuayTour';
import {Preview} from '../quay/Preview';
import QuayPostcard from '../quay/QuayPostcard';
import QuayDirectory from '../quay/QuayDirectory';
import QuaySearch from '../quay/QuaySearch';
import {directoryTitle,venues} from '../quay/venues';
import {useQuayAudio} from '../quay/useQuayAudio';
import css from './garden.module.css';

const names:Record<string,string>={'material-library':'影音素材庫',pivotlens:'選股 App','print-ledger':'印務帳本','visual-novel':'視覺小說','hex-grid':'Hex Grid',variety:'綜藝攝影棚',miffy:'角色立繪館','fruit-slot':'河畔娛樂城','borrowed-dawn':'借來的明天'};
const list=projects.filter(p=>names[parkSiteId(p.id)]);
const index=list.map(project=>{
 const floor=galleryFloors.findIndex(f=>f.id===project.id)+1;
 const keywords=[project.title,project.id,...project.tags,names[parkSiteId(project.id)],
   project.casino?'賭場 休閒博弈':'',floor?'角色館 動態立繪 '+floor+'F':''];
 return {project,keywords:keywords.join(' ').toLowerCase()};
});
const studioKeywords=['明日之星','週末綜藝',names.variety,...varietyGames.flatMap(g=>[g.id,g.title])].join(' ');
const ids=[...list.map(p=>p.id),'variety'];
const districts:[string,number,number][]=[['工具園區',-25,-17],['遊戲開發',25,-7],['互動美術',-21,18],['娛樂城',17,18]];
const quayDistricts:typeof districts=[['全區',0,0],['工具園區',-25,-19],['遊戲開發',29,-6],['角色館',-21,20],['娛樂城',17,21]];
const refinedDistricts:typeof districts=[['中央公園',-6,2],['運河',6,-2],['小劇場',17,-12],['全區',0,0]];
type Camera=ReturnType<typeof import('./view').start>;

export default function Garden({refined=false,quay=false,enhanced=false}:{refined?:boolean,quay?:boolean,enhanced?:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null),layer=useRef<HTMLDivElement>(null),cam=useRef<Camera|null>(null);
 const [status,ready]=useState('正在走進中央公園…');
 const [choice,select]=useState(''),[panel,setPanel]=useState(''),[q,query]=useState('');
 const [stop,setStop]=useState('');
 const [section,setSection]=useState<Section>('all');
 const [directory,setDirectory]=useState(false);
 const [tour,setTour]=useState<'off'|'running'|'paused'>('off'),[pinned,pin]=useState(false);
 const trigger=useRef<HTMLElement|null>(null);
 const [cardLeft,setCardLeft]=useState(false);
 const {active:audible,pending,error,toggle,play}=useQuayAudio(quay);
 const audioLabel=pending?'取消載入聲音':audible?'關閉音樂與音效':'開啟音樂與音效';
 const arrival=useEffectEvent(()=>play('bell'));
 const project=list.find(p=>p.id===choice);
 const site=parkSiteId(choice);
 const discovery=useExploration(enhanced, panel==='games'||panel==='hall'?casinoId:site, !!choice||!!panel||directory||tour!=='off'||!!status);
 const hoverTimer=useRef<ReturnType<typeof setTimeout> | null>(null);
 function cancelHover(){
   if(hoverTimer.current!==null)clearTimeout(hoverTimer.current);
   hoverTimer.current=null;
 }
 useEffect(()=>cancelHover,[]);
 const clear=()=>{cancelHover();select('');setPanel('');pin(false)};
 function closePreview(){
   clear();
   trigger.current?.focus({preventScroll:true});
   trigger.current=null;
 }
 const dismiss=useEffectEvent((reason?:string)=>{
   if(panel==='hall'||directory||(reason==='resize'&&(panel==='find'||panel==='menu'||(quay&&(choice||panel==='games')))))return;
   clear();
 });
 function enterHall(){
   clear();
   if(quay&&location.hash!=='#casino')history.pushState({casinoHall:true},'','#casino');
   setPanel('hall');
 }
 function exitHall(){
   if(quay&&history.state?.casinoHall){history.back();return}
   if(quay&&location.hash==='#casino')history.replaceState(null,'',location.pathname+location.search);
   clear();
 }
 const syncLocation=useEffectEvent(()=>{
   if(location.hash==='#riverside'){
     location.replace('/explore/park'+location.search+'#riverside');
   }else if(location.hash==='#casino'){
     clear();setPanel('hall');
   }else if(panel==='hall')clear();
 });
 useEffect(()=>{
   if(!quay)return;
   const sync=()=>syncLocation();
   sync();
   window.addEventListener('popstate',sync);
   window.addEventListener('hashchange',sync);
   return ()=>{
     window.removeEventListener('popstate',sync);
     window.removeEventListener('hashchange',sync);
   };
 },[quay]);
 function preview(id:string,centred=false){
   if(quay){
     const lot=parkSiteId(id);
     const rect=layer.current?.querySelector<HTMLElement>('[data-lot="'+lot+'"]')?.getBoundingClientRect();
     setCardLeft(!centred&&rect?.width ? rect.left+rect.width/2>innerWidth/2 : ['visual-novel','hex-grid','variety','fruit-slot','borrowed-dawn'].includes(lot));
     if(id!==choice)play('flip');
   }
   select(id);
 }
 function pick(id:string,how:string){
   cancelHover();
   if(!id)return;
   if(how==='hover'&&(directory||pinned||(tour==='paused'&&choice)||panel==='hall'||panel==='find'||panel==='menu'))return;
   // A mouse crossing the map to reach a card should not flip every venue on the way.
   if(quay&&how==='hover'){
     if(id===site||(id===casinoId&&panel==='games'))return;
     hoverTimer.current=setTimeout(()=>showLot(id,how),choice||panel?220:85);
     return;
   }
   showLot(id,how);
 }
 function showLot(id:string,how:string){
   if(id===casinoId&&how==='click'){play('click');enterHall();return}
   clear();
   if(quay&&how!=='hover'){
     setStop(parkSiteId(id));
     if(tour==='running')setTour('paused');
   }
   if(id===casinoId){
     if(panel!=='games')play('flip');
     setPanel('games');pin(how==='tap');return
   }
   preview(id);pin(how!=='hover');
   if(quay&&id==='borrowed-dawn'&&how!=='hover'&&innerWidth<=900)setCardLeft(true);
 }
 const handlePick=useEffectEvent(pick);
 function toggleTour(){
   cancelHover();
   if(!quay||tour==='off'){
     clear();setStop('');setTour(tour==='off'?'running':'off');return;
   }
   // A pause keeps the postcard and the remaining shuffled queue intact.
   if(tour==='running')setTour('paused');
   else{
     if(panel)clear();
     pin(false);setTour('running');
   }
 }
 function focusLot(id:string){
   const key=parkSiteId(id);
   const el=layer.current?.querySelector<HTMLElement>('[data-lot="'+key+'"]');
   if(!el)return;
   if(quay && key==='borrowed-dawn' && innerWidth>900){
     cam.current?.focusFortress(Number(el.dataset.x),Number(el.dataset.z));return;
   }
   if(!quay||innerWidth>900)cam.current?.focus(Number(el.dataset.x),Number(el.dataset.z)+(innerWidth<760?5:0),1.55)
 }
 // Measure only when the card, shortcut tray or viewport actually changes size.
 const framedSite=quay&&(pinned||tour!=='off')?(panel==='games'?casinoId:site):'';
 useEffect(()=>{
   const camera=cam.current;
   const map=layer.current;
   const overlay=map?.parentElement?.querySelector<HTMLElement>('aside[data-kind],nav[aria-label="遊戲捷徑"]');
   if(!framedSite||!camera||!map||!overlay||status)return;
   const observer=new ResizeObserver(()=>camera.frame(framedSite,overlay));
   observer.observe(overlay);observer.observe(map);
   return ()=>{observer.disconnect();camera.unframe()};
 },[framedSite,panel,status]);
 const {recordActivity,hold}=useIdleProjectPreview(ids,tour==='running'&&!status&&!pinned&&!panel&&!directory,id=>{
   preview(id,true);focusLot(id);
 },parkSiteId);
 const openRequestedVenue=useEffectEvent(()=>{
   if(quay&&new URLSearchParams(location.search).get('venue')==='borrowed-dawn'&&location.hash!=='#casino'){
     setStop('borrowed-dawn');preview('borrowed-dawn',true);pin(true);focusLot('borrowed-dawn');
   }
 });
 function focusPostcard(){
   requestAnimationFrame(()=>{
     const button=layer.current?.parentElement?.querySelector<HTMLElement>('aside[data-kind] header button[aria-label="關閉"],nav[aria-label="遊戲捷徑"] a');
     button?.focus({preventScroll:true});
   });
 }
 function visit(id:string,fromSearch=false){
   clear();setDirectory(false);setTour('off');
   setStop(parkSiteId(id));pin(true);
   if(!fromSearch&&id===casinoId){
     setPanel('games');play('flip');
   }else preview(id,true);
   focusLot(id);
 }
 function locate(name:string,x:number,z:number){
   clear();setDirectory(false);
   if(quay){setStop('');setTour('off')}
   if((refined||quay)&&name==='全區')cam.current?.home();
   else if(quay)cam.current?.focus(x,z,z>0?3:innerWidth<760?1.25:1.72);
   else cam.current?.focus(x,z,refined?(name==='小劇場'?3.9:3.1):innerWidth<760&&z<0?1.02:1.48)
 }
 useEffect(()=>{
   if(quay&&location.hash==='#riverside')return;
   let active=true;
   Promise.all([import('./view'),import('./model'),quay?import('../quay/district').then(m=>m.load()):refined?import('../promenade/details').then(m=>m.load()):null]).then(([{start},{lots},art])=>{
     if(!active){art?.dispose();return}
     for(const lot of lots){
       const el=layer.current!.querySelector<HTMLElement>('[data-lot="'+lot.id+'"]')!;
       el.dataset.x=String(lot.x);el.dataset.z=String(lot.z)
     }
     cam.current=start(canvas.current!,layer.current!,handlePick,dismiss,art,arrival,enhanced);ready('');openRequestedVenue();
   }).catch(err=>{console.error(err);if(active)ready('無法啟動 3D 地圖，請開啟硬體加速或返回原版')});
   return ()=>{active=false;cam.current?.dispose();cam.current=null}
 },[refined,quay,enhanced]);
 function showGuide(source:HTMLButtonElement, page:Section){
   cancelHover();
   trigger.current=source;
   source.focus({preventScroll:true});
   setSection(page);setDirectory(true);
 }
 function open(next:string){clear();query('');setPanel(panel===next?'':next)}
 return <main className={css.app} data-quay={quay} data-enhanced={enhanced} onPointerDownCapture={()=>{recordActivity();discovery.dismissHint()}} onWheelCapture={recordActivity} onKeyDown={e=>{if(e.key==='Escape'&&panel!=='hall')closePreview()}}
   onClickCapture={e=>{
     if(!quay||!audible||!(e.target instanceof Element))return;
     const control=e.target.closest('button,a');
     if(control&&!control.closest('[data-lot],[data-sound],[data-floors]')&&!control.classList.contains(css.row))play('click');
   }}>
   <canvas aria-label="立體公園，拖曳移動、Shift 加拖曳旋轉" ref={canvas}/>
   <div className={css.labels} ref={layer}>
    {Object.entries(names).map(([id,name],i)=><button hidden key={id} data-lot={id} aria-pressed={site===id} onPointerEnter={e=>{if(e.pointerType==='mouse')pick(id,'hover')}} onPointerLeave={cancelHover} onClick={e=>{
      if(quay)trigger.current=e.currentTarget;
      pick(id,'click');
      if(quay&&!e.detail&&id!==casinoId)focusPostcard();
    }}>
     <i style={{background:['#208876','#208876','#208876','#dc673d','#dc673d','#dc673d','#9761be','#e9a542','#dc673d'][i]}}/>{quay?venues.find(v=>v[0]===id)?.[1]??name:name}{id===galleryId&&<b>{galleryFloors.length} 層</b>}{id===casinoId&&<b>{casinoGames.length} 款</b>}{id==='variety'&&<b>{varietyGames.length} 款</b>}
    </button>)}
   </div>
   {quay&&<QuayTour stop={stop} onFocus={id=>{clear();setStop(id);setTour('off');const el=layer.current?.querySelector<HTMLElement>('[data-lot="'+id+'"]');if(el)cam.current?.focus(Number(el.dataset.x),Number(el.dataset.z),3.4)}}/>}
   {enhanced?<button className={css.brand} aria-label="關於 YUSUKE" aria-haspopup="dialog" onClick={e=>showGuide(e.currentTarget,'profile')}>
     <strong>Y.</strong>
     <span className={css.identity}>YUSUKE<small>遊戲開發・AI 工具・互動美術</small></span>
     <span className={css.drop} aria-hidden="true">⌄</span>
   </button>:<div className={css.brand}><strong>Y.</strong> YUSUKE<span> / PORTFOLIO</span></div>}
   <nav className={css.districts} aria-label="街區定位">
    {quay&&<button className={css.indexButton} aria-haspopup="dialog" title={directoryTitle} onClick={e=>showGuide(e.currentTarget,'all')}>
      <LayoutGrid aria-hidden="true"/>
      <span className={css.indexTitle}>{directoryTitle}</span>
      <span className={css.compactTitle}>{enhanced?'索引':'全區'}</span>
    </button>}
    {(quay?quayDistricts:refined?refinedDistricts:districts).map(([name,x,z])=>
     <button key={name} className={quay&&name==='全區'?css.overview:undefined} onClick={()=>locate(name,x,z)}>{name}</button>)}
   </nav>
   <div className={css.tools}>
    {quay&&<button data-sound="" aria-pressed={audible} aria-label={audioLabel} title={audioLabel} onClick={toggle}>
      {pending?<LoaderCircle className={css.loadingAudio}/>:audible?<Volume2/>:<VolumeX/>}
    </button>}
    <button aria-label="搜尋作品" aria-haspopup={quay?'dialog':undefined} onClick={e=>{
      if(quay){trigger.current=e.currentTarget;e.currentTarget.focus({preventScroll:true})}
      open('find')
    }}><Search/></button><button aria-label="版型選單" onClick={()=>open('menu')}><Menu/></button>
   </div>
   {error&&<div role="status" className={css.audioError}>{error}</div>}
   <div className={css.controls}>
    <button title="拉近" onClick={()=>cam.current?.zoom(1.28)}><Plus/></button>
    <button title="拉遠" onClick={()=>cam.current?.zoom(1/1.28)}><Minus/></button>
    <button title="向左旋轉" onClick={()=>cam.current?.rotate(-1)}><RotateCcw/></button>
    <button title="向右旋轉" onClick={()=>cam.current?.rotate(1)}><RotateCw/></button>
    <button title="俯瞰切換" onClick={()=>cam.current?.aerial()}><Map/></button>
    <button title="回到中央" onClick={()=>{setStop('');cam.current?.home()}}><LocateFixed/></button>
   </div>
   {!(quay&&choice&&tour!=='off')&&<button className={css.tour} onClick={toggleTour}>{tour==='running'?<Pause/>:<Play/>}{tour==='running'?'暫停導覽':tour==='paused'?'繼續導覽':'自動導覽'}</button>}
   {status&&<div role="status" className={css.message}>{status} <LayoutLink href="/explore/park">河畔公園</LayoutLink></div>}
   {panel==='games'&&<nav className={enhanced?css.arcade:css.games} aria-label="遊戲捷徑"
     data-left={enhanced||undefined} onPointerEnter={cancelHover}>
    {enhanced&&<>
      <header>
        <strong>河畔娛樂城</strong><span>{casinoGames.length} 款</span>
        <button onClick={enterHall}>遊戲大廳 <ArrowUpRight size={16}/></button>
        <button aria-label="收起捷徑" onClick={closePreview}><X/></button>
      </header>
      <div className={css.highlight}>
        <Preview active covered={directory} id="casino">
          <div className={css.poster}>
            <Image src={casinoGames[0].image} alt="河畔娛樂城精華，復古水果盤、骨牌對戰、墨西哥賓果和天空衝刺" fill sizes="390px"/>
          </div>
        </Preview>
      </div>
    </>}
    {casinoGames.map(g=><a key={g.id} href={'/open/'+g.id} target="_blank" rel="noopener noreferrer" title={g.casino.name}>
      <Image src={shortcutIcon(g)} alt={g.casino.name} width={48} height={48}/></a>)}
    {!enhanced&&<><button onClick={enterHall}>遊戲大廳 ↗</button><button aria-label="收起捷徑" onClick={closePreview}><X/></button></>}
   </nav>}
   {panel==='hall'&&<CasinoHall onExit={exitHall}/>}
   {discovery.hint&&<div className={css.exploreTip} role="status">左右拖曳探索街區</div>}
   {enhanced&&directory&&<Guide section={section} current={choice||stop} seen={discovery.seen}
      onSelect={(id,individual)=>{visit(id,individual);focusPostcard()}}
      onClose={()=>setDirectory(false)} onHome={()=>locate('全區',0,0)}/>}
   {quay&&!enhanced&&directory&&<QuayDirectory current={site||stop} onSelect={id=>{visit(id);focusPostcard()}}
     onClose={()=>setDirectory(false)} onHome={()=>locate('全區',0,0)}/>}
   {quay&&panel==='find'?<QuaySearch enhanced={enhanced} onClose={clear} onSelect={id=>{visit(id,true);focusPostcard()}}/>:
    quay&&choice?<QuayPostcard enhanced={enhanced} covered={directory} site={site} project={project} left={cardLeft} close={closePreview} hold={hold}
     visit={visit} tour={tour} toggleTour={toggleTour}
     changeFloor={id=>{if(choice!==id)play('flip');select(id);pin(true);if(tour==='running')setTour('paused')}} openHall={enterHall}/>:
    (choice||panel==='find'||panel==='menu')&&<aside data-left={['visual-novel','hex-grid','variety'].includes(choice)} className={css.card} onPointerEnter={()=>pin(true)}>
    <button className={css.close} aria-label="關閉" onClick={clear}><X/></button>
    {panel==='find'?<><input aria-label="搜尋" autoFocus value={q} placeholder="搜尋作品名稱或技術" onChange={e=>query(e.target.value)}/>
     {studioKeywords.includes(q.trim().toLowerCase())&&<button className={css.row} onClick={()=>{setPanel('');pin(true);preview('variety',true);focusLot('variety')}}>綜藝攝影棚・明日之星</button>}
     {index.filter(item=>item.keywords.includes(q.trim().toLowerCase())).map(({project:p})=><button className={css.row} key={p.id} onClick={()=>{setPanel('');pin(true);preview(p.id,true);focusLot(p.id)}}>{p.title}</button>)}</>:panel==='menu'?<>
     <h2>切換版型</h2>
     {quay&&(enhanced?<a href="/explore/quay">河岸九館・原版</a>:<LayoutLink href="/">河岸九館・新版</LayoutLink>)}
     <Link href="/projects/borrowed-dawn">借來的明天・開發手記</Link>
     <Link href="/variety">綜藝攝影棚・週末綜藝</Link>
     {!quay&&<><LayoutLink href="/">河岸九館・首頁</LayoutLink>{refined&&<Link href="/explore/garden">立體街區・原型版</Link>}<Link href="/explore/central">中央公園・插畫版</Link></>}
     <LayoutLink href="/explore/park">河畔公園</LayoutLink>
     <LayoutLink href="/explore">HD-2D 城市探索</LayoutLink>
     <LayoutLink href="/classic">原版作品街區與其他版型</LayoutLink>
     <a href={creator.github} target="_blank" rel="noopener noreferrer">YUSUKE 的 GitHub <ArrowUpRight/></a>
    </>:choice==='variety'?<><h2>綜藝攝影棚</h2><p>《明日之星》週末綜藝</p><Link href="/variety">挑選節目・{varietyGames.length} 款試玩</Link></>:project&&<>
      <Image className={css.shot} src={project.image} alt={project.imageAlt} width={320} height={175}/>
      {site===galleryId&&<div className={css.floors}>{galleryFloors.map((f,i)=><button key={f.id} aria-pressed={choice===f.id} onClick={()=>{select(f.id);pin(true)}}>{i+1}F {f.name}</button>)}</div>}
      <h2>{project.title}</h2><p>{project.description}</p>
      <div className={css.actions}>{project.casino&&<button onClick={enterHall}>全部遊戲</button>}{project.caseStudy&&<Link href={project.caseStudy}>專案介紹</Link>}<a href={'/open/'+project.id} target="_blank" rel="noopener noreferrer">{projectAction(project)} <ArrowUpRight/></a></div>
    </>}
   </aside>}
 </main>
}
