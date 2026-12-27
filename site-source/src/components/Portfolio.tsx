import {useEffect, useRef, useState} from 'react';
import {ArrowDown, ArrowUpRight, Play, X} from 'lucide-react';
import {clients, films, type Film} from '../data/portfolio.ts';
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

export default function Portfolio({onPick}: {onPick:(service:string)=>void}) {
  const [film,setFilm] = useState<Film|null>(null);
  const [failed,setFailed] = useState(false);
  const player = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const references = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement|null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const openFilm = (work:Film, button:HTMLButtonElement) => {
    trigger.current=button;
    setFailed(false);
    setFilm(work);
  };
  const close = () => {
    video.current?.pause();
    player.current?.close();
    setFilm(null);
  };

  useEffect(()=>{
    const target=grid.current;
    if(!target || !('IntersectionObserver' in window))return;
    const root=document.documentElement;
    let played=false;
    const visible=new Set<Element>();
    const observer=new IntersectionObserver(entries=>{
      for(const item of entries) {
        if(item.isIntersecting)visible.add(item.target);
        else visible.delete(item.target);
      }
      root.classList.toggle('viewing-films',visible.size>0);
      const entry=entries.find(item=>item.target===target);
      if(!entry)return;
      if(played || entry.intersectionRatio<.08)return;
      played=true;
      if(entry.boundingClientRect.top < 0 || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion==='off')return;
      target.classList.add('revealed');
    },{threshold:[0,.08]});
    observer.observe(target);
    if(references.current)observer.observe(references.current);
    return ()=>{observer.disconnect();root.classList.remove('viewing-films')};
  },[]);

  useEffect(()=>{
    const dialog=player.current;
    if(!film || !dialog)return;
    const previous=document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow='hidden';
    const element=video.current;
    const dismissOnHidden=()=>{if(document.hidden)element?.pause()};
    document.addEventListener('visibilitychange',dismissOnHidden);
    return ()=>{
      document.removeEventListener('visibilitychange',dismissOnHidden);
      document.body.style.overflow=previous;
      if(dialog.open)dialog.close();
      trigger.current?.focus({preventScroll:true});
    };
  },[film]);

  return <section className="section showcase" id="portfolio" aria-labelledby="showcase-title">
    <div className="section-heading">
      <div>
        <p className="eyebrow">01 / ÇALIŞMALARIMIZ</p>
        <h2 id="showcase-title">Belgesel <span>seçkisi.</span></h2>
      </div>
      <div className="showcase-intro">
        <p>Elazığ’dan üç hikâye. Bir bilim insanının yolculuğu, bir ud sanatçısının anıları ve Harput’ta kahve kültürü.</p>
        <a className="work-link" href="https://www.instagram.com/gamma_productions03/" target="_blank" rel="noopener noreferrer">
          Instagram’da diğer işlerimiz <ArrowUpRight size={17}/>
        </a>
      </div>
    </div>
    <div className="film-strip" ref={grid}>
      {films.map(work=><button type="button" className="film-frame" key={work.slug} data-film={work.slug}
        aria-label={work.title+' — Belgeselden kesit izle, '+durationLabel(work.time)} aria-haspopup="dialog" aria-controls="film-player"
        onClick={e=>openFilm(work,e.currentTarget)}>
        <span className="film-poster">
          <img src={work.poster} alt="" srcSet={work.smallPoster+' 640w, '+work.poster+' '+work.posterWidth+'w'}
            sizes="(max-width:760px) 88vw, (max-width:1024px) 430px, 37vw"
            width="1280" height="720" loading="lazy" decoding="async"/>
        </span>
        <span className="film-play" aria-hidden="true"><Play size={18} fill="currentColor"/></span>
        <span className="film-info">
          <strong>{work.title}</strong>
          <span className="film-meta">Belgeselden kesit <i/> {work.time}</span>
        </span>
      </button>)}
    </div>
    <div id="referanslar" className="client-strip" ref={references} role="region" aria-labelledby="clients-title">
      <h3 className="eyebrow" id="clients-title">Referanslarımız</h3>
      <ClientLogos/>
    </div>
    <div className="film-footer"><a href="#services" className="text-link">Hizmetlerimizi inceleyin <ArrowDown size={17}/></a></div>
    <dialog className="film-player" id="film-player" ref={player} aria-labelledby="film-title" aria-describedby="film-description"
      onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===player.current)close()}}>
      {film && <div className={'film-box'+(film.recordings?' with-recordings':'')}>
        <div className="film-bar"><h3 id="film-title">{film.title}</h3><span>16:9 · {film.time}</span>
          <button type="button" className="process-close" aria-label="Filmi kapat" autoFocus onClick={close}><X size={20}/></button>
        </div>
        {failed ? <div className="film-error">Önizleme yüklenemedi. <button type="button" className="text-link" onClick={()=>setFailed(false)}>Tekrar deneyin</button></div> :
          <video ref={video} src={film.url} autoPlay playsInline controls poster={trigger.current?.querySelector('img')?.currentSrc || film.poster}
            width="1280" height="720" onError={()=>setFailed(true)} aria-label={film.title+' — Belgeselden kesit'}>
            {film.captions && <track kind="captions" src={film.captions} srcLang="tr" label="Türkçe"/>}
          </video>}
        <div className="film-details">
          <div>
            <p id="film-description">{film.description}</p>
            <a className="film-full" href={film.fullUrl} target="_blank" rel="noopener noreferrer"
              aria-label={'Belgeselin tamamını Google Drive’da yeni sekmede izle, '+durationLabel(film.fullTime)}
              onClick={()=>video.current?.pause()}>
              Belgeselin tamamını izle <span>{film.fullTime}</span><ArrowUpRight size={16} aria-hidden="true"/>
            </a>
            {film.recordings && <div className="film-recordings">
              {film.recordings.map(({label,url,time})=><a key={url} className="film-full" href={url} target="_blank" rel="noopener noreferrer"
                aria-label={label+' — Google Drive’da yeni sekmede izle, '+durationLabel(time)}
                onClick={()=>video.current?.pause()}>
                {label} <span>{time}</span><ArrowUpRight size={14} aria-hidden="true"/>
              </a>)}
            </div>}
          </div>
          <button className="text-link" type="button" onClick={()=>{close();onPick(film.service)}}>Benzer bir proje konuşalım <ArrowUpRight size={17}/></button>
        </div>
      </div>}
    </dialog>
  </section>
}
