import {useEffect, useRef, useState, type MouseEvent} from 'react';
import {ArrowUpRight, X} from 'lucide-react';
import type {Film} from '../data/portfolio.ts';
import type {showreel} from '../data/showreel.ts';

export type Screening = {
  film: Film | NonNullable<typeof showreel>;
  trigger: HTMLAnchorElement;
};

export type PlayFilm = (event:MouseEvent<HTMLAnchorElement>, film:Screening['film'])=>void;

function durationLabel(time:string) {
  const [minutes,seconds]=time.split(':').map(Number);
  return [minutes && minutes+' dakika', seconds && seconds+' saniye'].filter(Boolean).join(' ');
}

type Props = {
  screening: Screening | null;
  onClose: ()=>void;
  onPick: (service:string)=>void;
};

export default function FilmPlayer({screening,onClose,onPick}:Props) {
  const player=useRef<HTMLDialogElement>(null);
  const video=useRef<HTMLVideoElement>(null);
  const [failed,setFailed]=useState(false);
  const film=screening?.film;
  const doc=film && 'fullUrl' in film ? film : null;
  const title=doc?.title ?? 'Gamma Productions Showreel';

  function close(){
    video.current?.pause();
    player.current?.close();
    setFailed(false);
    onClose();
  }

  useEffect(()=>{
    const dialog=player.current;
    if(!screening || !dialog)return;
    const previous=document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow='hidden';
    const dismissOnHidden=()=>{if(document.hidden)video.current?.pause()};
    document.addEventListener('visibilitychange',dismissOnHidden);
    return ()=>{
      document.removeEventListener('visibilitychange',dismissOnHidden);
      document.body.style.overflow=previous;
      if(dialog.open)dialog.close();
      screening.trigger.focus({preventScroll:true});
    };
  },[screening]);

  return <dialog className="film-player" id="film-player" ref={player}
    aria-labelledby={film?'film-title':undefined} aria-describedby={film?'film-description':undefined}
    onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===player.current)close()}}>
    {film && <div className={'film-box'+(doc?.recordings?' with-recordings':'')}>
      <div className="film-bar">
        <h3 id="film-title">{title}</h3>
        {doc && <span>16:9 · {doc.time}</span>}
        <button type="button" className="process-close" aria-label="Filmi kapat" autoFocus onClick={close}><X size={20}/></button>
      </div>
      {failed ?
        <div className="film-error" role="alert">Film yüklenemedi. <button type="button" className="text-link" onClick={()=>setFailed(false)}>Tekrar deneyin</button></div> :
        <video ref={video} src={film.url} autoPlay playsInline controls poster={screening.trigger.querySelector('img')?.currentSrc || film.poster}
          width="1280" height="720" onError={()=>setFailed(true)} aria-label={title+(doc?' — Belgeselden kesit':'')}>
          {film.captions && <track kind="captions" src={film.captions} srcLang="tr" label="Türkçe"/>}
        </video>}
      <div className="film-details">
        <div>
          <p id="film-description">{doc?.description ?? 'Gamma Productions · Elazığ merkezli film ve video prodüksiyon stüdyosu'}</p>
          {doc && <a className="film-full" href={doc.fullUrl} target="_blank" rel="noopener noreferrer"
            aria-label={'Belgeselin tamamını Google Drive’da yeni sekmede izle, '+durationLabel(doc.fullTime)}
            onClick={()=>video.current?.pause()}>
            Belgeselin tamamını izle <span>{doc.fullTime}</span><ArrowUpRight size={16} aria-hidden="true"/>
          </a>}
          {doc?.recordings && <div className="film-recordings">
            {doc.recordings.map(({label,url,time})=><a key={url} className="film-full" href={url} target="_blank" rel="noopener noreferrer"
              aria-label={label+' — Google Drive’da yeni sekmede izle, '+durationLabel(time)}
              onClick={()=>video.current?.pause()}>
              {label} <span>{time}</span><ArrowUpRight size={14} aria-hidden="true"/>
            </a>)}
          </div>}
        </div>
        <button className="text-link" type="button" onClick={()=>{close();onPick(doc?.service??'')}}>
          {doc?'Benzer bir proje konuşalım':'Projenizi konuşalım'} <ArrowUpRight size={17}/>
        </button>
      </div>
    </div>}
  </dialog>
}
