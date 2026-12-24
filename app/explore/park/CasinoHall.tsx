import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, Crown, X } from 'lucide-react';
import { casinoGames, casinoName } from './lots';
import styles from './casino.module.css';

export default function CasinoHall({ onExit }: { onExit: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return <dialog ref={ref} className={styles.hall} aria-labelledby="hall-heading"
    onCancel={event => { event.preventDefault(); onExit(); }}>
    <div className={styles.shell}>
      <header>
        <span className={styles.wordmark}><Crown size={20}/> RIVERSIDE</span>
        <button type="button" onClick={onExit}><X size={18}/> 回公園</button>
      </header>
      <div className={styles.heading}>
        <h1 id="hall-heading">{casinoName}</h1>
        <p>{casinoGames.length} 款遊戲　·　僅供試玩，使用虛擬點數</p>
      </div>
      <div className={styles.grid} data-compact={casinoGames.length > 4} data-medium={casinoGames.length===5 || casinoGames.length===6}>
        {casinoGames.map(game => <article key={game.id}>
          <a href={'/open/'+game.id} target="_blank" rel="noopener noreferrer" aria-label={'試玩'+game.casino.name}>
            <div className={styles.shot}>
              <Image src={game.image} fill sizes="(max-width: 760px) 46vw, 510px" alt={game.imageAlt} />
            </div>
            <div className={styles.caption}>
              <div><h2>{game.casino.name}</h2><p>{game.casino.tagline}</p></div>
              <span>試玩<ArrowUpRight size={17}/></span>
            </div>
          </a>
          {game.caseStudy && <Link className={styles.story} href={game.caseStudy}>專案介紹</Link>}
        </article>)}
      </div>
    </div>
  </dialog>;
}
