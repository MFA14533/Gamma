import {useState} from 'react';
import {Instagram, MessageCircle} from 'lucide-react';
import {portfolioItems, type PortfolioKind} from '../data/portfolio.ts';

const instagramUrl = 'https://www.instagram.com/gamma_productions03/';
const safeMediaUrl = (value: string) => /^\/(?!\/)/.test(value) || /^https:\/\//i.test(value);
const publishedItems = portfolioItems.filter(item => item.published && safeMediaUrl(item.src)
  && (item.mediaType !== 'video' || safeMediaUrl(item.poster)));

type Props = {onPick?: (service: string) => void};

export default function Portfolio({onPick}: Props) {
  const [filter, setFilter] = useState<PortfolioKind | 'Tümü'>('Tümü');
  const filters: (PortfolioKind | 'Tümü')[] = ['Tümü', ...new Set(publishedItems.map(item => item.kind))];
  const visibleItems = filter === 'Tümü' ? publishedItems : publishedItems.filter(item => item.kind === filter);

  return <section id="portfolio" className="section work-section" aria-labelledby="work-title">
    <div className="section-heading">
      <div><p className="eyebrow">GÖRSEL KONSEPTLER</p><h2 id="work-title">Bir fikrin<br/><span>üç farklı kadrajı.</span></h2></div>
      <p>Markanızın görsel dilini birlikte şekillendirelim. Bu konseptler, farklı anlatım yaklaşımlarını keşfetmek için hazırlandı.</p>
    </div>

    {publishedItems.length === 0 ? <div className="work-connect">
      <div className="work-connect-copy">
        <span className="work-handle"><Instagram size={22} aria-hidden="true"/> @gamma_productions03</span>
        <h3>Setten ekrana.</h3>
        <p>Film ve kamera arkası paylaşımlarımızı Instagram’da inceleyin. Markanız için nasıl bir hikâye kurabileceğimizi birlikte konuşalım.</p>
      </div>
      <div className="work-actions">
        <a className="button red" href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram’da inceleyin <Instagram size={19} aria-hidden="true"/></a>
        <a className="text-link" href="#contact">Projenizi Başlatın <MessageCircle size={19} aria-hidden="true"/></a>
      </div>
    </div> : <>
      {filters.length > 2 && <div className="work-filters" role="group" aria-label="Görsel yaklaşım seçin">
        {filters.map(kind => <button key={kind} type="button" aria-pressed={filter === kind} onClick={() => setFilter(kind)}>{kind}</button>)}
      </div>}
      <p className="work-count" role="status">{visibleItems.length} içerik{filter === 'Tümü' ? '' : ` · ${filter}`}</p>
      <div className="work-grid">
        {visibleItems.map(item => <article className={`work-card work-${item.orientation}`} key={item.id}>
          <figure className="work-media">
            {item.mediaType === 'video'
              ? <video controls playsInline preload="none" poster={item.poster} aria-label={`${item.title} — ${item.kind}`} width={item.orientation === 'portrait' ? 1080 : 1920} height={item.orientation === 'portrait' ? 1920 : 1080}>
                  <source src={item.src}/>
                  {item.captions && safeMediaUrl(item.captions) && <track kind="captions" src={item.captions} srcLang="tr" label="Türkçe"/>}
                  Tarayıcınız video oynatmayı desteklemiyor. <a href={item.src}>Videoyu açın</a>.
                </video>
              : <img src={item.src} alt={item.alt} width={item.orientation === 'portrait' ? 1080 : 1600} height={item.orientation === 'portrait' ? 1920 : 900} loading="lazy" decoding="async"/>}
          </figure>
          <div className="work-card-copy">
            <p className="work-kind">{item.isConcept ? 'Görsel konsept · ' : ''}{item.kind}{item.client ? ` · ${item.client}` : ''}</p>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            {item.service && onPick && <button className="text-link" type="button" onClick={() => onPick(item.service!)}>Bu yaklaşımı konuşalım <MessageCircle size={17} aria-hidden="true"/></button>}
            {item.externalUrl && /^https:\/\//i.test(item.externalUrl) && <a className="text-link" href={item.externalUrl} target="_blank" rel="noopener noreferrer">Projenin paylaşımını açın</a>}
          </div>
        </article>)}
      </div>
      <div className="work-actions work-footer"><a className="button red" href="#contact">Projenizi Başlatın</a><a className="text-link" href={instagramUrl} target="_blank" rel="noopener noreferrer">Film ve set arkası paylaşımlarımız <Instagram size={19} aria-hidden="true"/></a></div>
    </>}
  </section>;
}

