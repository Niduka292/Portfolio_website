import projectsData from "./projects-data.js?v=supplypulse-1";
import techStackData from "./tech-stack-data.js?v=toolkit-3";
import PixelCard from "./PixelCard.js?v=pixel-settings-1";

const Projects = {
  components: {
    PixelCard
  },
  data() {
    const categories = [...new Set(techStackData.map(tool => tool.category))];
    return {
      activeTab: "personal",
      projects: projectsData,
      techGroups: categories.map(name => ({
        name,
        tools: techStackData.filter(tool => tool.category === name)
      }))
    };
  },
  computed: {
    filteredProjects() {
      if (this.activeTab === "volunteer") {
        return this.projects.filter(p => p.category === "volunteer");
      }
      return this.projects.filter(p => p.category === "personal");
    },
    tabDescription() {
      if (this.activeTab === "volunteer") {
        return "Websites and custom platforms engineered voluntarily for university hackathons, student chapters, and community events.";
      }
      return "Independent full-stack, distributed, and systems projects built from concept to production.";
    }
  },
  methods: {
    setTab(tab) {
      this.activeTab = tab;
    }
  },
  template: `
    <div class="projects-section">
      <div class="section-title">
        <h2>Portfolio Showcase</h2>
      </div>
      <div class="section-intro">
        <p>
          A glimpse into the projects I've built
        </p>
      </div>

      <div class="projects">
        <div class="projects-title-div">
          <div class="project-title-container">
            <div class="projects-header-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-code-slash" viewBox="0 0 16 16">
                <path d="M10.478 1.647a.5.5 0 1 0-.956-.294l-4 13a.5.5 0 0 0 .956.294zM4.854 4.146a.5.5 0 0 1 0 .708L1.707 8l3.147 3.146a.5.5 0 0 1-.708.708l-3.5-3.5a.5.5 0 0 1 0-.708l3.5-3.5a.5.5 0 0 1 .708 0m6.292 0a.5.5 0 0 0 0 .708L14.293 8l-3.147 3.146a.5.5 0 0 0 .708.708l3.5-3.5a.5.5 0 0 0 0-.708l-3.5-3.5a.5.5 0 0 0-.708 0"/>
              </svg>
            </div>
            <div class="projects-header-2">
              <p>Projects</p>
            </div>
          </div>
        </div>

        <!-- Segmented Toggle Switch for Categories -->
        <div class="projects-toggle-wrapper">
          <div class="projects-toggle-switch" role="tablist" aria-label="Project categories">
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'personal'"
              :class="['toggle-switch-btn', { active: activeTab === 'personal' }]"
              @click="setTab('personal')"
            >
              <span>Personal & Academic</span>
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeTab === 'volunteer'"
              :class="['toggle-switch-btn', { active: activeTab === 'volunteer' }]"
              @click="setTab('volunteer')"
            >
              <span>Volunteered (Events)</span>
            </button>
          </div>
          <p class="tab-description-text">{{ tabDescription }}</p>
        </div>

        <!-- Project Cards with Interactive PixelCard Canvas Effect -->
        <div class="project-cards-container" id="projectsCardContainer">
          <pixel-card
            v-for="p in filteredProjects"
            :key="p.title"
            :project="p"
            :colors="['#073c71', '#316091', '#3d7ecd']"
            glow-color="#3d7ecd"
            shape="square"
            origin="center"
            :gap="5"
            :pixel-size="2.1"
            :speed="17"
            :reveal-duration="600"
            :spotlight="0.5"
            :glow="0.5"
            :opacity="0.35"
            :fade="0.7"
            trigger="hover"
            :radius="35"
            click-pulse
            intro
            theme="dark"
          ></pixel-card>
        </div>
      </div>

      <br>

      <div class="tech-stack" id="tech-stack">
        <div class="projects-title-div">
          <div class="project-title-container">
            <div class="projects-header-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-box-seam" viewBox="0 0 16 16">
                <path d="M8.186 1.113a.5.5 0 0 0-.372 0L1.846 3.5l2.404.961L10.404 2zm3.564 1.426L5.596 5 8 5.961 14.154 3.5zm3.25 1.7-6.5 2.6v7.922l6.5-2.6V4.24zM7.5 14.762V6.838L1 4.239v7.923zM7.443.184a1.5 1.5 0 0 1 1.114 0l7.129 2.852A.5.5 0 0 1 16 3.5v8.662a1 1 0 0 1-.629.928l-7.185 2.874a.5.5 0 0 1-.372 0L.63 13.09a1 1 0 0 1-.63-.928V3.5a.5.5 0 0 1 .314-.464z"/>
              </svg>
            </div>
            <div class="projects-header-2">
              <h2>Technical Toolkit</h2>
            </div>
          </div>
        </div>
        <div class="tech-groups" id="techStackContainer">
          <section v-for="group in techGroups" :key="group.name" class="tech-group" :aria-label="group.name">
            <h3 class="tech-group-title">{{ group.name }}</h3>
            <ul class="tech-stack-container">
              <li v-for="tool in group.tools" :key="tool.name" class="tech-stack-component">
                <div class="tech-stack-image" aria-hidden="true">
                  <img v-if="tool.img" :src="tool.img" alt="" loading="lazy">
                  <span v-else class="tech-stack-mark">{{ tool.mark }}</span>
                </div>
                <div class="tech-stack-name"><p>{{ tool.name }}</p></div>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  `
};

export default Projects;
