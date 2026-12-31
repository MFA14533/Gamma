import { clampUnit, ease, lensGeometry } from './lensFrame.ts';
import CameraImage from './CameraImage.tsx';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
const scenes=[
 {setStep:0,label:'GÖRÜNTÜ',title:<>Her detay.<br/><em>Bir duygu.</em></>,image:'camera-cutout.webp',name:'Blackmagic Cinema Camera 6K',copy:'Işığı, dokuyu ve hareketi aynı kadrajda buluşturuyoruz. Hikâyenin karakteri daha ilk planda ortaya çıkıyor.',spec:'SİNEMATOGRAFİ / BLACKMAGIC 6K',alt:'Blackmagic Cinema Camera 6K sinema kamerası',
  features:[
   ['6K Full Frame','36 × 24 mm sensörle portrelerde yüzü öne çıkarıp arka planı yumuşatıyoruz.'],
   ['13 durak dinamik aralık','Aynı karede hem aydınlık bir pencerenin hem gölgede kalan yüzün ayrıntılarını koruyabiliyoruz.'],
   ['Blackmagic RAW','Çekimden sonra beyaz dengesine ve renklere ince ayar yapabiliyoruz.']
  ]
 },
 {kind:'lens',label:'ANAMORFİK',title:<>Yakın kal.<br/><em>Geniş gör.</em></>,image:'sirui-venus-35mm.webp',size:[1024,1024],name:'SIRUI Venus 35 mm',copy:'Kamerayı geri çekmeden müzisyenin ifadesini ve odanın hikâyesini aynı kareye alıyoruz.',spec:'T2.9 / 1.6× ANAMORFİK / FULL FRAME',alt:'SIRUI Venus 35 mm T2.9 1.6× tam kare anamorfik sinema lensi, temsili görünüm',
  features:[
   ['35 mm · T2.9','Yüzün ifadesini yakından görürken yatayda yaklaşık 22 mm’lik standart bir lens kadar alanı kadraja alıyoruz.'],
   ['1.6× anamorfik optik','Lens görüntüyü yatayda sıkıştırıyor. 3:2 kaydı kurguda gerçek oranlarına açtığımızda 2,40:1 geniş bir kadraj elde ediyoruz.'],
   ['Oval ışıklar, mavi yansımalar','Netliğin dışında kalan ışıklar ovalleşiyor. Lense doğrudan gelen parlak bir ışık, sahne boyunca ince mavi bir iz bırakabiliyor.']
  ]
 },
 {setStep:1,label:'IŞIK',title:<>Işığa<br/><em>yön ver.</em></>,image:'godox-lp600r-k2.webp',size:[1536,1024],name:'Godox LP600R K2',copy:'Bir panelle yüzdeki gölgeleri yumuşatıyor, diğeriyle arka plana renk ve derinlik katıyoruz.',spec:'2 × RGB LED PANEL / PETEKLİ SOFTBOX',alt:'Godox LP600R K2 RGB ikili LED ışık kiti ve iki petekli softbox, temsili görünüm',
  features:[
   ['İki RGB LED panel','Her biri 60 W gücündeki panellerin rengini ve parlaklığını ayrı ayrı ayarlıyoruz. Böylece fondaki renk değişirken yüzün ışığını koruyabiliyoruz.'],
   ['İki petekli softbox','Softbox’lar yüzdeki gölgeleri yumuşatıyor. Önlerindeki petekler ışığın arka plana taşmasını sınırlıyor.'],
   ['1.800–10.000 K','Renk sıcaklığını, gün batımının sıcak tonlarından soğuk pencere ışığına kadar sahnedeki doğal ışıkla eşleştiriyoruz.']
  ]
 },
 {setStep:2,label:'SES',title:<>Her sözü<br/><em>duy.</em></>,image:'rode-ntg4-plus.webp',size:[1080,1080],name:'RØDE NTG4+',copy:'Mikrofonu kadrajın hemen dışında tutuyor, kalabalıkta bile konuşmacının sesini öne çıkarıyoruz.',spec:'YÖNLÜ MİKROFON / DİYALOG KAYDI',alt:'RØDE NTG4+ yönlü shotgun mikrofon ve gövde üzerindeki filtre düğmeleri',
  features:[
   ['Süperkardioid mikrofon','Dar kayıt açısı, röportajlarda yanlardan gelen sesleri azaltıp konuşmacının sesini öne çıkarıyor.'],
   ['75 Hz filtre ve −10 dB ped','Düşük frekanslı uğultuları filtreliyoruz. Yüksek sesli sahnelerde sinyal seviyesini düşürerek kaydın bozulma riskini azaltıyoruz.'],
   ['150 saati aşan pil ömrü','Dahili şarjlı pil, uzun belgesel çekimlerinde harici güç kaynağına ihtiyaç duymadan ses almamızı sağlıyor.']
  ]
 },
 {setStep:3,label:'STABİLİTE',title:<>Akışta<br/><em>kal.</em></>,image:'rs4-pro.webp',name:'DJI RS 4 Pro',copy:'DJI RS 4 Pro ile yürüyüşte ve takip çekimlerinde kadrajı dengede tutuyoruz.',spec:'GIMBAL / DJI RS 4 PRO',alt:'Kamera takılı DJI RS 4 Pro üç eksenli gimbal stabilizatör',
  features:[
   ['Üç eksenli dengeleme','Yürürken oluşan sarsıntıyı azaltıp hareket eden kişiyi akıcı biçimde takip ediyoruz.'],
   ['4,5 kg taşıma kapasitesi','Kamera, objektif ve aksesuarları bu sınır içinde çekime göre seçiyoruz.'],
   ['Dikey çekim','Kamerayı gimbal üzerinde dikey konumlandırarak telefon ekranı için kadraj kuruyoruz.']
  ]
 },
 {kind:'aerial',label:'HAVA ÇEKİMİ',title:<>Kadrajı<br/><em>yükselt.</em></>,image:'dji-mini-5-pro.webp',name:'DJI Mini 5 Pro',copy:'DJI Mini 5 Pro ile binanın cephesinden ufka yükseliyor, mekânı çevresiyle birlikte gösteriyoruz.',spec:'1 İNÇ CMOS / 4K HDR / DİKEY ÇEKİM',alt:'Açık pervaneleri ve öndeki kamerasıyla DJI Mini 5 Pro drone',
  features:[
   ['1 inç CMOS sensör','Gün batımında binaların gölgede kalan cephelerindeki ayrıntıları yakalıyoruz.'],
   ['4K HDR · 60 kare/sn','Akıcı geçişlerde hem parlak gökyüzünün hem de yerdeki gölgelerin ayrıntılarını koruyabiliyoruz.'],
   ['Gerçek dikey çekim','Reels için kamerayı dikey konuma çeviriyoruz. Böylece yatay görüntüyü kırpmaya gerek kalmıyor.']
  ]
 },
 {kind:'post',label:'POST PRODÜKSİYON',title:<>Hikâyeyi<br/><em>tamamla.</em></>,image:'postproduction-suite.webp',name:'Kurgu • Renk • Görsel efekt • Ses',copy:'Kurgu masasında filmin ritmini kuruyor, renkleri, efektleri ve sesi sahne sahne işliyoruz.',spec:'ÇEKİMDEN YAYINA / POST PRODÜKSİYON',alt:'Kurgu, renk ve ses çalışmalarını temsil eden sinematik post prodüksiyon çalışma ortamı',
  features:[
   ['Kurgu ve renk','Premiere Pro ile sahnenin ritmini kuruyor, DaVinci Resolve Studio ile çekimler arasında renk uyumu sağlıyoruz.'],
   ['Animasyon ve 3D','After Effects ve Blender ile hareketli grafikler ve üç boyutlu ürün sahneleri hazırlıyoruz.'],
   ['Ses tasarımı','Audition ile konuşmaları temizliyor, FL Studio ile müzik ve ses katmanlarını düzenliyoruz.']
  ]
 },
];
// Reserve a stretch of native scroll for the lens without changing the timing of the other cuts.
const lensIndex=scenes.findIndex(s=>s.kind==='lens');
const lensHold=2;
const steps=scenes.length-1+lensHold;
function LensView(){
 const lens=scenes[lensIndex];
 return <div className="lens-view">
   <img className="lens-optic" src={'/images/'+lens.image} alt={lens.alt} width={lens.size?.[0]} height={lens.size?.[1]} loading="lazy" decoding="async"/>
   <span className="lens-flare" aria-hidden="true"/>
 </div>;
}

