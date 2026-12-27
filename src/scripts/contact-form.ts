import gsap from 'gsap';

export function initContactForm() {
  const form = document.querySelector<HTMLFormElement>('[data-contact-form]');
  if (!form || form.dataset.multistepReady) return;
  form.dataset.multistepReady = 'true';
  const controller = new AbortController();
  const { signal } = controller;
  const steps = [...form.querySelectorAll<HTMLElement>('[data-form-step]')];
  const indicators = [...form.querySelectorAll<HTMLButtonElement>('[data-step-indicator]')];
  const progress = form.querySelector<HTMLElement>('[data-form-progress]')!;
  const viewport = form.querySelector<HTMLElement>('[data-form-viewport]')!;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const status = form.querySelector<HTMLElement>('[data-step-status]')!;
  const next = form.querySelector<HTMLButtonElement>('[data-form-next]')!;
  const back = form.querySelector<HTMLButtonElement>('[data-form-back]')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const notice = form.querySelector<HTMLElement>('#form-availability')!;
  const rooms = [...form.querySelectorAll<HTMLInputElement>('[data-room]')];
  const roomsValue = form.querySelector<HTMLInputElement>('[data-rooms-value]')!;
  const error = form.querySelector<HTMLElement>('#rooms-error')!;
  const names = indicators.map((indicator) => indicator.dataset.stepLabel);
  const reassurance = form.querySelector<HTMLElement>('[data-form-reassurance]')!;
  let current = 0;
  let submitting = false;
  let transitioning = false;
  let transition: gsap.core.Timeline | undefined;

  // Validate the visible step ourselves, so hidden required fields never steal focus.
  // Keep fields enabled: every answer must be included in the final native POST.
  form.noValidate = true;
  progress.hidden = false;

  function validateRooms(showError = true) {
    const valid = rooms.some((room) => room.checked);
    rooms[0].setCustomValidity(valid ? '' : 'Wybierz co najmniej jedno pomieszczenie.');
    error.hidden = valid || !showError;
    return valid;
  }

  function applyStep(index: number, focus: boolean) {
    current = index;
    steps.forEach((step, position) => { step.hidden = position !== index; });
    indicators.forEach((indicator, position) => {
      indicator.dataset.state = position === index ? 'active' : position < index ? 'done' : 'pending';
      indicator.disabled = position >= index;
      if (position === index) indicator.setAttribute('aria-current', 'step');
      else indicator.removeAttribute('aria-current');
    });
    status.textContent = `Krok ${index + 1} z ${steps.length} - ${names[index]}`;
    back.hidden = index === 0;
    next.hidden = index === steps.length - 1;
    submit.hidden = index !== steps.length - 1;
    notice.hidden = index !== steps.length - 1;
    reassurance.hidden = index === steps.length - 1;
    viewport.scrollTop = 0;
    if (focus) {
      const heading = steps[index].querySelector<HTMLElement>('legend')!;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  function setTransitioning(active: boolean) {
    transitioning = active;
    next.disabled = active;
    back.disabled = active;
    submit.disabled = active || submitting;
    steps.forEach((step) => { step.inert = active; });
    indicators.forEach((indicator, index) => { indicator.disabled = active || index >= current; });
  }

  function showStep(index: number, focus = true) {
    transition?.kill();
    gsap.set(steps, { clearProps: 'transform,opacity' });
    if (!focus || reduced.matches || current === index) {
      setTransitioning(false);
      applyStep(index, focus);
      return;
    }
    const outgoing = steps[current];
    const incoming = steps[index];
    const direction = index > current ? 1 : -1;
    setTransitioning(true);
    transition = gsap.timeline({
      onComplete: () => {
        gsap.set(steps, { clearProps: 'transform,opacity' });
        setTransitioning(false);
        const heading = incoming.querySelector<HTMLElement>('legend')!;
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      },
    });
    transition.to(outgoing, { x: -24 * direction, opacity: 0, duration: 0.18, ease: 'power2.in' })
      .call(() => applyStep(index, false))
      .fromTo(incoming, { x: 32 * direction, opacity: 0 }, {
        x: 0, opacity: 1, duration: 0.36, ease: 'power2.out', immediateRender: false,
      });
  }

  function validateStep(index: number) {
    if (index === 2) validateRooms();
    const fields = [...steps[index].querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')];
    const invalid = fields.find((field) => !field.validity.valid);
    if (!invalid) return true;
    if (current !== index) showStep(index, false);
    invalid.focus();
    invalid.reportValidity();
    return false;
  }

  function advance() {
    if (!submitting && !transitioning && validateStep(current)) showStep(Math.min(current + 1, steps.length - 1));
  }
  next.addEventListener('click', advance, { signal });
  indicators.forEach((indicator, index) => indicator.addEventListener('click', () => {
    if (!submitting && !transitioning && index < current) showStep(index);
  }, { signal }));
  back.addEventListener('click', () => { if (!submitting && !transitioning) showStep(Math.max(0, current - 1)); }, { signal });
  rooms.forEach((room) => room.addEventListener('change', () => validateRooms(), { signal }));

  form.addEventListener('submit', (event) => {
    if (submitting || transitioning) { event.preventDefault(); return; }
    if (current < steps.length - 1) {
      event.preventDefault();
      advance();
      return;
    }
    for (let index = 0; index < steps.length; index++) {
      if (!validateStep(index)) { event.preventDefault(); return; }
    }
    roomsValue.value = rooms.filter((room) => room.checked).map((room) => room.value).join(', ');
    submitting = true;
    submit.disabled = true;
    back.disabled = true;
    form.setAttribute('aria-busy', 'true');
    // Let the browser POST to FormSubmit, preserving CAPTCHA and delivery feedback.
  }, { signal });

  const restore = () => {
    submitting = false;
    submit.disabled = false;
    back.disabled = false;
    form.removeAttribute('aria-busy');
    validateRooms(false);
  };
  window.addEventListener('pageshow', restore, { signal });
  reduced.addEventListener('change', () => {
    if (reduced.matches && transitioning) {
      transition?.progress(1);
    }
  }, { signal });
  form.addEventListener('reset', () => queueMicrotask(() => {
    if (signal.aborted) return;
    restore();
    showStep(0, false);
  }), { signal });
  restore();
  showStep(0, false);
  document.addEventListener('simplify:before-leave', () => {
    controller.abort();
    transition?.kill();
    delete form.dataset.multistepReady;
  }, { once: true });
}
