const EASE_MAP = {
  'power1.out': 'cubic-bezier(0.25, 0.46, 0.45, 0.94)',
  'power2.out': 'cubic-bezier(0.215, 0.61, 0.355, 1)',
  'power3.out': 'cubic-bezier(0.215, 0.61, 0.355, 1)',
  'power3.in': 'cubic-bezier(0.55, 0.055, 0.675, 0.19)',
  'power3.inOut': 'cubic-bezier(0.645, 0.045, 0.355, 1)',
  'power4.out': 'cubic-bezier(0.165, 0.84, 0.44, 1)',
  'expo.out': 'cubic-bezier(0.16, 1, 0.3, 1)',
  'back.out': 'cubic-bezier(0.34, 1.56, 0.64, 1)'
};

export const DEFAULT_ANIMATED_CONTENT_OPTIONS = {
  distance: 100,
  direction: 'vertical',
  reverse: false,
  duration: 0.8,
  ease: 'power3.out',
  initialOpacity: 0,
  animateOpacity: true,
  scale: 1,
  blur: 0,
  rotate: 0,
  tilt: 0,
  threshold: 0.1,
  delay: 0,
  stagger: 0.08,
  staggerFrom: 'start',
  trigger: 'scroll',
  once: true
};

function resolveEase(ease) {
  if (!ease) return EASE_MAP['power3.out'];
  return EASE_MAP[ease] || ease;
}

function getStaggerOffsets(count, each, from) {
  if (count <= 1 || each <= 0) return new Array(count).fill(0);
  const indices = Array.from({ length: count }, (_, i) => i);
  if (from === 'end') return indices.map(i => (count - 1 - i) * each);
  if (from === 'center') {
    const mid = (count - 1) / 2;
    return indices.map(i => Math.abs(i - mid) * each);
  }
  if (from === 'edges') {
    const mid = (count - 1) / 2;
    return indices.map(i => (mid - Math.abs(i - mid)) * each);
  }
  if (from === 'random') {
    const shuffled = [...indices].sort(() => Math.random() - 0.5);
    return shuffled.map(i => i * each);
  }
  return indices.map(i => i * each);
}

function buildTransform({ distance, direction, reverse, scale, rotate, tilt }) {
  const sign = reverse ? -1 : 1;
  const horizontal = direction === 'horizontal';
  const tx = horizontal ? distance * sign : 0;
  const ty = horizontal ? 0 : distance * sign;
  const parts = [];
  if (tilt) parts.push('perspective(900px)');
  parts.push(`translate3d(${tx}px, ${ty}px, 0)`);
  if (scale !== 1) parts.push(`scale(${scale})`);
  if (rotate) parts.push(`rotate(${rotate * sign}deg)`);
  if (tilt) {
    parts.push(horizontal ? `rotateY(${-tilt * sign}deg)` : `rotateX(${tilt * sign}deg)`);
  }
  return parts.join(' ');
}

function buildEndTransform({ tilt }) {
  const parts = [];
  if (tilt) parts.push('perspective(900px)');
  parts.push('translate3d(0, 0, 0)');
  parts.push('scale(1)');
  return parts.join(' ');
}

function clearTargetStyles(target) {
  target.style.removeProperty('opacity');
  target.style.removeProperty('transform');
  target.style.removeProperty('filter');
  target.style.removeProperty('will-change');
  target.style.removeProperty('visibility');
}

function hideTargets(targets, opts) {
  const fromTransform = buildTransform(opts);
  const startOpacity = opts.animateOpacity ? String(opts.initialOpacity) : '1';
  const startFilter = opts.blur > 0 ? `blur(${opts.blur}px)` : '';

  targets.forEach(target => {
    target.style.opacity = startOpacity;
    target.style.transform = fromTransform;
    if (startFilter) target.style.filter = startFilter;
    target.style.willChange = opts.blur > 0 ? 'transform, opacity, filter' : 'transform, opacity';
  });
}

