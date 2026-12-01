// Reusable floating "Back to Top" button for the portfolio homepage and project pages.
export function initScrollToTop() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {};

  // Avoid duplicate buttons if initialized more than once
  document.querySelectorAll('.scroll-top-btn').forEach(el => el.remove());

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'scroll-top-btn';
  btn.setAttribute('aria-label', 'Back to top');
  btn.setAttribute('title', 'Back to top');
  btn.innerHTML = `
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 19V5"/>
      <path d="m5 12 7-7 7 7"/>
    </svg>
  `;

  document.body.appendChild(btn);

  const threshold = 320;
  let visible = false;

  const updateVisibility = () => {
    const shouldShow = window.scrollY > threshold;
    if (shouldShow !== visible) {
      visible = shouldShow;
      btn.classList.toggle('is-visible', visible);
      btn.setAttribute('aria-hidden', String(!visible));
      btn.tabIndex = visible ? 0 : -1;
    }
  };

  const onClick = () => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? 'auto' : 'smooth'
    });
  };

  btn.setAttribute('aria-hidden', 'true');
  btn.tabIndex = -1;
  updateVisibility();

  window.addEventListener('scroll', updateVisibility, { passive: true });
  btn.addEventListener('click', onClick);

  return () => {
    window.removeEventListener('scroll', updateVisibility);
    btn.removeEventListener('click', onClick);
    btn.remove();
  };
}
