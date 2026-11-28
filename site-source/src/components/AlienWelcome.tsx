import {useEffect,useState} from 'react';
import {X,MessageCircle} from 'lucide-react';

export default function AlienWelcome({signal}:{signal:number}){
 const [open,setOpen]=useState(false);
 useEffect(()=>{if(!signal)return;setOpen(true);const timer=window.setTimeout(()=>setOpen(false),10000);const close=(event:KeyboardEvent)=>{if(event.key==='Escape')setOpen(false)};window.addEventListener('keydown',close);return()=>{clearTimeout(timer);window.removeEventListener('keydown',close)}},[signal]);
 return <div className="alien-companion" aria-live="polite">{open&&<div className="alien-welcome" key={signal}>
 <button className="alien-close" aria-label="Karşılamayı kapat" onClick={()=>setOpen(false)}><X size={18}/></button>
 <div className="alien-sprite alien-greeting" aria-hidden="true"/>
 <div className="alien-message"><strong>Fikrini duymaya hazırız.</strong><p>Birlikte farklı bir dünya kuralım.</p><a href="https://wa.me/905393231002" target="_blank" rel="noopener noreferrer"><MessageCircle size={17}/>WhatsApp’tan yazın</a></div>
 </div>}</div>
}
