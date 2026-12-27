import gsap from 'gsap';

export function initNavigation() {
  const controller = new AbortController();
  const { signal } = controller;
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const label = toggle?.querySelector('[data-menu-label]');
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  const nav = document.getElementById('main-navigation');
  const topbar = header?.querySelector<HTMLElement>('[data-header-topbar]');
  const desktop = window.matchMedia('(min-width: 1280px)');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const links = Array.from(nav?.querySelectorAll('a') ?? []);
  let animation: gsap.core.Timeline | undefined;
  let previousOverflow: string | null = null;

  function measureHeader() {
    if (header && topbar) {
      header.style.setProperty('--header-offset', `-${topbar.offsetHeight}px`);
      header.toggleAttribute('data-stuck', window.scrollY >= topbar.offsetHeight);
      const bottom = toggle?.parentElement?.getBoundingClientRect().bottom ?? 64;
      header.style.setProperty('--menu-content-top', `${Math.max(144, bottom + 64)}px`);
    }
  }
  const resize = new ResizeObserver(measureHeader);
  if (topbar) resize.observe(topbar);
  measureHeader();
  window.addEventListener('scroll', measureHeader, { passive: true, signal });

  function finishClose() {
    header?.removeAttribute('data-menu-open');
    if (nav) { nav.inert = false; gsap.set(nav, { clearProps: 'clipPath' }); }
    gsap.set(links, { clearProps: 'transform,opacity' });
    if (previousOverflow !== null) {
      document.documentElement.style.overflow = previousOverflow;
      previousOverflow = null;
    }
  }
  function closeMenu(immediate = false) {
    animation?.kill();
    toggle?.setAttribute('aria-expanded', 'false');
    if (label) label.textContent = 'MENU';
    if (immediate || reduced.matches || !header?.hasAttribute('data-menu-open')) { finishClose(); return; }
    if (nav) nav.inert = true;
    animation = gsap.timeline({ onComplete: finishClose })
      .to(links, { opacity: 0, y: -10, duration: 0.15, stagger: 0.015 })
      .to(nav, { clipPath: 'inset(0 0 100% 0)', duration: 0.35, ease: 'power3.inOut' }, 0.08);
  }
  function openMenu() {
    if (!nav || desktop.matches) return;
    animation?.kill();
    measureHeader();
    if (previousOverflow === null) previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    header?.setAttribute('data-menu-open', '');
    nav.inert = false;
    toggle?.setAttribute('aria-expanded', 'true');
    if (label) label.textContent = 'ZAMKNIJ';
    if (reduced.matches) {
      gsap.set(nav, { clearProps: 'clipPath' });
      gsap.set(links, { clearProps: 'transform,opacity' });
      return;
    }
    animation = gsap.timeline()
      .fromTo(nav, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.55, ease: 'power3.inOut' })
      .fromTo(links, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.065, ease: 'power2.out' }, 0.22);
  }
  toggle?.addEventListener('click', () => {
    if (toggle.getAttribute('aria-expanded') === 'true') closeMenu(); else openMenu();
  }, { signal });
  header?.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => closeMenu(true), { signal }));
  document.addEventListener('keydown', (event) => {
    if (!header?.hasAttribute('data-menu-open')) return;
    if (event.key === 'Escape') { closeMenu(); toggle?.focus(); }
    if (event.key === 'Tab') {
      const items = Array.from(header.querySelectorAll<HTMLElement>('button, a[href]')).filter((item) => item.getClientRects().length && !item.closest('[inert]'));
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }
  }, { signal });
  desktop.addEventListener('change', () => closeMenu(true), { signal });
  reduced.addEventListener('change', () => closeMenu(true), { signal });
  document.addEventListener('simplify:before-leave', () => {
    closeMenu(true);
    controller.abort();
    resize.disconnect();
  }, { once: true });
}
