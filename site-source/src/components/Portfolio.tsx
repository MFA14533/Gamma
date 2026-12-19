import {useEffect, useRef, useState} from 'react';
import {ArrowDown, ArrowUpRight, Play, X} from 'lucide-react';
import {films} from '../data/portfolio.ts';

type Film = typeof films[number];

function durationLabel(time:string) {
  const [minutes,seconds]=time.split(':').map(Number);
  return [minutes && minutes+' dakika', seconds && seconds+' saniye'].filter(Boolean).join(' ');
}

export default function Portfolio({onPick}: {onPick:(service:string)=>void}) {
  const [film,setFilm] = useState<Film|null>(null);
  const [failed,setFailed] = useState(false);
  const player = useRef<HTMLDialogElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement|null>(null);
  const video = useRef<HTMLVideoElement>(null);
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
    const observer=new IntersectionObserver(([entry])=>{
      root.classList.toggle('viewing-films',entry.isIntersecting);
      if(played || entry.intersectionRatio<.08)return;
      played=true;
      if(entry.boundingClientRect.top < 0 || matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion==='off')return;
      target.classList.add('revealed');
    },{threshold:[0,.08]});
    observer.observe(target);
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
        <h2 id="showcase-title">Stüdyo <span>seçkisi.</span></h2>
      </div>
      <div className="showcase-intro">
        <p>Bir kısa film, bir ürün videosu ve bir bilim insanının hikâyesi.</p>
        <a className="work-link" href="https://www.instagram.com/gamma_productions03/" target="_blank" rel="noopener noreferrer">
          Instagram’da diğer işlerimiz <ArrowUpRight size={17}/>
        </a>
      </div>
    </div>
    <div className="film-strip" ref={grid}>
      {films.map(work=><button type="button" className={'film-frame '+(work.height>work.width?'vertical':'wide')} key={work.title}
        aria-label={work.title+' — '+work.type+' izle, '+work.format+' format, '+durationLabel(work.time)} aria-haspopup="dialog" aria-controls="film-player"
        onClick={e=>{trigger.current=e.currentTarget;setFailed(false);setFilm(work)}}>
        <span className="film-poster">
          <img src={work.poster} alt="" width={work.width} height={work.height} loading="lazy" decoding="async"/>
        </span>
        <span className="film-play" aria-hidden="true"><Play size={18} fill="currentColor"/></span>
        <span className="film-info">
          <strong>{work.title}</strong>
          <span className="film-meta">{work.type} <i/> {work.time}</span>
          <span className="film-note">{work.description}</span>
        </span>
      </button>)}
    </div>
    <div className="film-footer"><a href="#services" className="text-link">Hizmetlerimizi inceleyin <ArrowDown size={17}/></a></div>
    <dialog className="film-player" id="film-player" ref={player} aria-labelledby="film-title" aria-describedby="film-description"
      onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===player.current)close()}}>
      {film && <div className={'film-box '+(film.height>film.width?'vertical':'wide')+('fullUrl' in film?' with-full-film':'')}>
        <div className="film-bar"><h3 id="film-title">{film.title}</h3><span>{film.size} · {film.time}</span>
          <button type="button" className="process-close" aria-label="Filmi kapat" autoFocus onClick={close}><X size={20}/></button>
        </div>
        {failed ? <div className="film-error">Video burada oynatılamadı. <a href={film.url} target="_blank" rel="noopener noreferrer">Filmi ayrı sekmede açın ↗</a></div> :
          <video ref={video} src={film.url} autoPlay playsInline controls poster={film.poster}
            width={film.width} height={film.height} onError={()=>setFailed(true)} aria-label={film.title+' — '+film.type}>
            {'captions' in film && <track kind="captions" src={film.captions} srcLang="tr" label="Türkçe"/>}
          </video>}
        <div className="film-details">
          <div>
            <p id="film-description">{film.description}</p>
            {'fullUrl' in film && <a className="film-full" href={film.fullUrl} target="_blank" rel="noopener noreferrer"
              aria-label={'Belgeselin tamamını Google Drive’da yeni sekmede izle, '+durationLabel(film.fullTime)}
              onClick={()=>video.current?.pause()}>
              Belgeselin tamamını izle <span>{film.fullTime}</span><ArrowUpRight size={16} aria-hidden="true"/>
            </a>}
          </div>
          <button className="text-link" type="button" onClick={()=>{close();onPick(film.service)}}>Benzer bir proje konuşalım <ArrowUpRight size={17}/></button>
        </div>
      </div>}
    </dialog>
  </section>
}
