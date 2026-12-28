import { useEffect, useRef } from 'react';

export default function DroneFlight() {
  const drone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = drone.current;
    const hero = el?.closest<HTMLElement>('.hero');
    if (!el || !hero || !window.IntersectionObserver || !window.ResizeObserver) return;

    const reduced = matchMedia('(prefers-reduced-motion:reduce)');
    const touch = matchMedia('(max-width:760px), (hover:none), (pointer:coarse)');
    let frame = 0, start = 0, height = 1, visible = false, enabled = false;

    const paint = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      const p = Math.max(0, Math.min(1, (scrollY - start) / height));
      const drift = touch.matches ? p * .7 : p;
      el.style.transform = `translate3d(${-12*drift}px,${24*drift}px,0) rotate(${-4+2*drift}deg)`;
      // Use the same frame as the drone. Scrolling replaces pointer parallax on touch.
      if (touch.matches) {
        hero.style.setProperty('--pan-x', `${p * 12}px`);
        hero.style.setProperty('--pan-y', `${p * -18}px`);
      }
    };
    const schedule = () => {
      if (visible && !frame && !document.hidden) frame = requestAnimationFrame(paint);
    };
    const measure = () => {
      if (!visible) return;
      const rect = hero.getBoundingClientRect();
      start = scrollY + rect.top;
      height = Math.max(1, rect.height);
      schedule();
    };
    const resize = new ResizeObserver(measure);
    const pause = () => {
      visible = false;
      cancelAnimationFrame(frame);
      frame = 0;
      resize.disconnect();
      window.removeEventListener('scroll', schedule);
      document.removeEventListener('visibilitychange', measure);
    };
    const observer = new IntersectionObserver(entries => {
      if (!enabled || !entries[entries.length-1].isIntersecting) return pause();
      visible = true;
      resize.observe(hero);
      window.addEventListener('scroll', schedule, {passive:true});
      document.addEventListener('visibilitychange', measure);
      measure();
    });
    const stop = () => {
      enabled = false;
      observer.disconnect();
      pause();
      el.style.removeProperty('transform');
      hero.style.removeProperty('--pan-x');
      hero.style.removeProperty('--pan-y');
    };
    const sync = () => {
      if (reduced.matches || document.documentElement.dataset.motion === 'off') return stop();
      enabled = true;
      observer.observe(hero);
    };
    sync();
    reduced.addEventListener('change', sync);
    touch.addEventListener('change', schedule);
    window.addEventListener('gamma-motion', sync);
    return () => {
      stop();
      reduced.removeEventListener('change', sync);
      touch.removeEventListener('change', schedule);
      window.removeEventListener('gamma-motion', sync);
    };
  }, []);
  return <div ref={drone} className="drone-flight" aria-hidden="true"/>;
}
