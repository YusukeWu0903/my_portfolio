'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronRight, Clapperboard, Search, X } from 'lucide-react';
import { discover, searchQuay } from './search';
import styles from './search.module.css';

type Props = {
  enhanced?: boolean;
  onSelect: (id: string) => void;
  onClose: () => void;
};

export default function QuaySearch({ enhanced=false, onSelect, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const results = enhanced ? discover(query) : searchQuay(query);

  useLayoutEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    field.current?.focus({ preventScroll: true });
    // The on-screen keyboard can shrink the visual viewport without resizing the page.
    const viewport = window.visualViewport;
    function fit() {
      if (!viewport) return;
      panel.style.setProperty('--visible-height', viewport.height + 'px');
      panel.style.setProperty('--visible-top', viewport.offsetTop + 'px');
    }
    fit();
    viewport?.addEventListener('resize', fit);
    viewport?.addEventListener('scroll', fit);
    return () => {
      viewport?.removeEventListener('resize', fit);
      viewport?.removeEventListener('scroll', fit);
      panel.close();
    };
  }, []);

  function update(value: string) {
    setQuery(value);
    if (list.current) list.current.scrollTop = 0;
  }

  return <dialog ref={dialog} aria-label="搜尋作品" className={styles.dialog}
    onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    onCancel={onClose}
    onKeyDown={event => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      if (event.nativeEvent.isComposing) return;
      event.preventDefault();
      onClose();
    }}>
    <div className={styles.sheet}>
      <header className={styles.header}>
        <h2>搜尋作品</h2>
        <span role="status">{results.length} 筆</span>
        <button type="button" aria-label="關閉搜尋" onClick={onClose}><X aria-hidden/></button>
      </header>
      <div className={styles.field}>
        <Search aria-hidden/>
        <input ref={field} aria-label="搜尋" type="search" autoComplete="off" spellCheck={false}
          placeholder={enhanced?'搜尋作品、用途或技術':'作品、館名或技術'} value={query} onChange={e => update(e.target.value)}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === 'ArrowDown' && results.length) {
              event.preventDefault();
              list.current?.querySelector('button')?.focus();
            }
            if (event.key === 'Enter' && results.length === 1) {
              // Closing the dialog returns focus to the search trigger before keyup.
              event.preventDefault();
              onSelect(results[0].id);
            }
          }}/>
        {query && <button type="button" aria-label="清除搜尋" onClick={() => {
          update('');
          field.current?.focus({ preventScroll: true });
        }}>清除</button>}
      </div>
      {enhanced&&!query.trim()&&<div className={styles.suggestions} aria-label="熱門搜尋" role="group">
        {['代表作','股票','小遊戲','動態立繪','HD-2D','音效'].map(word=>
          <button type="button" key={word} onClick={()=>{update(word);field.current?.focus({preventScroll:true})}}>{word}</button>
        )}
      </div>}
      {results.length ? (
        <ul className={styles.results} ref={list} aria-label="搜尋結果" onKeyDown={event => {
          if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return;
          event.preventDefault();
          const row = (event.target as HTMLElement).closest('li');
          const up = event.key === 'ArrowUp';
          const next = up ? row?.previousElementSibling : row?.nextElementSibling;
          if (next) next.querySelector('button')?.focus();
          else if (up) field.current?.focus();
        }}>
          {results.map(item => <li key={item.id}>
            <button type="button" data-category={item.kind} onClick={() => onSelect(item.id)}>
              {item.icon ? <Image src={item.icon} unoptimized width={36} height={36} alt=""/>
                : <span className={styles.icon}><Clapperboard aria-hidden/></span>}
              <span>{item.title}<small>{item.subtitle}</small></span>
              <ChevronRight aria-hidden/>
            </button>
          </li>)}
        </ul>
      ) : (
        <div className={styles.empty}>
          <strong>找不到符合的作品</strong>
          <p>試試「六角戰棋」、「2F」或「HD-2D」。</p>
        </div>
      )}
    </div>
  </dialog>;
}
