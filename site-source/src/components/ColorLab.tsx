import { useEffect, useState } from 'react';

const preference = 'gamma-reduce-motion';
function applyMotion(reduce: boolean) {
  document.documentElement.dataset.motion = reduce ? 'off' : 'on';
  window.dispatchEvent(new Event('gamma-motion'));
}

export function useSiteMotion() {
  const [off, setOff] = useState(false);
  useEffect(() => {
    const system = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      let reduce = system.matches;
      try { reduce ||= localStorage.getItem(preference) === '1' } catch { /* Private mode */ }
      setOff(reduce);
      applyMotion(reduce);
    };
    sync();
    system.addEventListener('change', sync);
    return () => system.removeEventListener('change', sync);
  }, []);

  const toggleMotion = () => {
    const reduce = !off;
    try {
      if (reduce) localStorage.setItem(preference,'1');
      else localStorage.removeItem(preference);
    } catch { /* Keep the setting in memory for this visit. */ }
    setOff(reduce);
    applyMotion(reduce);
  };

  // On supported browsers the compositor can drive the progress bar without scroll events.
  useEffect(() => {
    if (off || !('ResizeObserver' in window) || CSS.supports('animation-timeline: scroll()')) return;
    const bar = document.querySelector<HTMLElement>('.reading-progress');
    let frame = 0, max = 1;
    const paint = () => {
      frame = 0;
      const ratio = Math.max(0, Math.min(1, scrollY / max));
      bar?.style.setProperty('transform','scaleX(' + ratio + ')');
    };
    const scroll = () => { if (!frame && !document.hidden) frame = requestAnimationFrame(paint) };
    const measure = () => { max = Math.max(1, document.documentElement.scrollHeight - innerHeight); scroll() };
    const resize = new ResizeObserver(measure);
    resize.observe(document.body);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', scroll, {passive:true});
    return () => {
      cancelAnimationFrame(frame);
      bar?.style.removeProperty('transform');
      resize.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', scroll);
    };
  }, [off]);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const contact = document.querySelector('#contact');
    const heroActions = document.querySelector('.hero-actions');
    const root = document.documentElement;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === contact) root.classList.toggle('at-contact', entry.isIntersecting);
        if (entry.target === heroActions) root.classList.toggle('past-intro', entry.boundingClientRect.bottom < 0);
      }
    });
    if (contact) observer.observe(contact);
    if (heroActions) observer.observe(heroActions);
    return () => { observer.disconnect(); root.classList.remove('at-contact','past-intro') };
  }, []);

  useEffect(() => {
    if (off || !('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Leave the text painted when coming from a direct link or restoring a previous position.
    const running = new Set<Animation>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (document.hidden || entry.boundingClientRect.top < innerHeight * .62 || !entry.target.animate) continue;
        const row = entry.target.matches('summary h3');
        const transition = entry.target.animate([
          {opacity:.65, transform:row?'translateX(-18px)':'translateY(16px)'},
          {opacity:1, transform:'translate(0,0)'}
        ], {duration:row?480:430, easing:'cubic-bezier(.22,.75,.25,1)'});
        running.add(transition);
        transition.onfinish = () => running.delete(transition);
      }
    }, {rootMargin:'0px 0px 12px'});
    document.querySelectorAll('.section-heading,.studio-grid>div,.contact-grid>div:first-child,.process-card,.service-list summary h3,.team-person')
      .forEach(el => observer.observe(el));
    return () => { observer.disconnect(); running.forEach(a => a.cancel()) };
  }, [off]);

  useEffect(() => {
    const hero = document.querySelector<HTMLElement>('.hero');
    if (!hero || off) return;
    const desktop = matchMedia('(min-width:761px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    let frame=0, x=0, y=0;
    function reset() {
      cancelAnimationFrame(frame);
      frame=0;
      hero?.style.removeProperty('--look-x');
      hero?.style.removeProperty('--look-y');
    }
    function move(e:PointerEvent) {
      if (e.pointerType === 'touch' || document.hidden) return;
      x=(e.clientX/innerWidth-.5)*18;
      y=(e.clientY/innerHeight-.5)*12;
      if (!frame) frame=requestAnimationFrame(()=>{
        frame=0;
        hero?.style.setProperty('--look-x',x+'px');
        hero?.style.setProperty('--look-y',y+'px');
      });
    }
    const stop = () => {
      hero.removeEventListener('pointermove',move);
      hero.removeEventListener('pointerleave',reset);
      reset();
    };
    const sync = () => {
      if (!desktop.matches) return stop();
      hero.addEventListener('pointermove',move,{passive:true});
      hero.addEventListener('pointerleave',reset);
    };
    sync();
    desktop.addEventListener('change',sync);
    return () => { stop(); desktop.removeEventListener('change',sync) };
  }, [off]);
  return {off,toggleMotion};
}
