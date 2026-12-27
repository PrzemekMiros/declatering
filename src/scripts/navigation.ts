export function initNavigation() {
    const controller = new AbortController();
    const { signal } = controller;
    const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
    const header = document.querySelector<HTMLElement>('[data-site-header]');
    const nav = document.getElementById('main-navigation');
    function closeMenu() {
      menuToggle?.setAttribute('aria-expanded', 'false');
      header?.removeAttribute('data-menu-open');
    }
    menuToggle?.addEventListener('click', () => {
      const open = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(open));
      header?.toggleAttribute('data-menu-open', open);
    }, { signal });
    nav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu, { signal }));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && header?.hasAttribute('data-menu-open')) { closeMenu(); menuToggle?.focus(); }
    }, { signal });
    document.addEventListener('click', (event) => {
      if (event.target instanceof Node && !header?.contains(event.target)) closeMenu();
    }, { signal });
    header?.addEventListener('focusout', (event) => {
      if (event.relatedTarget instanceof Node && !header.contains(event.relatedTarget)) closeMenu();
    }, { signal });
    window.matchMedia('(min-width: 1280px)').addEventListener('change', closeMenu, { signal });
    document.addEventListener('simplify:before-leave', () => controller.abort(), { once: true });
}
