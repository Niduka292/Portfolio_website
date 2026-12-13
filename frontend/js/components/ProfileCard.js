const THEMES = {
  dark: {
    '--pc-frame': 'linear-gradient(135deg, rgba(166, 204, 255, 0.085), rgba(39, 142, 245, 0.02) 65%), rgba(14, 19, 28, 0.78)',
    '--pc-frame-edge': 'rgba(161, 197, 240, 0.2)',
    '--pc-frame-highlight': 'rgba(220, 237, 255, 0.11)',
    '--pc-frame-shadow': '0 22px 48px -18px rgba(0, 0, 0, 0.82), 0 0 32px -14px rgba(39, 142, 245, 0.24)',
    '--pc-tile': 'linear-gradient(180deg, #131c2a 0%, #0b1018 100%)',
    '--pc-tile-edge': 'rgba(161, 197, 240, 0.16)',
    '--pc-tile-highlight': 'rgba(220, 237, 255, 0.12)',
    '--pc-tile-shadow': '0 6px 16px -6px rgba(0, 0, 0, 0.75)',
    '--pc-ink': '#f4f5f7',
    '--pc-muted': '#a1a8b5',
    '--pc-hover': 'brightness(1.08)',
    '--pc-press': 'brightness(0.88)',
    '--pc-shade': 'rgba(4, 9, 18, 0.45)'
  },
  light: {
    '--pc-frame': 'rgba(240, 240, 243, 0.8)',
    '--pc-frame-edge': 'rgba(24, 24, 27, 0.07)',
    '--pc-frame-highlight': 'rgba(255, 255, 255, 0.95)',
    '--pc-frame-shadow': '0 22px 44px -22px rgba(24, 24, 27, 0.3), 0 6px 16px -10px rgba(24, 24, 27, 0.16)',
    '--pc-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
    '--pc-tile-edge': 'rgba(24, 24, 27, 0.08)',
    '--pc-tile-highlight': 'rgba(255, 255, 255, 1)',
    '--pc-tile-shadow': '0 4px 10px -5px rgba(24, 24, 27, 0.25)',
    '--pc-ink': '#27272a',
    '--pc-muted': 'rgba(39, 39, 42, 0.6)',
    '--pc-hover': 'brightness(0.97)',
    '--pc-press': 'brightness(0.92)',
    '--pc-shade': 'rgba(24, 24, 27, 0.14)'
  }
};

const FOILS = {
  dark: {
    '--pc-blend': 'color-dodge',
    '--pc-holo-filter': 'hue-rotate(0deg)',
    '--pc-sheen': 'rgba(125, 211, 252, 0.2)'
  },
  light: {
    '--pc-blend': 'multiply',
    '--pc-holo-filter': 'invert(1) hue-rotate(180deg)',
    '--pc-sheen': 'rgba(255, 255, 255, 0)'
  }
};

const GRAIN = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='500' height='500'><filter id='g' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0.55 0 0 0 -0.24 0 0 0 0 1'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>"
)}")`;

const ROOT_VARS = {
  '--pc-light-x': '50%',
  '--pc-light-y': '50%',
  '--pc-pointer-x': '50%',
  '--pc-pointer-y': '50%',
  '--pc-band-x': '50%',
  '--pc-band-y': '50%',
  '--pc-reach': 0,
  '--pc-rotate-x': '0deg',
  '--pc-rotate-y': '0deg',
  '--pc-shift-x': '0px',
  '--pc-shift-y': '0px',
  '--pc-tilt': 0,
  '--pc-active': 0
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const isDark = (color) => {
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(color).trim());
  if (!match) return null;
  const hex = match[1].length === 3 ? match[1].replace(/./g, (d) => d + d) : match[1];
  const [r, g, b] = [0, 2, 4].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.5;
};

