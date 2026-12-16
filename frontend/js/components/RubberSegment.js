const EASE_OUT = [0.23, 1, 0.32, 1];
const SPRING_UI = { duration: 0.3, bounce: 0 };
const SPRING_MOMENTUM = { duration: 0.4, bounce: 0.2 };
const SPRING_RELAX = { duration: 0.16, bounce: 0 };
const DILATE = 0.19;
const HANDOFF = 0.105;
const FLICK = 110;
const MAX_VELOCITY = 2000;
const DEADZONE = 4;
const SLOP = 10;
const RUBBER = 0.55;
const SIZES = {
  sm: { height: 28, font: 12, pad: 10, min: 36 },
  md: { height: 40, font: 13, pad: 15, min: 44 },
  lg: { height: 44, font: 14, pad: 18, min: 48 }
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const rubber = (over, dim) => (over * dim * RUBBER) / (dim + RUBBER * Math.abs(over));
const project = (v, glide) => {
  const d = 1 - 0.1 * Math.pow(0.05, glide / 100);
  return ((v / 1000) * d) / (1 - d);
};
const velocityOf = (hist, now) => {
  const recent = hist.filter(([t]) => now - t <= 100);
  if (recent.length < 2) return 0;
  const [t0, x0] = recent[0];
  const [t1, x1] = recent[recent.length - 1];
  return t1 - t0 >= 8 ? ((x1 - x0) / (t1 - t0)) * 1000 : 0;
};
const nearestSlot = (slots, x) => {
  let best = 0;
  for (let i = 1; i < slots.length; i++) {
    if (Math.abs((slots[i].l + slots[i].r) / 2 - x) < Math.abs((slots[best].l + slots[best].r) / 2 - x)) {
      best = i;
    }
  }
  return best;
};

// Cubic-bezier evaluator for EASE_OUT = [0.23, 1, 0.32, 1]
function cubicBezier(p1x, p1y, p2x, p2y) {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const sampleX = t => ((ax * t + bx) * t + cx) * t;
  const sampleY = t => ((ay * t + by) * t + cy) * t;
  const sampleDerivX = t => (3 * ax * t + 2 * bx) * t + cx;

  return x => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-6) break;
      const d = sampleDerivX(t);
      if (Math.abs(d) < 1e-6) break;
      t -= err / d;
    }
    return sampleY(clamp(t, 0, 1));
  };
}

const easeOutFn = cubicBezier(...EASE_OUT);

// Lightweight motion value with tween & perceptual spring animation
function createMotionChannel(onUpdate) {
  let value = 0;
  let velocity = 0;
  let anim = null;
  let rafId = null;

  const stop = () => {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    anim = null;
  };

  const set = next => {
    value = next;
    onUpdate();
  };

  const jump = next => {
    stop();
    value = next;
    velocity = 0;
    onUpdate();
  };

  const animateTween = (to, durationSec) => {
    stop();
    const from = value;
    const durMs = Math.max(1, durationSec * 1000);
    const start = performance.now();
    let prevTime = start;
    let prevVal = from;

    return new Promise(resolve => {
      anim = { resolve };
      const step = now => {
        if (!anim) return;
        const elapsed = now - start;
        const progress = clamp(elapsed / durMs, 0, 1);
        const nextVal = from + (to - from) * easeOutFn(progress);
        const dt = (now - prevTime) / 1000;
        if (dt > 0.0005) velocity = (nextVal - prevVal) / dt;
        prevVal = nextVal;
        prevTime = now;
        value = nextVal;
        onUpdate();
        if (progress >= 1) {
          velocity = 0;
          const done = anim.resolve;
          stop();
          done();
        } else {
          rafId = requestAnimationFrame(step);
        }
      };
      rafId = requestAnimationFrame(step);
    });
  };

  const animateSpring = (to, { duration = 0.3, bounce = 0, velocity: initialVel = 0 }) => {
    stop();
    const dur = Math.max(0.05, duration);
    const omega = (2 * Math.PI) / dur;
    const stiffness = omega * omega;
    const dampingRatio = clamp(1 - bounce, 0.1, 1);
    const damping = 2 * dampingRatio * omega;

    let pos = value;
    let vel = initialVel;
    let lastTime = performance.now();

    return new Promise(resolve => {
      anim = { resolve };
      const step = now => {
        if (!anim) return;
        const dt = Math.min((now - lastTime) / 1000, 0.04);
        lastTime = now;

        // Sub-step integration for numerical stability at high stiffness
        const subSteps = Math.max(1, Math.ceil(dt / 0.004));
        const h = dt / subSteps;
        for (let i = 0; i < subSteps; i++) {
          const force = -stiffness * (pos - to) - damping * vel;
          vel += force * h;
          pos += vel * h;
        }

        value = pos;
        velocity = vel;
        onUpdate();

        if (Math.abs(to - pos) < 0.08 && Math.abs(vel) < 0.8) {
          value = to;
          velocity = 0;
          onUpdate();
          const done = anim.resolve;
          stop();
          done();
        } else {
          rafId = requestAnimationFrame(step);
        }
      };
      rafId = requestAnimationFrame(step);
    });
  };

  return {
    get: () => value,
    getVelocity: () => velocity,
    set,
    jump,
    stop,
    animateTween,
    animateSpring
  };
}

