import { Film, Building, Plane, Smartphone, SlidersHorizontal, Clapperboard } from 'lucide-react';
import { services } from '../data/services.ts';
const icons = [Film, Building, Plane, Smartphone, SlidersHorizontal, Clapperboard];
export default function Services({ onPick }: { onPick: (service: string) => void }) {
  return <section className="section services" id="services" aria-labelledby="services-title">
    <div className="section-heading">
      <div><p className="eyebrow">NE YAPIYORUZ?</p><h2 id="services-title">Elazığ’da video prodüksiyon.<br/><span>Fikrinize uygun bir çözüm.</span></h2></div>
      <p>Reklam filminden son renk dokunuşuna: hedefinizi dinliyor, kapsamı birlikte belirliyor ve ihtiyacınıza uygun bir üretim planı hazırlıyoruz.</p>
    </div>
    <div className="service-cards">{services.map((service, i) => {
      const Icon = icons[i];
      return <article className="service-card" key={service.title}>
        <Icon className="service-icon" size={28} aria-hidden="true"/>
        <p className="service-kicker">{service.tag}</p>
        <h3>{service.title}</h3><p className="service-description">{service.text}</p>
        <ul>{service.items.map(item => <li key={item}>{item}</li>)}</ul>
        <button type="button" onClick={() => onPick(service.title)} aria-label={`${service.title} için teklif alın`}>Bu hizmet için teklif alın</button>
      </article>;
    })}</div>
  </section>;
}