function playTargets(targets, opts) {
  const fromTransform = buildTransform(opts);
  const toTransform = buildEndTransform(opts);
  const easing = resolveEase(opts.ease);
  const durationMs = Math.max(1, opts.duration * 1000);
  const offsets = getStaggerOffsets(targets.length, opts.stagger, opts.staggerFrom);
  const fromKeyframe = {
    transform: fromTransform,
    opacity: opts.animateOpacity ? opts.initialOpacity : 1
  };
  const toKeyframe = {
    transform: toTransform,
    opacity: 1
  };
  if (opts.blur > 0) {
    fromKeyframe.filter = `blur(${opts.blur}px)`;
    toKeyframe.filter = 'blur(0px)';
  }

  let finishedCount = 0;
  const total = targets.length;
  opts.onStart?.();

  const animations = targets.map((target, i) => {
    const delayMs = Math.max(0, (opts.delay + offsets[i]) * 1000);
    if (typeof target.animate !== 'function') {
      clearTargetStyles(target);
      finishedCount += 1;
      if (finishedCount === total) opts.onComplete?.();
      return null;
    }
    const anim = target.animate([fromKeyframe, toKeyframe], {
      duration: durationMs,
      delay: delayMs,
      easing,
      fill: 'both'
    });
    anim.onfinish = () => {
      clearTargetStyles(target);
      anim.cancel();
      finishedCount += 1;
      if (finishedCount === total) opts.onComplete?.();
    };
    anim.oncancel = () => {
      clearTargetStyles(target);
    };
    return anim;
  });

  return animations;
}

/**
 * Attach AnimatedContent reveal behavior to a single container element.
 * When stagger > 0 and the container has children, each child animates in turn.
 */
export function attachAnimatedContent(el, userOptions = {}) {
  if (!el) return () => {};
  const opts = { ...DEFAULT_ANIMATED_CONTENT_OPTIONS, ...userOptions };
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const targets = opts.stagger > 0 && el.children.length ? Array.from(el.children) : [el];
  if (!targets.length) return () => {};

  if (reduce) {
    targets.forEach(clearTargetStyles);
    opts.onComplete?.();
    return () => {};
  }

  let played = false;
  let activeAnims = [];
  let observer = null;

  const run = () => {
    if (played && opts.once) return;
    played = true;
    activeAnims = playTargets(targets, opts);
    if (opts.once && observer) {
      observer.disconnect();
      observer = null;
    }
  };

  hideTargets(targets, opts);

  if (opts.trigger === 'mount') {
    requestAnimationFrame(run);
    return () => {
      activeAnims.forEach(a => a?.cancel());
      targets.forEach(clearTargetStyles);
    };
  }

  const triggerLine = window.innerHeight * (1 - opts.threshold);
  const rect = el.getBoundingClientRect();
  if (rect.top <= triggerLine && rect.bottom >= 0) {
    requestAnimationFrame(run);
    return () => {
      activeAnims.forEach(a => a?.cancel());
      targets.forEach(clearTargetStyles);
    };
  }

  const bottomMarginPct = Math.round(opts.threshold * 100);
  observer = new IntersectionObserver(
    entries => {
      for (const entry of entries) {
        if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * (1 - opts.threshold)) {
          run();
          break;
        }
      }
    },
    {
      rootMargin: `0px 0px -${bottomMarginPct}% 0px`,
      threshold: 0
    }
  );
  observer.observe(el);

  return () => {
    observer?.disconnect();
    activeAnims.forEach(a => a?.cancel());
    targets.forEach(clearTargetStyles);
  };
}

/**
 * Initialize AnimatedContent across the portfolio main page or project detail pages.
 */
