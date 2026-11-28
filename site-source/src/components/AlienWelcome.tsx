import {useEffect,useRef,useState} from 'react';

export default function AlienWelcome({signal}:{signal:number}){
 const [intent,setIntent]=useState(false);
 const [clicked,setClicked]=useState(false);
 const [frame,setFrame]=useState(0);
 const current=useRef(0);
 useEffect(()=>{
  let hovered=false,focused=false;
  const relevant=(target:EventTarget|null)=>target instanceof Element&&!!target.closest('a[href="#contact"], #contact form');
  const over=(e:PointerEvent)=>{hovered=relevant(e.target);setIntent(hovered||focused)};
  const focus=(e:FocusEvent)=>{focused=relevant(e.target);setIntent(hovered||focused)};
  const blur=(e:FocusEvent)=>{focused=relevant(e.relatedTarget);setIntent(hovered||focused)};
  const leave=()=>{hovered=false;setIntent(focused)};
  document.addEventListener('pointerover',over);
  document.addEventListener('focusin',focus);
  document.addEventListener('focusout',blur);
  document.documentElement.addEventListener('pointerleave',leave);
  return()=>{document.removeEventListener('pointerover',over);document.removeEventListener('focusin',focus);document.removeEventListener('focusout',blur);document.documentElement.removeEventListener('pointerleave',leave)};
 },[]);
 useEffect(()=>{if(!signal)return;setClicked(true);const timer=window.setTimeout(()=>setClicked(false),3500);return()=>clearTimeout(timer)},[signal]);
 const happy=intent||clicked;
 useEffect(()=>{
  const target=happy?23:0;
  if(current.current===target)return;
  const timer=window.setInterval(()=>{
   current.current+=Math.sign(target-current.current);
   setFrame(current.current);
   if(current.current===target)clearInterval(timer);
  },1000/24);
  return()=>clearInterval(timer);
 },[happy]);
 return <div className={'alien-peek'+(happy?' is-happy':'')} aria-hidden="true"><div className="alien-face" style={{backgroundPosition:`${(frame%6)*20}% ${Math.floor(frame/6)*100/3}%`}}/></div>;
}
