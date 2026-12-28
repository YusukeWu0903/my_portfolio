'use client';

import { useLayoutEffect, useRef } from 'react';
import Image from 'next/image';
import { LocateFixed, Map, X } from 'lucide-react';
import { projects } from '../../data/projects';
import { varietyGames } from '../../data/variety';
import { casinoGames, galleryFloors } from '../park/lots';
import { venues } from './venues';
import styles from './directory.module.css';

type Props = {
  current: string;
  onSelect: (id: string) => void;
  onHome: () => void;
  onClose: () => void;
};

export default function QuayDirectory({ current, onSelect, onHome, onClose }: Props) {
  const modal = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = modal.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return <dialog ref={modal} aria-labelledby="quay-directory-title" className={styles.sheet}
    onCancel={onClose} onKeyDown={e => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    }}
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className={styles.paper}>
      <header>
        <h2 id="quay-directory-title"><Map aria-hidden="true"/>{new Intl.NumberFormat("zh-TW-u-nu-hanidec").format(venues.length)}館索引</h2>
        <button type="button" onClick={onHome}><LocateFixed aria-hidden="true"/>回到中央</button>
        <button type="button" aria-label="關閉索引" onClick={onClose}><X/></button>
      </header>
      <ol className={styles.grid}>
        {venues.map(([id, name, , kind], i) => {
          const image = id === 'variety' ? varietyGames[0]?.image : projects.find(p => p.id === id)?.image;
          const count = kind === 'casino' ? casinoGames.length + ' 款'
            : kind === 'gallery' ? galleryFloors.length + ' 層'
            : id === 'variety' ? varietyGames.length + ' 款' : '';
          return <li key={id} data-kind={kind}>
            <button type="button" aria-current={current === id ? 'location' : undefined}
              onClick={() => onSelect(id)}>
              <span className={styles.photo}>
                {image && <Image alt="" src={image} fill sizes="(max-width: 500px) 45vw, 220px"/>}
                {count && <small>{count}</small>}
              </span>
              <span className={styles.label}>
                <b aria-hidden="true">{String(i + 1).padStart(2, '0')}</b>{name}
              </span>
            </button>
          </li>;
        })}
      </ol>
    </div>
  </dialog>;
}