export function initPageAnimatedContent(overrides = {}) {
  const base = {
    distance: 100,
    direction: 'vertical',
    duration: 0.8,
    ease: 'power3.out',
    blur: 0,
    stagger: 0.08,
    threshold: 0.1,
    ...overrides
  };

  const cleanups = [];
  const seen = new Set();

  const bind = (selector, opts = {}) => {
    document.querySelectorAll(selector).forEach(el => {
      if (seen.has(el)) return;
      seen.add(el);
      cleanups.push(attachAnimatedContent(el, { ...base, ...opts }));
    });
  };

  const isProjectPage = Boolean(document.querySelector('.project-detail-container'));

  if (isProjectPage) {
    // Project detail pages
    bind('.project-header', { trigger: 'mount' });
    bind('.project-section-1');
    bind('.project-section > .section-heading', { stagger: 0 });
    bind('.features-grid');
    bind('.tech-stack-list');
    bind('.learnings-list');
    bind('.project-links');
    bind('#taskbridge-architecture-root', { stagger: 0 });

    // Animate challenge items per section (staggered)
    document.querySelectorAll('.project-section').forEach(section => {
      const challenges = Array.from(section.querySelectorAll(':scope > .challenge-item'));
      if (challenges.length) {
        challenges.forEach(item => {
          if (seen.has(item)) return;
          seen.add(item);
        });
        // Observe the first challenge item to trigger the staggered sequence of all challenge items in this section
        const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        if (!reduce) {
          hideTargets(challenges, base);
          let played = false;
          const run = () => {
            if (played) return;
            played = true;
            playTargets(challenges, base);
          };
          const rect = challenges[0].getBoundingClientRect();
          if (rect.top <= window.innerHeight * (1 - base.threshold)) {
            requestAnimationFrame(run);
          } else {
            const obs = new IntersectionObserver(
              entries => {
                if (entries.some(e => e.isIntersecting || e.boundingClientRect.top <= window.innerHeight * (1 - base.threshold))) {
                  run();
                  obs.disconnect();
                }
              },
              { rootMargin: `0px 0px -${Math.round(base.threshold * 100)}% 0px`, threshold: 0 }
            );
            obs.observe(challenges[0]);
            cleanups.push(() => obs.disconnect());
          }
        }
      }
    });

    bind('.project-footer', { stagger: 0 });
  } else {
    // Main portfolio page
    bind('#about');
    bind('#academic > .section-title', { stagger: 0 });
    bind('#academic .academic-grid');

    bind('.projects-section > .section-title', { stagger: 0 });
    bind('.projects-section > .section-intro', { stagger: 0 });
    bind('.projects .projects-title-div', { stagger: 0 });
    bind('.projects-toggle-wrapper');
    bind('#projectsCardContainer');
    bind('.tech-stack .projects-title-div', { stagger: 0 });
    bind('#techStackContainer');

    bind('#certifications > .section-title', { stagger: 0 });
    bind('#certifications > .section-intro', { stagger: 0 });
    bind('.certifications-grid');
    bind('.certifications-empty', { stagger: 0 });

    bind('#volunteer .section-title', { stagger: 0 });
    bind('#volunteer .section-intro', { stagger: 0 });
    bind('#volunteer .volunteer-organization', { stagger: 0 });
    bind('.volunteer-container');

    bind('#contact .section-title', { stagger: 0 });
    bind('#contact .section-intro', { stagger: 0 });
    bind('.contact-section-container');

    bind('footer', { stagger: 0 });

    // Re-animate project cards smoothly whenever the user switches category tabs
    const cardsContainer = document.getElementById('projectsCardContainer');
    if (cardsContainer && typeof MutationObserver !== 'undefined') {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (!reduce) {
        const mo = new MutationObserver(mutations => {
          const added = [];
          for (const m of mutations) {
            m.addedNodes.forEach(node => {
              if (node.nodeType === 1 && node.classList?.contains('project-card')) {
                added.push(node);
              }
            });
          }
          if (added.length) {
            hideTargets(added, base);
            requestAnimationFrame(() => playTargets(added, base));
          }
        });
        mo.observe(cardsContainer, { childList: true });
        cleanups.push(() => mo.disconnect());
      }
    }
  }

  return () => {
    cleanups.forEach(fn => fn());
  };
}
