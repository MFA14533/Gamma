import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,ArrowDown,ArrowLeft,ArrowRight,X} from 'lucide-react';
const phases=[
 {name:'Pre-production',subtitle:'Hikâyeyi tasarla.',intro:'İyi bir film, kamera açılmadan başlar.',image:'planning.webp',alt:'Storyboard ve çekim planıyla hazırlanan prodüksiyon masası',steps:[
  {title:'Brief & fikir',text:'Önce sizi dinliyoruz. Hedefinizi, izleyicinizi ve vermek istediğiniz mesajı netleştirerek yaratıcı yönü belirliyoruz.',image:'process-brief.webp',alt:'Yaratıcı ekibin marka hedeflerini ve görsel referansları değerlendirdiği toplantı',detail:'Hedef · İzleyici · Yaratıcı yaklaşım'},
  {title:'Senaryo & storyboard',text:'Fikri sahnelere dönüştürüyoruz. Hikâyenin akışını, kadrajları ve geçişleri çekimden önce görünür kılıyoruz.',image:'process-storyboard.webp',alt:'Yönetmenin hikâyeyi storyboard karelerine dönüştürdüğü hazırlık masası',detail:'Hikâye akışı · Kadraj · Görsel dil'},
  {title:'Mekân & ekip',text:'Hikâyeye uygun mekânı, çekim ekibini ve ihtiyaç duyulan ekipmanı birlikte planlıyoruz.',image:'process-location.webp',alt:'Çekim ekibinin mekânın ışığını ve kadraj olanaklarını değerlendirdiği keşif',detail:'Keşif · Ekip · Teknik ihtiyaçlar'},
  {title:'Çekim planı',text:'Sahneleri, zamanlamayı ve hazırlıkları tek bir planda topluyoruz. Set günü herkes neye odaklanacağını biliyor.',image:'process-schedule.webp',alt:'Yapım sorumlusunun sahneleri ve çekim zamanlamasını planladığı çalışma masası',detail:'Çekim listesi · Takvim · Hazırlık'}]},
 {name:'Production',subtitle:'Hikâyeyi yaşat.',intro:'Planı ışığa, sese ve harekete dönüştürüyoruz.',image:'process-production-cover.webp',alt:'Kamera, ışık ve çekim ekibinin birlikte çalıştığı sinema seti',steps:[
  {title:'Kamera & kadraj',text:'Hikâyenin duygusuna uygun lens, açı ve kompozisyonu seçiyoruz. Her plan anlatmak istediğimiz fikre hizmet ediyor.',image:'process-camera.webp',alt:'Sette kameramanın oyuncuya göre kadrajı ayarlaması',detail:'Kompozisyon · Lens · Görüntü'},
  {title:'Işık & atmosfer',text:'Işığın yönü, rengi ve gölgesiyle sahnenin karakterini kuruyoruz. Görsel bütünlüğü çekim boyunca koruyoruz.',image:'process-lighting.webp',alt:'Işık ekibinin sahnedeki kişiyi softbox ile aydınlatması',detail:'Işık tasarımı · Kontrast · Atmosfer'},
  {title:'Ses & performans',text:'Diyalogları ve ortam sesini özenle kaydediyoruz. Kamera önündeki anlatımın doğal ve güçlü olmasına odaklanıyoruz.',image:'process-sound-recording.webp',alt:'Çekim sırasında diyalog kaydeden boom operatörü ve ses ekibi',detail:'Diyalog · Ortam sesi · Yönlendirme'},
  {title:'Hareket & takip',text:'Gimbal ve projeye uygun hava çekimleriyle bakış açısını genişletiyoruz. Hareketin hızını hikâyenin ritmi belirliyor.',image:'process-tracking.webp',alt:'Hareket eden kişiyi kamera ve gimbal ile takip eden operatör',detail:'DJI RS 4 Pro · Takip · Akıcı planlar'}]},
 {name:'Post-production',subtitle:'Hikâyeyi tamamla.',intro:'Görüntüler birleşir. Filmin duygusu ortaya çıkar.',image:'editing.webp',alt:'Kurgu ekranları ve renk düzenleme konsolu bulunan stüdyo',steps:[
  {title:'Seçim & kurgu',text:'En güçlü anları seçiyor, filmin akışını kuruyoruz. Planların süresi ve geçişler, hikâyenin temposunu şekillendiriyor.',image:'process-edit.webp',alt:'Kurgu odasında çekimleri zaman çizelgesinde birleştiren editör',detail:'Plan seçimi · Akış · Ritim'},
  {title:'Renk & görsel bütünlük',text:'Planlar arasında renk ve ışık dengesini kuruyoruz. Filmin karakterine uygun tonlarla atmosferi tamamlıyoruz.',image:'process-color.webp',alt:'Renk uzmanının konsol ve referans ekranıyla görüntü tonlarını düzenlemesi',detail:'Renk dengesi · Color grading · Doku'},
  {title:'Ses tasarımı & miks',text:'Diyalog, müzik ve efektleri dengeliyoruz. Görünmeyen detaylarla izleyicinin filmle kurduğu bağı güçlendiriyoruz.',image:'process-sound-mix.webp',alt:'Ses stüdyosunda film sesini miksleyen ses tasarımcısı',detail:'Müzik · Efekt · Ses dengesi'},
  {title:'Son kontrol & teslim',text:'Görüntü ve sesi birlikte kontrol ediyoruz. Filmi yayınlanacağı mecraya uygun oran, çözünürlük ve formatta hazırlıyoruz.',image:'process-delivery.webp',alt:'Filmin bilgisayar ve mobil ekranlarda yayın öncesi kontrolü',detail:'Kontrol · Format · Yayına hazırlık'}]}
];
function slidePositions(element: HTMLDivElement) {
 const slides = Array.from(element.children) as HTMLElement[];
 const origin = slides[0]?.offsetLeft || 0;
 const limit = Math.max(0, element.scrollWidth - element.clientWidth);
 return slides.map(slide => Math.min(limit, Math.max(0, slide.offsetLeft - origin)));
}

