import Image from 'next/image';
import { ArrowLeft, Play, Radio } from 'lucide-react';
import LayoutLink from '../LayoutLink';
import { varietyGames } from '../data/variety';
import styles from './studio.module.css';

export const metadata = {
  title: '綜藝攝影棚｜明日之星・週末綜藝',
  description: '來河岸九館的第六館，挑一款《明日之星》週末綜藝小遊戲，和節目來賓比一場。',
};

// A small riverside skyline, echoing the tower on the studio's map building.
function Station() {
  return <svg className={styles.station} viewBox="0 0 360 128" aria-hidden="true">
    <circle cx="206" cy="73" r="51" fill="#ffd480"/>
    <path fill="#fffdf1" d="M39 62a10 10 0 0 1 11-10 16 16 0 0 1 32-2q14-1 14 12zM264 45q0-8 10-9a14 14 0 0 1 27-2q12-1 13 11z"/>
    <path fill="#8fc8af" d="M0 110q56-9 77-25t72-1q50 21 94 0t117 19v8z"/>
    <g fill="#faf3d0" stroke="#185045" strokeWidth="3.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M203 107l14-79 15 79zm6-34 18 17h-21l18-17h-14l12-12h-10l9-10" fill="none"/>
      <path d="M199 107h37m-30-52h23m-19-13h15"/>
      <circle cx="217" cy="25" r="5.5" fill="#ed6d46"/>
      <path d="M206 15q-8 10 0 19m-7-26q-14 16 0 34m29-27q8 10 0 19m7-26q14 16 0 34" fill="none"/>
      <path d="M171 107V68h65v39z" fill="#843663"/>
      <path d="M177 69h60m-50 21h48" stroke="#ff99af"/>
      <path d="M201 76h27v8h-27zM199 96h28v11h-28z" fill="#ffe8b1"/>
      <path d="M116 107V67q0-23 39-23t39 23v40z" fill="#ce4779"/>
      <path d="M116 68q39 7 78 0v22q-39 6-78 0z" fill="#78335f"/>
      <path d="M116 64q39 6 78 0m-78 26q39 6 78 0" stroke="#ffc17a"/>
      <path d="M155 52l6 12 13 2-10 9 2 13-11-6-11 6 2-13-10-9 13-2z" fill="#ffe18d" stroke="#5f294e"/>
      <path d="M137 107V95h36v12m-18-12v12" />
      <path d="M243 107V89m27 18V78m-177 29V87" />
      <g fill="#65a77b">
        <circle cx="243" cy="87" r="9"/><circle cx="270" cy="80" r="14"/><circle cx="93" cy="88" r="10"/>
      </g>
      <path fill="none" d="M46 108h268m-218 8h51m10 0h17m22 6h49m13-6h22"/>
    </g>
  </svg>;
}

export default function VarietyStudio() {
  return <main className={styles.studio}>
    <div className={styles.sheet}>
      <header className={styles.head}>
        <div>
          <p><Radio size={19} aria-hidden="true"/> 第六館 <span>明日之星・週末綜藝</span></p>
          <h1>綜藝攝影棚</h1>
        </div>
        <Station/>
        <LayoutLink href="/" className={styles.back}><ArrowLeft size={17} aria-hidden="true"/>回河岸九館</LayoutLink>
      </header>
      <ul className={styles.games} aria-label="選擇節目">
        {varietyGames.map(game => <li key={game.id}>
          <a href={game.href} aria-label={'試玩' + game.title}>
            <Image className={styles.shot} src={game.image} width={640} height={360} alt="" unoptimized/>
            <div className={styles.details}>
              <h2>{game.title}</h2>
              <p>{game.pitch}</p>
              <span><Play aria-hidden="true" fill="currentColor" size={13}/>試玩</span>
            </div>
          </a>
        </li>)}
      </ul>
    </div>
  </main>;
}