// Keep the film outside the optical perspective and blur layers. This allows
// its edges to reach the viewport even on narrow, inset mobile layouts.
type ClipPhase='idle'|'near'|'open';
const clipSource='/media/sirui-kadraj.mp4';

function LensFrame({phase,animate}:{phase:ClipPhase;animate:boolean}){
 const ref=useRef<HTMLVideoElement>(null);
 const [playing,setPlaying]=useState(false);
 const [failed,setFailed]=useState(false);
 const [shown,setShown]=useState(false);
 const paused=useRef(false);
 const open=phase==='open';

 useEffect(()=>{
   const video=ref.current;
   if(!video){
     paused.current=false;
     setShown(false);
     setFailed(false);
     setPlaying(false);
     return;
   }
   const connection=(navigator as Navigator & {connection?:{saveData?:boolean;effectiveType?:string}}).connection;
   const auto=animate&&!connection?.saveData&&!['2g','slow-2g'].includes(connection?.effectiveType??'');
   // Warm the small silent file only when the lens is approached. Keep the
   // poster until the first decoded frame, including on autoplay-blocked iOS.
   const sync=()=>{
     if(document.hidden||document.querySelector('dialog[open]')){
       video.pause();
       return;
     }
     if(!auto||paused.current)return;
     if(!video.hasAttribute('src')){
       video.muted=true;
       video.preload='auto';
       video.src=clipSource;
     }
     if(open)void video.play().catch(()=>{ /* Native playback can require a tap. */ });
   };
   // Avoid downloading the preview for a fast jump to a later equipment tab.
   const warmup=open?undefined:window.setTimeout(sync,150);
   if(open)sync();
   document.addEventListener('visibilitychange',sync);
   document.addEventListener('toggle',sync,true);
   window.addEventListener('pageshow',sync);
   return()=>{
     window.clearTimeout(warmup);
     document.removeEventListener('visibilitychange',sync);
     document.removeEventListener('toggle',sync,true);
     window.removeEventListener('pageshow',sync);
     video.pause();
   };
 },[phase,open,animate]);

 const toggle=()=>{
   const video=ref.current;
   if(!video)return;
   paused.current=!video.paused;
   if(paused.current){video.pause();return}
   video.muted=true;
   if(!video.hasAttribute('src')||video.error){
     setFailed(false);
     video.src=clipSource;
   }
   void video.play().catch(()=>setPlaying(false));
 };
 return <figure className="lens-frame" id="lens-frame">
   <div className="lens-crop">
     <img src="/media/sirui-kadraj.webp" width="1296" height="540" loading="lazy" decoding="async"
       alt="Musikinin Zirvesinde belgeselinin ud kaydında Naci Sönmez"/>
     {phase!=='idle'&&<video ref={ref} className={shown?'is-playing':''} width="1296" height="540"
       muted loop playsInline preload="none" disablePictureInPicture aria-hidden="true"
       onPlaying={()=>{setPlaying(true);setShown(true)}}
       onPause={()=>setPlaying(false)}
       onError={()=>{setFailed(true);setShown(false);setPlaying(false)}}/>}
   </div>
   <figcaption>
     <span className="lens-credit"><small>Belgesel</small>Musikinin Zirvesinde</span>
     <span className="lens-ratio">Kadraj simülasyonu <b>3:2 → 2,40:1</b></span>
     {open&&<button type="button" className="lens-play" onClick={toggle}
       aria-label={playing?'Sahneyi duraklat':failed?'Sahneyi yeniden yükle':'Sahneyi oynat'}>
       <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="currentColor">
         <path d={playing?'M5 3h3.5v14H5zM11.5 3H15v14h-3.5z':'M5 3L17 10L5 17Z'}/>
       </svg>
     </button>}
   </figcaption>
 </figure>;
}

