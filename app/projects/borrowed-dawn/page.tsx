import type { Metadata } from 'next';
import Image from 'next/image';
import LayoutLink from '../../LayoutLink';
import { ArrowLeft, ArrowUpRight, ArrowDown, Play, BookOpen, Dice5, Swords, Castle } from 'lucide-react';
import { projects } from '../../data/projects';
import { campaignPath, dawnLog } from '../../data/borrowedDawn';
import Notebook from './Notebook';
import styles from './dawn.module.css';

const project = projects.find(item => item.id === 'borrowed-dawn')!;
const campaign = new URL(campaignPath, project.link).href;
const assets = '/project-previews/borrowed-dawn/';

export const metadata: Metadata = {
  title: '借來的明天 Borrowed Dawn｜遊戲試玩與開發手記 · YUSUKE',
  description: '骰子構築與自動戰鬥。試玩北境長夜五日戰役，讀我怎麼從看不懂第一手骰子，一路引導 AI 重做新手教學、戰場調度與王城成長。',
  icons: { icon: project.icon },
  openGraph: {
    title: '借來的明天｜今天的城，值得拿明天的骰子來守嗎？',
    description: '兩個可玩的版本，七次影響玩法的設計決定。YUSUKE 的原創遊戲開發手記。',
    images: ['https://my-portfolio-omega-beryl-98.vercel.app' + project.image],
  },
};

export default function DawnStory() {
  return <main className={styles.page}>
    <div className={styles.night}>
      <Image src={assets+'keep.webp'} alt="" fill sizes="100vw" preload unoptimized className={styles.sky} />
      <header className={styles.bar}>
        <LayoutLink href="/?venue=borrowed-dawn"><ArrowLeft size={17}/> 回河岸九館</LayoutLink>
        <span>YUSUKE <b> / </b> GAME DESIGN</span>
        <a href="#devlog"><BookOpen size={16}/> 開發手記</a>
      </header>
      <div className={styles.hero}>
        <p className={styles.eyebrow}><i/> 開發中 <span/> 骰子構築 × 自動戰鬥</p>
        <h1>借來的明天<small>BORROWED DAWN</small></h1>
        <p className={styles.pitch}>用六顆骰子召喚守軍，守住失去黎明的王城。<br/>你願意讓明天少一顆骰，換今天多一隊援軍嗎？</p>
        <div className={styles.commands}>
          <a href={project.link} target="_blank" rel="noopener noreferrer" className={styles.play}><Play size={17} fill="currentColor"/> 試玩五天 · 北境長夜</a>
          <a href="#campaigns">比較兩個版本 <ArrowDown size={16}/></a>
        </div>
      </div>
    </div>
    <section id="devlog" className={styles.journal} aria-labelledby="notes-heading">
      <div className={styles.lead}>
        <div><p className={styles.kicker}>DEVELOPMENT LOG　/　{dawnLog.at(-1)!.day.replaceAll('-', '.')}</p>
        <h2 id="notes-heading">我的開發手記</h2></div>
        <p>我負責遊戲設計與試玩。每次卡住、看不懂或覺得無聊，我就把當下的情境交給 AI，從提案裡挑出要改的規則，再回到同一場戰鬥驗證。</p>
      </div>
      <Notebook entries={dawnLog} playUrl={project.link} campaignUrl={campaign}/>
    </section>
    <section id="campaigns" className={styles.versions} aria-labelledby="versions-heading">
      <div className={styles.lead}>
        <div><p className={styles.kicker}>PLAYABLE BUILDS</p><h2 id="versions-heading">選一場遠征</h2></div>
        <p>兩版都能直接用瀏覽器遊玩，進度分開存在這台裝置的瀏覽器。五天版救回的居民與獎勵留在該次遠征，不會轉入十五天的王城。</p>
      </div>
      <div className={styles.builds}>
        <a href={project.link} target="_blank" rel="noopener noreferrer">
          <Image src={assets+'king.webp'} width={1280} height={720} unoptimized alt="食人魔王的紅色天幕與集結的北境守軍"/>
          <div><p><Swords size={16}/> 新版第一章 · 5 天</p><h3>北境長夜 <ArrowUpRight/></h3>
          <span>跟著引導組出第一支軍隊。弩兵已開放，能用同一手骰重試，通關後還能試驗兵種進化。</span></div>
        </a>
        <a href={campaign} target="_blank" rel="noopener noreferrer">
          <Image src={assets+'city.webp'} width={1366} height={768} unoptimized alt="永夜王城累積救援兩千人後的夜景"/>
          <div><p><Castle size={16}/> 早期長戰役 · 15 天</p><h3>永夜王城 <ArrowUpRight/></h3>
          <span>跨越三章，安排倖存者重建王城。下一局能帶上人才與建築加成，戰鬥沿用早期規則。</span></div>
        </a>
      </div>
    </section>
    <footer className={styles.end}><LayoutLink href="/"><ArrowLeft size={16}/> 回作品集</LayoutLink>
      <span><Dice5 size={17}/> YUSUKE　/　2026</span></footer>
  </main>;
}
