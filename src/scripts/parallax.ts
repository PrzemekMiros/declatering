import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initParallax() {
  const main = document.querySelector('main');
  if (!main) return () => {};
  const media = gsap.matchMedia();
  const controller = new AbortController();
  let disposed = false;
  let refreshFrame = 0;
  const refresh = () => {
    cancelAnimationFrame(refreshFrame);
    refreshFrame = requestAnimationFrame(() => { if (!disposed) ScrollTrigger.refresh(); });
  };

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const animations: gsap.core.Tween[] = [];
    main.querySelectorAll<HTMLElement>('[data-parallax-frame]').forEach((frame) => {
      const image = frame.querySelector<HTMLElement>('[data-parallax-image]');
      if (!image) return;
      const travel = () => window.innerWidth < 768 ? 12 : 16;
      const scale = () => 1 + (travel() + 2) / 50;
      animations.push(gsap.fromTo(image, { yPercent: () => -travel(), scale }, {
        yPercent: travel, scale, ease: 'none',
        scrollTrigger: {
          trigger: frame, start: 'clamp(top 90%)', end: 'clamp(bottom 10%)',
          scrub: true, invalidateOnRefresh: true,
        },
      }));
    });
    main.querySelectorAll<HTMLElement>('[data-contact-fan]').forEach((photo, index) => {
      const direction = index % 2 === 0 ? -1 : 1;
      animations.push(gsap.fromTo(photo, {
        xPercent: 0, rotation: 0, transformOrigin: '50% 90%',
      }, {
        xPercent: () => direction * (window.innerWidth < 768 ? 4 : 6),
        rotation: direction * 4,
        ease: 'none',
        scrollTrigger: {
          trigger: photo.closest('section'),
          start: 'clamp(top 90%)', end: 'clamp(top 15%)',
          scrub: true, invalidateOnRefresh: true,
        },
      }));
    });
    main.querySelectorAll<HTMLElement>('[data-scroll-logo]').forEach((logo) => {
      animations.push(gsap.fromTo(logo, { rotation: 0 }, {
        rotation: 180, ease: 'none',
        scrollTrigger: {
          trigger: logo.parentElement,
          start: 'clamp(top bottom)', end: 'clamp(bottom top)',
          scrub: true, invalidateOnRefresh: true,
        },
      }));
    });
    const onPause = (event: Event) => {
      const paused = (event as CustomEvent<boolean>).detail;
      animations.forEach((animation) => {
        if (paused) {
          animation.scrollTrigger?.getTween()?.pause();
          animation.scrollTrigger?.disable(false);
        } else animation.scrollTrigger?.enable(false);
      });
    };
    document.addEventListener('simplify:motion-pause', onPause);
    refresh();
    return () => {
      document.removeEventListener('simplify:motion-pause', onPause);
      animations.forEach((animation) => { animation.scrollTrigger?.kill(); animation.revert(); });
    };
  });

  const resize = new ResizeObserver(refresh);
  resize.observe(main);
  main.querySelectorAll('img').forEach((image) => image.addEventListener('load', refresh, { signal: controller.signal }));
  document.fonts.ready.then(() => { if (!disposed) refresh(); });
  return () => {
    disposed = true;
    cancelAnimationFrame(refreshFrame);
    controller.abort();
    resize.disconnect();
    media.revert();
  };
}