// Measured on resize only. Subtract the stage offset so the entrance point
// is correct even if the section has not yet reached its sticky position.
function lensBounds(sticky:HTMLElement,optic:HTMLElement,film:HTMLElement){
 const stage=sticky.getBoundingClientRect(),box=optic.getBoundingClientRect();
 return {
   width:film.clientWidth,height:film.clientHeight,
   slotHeight:getComputedStyle(optic).getPropertyValue('--stack-film').trim()==='1'?box.height:0,
   startX:box.left+box.width/2,
   startY:box.top-stage.top+box.height/2+(parseFloat(getComputedStyle(sticky).top)||0),
   size:Math.min(box.width,box.height*2.15,1100)
 };
}

function paintFrame(film:HTMLElement,bounds:ReturnType<typeof lensBounds>,time:number){
 const {width,height}=bounds;
 if(!width||!height)return;
 const {top,w,imageW,imageX}=lensGeometry(bounds,time);
 const px=(n:number)=>n.toFixed(2)+'px';
 film.style.setProperty('--mask',((1-w/imageW)*50).toFixed(3)+'%');
 film.style.setProperty('--film-transform','translate3d('+px(imageX)+','+px(top)+',0) scale('+(imageW/width).toFixed(6)+')');
 film.style.setProperty('--credit',ease((time-.4)/.15).toFixed(4));
}

