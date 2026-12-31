import CameraImage from './components/CameraImage.tsx';

import { services, nearbyList } from './data/services.ts';
import { buildInquiryUrl, quickQuoteUrl, projectHint } from './data/inquiry.ts';
import TeamProfiles from './components/TeamProfiles.tsx';
import StudioStory from './components/Portfolio.tsx';
import FilmPlayer, {type PlayFilm, type Screening} from './components/FilmPlayer.tsx';
import {showreel as studioFilm} from './data/showreel.ts';
import ProcessGallery from './components/ProcessGallery.tsx';
import DroneFlight from './components/DroneFlight.tsx';
import {useSiteMotion} from './components/ColorLab.tsx';
import Equipment from './components/Equipment.tsx';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowUpRight, ArrowDown, Menu, X, Plus, MessageCircle, Phone, Mail, Instagram, MapPin, Play } from 'lucide-react';


export default function App(){
 const [menu,setMenu]=useState(false),[service,setService]=useState<string>('');
 const showreel=studioFilm;
 const [screening,setScreening]=useState<Screening|null>(null);
 const openFilm:PlayFilm=(event,film)=>{
   if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||!window.HTMLDialogElement)return;
   event.preventDefault();
   setScreening({film,trigger:event.currentTarget});
 };
 const [formState,setFormState]=useState<'loading'|'embedded'|'ready'|'prepared'>('loading');
 const ready=formState==='ready'||formState==='prepared';
 const quickQuote=useRef<HTMLAnchorElement>(null);
 useEffect(()=>{
   setFormState(window.self===window.top?'ready':'embedded');
   const slug=new URLSearchParams(window.location.search).get('hizmet');
   const selected=services.find(item=>item.slug===slug);
   if(selected)setService(selected.title);
 },[]);

 // On direct service links the header, type and sticky scene heights can
 // settle after native fragment navigation. Align once, never during input.
 useEffect(()=>{
   const hash=window.location.hash;
   if(!ready||(hash!=='#project-form'&&hash!=='#contact'))return;
   const nav=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
   if(nav&&nav.type!=='navigate')return;
   const controller=new AbortController();
   const cancel=()=>controller.abort();
   for(const event of ['pointerdown','wheel','touchstart','keydown','hashchange','pagehide']){
     window.addEventListener(event,cancel,{passive:true,signal:controller.signal});
   }
   let frame=0;
   const align=()=>{
     if(controller.signal.aborted)return;
     frame=requestAnimationFrame(()=>{
       if(!controller.signal.aborted&&window.location.hash===hash){
         document.getElementById(hash.slice(1))?.scrollIntoView({behavior:'instant',block:'start'});
       }
       cancel();
     });
   };
   void document.fonts.ready.then(align);
   return ()=>{cancel();cancelAnimationFrame(frame)};
 },[ready]);

 const {off,toggleMotion}=useSiteMotion();
 const motionLabel=off?'Hareketleri aç':'Hareketleri azalt';
 const motionButton=<button className="motion-control" type="button" title={motionLabel} aria-label={motionLabel} aria-pressed={off} onClick={toggleMotion}>{motionLabel} <span aria-hidden="true">{off?'▷':'Ⅱ'}</span></button>;
 const menuButton=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
   if(!menu)return;
   const onKey=(event:KeyboardEvent)=>{
     if(event.key!=='Escape')return;
     setMenu(false);
     menuButton.current?.focus({preventScroll:true});
   };
   const dismiss=(event:Event)=>{
     if(event.target instanceof Element && !event.target.closest('header'))setMenu(false);
   };
   document.addEventListener('keydown',onKey);
   document.addEventListener('pointerdown',dismiss);
   document.addEventListener('focusin',dismiss);
   return()=>{
     document.removeEventListener('keydown',onKey);
     document.removeEventListener('pointerdown',dismiss);
     document.removeEventListener('focusin',dismiss);
   };
 },[menu]);
 const pick=(value:string)=>{
   setService(value);
   setFormState(state=>state==='prepared'?'ready':state);
   requestAnimationFrame(()=>{
     const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='off';
     quickQuote.current?.focus({preventScroll:true});
     document.getElementById('contact')?.scrollIntoView({behavior:reduced?'instant':'smooth'});
   });
 };
 function submit(e:FormEvent<HTMLFormElement>){
   e.preventDefault();
   if(!ready||window.self!==window.top)return;
   const form=e.currentTarget;
   const name=form.elements.namedItem('name') as HTMLInputElement;
   const message=form.elements.namedItem('message') as HTMLTextAreaElement;
   name.setCustomValidity(name.value.trim()?'':'Lütfen adınızı yazın.');
   message.setCustomValidity(message.value.trim().length>=10?'':'Projenizi en az 10 karakterle anlatın.');
   if(!form.reportValidity())return;
   const url=buildInquiryUrl(new FormData(form),service);
   // Rebuild from the fields on retry. Never place personal data in a page link or component state.
   setFormState('prepared');
   if((e.nativeEvent as SubmitEvent).submitter?.id==='retry-inquiry')window.location.assign(url);
   else window.open(url,'_blank','noopener,noreferrer');
 }
 useEffect(()=>{const context=(document as Document&{modelContext?:{registerTool:(tool:unknown,options:unknown)=>Promise<void>|void}}).modelContext;if(!context?.registerTool)return;const abort=new AbortController();Promise.resolve(context.registerTool({name:'prepare_project_inquiry',description:'Select a production service and open the contact form. Does not send a message.',inputSchema:{type:'object',properties:{service:{type:'string',enum:services.map(x=>x.title)}},required:['service'],additionalProperties:false},annotations:{readOnlyHint:false},execute:async(input:{service:string})=>{if(!input||!services.some(x=>x.title===input.service))throw new Error('Geçersiz hizmet');pick(input.service);await new Promise(requestAnimationFrame);return{service:input.service,status:'form_ready',message_sent:false}}},{signal:abort.signal})).catch(()=>{});return()=>abort.abort()},[]);
 return <><div className="reading-progress" aria-hidden="true"/>{motionButton}<a className="skip" href="#main">İçeriğe geç</a><header><a className="brand" href="#home" onClick={()=>setMenu(false)} aria-label="Gamma Productions ana sayfa"><img src="/images/gamma-logo-144.webp" alt="" width="50" height="40"/><span>GAMMA<small>PRODUCTIONS</small></span></a><button ref={menuButton} className="menu-toggle" aria-label="Menüyü aç/kapat" aria-controls="main-navigation" aria-expanded={menu} onClick={()=>setMenu(!menu)}>{menu?<X/>:<Menu/>}</button><nav id="main-navigation" className={menu?'open':''}>{[['portfolio','Yaklaşımımız'],['services','Hizmetler'],['process','Yapım süreci'],['production','Ekipman'],['about','Stüdyo']].map(([id,label])=><a key={id} href={'#'+id} onClick={()=>setMenu(false)}>{label}</a>)}<a className="nav-contact" href="#contact" onClick={()=>setMenu(false)}>Teklif alın <ArrowUpRight size={17}/></a>{motionButton}</nav></header>
 <main id="main" tabIndex={-1}><section id="home" className="hero"><div className="hero-shade"/><div className="hero-equipment" aria-hidden="true"><DroneFlight/><div className="hero-orbit"/><CameraImage hero/><img className="hero-mic" src="/images/rode-ntg4-plus.webp" alt="" decoding="async" fetchPriority="low"/><span className="hero-equipment-caption">BLACKMAGIC CINEMA CAMERA 6K<br/><b>GÖRÜNTÜ. IŞIK. SES.</b></span></div><div className="hero-content"><p className="eyebrow">ELAZIĞ MERKEZLİ VİDEO PRODÜKSİYON STÜDYOSU</p><p className="hero-kicker">GAMMA PRODUCTIONS — FILM & CREATIVE STUDIO</p><h1>GÖRÜNTÜYÜ<br/><em>HİSSET.</em></h1><p className="hero-copy">Elazığ ve çevre illerde reklam filmi, kurumsal tanıtım filmi ve sosyal medya videoları çekiyoruz.</p><div className="hero-actions">
   {showreel ? <a className="button red" href={showreel.url} aria-haspopup="dialog" aria-controls="film-player"
     aria-label="Gamma Productions Showreel’i izle" onClick={e=>openFilm(e,showreel)}>Showreel’i izle <Play size={18} fill="currentColor" aria-hidden="true"/></a> :
     <a className="button red" href="#portfolio">Bizi tanıyın <ArrowDown size={20} aria-hidden="true"/></a>}
   <a className="text-link" href="#contact">Teklif alın <ArrowUpRight size={19} aria-hidden="true"/></a>
 </div></div><div className="hero-bottom">{motionButton}<span>SİNEMATOGRAFİ · YARATICI YAPIM · POST-PRODÜKSİYON</span><a href="#services">HİZMETLER <ArrowDown size={15}/></a></div></section>
 <div className="ribbon" aria-hidden="true"><span>FİKİRDEN KADRAJA</span><i>✳</i><span>DUYGUDAN HİKÂYEYE</span><i>✳</i><span>GAMMA PRODUCTIONS</span><i>✳</i></div>
 <StudioStory onPlay={openFilm}/>
 <section className="section services" id="services"><div className="section-heading"><div><p className="eyebrow">02 / NE YAPIYORUZ?</p><h2>Nasıl bir filme<br/><span>ihtiyacınız var?</span></h2></div><div className="service-guide">
    <p>Örnek çekimler ve teklif seçenekleri</p>
    <a href="/elazig-reklam-filmi/">Reklam filmi çekimi <ArrowUpRight size={17} aria-hidden="true"/></a>
    <a href="/elazig-tanitim-filmi/">Kurumsal tanıtım filmi <ArrowUpRight size={17} aria-hidden="true"/></a>
    <a href="/elazig-sosyal-medya-videosu/">Sosyal medya ve Reels çekimi <ArrowUpRight size={17} aria-hidden="true"/></a>
  </div></div><div className="service-list">{services.map((s,i)=><details key={s.title} name="production-services" onToggle={event=>{
   const panel=event.currentTarget;
   if(!panel.open)return;
   requestAnimationFrame(()=>{
     if(!panel.open)return;
     const y=panel.getBoundingClientRect().top;
     if(y<78||y>innerHeight-180)panel.scrollIntoView({block:'start'});
   });
 }}><summary><picture className="service-picture" aria-hidden="true">{'preview' in s&&<source media="(max-width: 1260px), (max-width: 1400px) and (max-resolution: 1.25dppx)" srcSet={'/images/'+s.preview}/>}<img src={'/images/'+s.image} alt="" loading="lazy" decoding="async" fetchPriority="low"/></picture><span className="number">0{i+1}</span><h3>{s.title}</h3><span className="service-tag">{s.tag}</span><Plus className="plus" size={24}/></summary><div className="service-body"><p>{s.text}</p><div><p className="service-items">{s.items.join(' · ')}</p><div className="service-actions">
        <a className="text-link" href={'/'+s.slug+'/'}>{s.title} detayları <ArrowUpRight size={18}/></a>
        <button className="text-link" onClick={()=>pick(s.title)}>Bu hizmet için teklif alın <ArrowUpRight size={19}/></button>
      </div></div></div></details>)}</div>
   <div className="follow-stage"><a href="#process" className="text-link">Yapım sürecini keşfedin <ArrowDown size={17}/></a></div>
 </section>
 <ProcessGallery/>
 <Equipment/>
 <section className="section studio" id="about"><p className="eyebrow">05 / STÜDYO</p><div className="studio-grid"><div><h2>Sadece görüntü değil.<br/><span>Bir bakış açısı.</span></h2><div className="studio-mark" aria-hidden="true"><img src="/images/gamma-logo.webp" alt="" loading="lazy"/><span>GAMMA<br/>PRODUCTIONS</span></div></div><div><p className="lead">İlk görüşmeden son kareye aynı ekiple çalışırsınız.</p><p>Gamma Productions, Elazığ merkezli üç kişilik bir film ve video prodüksiyon stüdyosu. Önce markanızı, izleyicinizi ve filmin nerede gösterileceğini konuşuyoruz.</p><p>Çekim planını hazırlayan, kameranın arkasına geçen ve kurguyu yapan kişilerle doğrudan iletişim kurarsınız. Set günü plan değişirse ya da ilk kurguda yeni bir fikir doğarsa birlikte karar veririz.</p><a className="studio-instagram" href="https://www.instagram.com/gamma_productions03/" target="_blank" rel="noopener noreferrer"><Instagram size={22}/><span>Setten kareler, son işler ve kamera arkası<strong>Instagram’da Gamma Productions ↗</strong></span></a><TeamProfiles/></div></div></section>
 <section className="section contact" id="contact"><div className="contact-grid"><div><p className="eyebrow">06 / İLETİŞİM</p><h2>Hikâyenizi<br/><span>birlikte çekelim.</span></h2><p>Ne çekmek istediğinizi, yeri ve varsa tarihi yazın. Çekim planını ve bütçeyi birlikte netleştirelim.</p><a className="button red quick-quote" ref={quickQuote} href={quickQuoteUrl(service)} target="_blank" rel="noopener noreferrer"><MessageCircle size={20}/><span>WhatsApp’tan teklif alın{service&&<small>{service}</small>}</span></a><a href="#project-form" className="brief-link">Proje detaylarını yazın <ArrowDown size={16}/></a><div className="contact-links"><a href="tel:+905393231002"><Phone size={18}/><span>+90 539 323 10 02</span><ArrowUpRight size={18}/></a><a href="mailto:info@gammaproductions.net"><Mail size={18}/><span>info@gammaproductions.net</span><ArrowUpRight size={18}/></a></div><a className="instagram-contact" href="https://www.instagram.com/gamma_productions03/" target="_blank" rel="noopener noreferrer"><Instagram size={23}/><span><strong>Instagram’dan yazın</strong><small>@gamma_productions03</small></span><ArrowUpRight size={20}/></a>
   <p className="location"><MapPin size={17} aria-hidden="true"/><span>Elazığ ve çevre illerde randevuyla çalışıyoruz.<small>{nearbyList} için çekim yerini ve tarihi paylaşın.</small></span></p>
 </div><form id="project-form" method="post" tabIndex={-1} aria-label="Proje detayları" onSubmit={submit} onChange={e=>{
   setFormState(state=>state==='prepared'?'ready':state);
   if(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)e.target.setCustomValidity('');
 }}><fieldset disabled={!ready} className="project-fields"><div className="form-row"><label>Ad soyad <span>*</span><input required name="name" autoComplete="name" placeholder="Adınız ve soyadınız" maxLength={100}/></label><label>Şirket<input name="company" autoComplete="organization" placeholder="Markanız / şirketiniz" maxLength={100}/></label></div><label>E-posta (isteğe bağlı)<input type="email" name="email" autoComplete="email" placeholder="siz@sirketiniz.com" maxLength={150}/></label><label>Nasıl yardımcı olabiliriz?<select value={service} onChange={e=>{setService(e.target.value)}} name="service"><option value="">Henüz karar vermedim</option>{services.map(s=><option key={s.title}>{s.title}</option>)}</select></label><label>Projenizi anlatın <span>*</span><textarea required name="message" rows={4} minLength={10} aria-describedby="message-help" maxLength={2500} placeholder={projectHint(service)}/><small id="message-help">En az 10 karakter</small></label><button type="submit" className="button red">WhatsApp’ta teklif iste <MessageCircle size={20}/></button></fieldset><p className="form-note">Butona bastığınızda bilgileriniz mesaj taslağı olarak WhatsApp’a aktarılır. Mesajı kontrol edip siz gönderirsiniz.</p>{formState==='embedded'?<p className="form-alternative">Proje bilgilerinizi girmek için <a href="https://gammaproductions.net/#project-form" target="_blank" rel="noopener noreferrer">formu Gamma Productions sitesinde açın</a>.</p>:<p className="form-alternative">Form açılmıyorsa <a href={quickQuoteUrl(service)} target="_blank" rel="noopener noreferrer">WhatsApp’tan doğrudan yazın</a>.</p>}{formState==='prepared'&&<p role="status" className="form-status">Mesajınız hazırlandı. Açılan WhatsApp penceresinde kontrol edip gönderebilirsiniz. Pencere açılmadıysa <button type="submit" id="retry-inquiry">bu sekmede yeniden açın</button>.</p>}</form></div></section>
 </main>
 <FilmPlayer screening={screening} onClose={()=>setScreening(null)} onPick={pick}/>
 <footer><a className="footer-word" href="#home">GAMMA<span>↗</span></a><div className="footer-bottom"><span>© 2026 Gamma Productions</span><span>Sinematografi & Video Prodüksiyon · Elazığ</span><a href="#home">Başa dön ↑</a></div></footer><a className="floating-contact" href="#contact" onClick={()=>setMenu(false)} aria-label="Hikâyenizi birlikte çekelim"><MessageCircle size={22}/><span>Hikâyenizi birlikte çekelim</span></a>
</>;
}




