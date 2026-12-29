'use client';

import {useEffect, useState} from 'react';
import {venues} from './venues';

const memoryKey = 'quay.visits.v1';
const tipKey = 'quay.pan-hint.v1';

export function useExploration(enabled:boolean, site:string, busy:boolean) {
  const [seen,setSeen]=useState<string[]>([]);
  const [hint,setHint]=useState(false);

  useEffect(()=>{
    if(!enabled)return;
    const id=requestAnimationFrame(()=>{
      try {
        const saved:unknown=JSON.parse(localStorage.getItem(memoryKey)??'[]');
        if(Array.isArray(saved))setSeen(venues.map(v=>v[0]).filter(key=>saved.includes(key)));
      }catch{/* Keep an in-memory list if local storage is unavailable. */}
    });
    return ()=>cancelAnimationFrame(id);
  },[enabled]);

  useEffect(()=>{
    if(!enabled || !site || seen.includes(site)) return;
    // A fast pointer crossing shouldn't count as exploring a venue.
    const id=setTimeout(()=>{
      const next=[...seen,site];
      setSeen(next);
      try{localStorage.setItem(memoryKey,JSON.stringify(next))}catch{}
    },850);
    return ()=>clearTimeout(id);
  },[enabled,site,seen]);

  useEffect(()=>{
    if(!enabled||busy||!matchMedia('(max-width:719px) and (min-height:501px)').matches)return;
    try{if(localStorage.getItem(tipKey))return}catch{}
    const id=setTimeout(()=>{
      setHint(true);
      try{localStorage.setItem(tipKey,'1')}catch{}
    },300);
    return ()=>clearTimeout(id);
  },[enabled,busy]);

  useEffect(()=>{
    if(!hint)return;
    const hide=setTimeout(()=>setHint(false),busy?0:4700);
    return ()=>clearTimeout(hide);
  },[hint,busy]);

  return {seen,hint:hint&&!busy,dismissHint:()=>setHint(false)};
}