const ProfileCard = {
  name: 'ProfileCard',
  props: {
    avatarUrl: { type: String, default: '' },
    avatarAlt: { type: String, default: '' },
    iconUrl: { type: String, default: '' },
    miniAvatarUrl: { type: String, default: '' },
    name: { type: String, default: '' },
    title: { type: String, default: '' },
    handle: { type: String, default: '' },
    location: { type: String, default: '' },
    status: { type: String, default: 'Online' },
    statusColor: { type: String, default: '#22c55e' },
    contactText: { type: String, default: 'Contact' },
    showUserInfo: { type: Boolean, default: true },
    theme: { type: String, default: 'dark' },
    backdropColor: { type: String, default: '' },
    radius: { type: Number, default: 16 },
    holo: { type: Number, default: 0.8 },
    glare: { type: Number, default: 0.5 },
    enableTilt: { type: Boolean, default: true },
    tiltStrength: { type: Number, default: 12 },
    parallax: { type: Number, default: 8 },
    enableMobileTilt: { type: Boolean, default: false },
    mobileTiltSensitivity: { type: Number, default: 5 },
    intro: { type: Boolean, default: true },
    customClass: { type: String, default: '' }
  },
  emits: ['contact-click'],
  computed: {
    rootStyle() {
      const palette = this.theme === 'light' ? 'light' : 'dark';
      const foil = this.backdropColor
        ? (isDark(this.backdropColor) ?? palette === 'dark')
          ? 'dark'
          : 'light'
        : palette;
      const backdrop = this.backdropColor
        ? `linear-gradient(180deg, color-mix(in srgb, ${this.backdropColor}, #ffffff 12%) 0%, color-mix(in srgb, ${this.backdropColor}, #000000 18%) 100%)`
        : 'var(--pc-tile)';

      return {
        ...ROOT_VARS,
        ...THEMES[palette],
        ...FOILS[foil],
        '--pc-radius': `${Math.max(0, this.radius)}px`,
        '--pc-backdrop': backdrop,
        '--pc-holo': clamp(this.holo, 0, 1),
        '--pc-glare': clamp(this.glare, 0, 1),
        '--pc-parallax': `${Math.max(0, this.parallax)}px`,
        '--pc-status': this.statusColor,
        '--pc-grain': GRAIN,
        '--pc-pattern': this.iconUrl ? `url("${this.iconUrl}")` : 'linear-gradient(#000, #000)',
        '--pc-pattern-size': this.iconUrl ? '180% auto' : '100% 100%',
        '--pc-holo-gain': this.iconUrl ? 1.25 : 0.75,
        '--pc-holo-detail': this.iconUrl && foil === 'dark' ? 1 : 0
      };
    }
  },
  watch: {
    enableTilt() {
      this._engine?.write();
    },
    tiltStrength() {
      this._engine?.write();
    },
    parallax() {
      this._engine?.write();
    },
    enableMobileTilt(val) {
      this.teardownMobileTilt();
      if (val) this.setupMobileTilt();
    }
  },
  mounted() {
    const root = this.$refs.root;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = { width: root.offsetWidth, height: root.offsetHeight };
    const x = { p: 0, v: 0, target: 0 };
    const y = { p: 0, v: 0, target: 0 };
    const light = { p: 0, target: 0 };
    let raf = 0;
    let last = 0;
    let slowUntil = 0;
    let touchId = null;

    const write = () => {
      const angle = this.enableTilt && !reduced ? this.tiltStrength : 0;
      const depth = reduced ? 0 : this.parallax;
      const tilt = Math.min(1, Math.hypot(x.p, y.p));
      const style = root.style;
      style.setProperty('--pc-light-x', `${((x.p + 1) * 0.5 * size.width).toFixed(1)}px`);
      style.setProperty('--pc-light-y', `${((y.p + 1) * 0.5 * size.height).toFixed(1)}px`);
      style.setProperty('--pc-pointer-x', `${((x.p + 1) * 50).toFixed(2)}%`);
      style.setProperty('--pc-pointer-y', `${((y.p + 1) * 50).toFixed(2)}%`);
      style.setProperty('--pc-band-x', `${(50 + x.p * 15).toFixed(2)}%`);
      style.setProperty('--pc-band-y', `${(50 + y.p * 15).toFixed(2)}%`);
      style.setProperty('--pc-rotate-x', `${(y.p * angle).toFixed(3)}deg`);
      style.setProperty('--pc-rotate-y', `${(-x.p * angle).toFixed(3)}deg`);
      style.setProperty('--pc-shift-x', `${(x.p * depth).toFixed(2)}px`);
      style.setProperty('--pc-shift-y', `${(y.p * depth).toFixed(2)}px`);
      style.setProperty('--pc-reach', tilt.toFixed(4));
      style.setProperty('--pc-tilt', (tilt * light.p).toFixed(4));
      style.setProperty('--pc-active', light.p.toFixed(4));
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      const slow = now < slowUntil;
      const stiffness = slow ? 24 : 120;
      const damping = slow ? 9 : 16;
      const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        for (const axis of [x, y]) {
          axis.v += (stiffness * (axis.target - axis.p) - damping * axis.v) * h;
          axis.p += axis.v * h;
        }
      }
      const tau = light.target > light.p ? 0.18 : slow ? 0.9 : 0.45;
      light.p += (light.target - light.p) * (1 - Math.exp(-dt / tau));
      write();
      const moving =
        Math.abs(x.target - x.p) > 0.0005 ||
        Math.abs(y.target - y.p) > 0.0005 ||
        Math.abs(x.v) > 0.0005 ||
        Math.abs(y.v) > 0.0005 ||
        Math.abs(light.target - light.p) > 0.002;
      if (moving) {
        raf = requestAnimationFrame(frame);
      } else {
        x.p = x.target;
        y.p = y.target;
        light.p = light.target;
        write();
        raf = 0;
      }
    };

    const wake = () => {
      if (raf) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const aim = (nx, ny, on = true) => {
      x.target = clamp(nx, -1, 1);
      y.target = clamp(ny, -1, 1);
      light.target = on ? 1 : 0;
      slowUntil = 0;
      wake();
    };

    const aimAt = (event) => {
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      aim(((event.clientX - rect.left) / rect.width) * 2 - 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const release = () => aim(0, 0, false);

    const onEnter = (event) => {
      if (event.pointerType === 'mouse') aimAt(event);
    };
    const onMove = (event) => {
      if (event.pointerType === 'mouse' || event.pointerId === touchId) aimAt(event);
    };
    const onLeave = (event) => {
      if (event.pointerType === 'mouse') release();
    };
    const onDown = (event) => {
      if (event.pointerType === 'mouse') return;
      touchId = event.pointerId;
      aimAt(event);
    };
    const onUp = (event) => {
      if (event.pointerId !== touchId) return;
      touchId = null;
      release();
    };

    root.addEventListener('pointerenter', onEnter);
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('pointerup', onUp);
    root.addEventListener('pointercancel', onUp);

    const observer = new ResizeObserver(() => {
      size.width = root.offsetWidth;
      size.height = root.offsetHeight;
      write();
    });
    observer.observe(root);

    this._engine = { aim, release, write };
    this._cleanup = () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      root.removeEventListener('pointerenter', onEnter);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('pointerup', onUp);
      root.removeEventListener('pointercancel', onUp);
      this._engine = null;
    };

    if (this.intro && !reduced) {
      x.p = 0.62;
      y.p = -0.55;
      light.p = 1;
      slowUntil = performance.now() + 1400;
      write();
      wake();
    } else {
      write();
    }

    if (this.enableMobileTilt) {
      this.setupMobileTilt();
    }
  },
  beforeUnmount() {
    this.teardownMobileTilt();
    this._cleanup?.();
  },
  methods: {
    setupMobileTilt() {
      const root = this.$refs.root;
      if (!root) return;
      let listening = false;
      const onOrientation = (event) => {
        if (event.beta == null || event.gamma == null) return;
        const sensitivity = this.mobileTiltSensitivity;
        this._engine?.aim((event.gamma * sensitivity) / 150, ((event.beta - 20) * sensitivity) / 150);
      };
      const listen = () => {
        if (listening) return;
        listening = true;
        window.addEventListener('deviceorientation', onOrientation);
      };
      const onClick = () => {
        const Motion = window.DeviceOrientationEvent;
        if (Motion && typeof Motion.requestPermission === 'function') {
          Motion.requestPermission()
            .then((state) => {
              if (state === 'granted') listen();
            })
            .catch(() => {});
        } else {
          listen();
        }
      };
      root.addEventListener('click', onClick);
      this._cleanupMobile = () => {
        root.removeEventListener('click', onClick);
        window.removeEventListener('deviceorientation', onOrientation);
      };
    },
    teardownMobileTilt() {
      this._cleanupMobile?.();
      this._cleanupMobile = null;
    }
  },
  template: `
    <div ref="root" class="pc-root" :class="customClass" :style="rootStyle">
      <div class="pc-body">
        <div class="pc-tile">
          <img
            v-if="avatarUrl"
            class="pc-photo"
            :src="avatarUrl"
            :alt="avatarAlt || name || ''"
            fetchpriority="high"
            draggable="false"
          />
          <span v-if="holo > 0" class="pc-layer pc-sheen" aria-hidden="true"></span>
          <span v-if="holo > 0" class="pc-layer pc-holo" aria-hidden="true">
            <span class="pc-holo-layer pc-glow"></span>
            <span class="pc-holo-layer pc-shift"></span>
          </span>
          <template v-if="name || title">
            <span class="pc-layer pc-scrim" aria-hidden="true"></span>
            <div class="pc-info">
              <h3 v-if="name" class="pc-name">{{ name }}</h3>
              <p v-if="title" class="pc-title">{{ title }}</p>
            </div>
          </template>
          <span v-if="location" class="pc-location-pill">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span>{{ location }}</span>
          </span>
          <span class="pc-layer pc-tile-rim" aria-hidden="true"></span>
        </div>

        <div v-if="showUserInfo" class="pc-footer">
          <span v-if="miniAvatarUrl" class="pc-avatar">
            <img class="pc-avatar-image" :src="miniAvatarUrl" alt="" loading="lazy" draggable="false" />
          </span>
          <div class="pc-meta">
            <span v-if="handle" class="pc-handle">@{{ handle }}</span>
            <span v-if="status" class="pc-status">{{ status }}</span>
          </div>
          <button
            v-if="contactText"
            type="button"
            class="pc-contact"
            :aria-label="name ? contactText + ' ' + name : contactText"
            @click="$emit('contact-click')"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="m2 7 8.913 5.42a2.1 2.1 0 0 0 2.174 0L22 7" />
            </svg>
            <span>{{ contactText }}</span>
          </button>
        </div>

        <span v-if="glare > 0" class="pc-layer pc-glare" aria-hidden="true"></span>
        <span v-if="glare > 0" class="pc-layer pc-shade" aria-hidden="true"></span>
        <span class="pc-layer pc-rim" aria-hidden="true"></span>
      </div>
    </div>
  `
};

export default ProfileCard;
