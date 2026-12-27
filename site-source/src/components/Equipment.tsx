import CameraImage from './CameraImage.tsx';
import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Plus, X } from 'lucide-react';
const scenes=[
 {label:'GÖRÜNTÜ',title:<>Her detay.<br/><em>Bir duygu.</em></>,image:'camera-cutout.webp',name:'Blackmagic Cinema Camera 6K',copy:'Işığı, dokuyu ve hareketi aynı kadrajda buluşturuyoruz. Hikâyenin karakteri daha ilk planda ortaya çıkıyor.',spec:'SİNEMATOGRAFİ / BLACKMAGIC 6K',alt:'Blackmagic Cinema Camera 6K sinema kamerası',
  features:[
   ['6K Full Frame','36 × 24 mm sensörle portrelerde yüzü öne çıkarıp arka planı yumuşatıyoruz.'],
   ['13 durak dinamik aralık','Aynı karede hem aydınlık bir pencerenin hem gölgede kalan yüzün ayrıntılarını koruyabiliyoruz.'],
   ['Blackmagic RAW','Çekimden sonra beyaz dengesine ve renklere ince ayar yapabiliyoruz.']
  ]
 },
 {label:'IŞIK',title:<>Gölgeyi kur.<br/><em>Hikâyeyi aç.</em></>,image:'light.webp',name:'Işık & atmosfer',copy:'Yüzü saran yumuşak bir ışık ya da keskin bir silüet. Işığın yönünü ve sertliğini sahnenin duygusuna göre seçiyoruz.',spec:'IŞIK TASARIMI / KONTROLLÜ KONTRAST',alt:'Reflektörlü profesyonel prodüksiyon ışığı',
  features:[
   ['Yumuşak ışık','Röportajlarda ışığı dağıtarak yüzdeki keskin gölgeleri yumuşatıyoruz.'],
   ['Yönlü ışık','Işığı yandan vererek kumaşın dokusunu veya ürünün yüzeyini belirginleştiriyoruz.'],
   ['Kontur ışığı','Arkadan gelen ince bir ışıkla kişiyi karanlık fondan ayırıyoruz.']
  ]
 },
 {label:'SES',title:<>Görünmeyeni<br/><em>hissettir.</em></>,image:'sound.webp',name:'Ses & mekân',copy:'Bir nefes, bir adım, mekânın sesi. Görüntünün dışında kalan dünyayı, izleyicinin hikâyeye bağlandığı bir deneyime dönüştürüyoruz.',spec:'SES KAYDI / DİYALOG / ATMOSFER',alt:'Profesyonel shotgun mikrofon ve titreşim önleyici bağlantısı',
  features:[
   ['Yönlü mikrofon','Mikrofonu konuşmacıya yönelterek çevredeki seslerin kayıttaki payını azaltıyoruz.'],
   ['Titreşim yalıtımı','Mikrofon bağlantısı, hareket sırasında oluşan titreşimlerin kayda geçmesini azaltıyor.'],
   ['Ortam kaydı','Mekânın doğal sesini ayrıca kaydedip kurgu geçişlerinde sesin sürekliliğini koruyoruz.']
  ]
 },
 {label:'STABİLİTE',title:<>Akışta<br/><em>kal.</em></>,image:'rs4-pro.webp',name:'DJI RS 4 Pro',copy:'DJI RS 4 Pro ile yürüyüşte ve takip çekimlerinde kadrajı dengede tutuyoruz.',spec:'GIMBAL / DJI RS 4 PRO',alt:'Kamera takılı DJI RS 4 Pro üç eksenli gimbal stabilizatör',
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
 {kind:'post',label:'POST PRODÜKSİYON',title:<>Hikâyeyi<br/><em>tamamla.</em></>,image:'postproduction-suite.webp',name:'Kurgu • Renk • Görsel efekt • Ses',copy:'Çekimde başlayan hikâyeyi kurgu masasında tamamlıyoruz. Ritmi, rengi, görsel efektleri ve sesi tek bir anlatıda buluşturuyoruz.',spec:'ÇEKİMDEN YAYINA / POST PRODÜKSİYON',alt:'Kurgu, renk ve ses çalışmalarını temsil eden sinematik post prodüksiyon çalışma ortamı',
  features:[
   ['Kurgu ve renk','Premiere Pro ile sahnenin ritmini kuruyor, DaVinci Resolve Studio ile çekimler arasında renk uyumu sağlıyoruz.'],
   ['Animasyon ve 3D','After Effects ve Blender ile hareketli grafikler ve üç boyutlu ürün sahneleri hazırlıyoruz.'],
   ['Ses tasarımı','Audition ile konuşmaları temizliyor, FL Studio ile müzik ve ses katmanlarını düzenliyoruz.']
  ]
 },
];
const postTools=[
 {title:'Kurgu & renk',detail:'Akıcı anlatı, tutarlı renk, sinematik görünüm.',tools:'Adobe Premiere Pro · DaVinci Resolve Studio'},
 {title:'Görsel efekt & 3D',detail:'Hareketli grafikler, kompozit ve üç boyutlu sahneler.',tools:'Adobe After Effects · Blender'},
 {title:'Görsel düzenleme',detail:'Fotoğraf, rötuş ve projeye özel görsel hazırlığı.',tools:'Adobe Photoshop · Adobe Lightroom'},
 {title:'Ses & müzik',detail:'Diyalog temizliği, ses tasarımı ve müzik düzenleme.',tools:'Adobe Audition · FL Studio'}
];
function PostWorkspace(){return <div className="post-workspace"><figure className="post-figure"><img className="post-image" src="/images/postproduction-suite.webp" alt="Kurgu, renk ve ses çalışmalarını temsil eden sinematik post prodüksiyon çalışma ortamı" width="1200" height="800" loading="lazy" decoding="async"/><figcaption>POST PRODÜKSİYON / TEMSİLİ ÇALIŞMA ORTAMI</figcaption></figure><dl className="post-toolkit">{postTools.map(tool=><div key={tool.title}><dt>{tool.title}</dt><dd>{tool.detail}<span>{tool.tools}</span></dd></div>)}</dl></div>}
function ScenePreview({index}:{index:number}){
 const {kind}=scenes[index];
 if(kind==='aerial')return <a className="scene-preview" href="/elazig-drone-cekimi/">Drone çekimini incele<ArrowUpRight size={17} aria-hidden="true"/></a>;
 const inPost=kind==='post';
 const label=inPost?'Renk çalışmasını gör':'Sette gör';
 return <button type="button" className="scene-preview" aria-haspopup="dialog" aria-controls="process-dialog"
   aria-label={label+' — '+scenes[index].name}
   onClick={event=>event.currentTarget.dispatchEvent(new CustomEvent('gamma-process-preview',{
     bubbles:true,
     detail:inPost?{phase:2,step:1}:{phase:1,step:index}
   }))}>
   {label}<ArrowUpRight size={17} aria-hidden="true"/>
 </button>;
}

function SceneActions({index}:{index:number}){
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
   <ScenePreview index={index}/>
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
 </dialog>;
}

export default function Equipment(){
 const root=useRef<HTMLElement>(null);
 const [active,setActive]=useState(0);
 const [mode,setMode]=useState<'desktop'|'stacked'|'still'|null>(null);
 const linear=mode==='stacked'||mode==='still';

 useEffect(()=>{
   const compact=matchMedia('(max-width: 760px), (max-height: 650px)');
   const reduced=matchMedia('(prefers-reduced-motion: reduce)');
   const sync=()=>setMode(!('IntersectionObserver' in window)||!('ResizeObserver' in window)||reduced.matches||document.documentElement.dataset.motion==='off'
     ?'still':compact.matches?'stacked':'desktop');
   sync();
   compact.addEventListener('change',sync);
   reduced.addEventListener('change',sync);
   window.addEventListener('gamma-motion',sync);
   return()=>{
     compact.removeEventListener('change',sync);
     reduced.removeEventListener('change',sync);
     window.removeEventListener('gamma-motion',sync);
   };
 },[]);

 useEffect(()=>{
   const node=root.current;
   if(!node||!mode||mode==='still')return;
   if(mode==='stacked'){
     // Use the browser's scroll timeline where available, with a short entrance as fallback.
     if(CSS.supports('animation-timeline: view()')&&CSS.supports('animation-range: entry 0% cover 80%'))return;
     if(!('IntersectionObserver' in window)||!Element.prototype.animate)return;
     const running=new Set<Animation>();
     const observer=new IntersectionObserver(entries=>{
       for(const entry of entries){
         if(!entry.isIntersecting)continue;
         observer.unobserve(entry.target);
         // Leave restored positions and fast jumps fully visible.
         if(document.hidden||entry.boundingClientRect.top<innerHeight*.55)continue;
         const animation=entry.target.animate([
           {opacity:.5,transform:'translateY(14px) scale(.975)'},
           {opacity:1,transform:'translateY(0) scale(1)'}
         ],{duration:480,easing:'cubic-bezier(.22,.75,.25,1)'});
         running.add(animation);
         animation.onfinish=()=>running.delete(animation);
       }
     },{rootMargin:'0px 0px 16px'});
     node.querySelectorAll('.equipment-visual,.post-figure').forEach(el=>observer.observe(el));
     return()=>{
       observer.disconnect();
       running.forEach(animation=>animation.cancel());
     };
   }

   const sticky=node.querySelector<HTMLElement>('.equipment-stage')!;
   const panels=[...node.querySelectorAll<HTMLElement>('.equipment-panel')];
   node.style.setProperty('--scene-steps',String(scenes.length-1));
   panels.forEach((panel,i)=>panel.style.setProperty('--scene-index',String(i)));
   let frame=0,last=-1,lastStage=-1,visible=false,start=0,travel=1;
   const update=()=>{
     frame=0;
     if(!visible||document.hidden)return;
     const p=Math.max(0,Math.min(1,(scrollY-start)/travel));
     node.style.setProperty('--progress',String(p));
     const raw=p*(scenes.length-1),base=Math.floor(raw);
     const t=Math.max(0,Math.min(1,((raw-base)-.19)/.62));
     const stage=Math.min(scenes.length-1,base+t*t*(3-2*t));
     if(lastStage===stage)return;
     lastStage=stage;
     const next=Math.round(stage);
     if(next!==last){last=next;setActive(next)}
     panels.forEach((el,i)=>{
       const d=stage-i;
       if(Math.abs(d)>=1){
         if(el.style.visibility!=='hidden'){
           el.style.visibility='hidden';
           el.classList.remove('stage-on');
         }
         return;
       }
       const alpha=1-Math.abs(d);
       el.style.setProperty('--distance',d.toFixed(4));
       el.style.setProperty('--alpha',String(alpha));
       el.style.setProperty('--copy-alpha',String(Math.max(0,Math.min(1,(alpha-.37)/.26))));
       el.style.setProperty('--focus-blur',alpha>.001&&alpha<.999?((1-alpha)*5.5).toFixed(2)+'px':'0px');
       if(el.style.visibility!=='visible'){
         el.style.visibility='visible';
         el.classList.add('stage-on');
       }
     });
   };
   const tick=()=>{if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(update)};
   const measure=()=>{
     if(!visible)return;
     const inset=parseFloat(getComputedStyle(sticky).top)||0;
     start=scrollY+node.getBoundingClientRect().top-inset;
     travel=Math.max(1,node.offsetHeight-sticky.offsetHeight);
     tick();
   };
   const observer=new IntersectionObserver(entries=>{
     visible=entries[entries.length-1].isIntersecting;
     node.classList.toggle('in-view',visible);
     measure();
   },{rootMargin:'100px'});
   observer.observe(node);
   const resize=new ResizeObserver(measure);
   resize.observe(node);
   resize.observe(sticky);
   resize.observe(document.body);
   window.addEventListener('scroll',tick,{passive:true});
   window.addEventListener('resize',measure);
   document.addEventListener('visibilitychange',measure);
   return()=>{
     cancelAnimationFrame(frame);
     observer.disconnect();
     resize.disconnect();
     node.classList.remove('in-view');
     window.removeEventListener('scroll',tick);
     window.removeEventListener('resize',measure);
     document.removeEventListener('visibilitychange',measure);
   };
 },[mode]);
 const jump=(i:number)=>{const el=root.current;if(!el)return;if(linear){el.querySelectorAll('.equipment-panel')[i]?.scrollIntoView({behavior:'auto'});return}const sticky=el.querySelector<HTMLElement>(".equipment-stage")!;const inset=parseFloat(getComputedStyle(sticky).top)||0;window.scrollTo({top:scrollY+el.getBoundingClientRect().top-inset+(el.offsetHeight-sticky.offsetHeight)*i/(scenes.length-1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
 return <section ref={root} id="production" className={'equipment'+(linear?' linear':'')} aria-label="Kadrajın arkasında">
   <div className="equipment-stage">
     <div className="scene-haze" aria-hidden="true"/><div className="depth-foreground" aria-hidden="true"/>
     <div className="scene-heading">
       <p className="eyebrow">04 / KADRAJIN ARKASINDA</p>
       <a className="services-shortcut" href="#about">Stüdyo ↓</a>
       {!linear&&<SceneActions index={active}/>}
       <span className="scene-counter">0{active+1} <i>/ 0{scenes.length}</i></span>
     </div>
     <div className="equipment-panels">{scenes.map((s,i)=>
       <article className={'equipment-panel scene-'+(s.kind??i)} key={s.label}
         aria-hidden={!linear&&active!==i}>
         <div className="equipment-copy">
           <p className="scene-label">0{i+1} — {s.label}</p>
           <h2>{s.title}</h2>
           <p className="scene-description">{s.copy}</p>
           <span className="scene-spec">{s.spec}</span>
           {s.kind==='post'&&<p className="post-method">Son kurguyu yayınlayacağınız her mecra için ayrı ayrı hazırlıyoruz.</p>}
           {linear&&<SceneActions index={i}/>}
         </div>
         {s.kind==='post'?<PostWorkspace/>:
           <div className="equipment-visual">
             <div className="object-orbit" aria-hidden="true"/>
             {s.image==='camera-cutout.webp' ? <CameraImage alt={s.alt}/> :
               <img className="equipment-object" src={'/images/'+s.image} alt={s.alt} width={s.kind==='aerial'?576:1200} height={s.kind==='aerial'?576:1000} loading="lazy" decoding="async"/>}
             <span className="equipment-name">{s.name}</span>
           </div>
         }
       </article>
     )}</div>
     <div className="scene-footer">
       <div className="scene-nav">{scenes.map((s,i)=>
         <button key={s.label} className={active===i?'active':''} onClick={()=>jump(i)}
           aria-current={active===i?'step':undefined}><span>0{i+1}</span>{s.label}</button>
       )}</div>
       <a href="#about" className="scene-skip">Stüdyoya geç ↓</a>
     </div>
     <p className="equipment-note">Set kareleri temsilidir. Ekipmanı projenin ihtiyacına göre seçiyoruz.</p>
   </div>
   {scenes.map((scene,index)=><FeatureSheet key={scene.label} index={index}/>)}
 </section>
}