const postTools=[
 {title:'Kurgu & renk',detail:'Akıcı anlatı, tutarlı renk, sinematik görünüm.',tools:'Adobe Premiere Pro · DaVinci Resolve Studio'},
 {title:'Görsel efekt & 3D',detail:'Hareketli grafikler, kompozit ve üç boyutlu sahneler.',tools:'Adobe After Effects · Blender'},
 {title:'Görsel düzenleme',detail:'Fotoğraf, rötuş ve projeye özel görsel hazırlığı.',tools:'Adobe Photoshop · Adobe Lightroom'},
 {title:'Ses & müzik',detail:'Diyalog temizliği, ses tasarımı ve müzik düzenleme.',tools:'Adobe Audition · FL Studio'}
];
function PostWorkspace(){return <div className="post-workspace"><figure className="post-figure"><img className="post-image" src="/images/postproduction-suite.webp" alt="Kurgu, renk ve ses çalışmalarını temsil eden sinematik post prodüksiyon çalışma ortamı" width="1200" height="800" loading="lazy" decoding="async"/><figcaption>POST PRODÜKSİYON / TEMSİLİ ÇALIŞMA ORTAMI</figcaption></figure><dl className="post-toolkit">{postTools.map(tool=><div key={tool.title}><dt>{tool.title}</dt><dd>{tool.detail}<span>{tool.tools}</span></dd></div>)}</dl></div>}
function ScenePreview({index}:{index:number}){
 const {kind,setStep}=scenes[index];
 if(kind==='aerial')return <a className="scene-preview" href="/elazig-drone-cekimi/">Drone çekimi<ArrowUpRight size={17} aria-hidden="true"/></a>;
 const inPost=kind==='post';
 const label=inPost?'Renk çalışması':'Sette gör';
 return <button type="button" className="scene-preview" aria-haspopup="dialog" aria-controls="process-dialog"
   aria-label={label+' — '+scenes[index].name}
   onClick={event=>event.currentTarget.dispatchEvent(new CustomEvent('gamma-process-preview',{
     bubbles:true,
     detail:inPost?{phase:2,step:1}:{phase:1,step:setStep}
   }))}>
   {label}<ArrowUpRight size={17} aria-hidden="true"/>
 </button>;
}

function SceneActions({index,wide,toggleFrame}:{index:number;wide:boolean;toggleFrame:()=>void}){
 const id='equipment-features-'+index;
 return <div className="scene-actions">
   <button type="button" className="scene-preview feature-trigger"
     aria-label={'Özellikler — '+scenes[index].name} aria-haspopup="dialog" aria-controls={id}
     onClick={()=>{
       const panel=document.getElementById(id);
       if(panel instanceof HTMLDialogElement&&!panel.open){
         panel.showModal();
         panel.scrollTop=0;
       }
     }}>
     Özellikler<Plus size={17} aria-hidden="true"/>
   </button>
   {index===lensIndex?
     <button type="button" className="scene-preview lens-toggle" aria-controls="lens-frame" onClick={toggleFrame}>
       {wide?'Lense dön':'Kadrajı aç'}
       <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
         <path d={wide?'M2 5l5 5-5 5m16-10-5 5 5 5':'M6 5l-5 5 5 5M14 5l5 5-5 5M1 10h18'}/>
       </svg>
     </button>:<ScenePreview index={index}/>}
 </div>;
}

