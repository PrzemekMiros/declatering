import gsap from 'gsap';

// Keep cards, media and interactive widgets together. Their children can have
// independent transforms (parallax, carousel, form steps and menu links).
const groups = 'article, figure, details, blockquote, li, [data-form-shell], [data-reveal]';
const targets = [
  '[data-site-header]',
  `main :is(${groups}, h1, h2, h3, p, a, .font-signature, [data-motion-toggle])`,
  'footer :is(h2, p, a)',
  'footer > div > div > span',
].join(',');

export function initReveals(afterTransition: boolean) {
  const root = document.querySelector<HTMLElement>('[data-barba="container"]');
  if (!root || !('IntersectionObserver' in window)) return;

  const media = gsap.matchMedia();
  media.add('(prefers-reduced-motion: no-preference)', () => {
    let paused = false;
    let initial = true;
    const active = new Map<HTMLElement, gsap.core.Tween>();

    function reveal(element: HTMLElement, delay: number, firstScreen = false) {
      if (paused || element.matches(':focus-within')) return;
      const header = element.hasAttribute('data-site-header');
      const large = element.matches('figure, article, [data-form-shell]');
      const tween = gsap.from(element, {
        opacity: firstScreen ? 0.65 : 0,
        ...(header ? {} : { y: firstScreen ? 8 : large ? 22 : 14 }),
        duration: large ? 0.75 : 0.55,
        delay,
        ease: 'power3.out',
        clearProps: header ? 'opacity' : 'opacity,transform',
        onComplete: () => { active.delete(element); },
      });
      active.set(element, tween);
    }

    const observer = new IntersectionObserver((entries) => {
      let index = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        observer.unobserve(element);
        // Keep restored positions and deep links readable immediately.
        if (initial && (location.hash || window.scrollY > 50)) continue;
        const delay = initial && afterTransition ? 0.22 : 0;
        reveal(element, delay + Math.min(index++, 4) * 0.055, initial && !afterTransition);
      }
      initial = false;
    }, { rootMargin: '0px 0px 32px' });

    root.querySelectorAll<HTMLElement>(targets).forEach((element) => {
      if (!element.parentElement?.closest(groups)) observer.observe(element);
    });

    const controller = new AbortController();
    const { signal } = controller;
    root.addEventListener('focusin', ({ target }) => {
      if (!(target instanceof Element)) return;
      for (const [element, tween] of active) {
        if (element.contains(target)) tween.progress(1);
      }
    }, { signal });
    root.addEventListener('toggle', ({ target }) => {
      if (!(target instanceof HTMLDetailsElement)) return;
      const content = target.querySelector<HTMLElement>(':scope > summary + *');
      if (!content) return;
      active.get(content)?.progress(1);
      if (target.open) reveal(content, 0);
    }, { capture: true, signal });
    document.addEventListener('simplify:motion-pause', (event) => {
      paused = (event as CustomEvent<boolean>).detail;
      if (paused) active.forEach((tween) => tween.progress(1));
    }, { signal });

    return () => {
      controller.abort();
      observer.disconnect();
      active.forEach((tween) => tween.revert());
      active.clear();
    };
  });
  return () => media.revert();
}
