import barba from '@barba/core';
import gsap from 'gsap';
import { initParallax } from './parallax';
import { initHomeMotion } from './home-motion';
import { initContactForm } from './contact-form';
import { initNavigation } from './navigation';

const curtain = document.querySelector<HTMLElement>('[data-page-curtain]')!;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const scrollPositions = new Map<string, { x: number; y: number }>();
let stopParallax: (() => void) | undefined;
let entrance: gsap.Context | undefined;
let motion: gsap.core.Tween | undefined;
let navigating = false;

function openLinkedOffer() {
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch { return; }
  const target = document.getElementById(id);
  if (target instanceof HTMLDetailsElement) target.open = true;
}

function startPage() {
  initNavigation();
  initContactForm();
  initHomeMotion();
  openLinkedOffer();
  stopParallax = initParallax();
  document.querySelectorAll<HTMLVideoElement>('video[autoplay]').forEach((video) => {
    video.muted = true;
    void video.play().catch(() => {});
  });
}

function stopPage() {
  document.dispatchEvent(new Event('simplify:before-leave'));
  entrance?.revert();
  stopParallax?.();
  document.querySelectorAll('video').forEach((video) => video.pause());
}

function resetCurtain() {
  motion?.kill();
  gsap.set(curtain, { yPercent: 100, autoAlpha: 0 });
  curtain.style.pointerEvents = '';
  document.querySelectorAll<HTMLElement>('[data-barba="container"]').forEach((container) => { container.inert = false; });
  navigating = false;
}

function animateCurtain(y: number, duration: number) {
  return new Promise<void>((resolve) => {
    motion = gsap.to(curtain, {
      yPercent: y, duration, ease: 'power3.inOut',
      onComplete: resolve, onInterrupt: resolve,
    });
  });
}

function revealContent(delay = 0) {
  if (reduced.matches || location.hash || window.scrollY > 50) return;
  entrance = gsap.context(() => {
    const elements = document.querySelectorAll('[data-page-enter]');
    if (!elements.length) return;
    gsap.fromTo(elements, { y: 32, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.7, stagger: 0.08, delay,
      ease: 'power2.out', clearProps: 'transform,opacity',
    });
  });
}

function scrollToDestination(url: string, restore: boolean) {
  const destination = new URL(url, location.href);
  let target: HTMLElement | null = null;
  try { target = document.getElementById(decodeURIComponent(destination.hash.slice(1))); } catch {}
  const saved = restore ? scrollPositions.get(destination.href) : undefined;
  if (saved) window.scrollTo({ left: saved.x, top: saved.y, behavior: 'instant' });
  else if (target) {
    const header = document.querySelector<HTMLElement>('[data-site-header]');
    const topbar = header?.querySelector<HTMLElement>('[data-header-topbar]');
    const offset = Math.max(
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0,
      header ? header.offsetHeight - (topbar?.offsetHeight || 0) + 24 : 0,
    );
    window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - offset, behavior: 'instant' });
  } else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
}

barba.init({
  timeout: 10000,
  preventRunning: true,
  prevent: ({ el, href }) => {
    const destination = new URL(href, location.href);
    // Native same-page anchors retain hashchange, offer expansion and keyboard behavior.
    return el.hasAttribute('download') ||
      (destination.pathname.replace(/\/$/, '') === location.pathname.replace(/\/$/, '') && destination.search === location.search);
  },
  requestError: () => { resetCurtain(); return true; },
  transitions: [{
    name: 'simplify-curtain',
    once() {
      history.scrollRestoration = 'manual';
      resetCurtain();
      startPage();
      revealContent();
    },
    async leave({ current }) {
      navigating = true;
      scrollPositions.set(current.url.href, { x: scrollX, y: scrollY });
      current.container.inert = true;
      curtain.style.pointerEvents = 'auto';
      if (!reduced.matches) {
        gsap.set(curtain, { yPercent: 100, autoAlpha: 1 });
        await animateCurtain(0, 0.45);
      }
      stopPage();
    },
    beforeEnter({ current, next }) {
      // Remove the previous DOM before initializing document-level selectors.
      barba.dom.removeContainer(current.container);
      next.container.inert = true;
      const page = new DOMParser().parseFromString(next.html, 'text/html');
      document.title = page.title;
      const description = page.querySelector<HTMLMetaElement>('meta[name="description"]');
      if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description.content);
      for (const selector of ['link[rel="canonical"]', 'link[rel="alternate"][type="text/markdown"]']) {
        const incoming = page.querySelector(selector);
        const existing = document.querySelector(selector);
        if (incoming && existing) existing.setAttribute('href', incoming.getAttribute('href')!);
      }
    },
    async enter({ next, trigger }) {
      startPage();
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      scrollToDestination(next.url.href, trigger === 'back' || trigger === 'forward' || trigger === 'popstate');
      revealContent(0.2);
      if (!reduced.matches) await animateCurtain(-100, 0.65);
      resetCurtain();
      let target = next.container.querySelector<HTMLElement>('h1');
      if (location.hash) {
        try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))) || target; } catch {}
      }
      if (target) { target.tabIndex = -1; target.focus({ preventScroll: true }); }
      const announcer = document.querySelector('[data-route-announcer]');
      if (announcer) announcer.textContent = document.title;
    },
  }],
});

document.addEventListener('click', (event) => {
  if (!navigating) return;
  if (event.target instanceof Element && event.target.closest('a')) event.preventDefault();
}, true);
// Reopen and position same-page offers even when the URL hash has not changed.
// Browsers do not emit hashchange for a second click on the same fragment.
const anchorController = new AbortController();
document.addEventListener('click', (event) => {
  if (event.defaultPrevented || navigating || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
  const destination = new URL(link.href, location.href);
  if (!destination.hash || destination.origin !== location.origin || destination.pathname !== location.pathname || destination.search !== location.search) return;
  let target: HTMLElement | null;
  try { target = document.getElementById(decodeURIComponent(destination.hash.slice(1))); } catch { return; }
  if (!target) return;
  event.preventDefault();
  if (target instanceof HTMLDetailsElement) target.open = true;
  if (location.hash !== destination.hash) history.pushState(history.state, '', destination.href);
  scrollToDestination(destination.href, false);
  const focusTarget = target instanceof HTMLDetailsElement ? target.querySelector<HTMLElement>('summary') : target;
  if (focusTarget) { focusTarget.tabIndex = -1; focusTarget.focus({ preventScroll: true }); }
}, { signal: anchorController.signal });
window.addEventListener('hashchange', openLinkedOffer);
reduced.addEventListener('change', () => {
  if (reduced.matches) { motion?.progress(1); entrance?.revert(); }
});
window.addEventListener('pageshow', (event) => { if (event.persisted) resetCurtain(); });
if (import.meta.hot) import.meta.hot.dispose(() => { anchorController.abort(); stopPage(); resetCurtain(); barba.destroy(); });
