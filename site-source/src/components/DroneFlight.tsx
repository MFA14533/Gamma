import { useEffect, useRef } from 'react';

export default function DroneFlight() {
  const drone = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = drone.current;
    const hero = el?.closest<HTMLElement>('.hero');
    if (!el || !hero || !window.IntersectionObserver || !window.ResizeObserver) return;

    const compact = matchMedia('(max-width:760px), (prefers-reduced-motion:reduce)');
    let frame = 0, start = 0, height = 1, visible = false, enabled = false;

    const paint = () => {
      frame = 0;
      if (!visible || document.hidden) return;
      const p = Math.max(0, Math.min(1, (scrollY - start) / height));
      el.style.transform = `translate3d(${-12*p}px,${24*p}px,0) rotate(${-4+2*p}deg)`;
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
    };
    const sync = () => {
      if (compact.matches || document.documentElement.dataset.motion === 'off') return stop();
      enabled = true;
      observer.observe(hero);
    };
    sync();
    compact.addEventListener('change', sync);
    window.addEventListener('gamma-motion', sync);
    return () => {
      stop();
      compact.removeEventListener('change', sync);
      window.removeEventListener('gamma-motion', sync);
    };
  }, []);
  return <div ref={drone} className="drone-flight" aria-hidden="true"/>;
}