// Keep the sheets outside the moving panels, so that resizing never hides an open dialog.
function FeatureSheet({index}:{index:number}){
 const scene=scenes[index],id='equipment-features-'+index;
 return <dialog id={id} className="equipment-sheet" aria-labelledby={id+'-title'}
   onClick={event=>{
     if(event.target!==event.currentTarget)return;
     const {left,right,top,bottom}=event.currentTarget.getBoundingClientRect();
     if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)event.currentTarget.close();
   }}>
   <div className="feature-head">
     <p>0{index+1} / {scene.label}</p>
     <button type="button" aria-label="Özellikleri kapat" onClick={e=>e.currentTarget.closest('dialog')?.close()}>
       <X size={20} aria-hidden="true"/>
     </button>
   </div>
   <h2 id={id+'-title'}>{scene.kind==='post'?'Kurgu, renk ve ses':scene.name}</h2>
   <dl>{scene.features.map(([title,detail])=>
     <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>
   )}</dl>
   {scene.kind==='post'&&<ul className="compact-tools">{postTools.map(tool=>
     <li key={tool.title}><strong>{tool.title}</strong>{tool.detail} <span>{tool.tools}</span></li>
   )}</ul>}
 </dialog>;
}

// The scene and the numbered controls share the exact same scroll interval.
function track(node:HTMLElement,sticky:HTMLElement){
 const inset=parseFloat(getComputedStyle(sticky).top)||0;
 return {
   start:scrollY+node.getBoundingClientRect().top-inset,
   travel:Math.max(1,node.offsetHeight-sticky.offsetHeight)
 };
}

