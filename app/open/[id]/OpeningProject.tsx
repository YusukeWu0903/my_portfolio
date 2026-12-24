'use client';

import Image from 'next/image';
import { useEffect } from 'react';
import styles from './opening.module.css';

type Props = {
  title: string;
  destination: string;
  icon: string;
  casino: boolean;
};

export default function OpeningProject({ title, destination, icon, casino }: Props) {
  useEffect(() => {
    // Keep the transition visible only while the next document is loading.
    const timer = window.setTimeout(() => window.location.replace(destination), 350);
    return () => window.clearTimeout(timer);
  }, [destination]);

  return (
    <main className={styles.screen}>
      <section className={styles.content}>
        <div className={styles.emblem} aria-hidden="true">
          <Image src={icon} alt="" width={88} height={88} unoptimized preload />
        </div>
        <p className={styles.brand}>{casino ? 'RIVERSIDE' : 'YUSUKE'}</p>
        <h1>{title}</h1>
        <div className={styles.track} role="progressbar" aria-label={'正在載入' + title} />
        <p role="status" className={styles.status}>{casino ? '正在進入遊戲' : '正在開啟作品'}<span aria-hidden="true">…</span></p>
        <a className={styles.fallback} href={destination}>直接開啟 ↗</a>
        <noscript><a href={destination}>直接開啟 ↗</a></noscript>
      </section>
    </main>
  );
}
