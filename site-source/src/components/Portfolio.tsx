import {useEffect, useRef, useState} from 'react';
import {ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Play} from 'lucide-react';
import {clients, films} from '../data/portfolio.ts';
import type {PlayFilm} from './FilmPlayer.tsx';
import {enableClientDrag} from './clientDrag.ts';

function durationLabel(time:string) {
  const [minutes,seconds]=time.split(':').map(Number);
  return [minutes && minutes+' dakika', seconds && seconds+' saniye'].filter(Boolean).join(' ');
}

function ClientLogos() {
  const list=useRef<HTMLUListElement>(null);
  useEffect(()=>{
    const row=list.current;
    if(!row || !('IntersectionObserver' in window))return;
    row.style.setProperty('--brand-count', String(clients.length));
    row.querySelectorAll('li').forEach((item,i)=>item.style.setProperty('--phase', String(i+1-clients.length)));
    row.classList.add('motion-ready');
    const disableDrag=enableClientDrag(row);
    // Moving links keep their original DOM order. Highlight the one in the
    // middle on touchscreens without measuring the animation on every frame.
    const visible=new IntersectionObserver(([entry])=>{
      row.classList.toggle('in-view',entry.isIntersecting);
    });
    visible.observe(row);
    const center=new IntersectionObserver(entries=>{
      for(const entry of entries)entry.target.classList.toggle('in-center',entry.isIntersecting);
    },{root:row,rootMargin:'0px -48% 0px -48%'});
    const touch=matchMedia('(hover:none), (pointer:coarse)');
    const sync=()=>{
      center.disconnect();
      for(const link of row.querySelectorAll('a')){
        link.classList.remove('in-center');
        if(touch.matches)center.observe(link);
      }
    };
    sync();
    touch.addEventListener('change',sync);
    return ()=>{
      touch.removeEventListener('change',sync);
      row.classList.remove('motion-ready');
      disableDrag();
      visible.disconnect();
      center.disconnect();
    };
  },[]);

  return <ul className="client-list" ref={list}>
    {clients.map(client=><li key={client.handle}>
      <a className={'client-profile mark-'+client.style} draggable={false} href={'https://www.instagram.com/'+client.handle+'/'}
        target="_blank" rel="noopener noreferrer" aria-label={client.name+' Instagram profili (yeni sekme)'}>
        <img src={'/images/clients/'+client.logo} draggable={false} alt={client.name} loading="lazy" decoding="async"/>
      </a>
    </li>)}
  </ul>
}

// Keep legacy film links working while giving the studio one shared screen.
const excerpts=films;
const count=String(excerpts.length).padStart(2,'0');

export default function StudioStory({onPlay}:{onPlay:PlayFilm}) {
  const [current,setCurrent]=useState(0);
  const section=useRef<HTMLElement>(null);
  const shift=(offset:number)=>setCurrent(i=>(i+offset+excerpts.length)%excerpts.length);

  useEffect(()=>{
    const target=section.current;
    if(!target || !('IntersectionObserver' in window))return;
    const root=document.documentElement;
    const observer=new IntersectionObserver(([entry])=>{
      root.classList.toggle('viewing-films',entry.isIntersecting);
    });
    observer.observe(target);
    return ()=>{observer.disconnect();root.classList.remove('viewing-films')};
  },[]);

  return <section className="section showcase" ref={section} id="portfolio" aria-labelledby="showcase-title">
    <div className="studio-story">
      <div className="showcase-intro">
        <p className="eyebrow">01 / YAKLAŞIMIMIZ</p>
        <h2 id="showcase-title">Her film bir<br/><span>ayrıntıyla başlar.</span></h2>
        <p className="story-copy">Bir bilim insanını kendi laboratuvarında, bir müzisyeni udunun başında dinliyoruz. Markanızı anlatacak ilk kareyi de sizi ve işinizi tanıyarak buluyoruz.</p>
        <a className="work-link" href="#contact">Projenizi konuşalım <ArrowUpRight size={17} aria-hidden="true"/></a>
      </div>
      <div id="belgeseller" className="film-strip" role="region" aria-label="Belgesel kesitleri">
        <div className="film-screen" id="film-screen" aria-live="polite" aria-atomic="true">
          {excerpts.map((work,index)=><a className="film-frame" key={work.slug} data-film={work.slug}
            hidden={index!==current} href={work.url}
            aria-label={work.title+' — Belgeselden kesit izle, '+durationLabel(work.time)}
            aria-haspopup="dialog" aria-controls="film-player" onClick={e=>onPlay(e,work)}>
            <span className="film-poster">
              <img src={work.poster} alt="" srcSet={work.smallPoster+' 640w, '+work.poster+' '+work.posterWidth+'w'}
                sizes="(max-width:760px) 88vw, 49vw" width={work.posterWidth} height={work.posterWidth*9/16}
                loading="lazy" decoding="async"/>
            </span>
            <span className="film-play" aria-hidden="true"><Play size={18} fill="currentColor"/></span>
            <span className="film-info">
              <strong>{work.title}</strong>
              <span className="film-meta">Kesiti izle <i/> {work.time}</span>
            </span>
          </a>)}
        </div>
        <div className="film-controls">
          <span>Belgesel kesitleri</span>
          <span className="excerpts-count" aria-hidden="true"><b>{String(current+1).padStart(2,'0')}</b> / {count}</span>
          <button type="button" aria-label="Önceki belgesel" aria-controls="film-screen" onClick={()=>shift(-1)}><ArrowLeft size={19}/></button>
          <button type="button" aria-label="Sonraki belgesel" aria-controls="film-screen" onClick={()=>shift(1)}><ArrowRight size={19}/></button>
        </div>
      </div>
    </div>
    <div id="referanslar" className="client-strip" role="region" aria-labelledby="clients-title">
      <h3 className="eyebrow" id="clients-title">Referanslarımız</h3>
      <ClientLogos/>
    </div>
    <div className="film-footer"><a href="#services" className="text-link">Hizmetlerimizi inceleyin <ArrowDown size={17}/></a></div>
  </section>
}