export default function Equipment(){
 const root=useRef<HTMLElement>(null);
 const [active,setActive]=useState(0);
 const [wide,setWide]=useState(false);
 const [clip,setClip]=useState<ClipPhase>('idle');
 const [mode,setMode]=useState<'motion'|'instant'|'linear'|null>(null);
 const linear=mode==='linear';

 useEffect(()=>{
   if(!window.IntersectionObserver||!window.ResizeObserver){
     setMode('linear');
     return;
   }
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const sync=()=>setMode(reduced.matches||document.documentElement.dataset.motion==='off'?'instant':'motion');
   sync();
   reduced.addEventListener('change',sync);
   window.addEventListener('gamma-motion',sync);
   return()=>{
     reduced.removeEventListener('change',sync);
     window.removeEventListener('gamma-motion',sync);
   };
 },[]);

 useEffect(()=>{
   const node=root.current;
   if(!node||!mode||mode==='linear')return;
   const sticky=node.querySelector<HTMLElement>('.equipment-stage')!;
   const panels=[...node.querySelectorAll<HTMLElement>('.equipment-panel')];
   const layers=node.querySelectorAll<HTMLElement>('.scene-haze,.depth-foreground');
   const compact=matchMedia('(max-width:760px), (max-height:650px)');
   const animate=mode==='motion';
   const lens=panels[lensIndex];
   const optic=lens.querySelector<HTMLElement>('.lens-view')!;
   const film=lens.querySelector<HTMLElement>('.lens-frame')!;
   const footer=node.querySelector<HTMLElement>('.scene-footer')!;
   let bounds:ReturnType<typeof lensBounds>;
   let wasWide:boolean|undefined,previousTime=-1,clipPhase:ClipPhase|undefined;
   const changeClip=(phase:ClipPhase)=>{
     if(phase!==clipPhase){clipPhase=phase;setClip(phase)}
   };
   node.style.setProperty('--scene-steps',String(steps));
   let frame=0,last=-1,previous=-1,visible=false,start=0,travel=1;
   let lastPaint=0,stacked=false;
   const update=(now:number)=>{
     frame=0;
     if(!visible||document.hidden)return;
     const target=clampUnit((scrollY-start)/travel);
     let progress=target;
     // Absorb small wheel/touch steps only during the lens sequence. No extra
     // frames at rest, after a resize, for long jumps or with motion disabled.
     const step=target*steps;
     const delta=target-previous;
     const holding=step>lensIndex+.56*lensHold&&step<lensIndex+lensHold+.1
       &&previous*steps>lensIndex+.56*lensHold&&previous*steps<lensIndex+lensHold+.1;
     if(animate&&!holding&&previous>=0&&step>lensIndex-.65&&step<lensIndex+lensHold+.65
         &&Math.abs(delta)*steps<1.8&&Math.abs(delta)*travel>.35){
       const dt=lastPaint?Math.min(48,Math.max(1,now-lastPaint)):16;
       progress=target-delta*Math.exp(-dt/48);
       lastPaint=now;
       frame=requestAnimationFrame(update);
     }else lastPaint=0;
     if(previous===progress)return;
     previous=progress;
     const position=progress*steps;
     const time=clampUnit((position-lensIndex)/lensHold);
     const raw=position<lensIndex?position:time<1?lensIndex:position-lensHold;
     const base=Math.floor(raw);
     const stage=animate?base+ease((raw-base-.19)/.62):Math.round(raw);
     const onLens=Math.abs(stage-lensIndex)<1;
     const open=time>=.48;
     const filmTime=animate?time:Number(open);
     const exit=animate?ease((raw-lensIndex-.1)/.43):Number(stage>lensIndex);
     // Tall viewports have room for the existing header and navigation.
     const compactFilm=!stacked&&(bounds.height<640||bounds.width>bounds.height*.76);
     node.classList.toggle('cinema',compactFilm&&onLens&&filmTime>=.27&&exit<.82);
     changeClip(!onLens||filmTime<.08||exit>=.99?'idle':filmTime>=.55?'open':'near');
     // The mobile chapter rail changes edges only while it is transparent.
     if(compactFilm&&compact.matches&&onLens&&animate){
       const rail=Math.min(ease(Math.abs(filmTime-.27)/.09),ease(Math.abs(exit-.82)/.18));
       footer.style.setProperty('--rail-alpha',rail.toFixed(3));
     }else if(footer.style.getPropertyValue('--rail-alpha')){
       footer.style.removeProperty('--rail-alpha');
     }
     if(onLens){
       if(wasWide!==open){wasWide=open;setWide(open)}
       const frameTime=Math.min(.56,filmTime);
       if(frameTime!==previousTime){
         previousTime=frameTime;
         const reveal=ease((filmTime-.08)/.18);
         lens.style.setProperty('--reveal',reveal.toFixed(4));
         lens.style.setProperty('--room',stacked?'1':(1-ease((filmTime-.24)/.14)).toFixed(4));
         optic.style.setProperty('--glint',animate?(ease((time+.02)/.15)*(1-ease((time-.13)/.1))).toFixed(3):'0');
         if(reveal>0)paintFrame(film,bounds,frameTime);
       }
       film.style.setProperty('--film-alpha',(1-exit).toFixed(4));
     }
     const next=Math.round(stage);
     if(next!==last){last=next;setActive(next)}
     if(!compact.matches&&animate){
       layers.forEach(el=>el.style.setProperty('--progress',progress.toFixed(4)));
     }
     panels.forEach((el,i)=>{
       const distance=stage-i;
       if(Math.abs(distance)>=1){
         if(el.style.visibility!=='hidden'){
           el.style.visibility='hidden';
           el.classList.remove('stage-on');
         }
         return;
       }
       const alpha=1-Math.abs(distance);
       // Limit style invalidation to the incoming and outgoing images.
       el.style.setProperty('--drift',animate?(raw-i).toFixed(4):'0');
       el.style.setProperty('--distance',distance.toFixed(4));
       el.style.setProperty('--alpha',alpha.toFixed(4));
       el.style.setProperty('--copy-alpha',String(Math.min(1,Math.max(0,(alpha-.37)/.26))));
       el.style.setProperty('--focus-blur',alpha<.999?((1-alpha)*6).toFixed(2)+'px':'0px');
       if(el.style.visibility!=='visible'){
         el.style.visibility='visible';
         el.classList.add('stage-on');
       }
     });
   };
   const tick=()=>{if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(update)};
   const measure=()=>{
     if(!visible)return;
     ({start,travel}=track(node,sticky));
     bounds=lensBounds(sticky,optic,film);
     const full=lensGeometry(bounds,1);
     stacked=full.layout!=='screen';
     film.dataset.layout=full.layout;
     film.style.setProperty('--frame-center',(full.top+full.h/2).toFixed(2)+'px');
     film.style.setProperty('--frame-width',full.w.toFixed(2)+'px');
     film.style.setProperty('--frame-height',full.h.toFixed(2)+'px');
     previousTime=-1;
     previous=-1;
     tick();
   };
   const observer=new IntersectionObserver(entries=>{
     visible=entries[entries.length-1].isIntersecting;
     node.classList.toggle('in-view',visible);
     if(visible){
       window.addEventListener('scroll',tick,{passive:true});
       measure();
     }else{
       changeClip('idle');
       node.classList.remove('cinema');
       window.removeEventListener('scroll',tick);
     }
   },{rootMargin:'100px'});
   observer.observe(node);
   const resize=new ResizeObserver(measure);
   resize.observe(node);
   resize.observe(sticky);
   resize.observe(film);
   resize.observe(optic);
   resize.observe(document.body);
   compact.addEventListener('change',measure);
   document.addEventListener('visibilitychange',measure);
   return()=>{
     cancelAnimationFrame(frame);
     observer.disconnect();
     resize.disconnect();
     node.classList.remove('in-view','cinema');
     footer.style.removeProperty('--rail-alpha');
     window.removeEventListener('scroll',tick);
     compact.removeEventListener('change',measure);
     document.removeEventListener('visibilitychange',measure);
   };
 },[mode]);
 const jump=(i:number,expand=false)=>{
   const el=root.current;
   if(!el)return;
   const {start,travel}=track(el,el.querySelector<HTMLElement>('.equipment-stage')!);
   const position=i+(i>lensIndex?lensHold:expand?lensHold*.96:0);
   window.scrollTo({top:start+travel*position/steps,behavior:mode==='motion'?'smooth':'instant'});
 };
 return <section ref={root} id="production" className={'equipment'+(linear?' linear':'')} aria-label="Kadrajın arkasında">
   <noscript>
     <div className="equipment-guide">
       <p className="eyebrow">04 / KADRAJIN ARKASINDA</p>
       {scenes.map(scene=><details key={scene.label}>
         <summary>{scene.name}</summary>
         <p>{scene.copy}</p>
       </details>)}
       <a className="scene-skip" href="#about">Stüdyoya geç ↓</a>
     </div>
   </noscript>
   <div className="equipment-stage">
     <div className="scene-haze" aria-hidden="true"/><div className="depth-foreground" aria-hidden="true"/>
     <div className="scene-heading">
       <p className="eyebrow">04 / KADRAJIN ARKASINDA</p>
       <a className="services-shortcut" href="#about">Stüdyo ↓</a>
       {!linear&&<SceneActions index={active} wide={wide} toggleFrame={()=>jump(lensIndex,!wide)}/>}
       <span className="scene-counter">0{active+1} <i>/ 0{scenes.length}</i></span>
     </div>
     <div className="equipment-panels">{scenes.map((s,i)=>
       <article key={s.label} className={'equipment-panel scene-'+(s.kind??s.setStep)+(linear&&wide&&i===lensIndex?' lens-wide':'')} id={'shot-'+i}
         aria-hidden={!linear&&active!==i}>
         <div className="equipment-copy">
           <p className="scene-label">0{i+1} — {s.label}{s.kind!=='post'&&<span className="compact-model">{s.name}</span>}</p>
           <h2>{s.title}</h2>
           <p className="scene-description">{s.copy}</p>
           <span className="scene-spec">{s.spec}</span>
           {s.kind==='post'&&<p className="post-method">Son kurguyu yayınlayacağınız her mecra için ayrı ayrı hazırlıyoruz.</p>}
           {linear&&<SceneActions index={i} wide={wide} toggleFrame={()=>setWide(!wide)}/>}
         </div>
         {s.kind==='post'?<PostWorkspace/>:
           <div className="equipment-visual">
             <div className="object-orbit" aria-hidden="true"/>
             {s.kind==='lens'?<LensView/>:s.image==='camera-cutout.webp' ? <CameraImage alt={s.alt}/> :
               <img className="equipment-object" src={'/images/'+s.image} alt={s.alt} width={s.size?.[0]??(s.kind==='aerial'?576:1200)} height={s.size?.[1]??(s.kind==='aerial'?576:1000)} loading="lazy" decoding="async"/>}
             <span className="equipment-name">{s.name}</span>
           </div>
         }
         {s.kind==='lens'&&<LensFrame phase={linear?(wide?'open':'idle'):clip} animate={mode==='motion'}/>}
       </article>
     )}</div>
     <div className="scene-footer">
       <div className="scene-nav" role="group" aria-label="Ekipman seçimi">{scenes.map((s,i)=>
         <button key={s.label} className={active===i?'active':''} onClick={()=>jump(i)}
           aria-controls={'shot-'+i} aria-label={'0'+(i+1)+' '+s.label}
           aria-current={active===i?'step':undefined}><span>0{i+1}</span>{s.label}</button>
       )}</div>
       <a href="#about" className="scene-skip">Stüdyoya geç ↓</a>
     </div>
     <p className="equipment-note">Set kareleri temsilidir. Ekipmanı projenin ihtiyacına göre seçiyoruz.</p>
   </div>
   {scenes.map((scene,index)=><FeatureSheet key={scene.label} index={index}/>)}
 </section>
}

