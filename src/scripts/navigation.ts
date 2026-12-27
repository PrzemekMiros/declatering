export function initNavigation() {
    const controller = new AbortController();
    const { signal } = controller;
    const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
    const header = document.querySelector<HTMLElement>('[data-site-header]');
    const nav = document.getElementById('main-navigation');
    const menuClose = nav?.querySelector<HTMLButtonElement>('[data-menu-close]');
    let previousOverflow: string | null = null;
    const topbar = header?.querySelector<HTMLElement>('[data-header-topbar]');
    const updateSticky = () => {
      if (header && topbar) header.toggleAttribute('data-stuck', window.scrollY >= topbar.offsetHeight);
    };
    const measureHeader = () => {
      if (header && topbar) header.style.setProperty('--header-offset', `-${topbar.offsetHeight}px`);
      updateSticky();
    };
    const resize = new ResizeObserver(measureHeader);
    if (topbar) resize.observe(topbar);
    measureHeader();
    window.addEventListener('scroll', updateSticky, { passive: true, signal });
    function closeMenu() {
      menuToggle?.setAttribute('aria-expanded', 'false');
      header?.removeAttribute('data-menu-open');
      if (previousOverflow !== null) {
        document.documentElement.style.overflow = previousOverflow;
        previousOverflow = null;
      }
    }
    menuToggle?.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      if (!open) { closeMenu(); return; }
      previousOverflow = document.documentElement.style.overflow;
      document.documentElement.style.overflow = 'hidden';
      menuToggle.setAttribute('aria-expanded', String(open));
      header?.toggleAttribute('data-menu-open', open);
      menuClose?.focus();
    }, { signal });
    menuClose?.addEventListener('click', () => { closeMenu(); menuToggle?.focus(); }, { signal });
    nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu, { signal }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header?.hasAttribute('data-menu-open')) { closeMenu(); menuToggle?.focus(); }
      if (event.key === 'Tab' && header?.hasAttribute('data-menu-open')) {
        const items = Array.from(nav?.querySelectorAll<HTMLElement>('button, a[href]') ?? []).filter((item) => item.getClientRects().length);
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }, { signal });
    document.addEventListener('click', (event) => {
      if (event.target instanceof Node && !header?.contains(event.target)) closeMenu();
    }, { signal });
    header?.addEventListener('focusout', (event) => {
      if (event.relatedTarget instanceof Node && !header.contains(event.relatedTarget)) closeMenu();
    }, { signal });
    window.matchMedia('(min-width: 1280px)').addEventListener('change', closeMenu, { signal });
    document.addEventListener('simplify:before-leave', () => { closeMenu(); controller.abort(); resize.disconnect(); }, { once: true });
}
