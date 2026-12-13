const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Me' },
  { id: 'academic', label: 'Academic' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'volunteer', label: 'Volunteer' },
  { id: 'contact', label: 'Contact' }
];

const SectionNav = {
  name: 'SectionNav',
  data() {
    return {
      sections: SECTIONS,
      activeId: 'home',
      flashedId: null
    };
  },
  mounted() {
    this._raf = 0;
    this._flashTimer = null;

    this._updateActive = () => {
      this._raf = 0;
      if (window.matchMedia?.('(max-width: 900px)').matches) return;

      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;

      if (docHeight - scrollBottom <= 48) {
        this.activeId = this.sections[this.sections.length - 1].id;
        return;
      }

      const threshold = window.innerHeight * 0.35;
      let current = this.sections[0].id;

      for (const section of this.sections) {
        const el = document.getElementById(section.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= threshold) {
          current = section.id;
        }
      }

      this.activeId = current;
    };

    this._onScroll = () => {
      if (this._raf) return;
      this._raf = requestAnimationFrame(this._updateActive);
    };

    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onScroll, { passive: true });
    this._updateActive();
  },
  beforeUnmount() {
    cancelAnimationFrame(this._raf);
    clearTimeout(this._flashTimer);
    window.removeEventListener('scroll', this._onScroll);
    window.removeEventListener('resize', this._onScroll);
  },
  methods: {
    goTo(id) {
      const target = document.getElementById(id);
      if (!target) return;

      this.activeId = id;
      this.flashedId = id;
      clearTimeout(this._flashTimer);
      this._flashTimer = setTimeout(() => {
        this.flashedId = null;
      }, 1100);

      const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      if (id === 'home') {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      } else {
        target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      }
    }
  },
  template: `
    <nav class="section-nav" aria-label="Section navigation">
      <button
        v-for="section in sections"
        :key="section.id"
        type="button"
        class="section-nav-item"
        :class="{ 'is-active': activeId === section.id, 'is-flashed': flashedId === section.id }"
        :aria-label="'Jump to ' + section.label"
        :aria-current="activeId === section.id ? 'location' : undefined"
        @click="goTo(section.id)"
      >
        <span class="section-nav-label" aria-hidden="true">{{ section.label }}</span>
        <span class="section-nav-bar" aria-hidden="true"></span>
      </button>
    </nav>
  `
};

export default SectionNav;
