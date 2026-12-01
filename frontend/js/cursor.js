// Zero-lag Themed Cyber-Blue Arrow Cursor
export function initCustomCursor() {
  if (typeof window === 'undefined') return;

  // Only enable on desktop pointer-fine, hover-capable devices
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  // Clean up any legacy cursor elements if hot-reloaded
  document.querySelectorAll('.custom-cursor-dot, .custom-cursor-ring, .custom-cursor-arrow').forEach(el => el.remove());

  const arrow = document.createElement('div');
  arrow.className = 'custom-cursor-arrow custom-cursor-hidden';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.innerHTML = `
    <svg viewBox="0 0 28 28" width="26" height="26" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path class="cursor-facet-dark" d="M2.2 2.2L13.2 14.1L9.6 23.2L2.2 2.2Z" />
      <path class="cursor-facet-light" d="M2.2 2.2L22.5 11.4L13.2 14.1L2.2 2.2Z" />
      <line class="cursor-spine" x1="2.8" y1="2.8" x2="13.0" y2="13.9" stroke-width="0.9" stroke-linecap="round" />
      <path class="cursor-rim" d="M2.2 2.2L22.5 11.4L13.2 14.1L9.6 23.2L2.2 2.2Z" stroke-width="1.5" stroke-linejoin="round" />
    </svg>
  `;

  document.body.appendChild(arrow);
  document.body.classList.add('custom-cursor-active');

  let isVisible = false;
  let isHovering = false;
  let isTextField = false;

  const interactiveSelector = [
    'a',
    'button',
    'select',
    'summary',
    '[role="button"]',
    '[role="tab"]',
    '.toggle-switch-btn',
    '.nav-menu-btn',
    '.a-button-projects',
    '.a-button-contact',
    '.a-button-cv',
    '.tech-stack-component',
    '.volunteer-details-toggle',
    'label[for]'
  ].join(',');

  const textSelector = 'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]), textarea, [contenteditable="true"]';

  const updateTargetState = (target) => {
    if (!target || !target.closest) return;

    const overText = Boolean(target.closest(textSelector));
    if (overText !== isTextField) {
      isTextField = overText;
      document.body.classList.toggle('cursor-text', isTextField);
    }

    const overInteractive = !overText && Boolean(target.closest(interactiveSelector));
    if (overInteractive !== isHovering) {
      isHovering = overInteractive;
      document.body.classList.toggle('cursor-hover', isHovering);
    }
  };

  const onPointerMove = (e) => {
    arrow.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;

    if (!isVisible) {
      isVisible = true;
      arrow.classList.remove('custom-cursor-hidden');
    }

    updateTargetState(e.target);
  };

  const onPointerDown = () => {
    document.body.classList.add('cursor-down');
  };

  const onPointerUp = () => {
    document.body.classList.remove('cursor-down');
  };

  const onPointerLeave = () => {
    isVisible = false;
    arrow.classList.add('custom-cursor-hidden');
    document.body.classList.remove('cursor-hover', 'cursor-down', 'cursor-text');
    isHovering = false;
    isTextField = false;
  };

  const onPointerEnter = () => {
    isVisible = true;
    arrow.classList.remove('custom-cursor-hidden');
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerdown', onPointerDown, { passive: true });
  window.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave, { passive: true });
  document.addEventListener('pointerenter', onPointerEnter, { passive: true });

  return () => {
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('pointerleave', onPointerLeave);
    document.removeEventListener('pointerenter', onPointerEnter);
    document.body.classList.remove('custom-cursor-active', 'cursor-hover', 'cursor-down', 'cursor-text');
    arrow.remove();
  };
}
