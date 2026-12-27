import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initHomeMotion() {
  const main = document.querySelector<HTMLElement>('main');
  const track = main?.querySelector<HTMLElement>('[data-hero-marquee]');
  const toggle = main?.querySelector<HTMLButtonElement>('[data-motion-toggle]');
  if (!main || !track || !toggle) return;

  const media = gsap.matchMedia();
  let disposed = false;

  document.fonts.ready.then(() => {
    if (disposed) return;
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const original = track.querySelector<HTMLElement>('[data-marquee-copy]')!;
      const heading = track.parentElement!;
      let marquee: gsap.core.Tween | undefined;
      let paused = false;
      let inView = true;
      let resizeFrame = 0;
      let previousWidth = 0;

      track.setAttribute('data-marquee', '');
      toggle.hidden = false;

      const syncPlayback = () => {
        marquee?.paused(paused || !inView || document.hidden);
      };

      const rebuildMarquee = () => {
        resizeFrame = 0;
        const progress = marquee?.progress() ?? 0;
        marquee?.kill();
        track.querySelectorAll('[data-marquee-clone]').forEach((clone) => clone.remove());
        const width = original.getBoundingClientRect().width;
        if (!width) return;
        const copies = Math.max(2, Math.ceil(heading.clientWidth / width) + 1);
        for (let index = 1; index < copies; index++) {
          const clone = original.cloneNode(true) as HTMLElement;
          clone.removeAttribute('data-marquee-copy');
          clone.setAttribute('data-marquee-clone', '');
          track.append(clone);
        }
        // A whole repeated phrase is one cycle, including its trailing space.
        marquee = gsap.fromTo(track, { x: 0 }, {
          x: -width,
          duration: width / (window.innerWidth < 768 ? 32 : 48),
          repeat: -1,
          ease: 'none',
          paused: true,
        });
        marquee.progress(progress);
        syncPlayback();
      };

      const onToggle = () => {
        paused = !paused;
        toggle.setAttribute('aria-pressed', String(paused));
        const label = paused ? 'Wznów animacje' : 'Wstrzymaj animacje';
        toggle.setAttribute('aria-label', label);
        toggle.title = label;
        document.dispatchEvent(new CustomEvent('simplify:motion-pause', { detail: paused }));
        syncPlayback();
      };
      toggle.addEventListener('click', onToggle);
      document.addEventListener('visibilitychange', syncPlayback);

      const intersection = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        syncPlayback();
      });
      intersection.observe(heading);

      const resize = new ResizeObserver(() => {
        // Accordion changes update trigger positions without restarting the text.
        const width = heading.clientWidth;
        if (width !== previousWidth) {
          previousWidth = width;
          if (!resizeFrame) resizeFrame = requestAnimationFrame(rebuildMarquee);
        }
        ScrollTrigger.refresh();
      });
      resize.observe(main);
      rebuildMarquee();

      return () => {
        marquee?.kill();
        resize.disconnect();
        intersection.disconnect();
        cancelAnimationFrame(resizeFrame);
        document.removeEventListener('visibilitychange', syncPlayback);
        toggle.removeEventListener('click', onToggle);
        track.querySelectorAll('[data-marquee-clone]').forEach((clone) => clone.remove());
        track.removeAttribute('data-marquee');
        gsap.set(track, { clearProps: 'transform' });
        toggle.hidden = true;
        toggle.setAttribute('aria-pressed', 'false');
        toggle.setAttribute('aria-label', 'Wstrzymaj animacje');
        toggle.title = 'Wstrzymaj animacje';
      };
    });
  });

  const cleanup = () => { disposed = true; media.revert(); };
  document.addEventListener('simplify:before-leave', cleanup, { once: true });
  if (import.meta.hot) import.meta.hot.dispose(cleanup);
}
