import { attachAnimatedContent, DEFAULT_ANIMATED_CONTENT_OPTIONS } from '../animated-content.js?v=ac-1';

const AnimatedContent = {
  name: 'AnimatedContent',
  props: {
    distance: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.distance },
    direction: { type: String, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.direction },
    reverse: { type: Boolean, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.reverse },
    duration: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.duration },
    ease: { type: String, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.ease },
    initialOpacity: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.initialOpacity },
    animateOpacity: { type: Boolean, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.animateOpacity },
    scale: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.scale },
    blur: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.blur },
    rotate: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.rotate },
    tilt: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.tilt },
    threshold: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.threshold },
    delay: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.delay },
    stagger: { type: Number, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.stagger },
    staggerFrom: { type: String, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.staggerFrom },
    trigger: { type: String, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.trigger },
    once: { type: Boolean, default: DEFAULT_ANIMATED_CONTENT_OPTIONS.once }
  },
  emits: ['start', 'complete'],
  mounted() {
    this._cleanup = attachAnimatedContent(this.$refs.root, {
      distance: this.distance,
      direction: this.direction,
      reverse: this.reverse,
      duration: this.duration,
      ease: this.ease,
      initialOpacity: this.initialOpacity,
      animateOpacity: this.animateOpacity,
      scale: this.scale,
      blur: this.blur,
      rotate: this.rotate,
      tilt: this.tilt,
      threshold: this.threshold,
      delay: this.delay,
      stagger: this.stagger,
      staggerFrom: this.staggerFrom,
      trigger: this.trigger,
      once: this.once,
      onStart: () => this.$emit('start'),
      onComplete: () => this.$emit('complete')
    });
  },
  beforeUnmount() {
    this._cleanup?.();
  },
  template: `<div ref="root"><slot /></div>`
};

export default AnimatedContent;
