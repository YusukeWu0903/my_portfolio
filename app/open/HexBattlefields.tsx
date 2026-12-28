import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Download, Swords } from 'lucide-react';
import type { PortfolioProject } from '../data/projects';
import s from './hexBattlefields.module.css';

const hall = '/open/hex-grid';

export default function HexBattlefields({ project, field }: {
  project: PortfolioProject;
  field?: string;
}) {
  const choices = [
    {
      id: 'frontier', name: '邊境集結', mode: '正式版・戰役試玩',
      image: project.image, alt: project.imageAlt, url: project.link,
      intro: '率領艾爾、雷昂與琳恩守住邊境，在草原哨站部署騎兵與弓手。',
      hint: '首關使用預設編隊即可進入 HD-2D 哨站，其他編隊與後續關卡使用 2D 地圖。',
      action: '進入戰役',
    },
    {
      id: 'rain', name: '雨夜商店街', mode: '獨立篇・單場戰鬥',
      image: '/project-previews/hex-rain91.webp', alt: '雨夜街道上，少年沿車頂和鐵皮屋頂連跳至公寓頂樓的路線預覽',
      url: '/hex-rain/index.html',
      intro: '帶領三名獵妖人穿越 91 格街區，借車頂與鐵皮屋頂連跳突襲。',
      hint: 'T 預覽上樓　／　點選落點移動　／　2 選擇技能　／　H 操作說明',
      action: '直接開戰',
    },
  ];
  const active = choices.find(c => c.id === field);
  if (active) return (
    <main className={s.player} data-battle={active.id}>
      <div className={s.bar}>
        <Link prefetch={false} href={hall}><ArrowLeft size={17}/>選擇戰場</Link>
        <h1>{active.name}</h1>
        <p>{active.hint}</p>
        {active.id === 'frontier' && <a href="#windows"><Download size={16}/>Windows</a>}
      </div>
      {active.id === 'rain' && (
        <div className={s.touchHint}>
          <strong>橫放手機，放大戰場</strong>
          <p>點我方頭像，再點青格移動。選擇普攻或技能後，點紅格出招。</p>
        </div>
      )}
      <iframe key={active.id} title={active.name + ' 網頁試玩'} src={active.url}
        allow="autoplay; fullscreen; gamepad" allowFullScreen />
      {active.id === 'frontier' && (
        <footer id="windows">
          <div><h2>Windows 試玩版 · {project.desktopVersion}</h2>
            <p>完整解壓縮後執行 Play_HexTactics.cmd。桌面版與網頁版各自保存進度。</p></div>
          <a href={project.desktopDownload}><Download size={17}/>下載 Windows x64（ZIP）</a>
        </footer>
      )}
    </main>
  );

  return (
    <main className={s.hall}>
      <header>
        <Link href="/" prefetch={false}><ArrowLeft size={17}/>回作品集</Link>
        <span>第 05 館　／　六角戰棋</span>
      </header>
      <div className={s.inner}>
        <div className={s.brand}><Swords size={19}/> HEX GRID</div>
        <h1>選擇戰場</h1>
        <div className={s.grid}>
          {choices.map(choice => (
            <Link key={choice.id} prefetch={false} href={hall + '?field=' + choice.id}
              className={s.card} data-field={choice.id}>
              <Image src={choice.image} alt={choice.alt} width={1672} height={941} unoptimized loading="eager"/>
              <div className={s.copy}>
                <span>{choice.mode}</span>
                <h2>{choice.name}</h2>
                <p>{choice.intro}</p>
                <strong>{choice.action}<ArrowUpRight size={19}/></strong>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
