import ProfileCard from './ProfileCard.js?v=profile-card-9';
import SpecularButton from './SpecularButton.js?v=sb-1';

const Header = {
  components: { ProfileCard, SpecularButton },
  data: () => ({ menuOpen: false }),
  methods: {
    closeMenu(restoreFocus = false) {
      this.menuOpen = false;
      if (restoreFocus) this.$refs.menuToggle.focus();
    },
    scrollToContact() {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
    }
  },
  template: `
    <header id="home">
      <div class="header" @keydown.esc="closeMenu(true)">
        <div class="header-name">
          <a href="#home" aria-label="Niduka home">Niduka<span aria-hidden="true">.</span></a>
        </div>
        <button ref="menuToggle" class="nav-toggle" type="button" :aria-expanded="menuOpen" aria-controls="nav-menu" :aria-label="menuOpen ? 'Close navigation menu' : 'Open navigation menu'" @click="menuOpen = !menuOpen">
          <svg v-if="!menuOpen" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          <svg v-else width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
        </button>
        <div class="nav-bar" :class="{ 'is-open': menuOpen }">
          <nav id="nav-menu" class="nav-menu" aria-label="Main navigation" @click="closeMenu()">
            <a class="nav-menu-btn" href="#about">About</a>
            <a class="nav-menu-btn" href="#projects">Projects</a>
            <a class="nav-menu-btn" href="#certifications">Certifications</a>
            <a class="nav-menu-btn" href="#contact">Contact</a>
          </nav>
        </div>
      </div>

      <div class="about-me">
        <div class="about-me-elements">
          <h1 class="split-text-name" aria-label="Niduka Jayathunga">
            <span v-for="(word, index) in ['Niduka', 'Jayathunga']" :key="word" :class="index === 0 ? 'about-line-1' : 'about-line-2'" class="split-text-line" aria-hidden="true">
              <span v-for="(letter, position) in word" :key="position" class="split-text-letter" :style="{ '--letter-delay': ((index === 0 ? 0 : 6) + position) * 0.055 + 's' }">{{ letter }}</span>
            </span>
          </h1>
          <p class="role-text">Computer Science Undergraduate</p>
          <div class="buttons-line-1">
            <a class="a-button-projects" href="#projects">
              <span>View My Work</span>
            </a>
            <SpecularButton
              tag="a"
              href="/niduka-jayathunga-CV.pdf"
              download="Niduka Jayathunga - CV.pdf"
              class="a-button-cv"
              size="custom"
              :radius="8"
              tint="#278ef5"
              :tint-opacity="0.06"
              text-color="#f4f5f7"
              line-color="#60b8ff"
              base-color="#27507a"
              :intensity="1"
              :idle-intensity="0.35"
              :shine-size="10"
              :shine-fade="34"
              :thickness="1.2"
              :glow="1"
              :follow-mouse="true"
              :proximity="250"
            >
              <span class="cv-button">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-file-earmark-arrow-down" viewBox="0 0 16 16">
                  <path d="M8.5 6.5a.5.5 0 0 0-1 0v3.793L6.354 9.146a.5.5 0 1 0-.708.708l2 2a.5.5 0 0 0 .708 0l2-2a.5.5 0 0 0-.708-.708L8.5 10.293z"/>
                  <path d="M14 14V4.5L9.5 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2M9.5 3A1.5 1.5 0 0 0 11 4.5h2V14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1h5.5z"/>
                </svg>
                <span> Download CV</span>
              </span>
            </SpecularButton>
          </div>
        </div>
        <ProfileCard
          handle="Niduka292"
          location="Colombo, LK"
          status="Open to collaborations"
          status-color="#4ade80"
          contact-text="Contact"
          avatar-url="./assets/profile-pic.webp"
          avatar-alt="Niduka Jayathunga"
          mini-avatar-url="./assets/profile-pic.webp"
          :holo="0"
          :glare="0"
          :tilt-strength="12"
          :parallax="8"
          :radius="16"
          :enable-tilt="true"
          :intro="true"
          :show-user-info="true"
          :enable-mobile-tilt="false"
          theme="dark"
          @contact-click="scrollToContact"
        />
      </div>

    </header>
  `
};

export default Header;
