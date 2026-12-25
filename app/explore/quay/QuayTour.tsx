'use client';
import {useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import styles from './quay.module.css';

import {venues as tour} from './venues';

export default function QuayTour({onFocus}:{onFocus:(id:string)=>void}){
 const [last,setLast]=useState(-1);
 function step(direction:number){
   const i=((last<0&&direction<0?0:last)+direction+tour.length)%tour.length;
   setLast(i);onFocus(tour[i][0]);
 }
 return <nav className={styles.tour} aria-label="逐館近看">
   <button aria-label="上一棟" onClick={()=>step(-1)}><ChevronLeft/></button>
   <button onClick={()=>step(last<0?1:0)} aria-live="polite">{last<0?'逐館近看':<><small>{last+1} / {tour.length}</small>{tour[last][1]}</>}</button>
   <button aria-label="下一棟" onClick={()=>step(1)}><ChevronRight/></button>
 </nav>
}