export default function ProcessGallery(){
 const [selected,setSelected]=useState<number|null>(null),[step,setStep]=useState(0);
 const modal=useRef<HTMLDialogElement>(null),rail=useRef<HTMLDivElement>(null),opener=useRef<HTMLButtonElement|null>(null);
 const positions=useRef<number[]>([]),activeStep=useRef(0);
 const current=selected===null?null:phases[selected];
 // The equipment section can open an existing shot here without creating a second gallery.
 useEffect(()=>{
  const preview=(event:Event)=>{
   const {phase,step}=(event as CustomEvent<{phase:number,step:number}>).detail ?? {};
   if(!(event.target instanceof HTMLButtonElement)||!phases[phase]?.steps[step]||modal.current?.open)return;
   opener.current=event.target;
   activeStep.current=step;
   setStep(step);
   setSelected(phase);
  };
  document.addEventListener('gamma-process-preview',preview);
  return()=>document.removeEventListener('gamma-process-preview',preview);
 },[]);
 useEffect(()=>{
  if(selected===null)return;
  const dialog=modal.current;
  if(!dialog)return;
  const oldOverflow=document.body.style.overflow;
  if(!dialog.open)dialog.showModal();
  document.body.style.overflow='hidden';
  const closeButton=dialog.querySelector<HTMLButtonElement>('.process-close');
  closeButton?.focus({preventScroll:true});
  const track=rail.current;
  dialog.scrollTop=0;
  let frame=0,lastWidth=0;
  const updateStep=()=>{
   frame=0;
   if(!track||positions.current.length===0)return;
   const scrollLeft=track.scrollLeft;
   let nearest=0;
   positions.current.forEach((position,index)=>{if(Math.abs(position-scrollLeft)<Math.abs(positions.current[nearest]-scrollLeft))nearest=index});
   if(activeStep.current!==nearest){activeStep.current=nearest;setStep(nearest)}
  };
  const onScroll=()=>{if(!frame)frame=requestAnimationFrame(updateStep)};
  const onResize=()=>{
   if(!track)return;
   const width=track.clientWidth;
   positions.current=slidePositions(track);
   if(!lastWidth||Math.abs(width-lastWidth)>.5){
    track.scrollTo({left:positions.current[activeStep.current]||0,behavior:'instant'});
   }
   lastWidth=width;
   onScroll();
  };
  const resize=typeof ResizeObserver==='function'?new ResizeObserver(onResize):null;
  if(!resize)window.addEventListener('resize',onResize);
  onResize();
  track?.addEventListener('scroll',onScroll,{passive:true});
  if(track)resize?.observe(track);
  return()=>{
   cancelAnimationFrame(frame);
   track?.removeEventListener('scroll',onScroll);
   resize?.disconnect();
   window.removeEventListener('resize',onResize);
   positions.current=[];
   if(dialog.open)dialog.close();
   document.body.style.overflow=oldOverflow;
   opener.current?.focus({preventScroll:true});
  };
 },[selected]);
 const close=()=>{modal.current?.close();setSelected(null)};
 const move=(index:number)=>{
  const track=rail.current;
  if(!track)return;
  const target=Math.max(0,Math.min(positions.current.length-1,index));
  if(positions.current[target]===undefined)return;
  track.scrollTo({left:positions.current[target],behavior:matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.dataset.motion==='off'?'auto':'smooth'});
 };
 return <section id="process" className="section process-section">
  <div className="section-heading">
   <div><p className="eyebrow">03 / YAPIM SÜRECİ</p><h2>Fikirden filme.<br/><span>Her aşamada birlikte.</span></h2></div>
   <p>Bir aşama seçin, ilk fikirden son kurguya kadar filminizi nasıl hazırladığımızı görün.<br/>
    <a className="work-link" href="#production">Kadrajın arkasına geç <ArrowDown size={17}/></a>
   </p>
  </div>
  <div className="process-grid">{phases.map((phase,i)=>
   <button type="button" className="process-card" key={phase.name} onClick={e=>{
    opener.current=e.currentTarget;
    activeStep.current=0;
    setStep(0);
    setSelected(i);
   }} aria-haspopup="dialog" aria-controls="process-dialog">
    <img src={'/images/'+phase.image} alt={phase.alt} width="1200" height="800" loading="lazy" decoding="async"/>
    <span className="process-card-shade"/>
    <span className="process-number">0{i+1} / YAPIM SÜRECİ</span>
    <span className="process-glass">
     <span className="process-title">{phase.name}</span><strong>{phase.subtitle}</strong>
     <span className="process-open">4 aşamayı keşfet <ArrowUpRight size={20}/></span>
    </span>
   </button>
  )}</div>
  <p className="sample-note">Temsili yapım sahneleri yaratıcı sürecimizi anlatır.</p>
 <dialog ref={modal} id="process-dialog" className="process-dialog" aria-labelledby="process-dialog-title" aria-describedby="process-dialog-intro" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target!==modal.current)return;const bounds=e.currentTarget.getBoundingClientRect();if(e.clientX<bounds.left||e.clientX>bounds.right||e.clientY<bounds.top||e.clientY>bounds.bottom)close()}}>{current&&<><div className="process-dialog-head"><div><p className="eyebrow">YAPIM SÜRECİ / 0{selected!+1}</p><h2 id="process-dialog-title">{current.name}</h2><p id="process-dialog-intro">{current.intro}</p></div><button type="button" autoFocus className="process-close" aria-label="Süreç penceresini kapat" onClick={close}><X size={22}/></button></div><div ref={rail} className="process-rail" tabIndex={0} role="region" aria-label="Yapım aşamaları. Sağ ve sol oklarla gezin." onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(step+(e.key==='ArrowRight'?1:-1))}else if(e.key==='Home'||e.key==='End'){e.preventDefault();move(e.key==='Home'?0:current.steps.length-1)}}}>{current.steps.map((s,i)=><article className="process-slide" key={s.title} aria-label={(i+1)+' / '+current.steps.length+': '+s.title}><div className="process-slide-image"><img src={'/images/'+s.image} alt={s.alt} width="1200" height="800" loading={i===step?'eager':'lazy'} decoding="async"/><span>0{i+1} / 0{current.steps.length}</span></div><div className="process-slide-copy"><span className="process-step-label">{current.name} / 0{i+1}</span><h3>{s.title}</h3><p>{s.text}</p><span className="process-detail">{s.detail}</span></div></article>)}</div><div className="process-controls"><div className="process-dots" role="group" aria-label="Aşama seçimi">{current.steps.map((s,i)=><button type="button" key={s.title} aria-label={s.title} aria-current={step===i?'step':undefined} onClick={()=>move(i)}><span/></button>)}</div><span className="process-status" aria-live="polite" aria-atomic="true">{step+1} / {current.steps.length}</span><button type="button" className="process-arrow" aria-label="Önceki aşama" disabled={step===0} onClick={()=>move(step-1)}><ArrowLeft size={20}/></button><button type="button" className="process-arrow" aria-label="Sonraki aşama" disabled={step===current.steps.length-1} onClick={()=>move(step+1)}><ArrowRight size={20}/></button></div></>}</dialog></section>
}