const RubberSegment = {
  name: 'RubberSegment',
  props: {
    items: { type: Array, required: true },
    value: { type: String, default: undefined },
    defaultValue: { type: String, default: undefined },
    trackColor: { type: String, default: '#1c1c1e' },
    thumbColor: { type: String, default: '#fafafa' },
    textColor: { type: String, default: '#fafafa' },
    activeTextColor: { type: String, default: '#18181b' },
    size: { type: String, default: 'md' },
    radius: { type: Number, default: 13 },
    inset: { type: Number, default: 4 },
    equalSlots: { type: Boolean, default: true },
    stretch: { type: Number, default: 100 },
    squash: { type: Number, default: 3 },
    speed: { type: Number, default: 1 },
    glide: { type: Number, default: 75 },
    draggable: { type: Boolean, default: true },
    disabled: { type: Boolean, default: false },
    ariaLabel: { type: String, default: 'Segmented control' }
  },
  emits: ['change', 'update:value'],
  data() {
    const first = this.items[0];
    const firstVal = typeof first === 'string' ? first : first?.value;
    return {
      inner: this.defaultValue ?? firstVal,
      reduceMotion: false
    };
  },
  computed: {
    list() {
      return this.items.map(item => (typeof item === 'string' ? { value: item, label: item } : item));
    },
    current() {
      return this.value !== undefined ? this.value : this.inner;
    },
    activeIndex() {
      return Math.max(
        0,
        this.list.findIndex(item => item.value === this.current)
      );
    },
    thumbRadius() {
      return Math.max(0, this.radius - this.inset);
    },
    preset() {
      return SIZES[this.size] || SIZES.md;
    },
    trackStyle() {
      return {
        '--rs-track': this.trackColor,
        '--rs-thumb': this.thumbColor,
        '--rs-ink': this.textColor,
        '--rs-ink-active': this.activeTextColor,
        '--rs-radius': `${this.radius}px`,
        '--rs-inset': `${this.inset}px`,
        '--rs-thumb-radius': `${this.thumbRadius}px`,
        '--rs-h': `${this.preset.height}px`,
        '--rs-font': `${this.preset.font}px`,
        '--rs-pad': `${this.preset.pad}px`,
        '--rs-min': `${this.preset.min}px`,
        '--rs-ease-out': 'cubic-bezier(0.23, 1, 0.32, 1)'
      };
    }
  },
  watch: {
    activeIndex(next) {
      if (!this._drag && this._committed !== next) {
        this._committed = next;
        this.jumpTo(next);
      }
    },
    items: {
      handler() {
        this.$nextTick(() => this.measure());
      },
      deep: true
    },
    size() {
      this.$nextTick(() => this.measure());
    },
    inset() {
      this.$nextTick(() => this.measure());
    },
    equalSlots() {
      this.$nextTick(() => this.measure());
    }
  },
  created() {
    this._itemRefs = [];
    this._slots = [];
    this._box = null;
    this._committed = this.activeIndex;
    this._handoff = null;
    this._drag = null;
    this._gen = 0;
    this._innerW = 0;

    const updateClip = () => this.applyClipPath();
    this._edgeL = createMotionChannel(updateClip);
    this._edgeR = createMotionChannel(updateClip);
  },
  mounted() {
    if (typeof window !== 'undefined' && window.matchMedia) {
      this._mql = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reduceMotion = this._mql.matches;
      this._onMotionChange = e => {
        this.reduceMotion = e.matches;
      };
      this._mql.addEventListener?.('change', this._onMotionChange);
    }

    this.$nextTick(() => {
      this.measure();
      if (typeof ResizeObserver !== 'undefined' && this.$refs.trackRef) {
        this._ro = new ResizeObserver(() => this.measure());
        this._ro.observe(this.$refs.trackRef);
      }
      if (typeof document !== 'undefined' && document.fonts) {
        document.fonts.ready.then(() => this.measure());
      }
    });
  },
  beforeUnmount() {
    clearTimeout(this._handoff);
    this._edgeL?.stop();
    this._edgeR?.stop();
    this._ro?.disconnect();
    this._mql?.removeEventListener?.('change', this._onMotionChange);
  },
  methods: {
    setItemRef(el, i) {
      this._itemRefs[i] = el;
    },
    t(seconds) {
      return seconds / this.speed;
    },
    applyClipPath() {
      const overlay = this.$refs.overlayRef;
      if (!overlay) return;
      const right = Math.max(0, this._innerW - this._edgeR.get());
      const left = Math.max(0, this._edgeL.get());
      overlay.style.clipPath = `inset(0 ${right}px 0 ${left}px round ${this.thumbRadius}px)`;
    },
    jumpTo(i) {
      const s = this._slots[i];
      if (!s) return;
      clearTimeout(this._handoff);
      this._gen += 1;
      this._edgeL.jump(s.l);
      this._edgeR.jump(s.r);
    },
    measure() {
      const track = this.$refs.trackRef;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      this._box = rect;
      this._slots = this.list.map((_, i) => {
        const el = this._itemRefs[i];
        if (!el) return { l: 0, r: 0 };
        const r = el.getBoundingClientRect();
        return { l: r.left - rect.left - this.inset, r: r.right - rect.left - this.inset };
      });
      this._innerW = rect.width - this.inset * 2;
      this.jumpTo(this._committed);
    },
    commit(i) {
      this._committed = i;
      if (i === this.activeIndex) return;
      const nextVal = this.list[i].value;
      if (this.value === undefined) this.inner = nextVal;
      this.$emit('update:value', nextVal);
      this.$emit('change', nextVal, i);
    },
    land(to, v, flick, withSquash) {
      const b = this._slots[to];
      if (!b) return;
      const g = ++this._gen;
      const dir = Math.sign((b.l + b.r) / 2 - (this._edgeL.get() + this._edgeR.get()) / 2) || 1;
      const [lead, leadTo, trail, trailTo] =
        dir > 0 ? [this._edgeR, b.r, this._edgeL, b.l] : [this._edgeL, b.l, this._edgeR, b.r];
      const velocityFor = mv => clamp(v === null ? mv.getVelocity() : v, -MAX_VELOCITY, MAX_VELOCITY);

      lead.animateSpring(leadTo, {
        ...(flick ? SPRING_MOMENTUM : SPRING_UI),
        duration: this.t(flick ? 0.4 : 0.3),
        velocity: velocityFor(lead)
      });

      const trailVelocity = velocityFor(trail);
      if (!withSquash || this.squash <= 0) {
        trail.animateSpring(trailTo, {
          ...SPRING_UI,
          duration: this.t(0.3),
          velocity: trailVelocity
        });
        return;
      }

      trail
        .animateSpring(trailTo + dir * this.squash, {
          ...SPRING_UI,
          duration: this.t(0.3),
          velocity: trailVelocity
        })
        .then(() => {
          if (this._gen === g) {
            trail.animateSpring(trailTo, {
              ...SPRING_RELAX,
              duration: this.t(0.16),
              velocity: trail.getVelocity()
            });
          }
        });
    },
    travel(from, to) {
      const a = this._slots[from];
      const b = this._slots[to];
      if (!a || !b) return;
      clearTimeout(this._handoff);
      this._gen += 1;
      if (this.reduceMotion) {
        this._edgeL.jump(b.l);
        this._edgeR.jump(b.r);
        return;
      }
      const u = this.stretch / (100 * Math.sqrt(Math.abs(to - from) || 1));
      const dur = this.t(DILATE);
      this._edgeL.animateTween(b.l + (Math.min(a.l, b.l) - b.l) * u, dur);
      this._edgeR.animateTween(b.r + (Math.max(a.r, b.r) - b.r) * u, dur);
      this._handoff = setTimeout(() => this.land(to, null, false, true), this.t(HANDOFF) * 1000);
    },
    localX(e) {
      return e.clientX - (this._box ? this._box.left : 0) - this.inset;
    },
    handlePointerDown(e, i) {
      if (this.disabled || this._drag || e.button !== 0) return;
      this._box = this.$refs.trackRef?.getBoundingClientRect() ?? null;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
      const x = this.localX(e);
      const onThumb = this.draggable && x >= this._edgeL.get() && x <= this._edgeR.get();
      this._drag = {
        id: e.pointerId,
        x0: x,
        slot: i,
        onThumb,
        live: false,
        offset: 0,
        w: 0,
        hist: [[e.timeStamp, x]]
      };
      if (onThumb) {
        clearTimeout(this._handoff);
        this._gen += 1;
        this._edgeL.stop();
        this._edgeR.stop();
      } else if (!this.reduceMotion) {
        e.currentTarget.dataset.pressed = '';
      }
    },
    handlePointerMove(e) {
      const d = this._drag;
      if (!d || e.pointerId !== d.id || !d.onThumb) return;
      const x = this.localX(e);
      d.hist.push([e.timeStamp, x]);
      if (d.hist.length > 8) d.hist.shift();
      if (!d.live) {
        if (Math.abs(x - d.x0) < DEADZONE) return;
        d.live = true;
        d.offset = d.x0 - this._edgeL.get();
        d.w = this._edgeR.get() - this._edgeL.get();
        if (this.$refs.trackRef) this.$refs.trackRef.dataset.held = '';
      }
      const width = this._innerW;
      const l = x - d.offset;
      const maxL = width - d.w;
      if (this.reduceMotion) {
        const c = clamp(l, 0, maxL);
        this._edgeL.set(c);
        this._edgeR.set(c + d.w);
      } else if (l < 0) {
        this._edgeL.set(0);
        this._edgeR.set(d.w - rubber(-l, d.w));
      } else if (l > maxL) {
        this._edgeR.set(width);
        this._edgeL.set(maxL + rubber(l - maxL, d.w));
      } else {
        this._edgeL.set(l);
        this._edgeR.set(l + d.w);
      }
    },
    release() {
      const d = this._drag;
      this._drag = null;
      if (this.$refs.trackRef) delete this.$refs.trackRef.dataset.held;
      const el = this._itemRefs[d.slot];
      if (el) delete el.dataset.pressed;
      return d;
    },
    handlePointerUp(e) {
      const d = this._drag;
      if (!d || e.pointerId !== d.id) return;
      this.release();
      const x = this.localX(e);
      if (!d.live) {
        if (Math.abs(x - d.x0) <= SLOP && d.slot !== this._committed) {
          const from = this._committed;
          this.commit(d.slot);
          this.travel(from, d.slot);
        } else if (d.onThumb) {
          if (this.reduceMotion) this.jumpTo(this._committed);
          else this.land(this._committed, null, false, false);
        }
        return;
      }
      const v = velocityOf(d.hist, e.timeStamp);
      const flick = Math.abs(v) > FLICK;
      let to = nearestSlot(this._slots, (this._edgeL.get() + this._edgeR.get()) / 2 + project(v, this.glide));
      if (flick && to === this._committed) to = clamp(to + Math.sign(v), 0, this.list.length - 1);
      this.commit(to);
      if (this.reduceMotion) this.jumpTo(to);
      else this.land(to, v, flick, flick);
    },
    handlePointerCancel(e) {
      const d = this._drag;
      if (!d || e.pointerId !== d.id) return;
      this.release();
      if (!d.onThumb) return;
      if (this.reduceMotion) this.jumpTo(this._committed);
      else this.land(this._committed, null, false, false);
    },
    handleKeyDown(e) {
      if (this.disabled) return;
      const last = this.list.length - 1;
      let next = null;
      const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        next = clamp(this.activeIndex + (rtl && e.key === 'ArrowRight' ? -1 : 1), 0, last);
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        next = clamp(this.activeIndex + (rtl && e.key === 'ArrowLeft' ? 1 : -1), 0, last);
      } else if (e.key === 'Home') {
        next = 0;
      } else if (e.key === 'End') {
        next = last;
      }
      if (next === null) return;
      e.preventDefault();
      if (next === this.activeIndex) return;
      const from = this.activeIndex;
      this.commit(next);
      this.travel(from, next);
      this._itemRefs[next]?.focus();
    },
    handleClick(e, i) {
      if (e.detail !== 0 || i === this.activeIndex) return;
      const from = this.activeIndex;
      this.commit(i);
      this.travel(from, i);
    }
  },
  template: `
    <div
      ref="trackRef"
      role="radiogroup"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
      :data-equal="equalSlots ? '' : undefined"
      :data-draggable="draggable && !disabled ? '' : undefined"
      class="rs-track"
      :style="trackStyle"
      @pointermove="handlePointerMove"
      @pointerup="handlePointerUp"
      @pointercancel="handlePointerCancel"
      @lostpointercapture="handlePointerCancel"
    >
      <button
        v-for="(item, i) in list"
        :key="item.value"
        :ref="el => setItemRef(el, i)"
        type="button"
        role="radio"
        :aria-checked="i === activeIndex"
        :tabindex="i === activeIndex ? 0 : -1"
        :disabled="disabled"
        class="rs-item"
        @pointerdown="handlePointerDown($event, i)"
        @keydown="handleKeyDown"
        @click="handleClick($event, i)"
      >
        {{ item.label }}
      </button>
      <div
        ref="overlayRef"
        class="rs-overlay"
        aria-hidden="true"
      >
        <span
          v-for="item in list"
          :key="item.value"
          class="rs-overlay-item"
        >
          {{ item.label }}
        </span>
      </div>
    </div>
  `
};

export default RubberSegment;
