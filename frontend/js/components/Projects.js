import projectsData from "./projects-data.js?v=arch-glimpse-2";
import techStackData, { techCategories } from "./tech-stack-data.js?v=toolkit-5";
import RubberSegment from "./RubberSegment.js?v=rubber-segment-1";

const Projects = {
  components: { RubberSegment },
  data() {
    return {
      activeTab: "personal",
      projectTabs: [
        { value: "personal", label: "Personal & Academic" },
        { value: "volunteer", label: "Volunteered (Events)" }
      ],
      projects: projectsData,
      techGroups: techCategories.map(category => ({
        ...category,
        tools: techStackData.filter(tool => tool.category === category.name)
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
          <RubberSegment
            :items="projectTabs"
            :value="activeTab"
            default-value="personal"
            aria-label="Project categories"
            track-color="#1c1c1e"
            thumb-color="#fafafa"
            text-color="#fafafa"
            active-text-color="#18181b"
            size="md"
            :radius="13"
            :inset="4"
            :equal-slots="true"
            :stretch="100"
            :squash="3"
            :speed="1"
            :glide="75"
            :draggable="true"
            :disabled="false"
            @change="setTab"
          />
          <p class="tab-description-text">{{ tabDescription }}</p>
        </div>

        <!-- Project Cards -->
        <div class="project-cards-container" id="projectsCardContainer">
          <div
            v-for="p in filteredProjects"
            :key="p.title"
            class="project-card"
            :class="{ 'volunteer-project-card': p.category === 'volunteer' }"
          >
            <div class="project-image" :class="{ 'project-image--arch': p.architectureLink }">
              <a
                v-if="p.architectureLink"
                :href="p.architectureLink"
                class="project-arch-preview"
                aria-label="Explore TaskBridge interactive deployment architecture"
              >
                <div class="arch-preview-bar">
                  <span class="arch-glimpse-label">
                    <span class="arch-glimpse-dot" aria-hidden="true"></span>
                    Deployment Architecture
                  </span>
                  <span class="arch-glimpse-cta">Interactive ↗</span>
                </div>
                <svg class="arch-preview-svg" viewBox="0 0 320 142" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                  <!-- Client / Vercel Box -->
                  <rect x="6" y="4" width="308" height="30" rx="6" fill="rgba(22, 36, 58, 0.55)" stroke="rgba(56, 189, 248, 0.28)"/>
                  <text x="14" y="13.5" fill="#6ca8eb" font-size="6.2" font-weight="700" letter-spacing="0.7">CLIENT · VERCEL</text>
                  <rect x="116" y="10" width="84" height="18" rx="4" fill="#0d1726" stroke="rgba(161, 197, 240, 0.3)"/>
                  <text x="158" y="21.5" text-anchor="middle" fill="#e6f2ff" font-size="7.5" font-weight="600">Browser</text>
                  <path d="M200 19H218" stroke="#38bdf8" stroke-width="1.2"/>
                  <path d="M215 16.5L219 19L215 21.5" stroke="#38bdf8" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
                  <rect x="220" y="10" width="86" height="18" rx="4" fill="#0d1726" stroke="rgba(56, 189, 248, 0.5)"/>
                  <text x="263" y="21.5" text-anchor="middle" fill="#e6f2ff" font-size="7.5" font-weight="600">Next.js (Vercel)</text>

                  <!-- HTTPS arrow down to EC2 -->
                  <path d="M263 28V42C263 46 258 46 248 46H92C84 46 82 48 82 54" stroke="#38bdf8" stroke-width="1.25"/>
                  <path d="M79.5 51.5L82 55.5L84.5 51.5" stroke="#38bdf8" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
                  <rect x="150" y="39" width="44" height="13" rx="4" fill="#0b1320" stroke="rgba(56, 189, 248, 0.35)"/>
                  <text x="172" y="47.8" text-anchor="middle" fill="#93c5fd" font-size="6.4" font-weight="600">HTTPS API</text>

                  <!-- AWS EC2 Container -->
                  <rect x="6" y="44" width="308" height="94" rx="8" fill="rgba(13, 21, 34, 0.72)" stroke="rgba(99, 149, 224, 0.28)"/>
                  <text x="14" y="54" fill="#6b88ad" font-size="6.2" font-weight="700" letter-spacing="0.7">AWS EC2 · UBUNTU · DOCKER COMPOSE</text>

                  <!-- Nginx -> Kong -->
                  <rect x="24" y="60" width="116" height="18" rx="4.5" fill="#101c2e" stroke="rgba(74, 222, 128, 0.4)"/>
                  <text x="82" y="71.5" text-anchor="middle" fill="#e6f2ff" font-size="7.4" font-weight="600">Nginx · TLS Proxy</text>
                  <path d="M140 69H176" stroke="#38bdf8" stroke-width="1.25"/>
                  <path d="M173 66.5L177 69L173 71.5" stroke="#38bdf8" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round"/>
                  <rect x="178" y="60" width="118" height="18" rx="4.5" fill="#101c2e" stroke="rgba(56, 189, 248, 0.55)"/>
                  <text x="237" y="71.5" text-anchor="middle" fill="#e6f2ff" font-size="7.4" font-weight="600">Kong API Gateway</text>

                  <!-- Fan-out Kong -> 3 Microservices -->
                  <path d="M237 78V84H60V90M160 84V90M260 84V90" stroke="rgba(96, 165, 250, 0.72)" stroke-width="1.15"/>

                  <!-- 3 Microservices -->
                  <rect x="18" y="90" width="84" height="17" rx="4" fill="#122136" stroke="rgba(74, 222, 128, 0.4)"/>
                  <text x="60" y="101" text-anchor="middle" fill="#e2eeff" font-size="7" font-weight="600">User Service</text>

                  <rect x="118" y="90" width="84" height="17" rx="4" fill="#132640" stroke="rgba(56, 189, 248, 0.55)"/>
                  <text x="160" y="101" text-anchor="middle" fill="#f0f9ff" font-size="7" font-weight="600">Task Service</text>

                  <rect x="218" y="90" width="84" height="17" rx="4" fill="#122136" stroke="rgba(74, 222, 128, 0.4)"/>
                  <text x="260" y="101" text-anchor="middle" fill="#e2eeff" font-size="7" font-weight="600">Payment Svc</text>

                  <!-- Connections to Data Layer -->
                  <path d="M60 107V117M142 107V112H82V117M260 107V117" stroke="rgba(96, 165, 250, 0.65)" stroke-width="1.1"/>
                  <path d="M168 107V117M188 117V112H238V107" stroke="#fb923c" stroke-width="1.15" stroke-dasharray="2.5 2"/>

                  <!-- Data Layer: PG Core, Redis, PG Pay -->
                  <rect x="18" y="117" width="88" height="15" rx="3.5" fill="#0e1a2c" stroke="rgba(129, 140, 248, 0.48)"/>
                  <text x="62" y="127" text-anchor="middle" fill="#c7d8f0" font-size="6.6" font-weight="600">PostgreSQL Core</text>

                  <rect x="122" y="117" width="76" height="15" rx="3.5" fill="#1b1521" stroke="rgba(251, 146, 60, 0.55)"/>
                  <text x="160" y="127" text-anchor="middle" fill="#fdba74" font-size="6.6" font-weight="600">Redis Events</text>

                  <rect x="214" y="117" width="88" height="15" rx="3.5" fill="#0e1a2c" stroke="rgba(129, 140, 248, 0.48)"/>
                  <text x="258" y="127" text-anchor="middle" fill="#c7d8f0" font-size="6.6" font-weight="600">PostgreSQL Pay</text>
                </svg>
              </a>
              <img v-else :src="p.img" :alt="p.title" loading="lazy">
            </div>

            <div class="project-text">
              <div v-if="p.org" class="project-org-badge">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
                </svg>
                <span>{{ p.org }}</span>
              </div>

              <div class="project-title">
                <p>{{ p.title }}</p>
              </div>

              <div class="project-description">
                <p>{{ p.description }}</p>
              </div>

              <div v-if="p.highlight" class="project-highlight-box">
                <div class="highlight-title">
                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" class="bi bi-stars" viewBox="0 0 16 16">
                    <path d="M7.657 6.247c.11-.33.576-.33.686 0l.645 1.937a2.89 2.89 0 0 0 1.829 1.828l1.936.645c.33.11.33.576 0 .686l-1.937.645a2.89 2.89 0 0 0-1.828 1.829l-.645 1.936a.361.361 0 0 1-.686 0l-.645-1.937a2.89 2.89 0 0 0-1.828-1.828l-1.937-.645a.361.361 0 0 1 0-.686l1.937-.645a2.89 2.89 0 0 0 1.828-1.828zM3.794 1.148a.217.217 0 0 1 .412 0l.387 1.162c.173.518.579.924 1.097 1.097l1.162.387a.217.217 0 0 1 0 .412l-1.162.387A2.17 2.17 0 0 0 4.593 5.69l-.387 1.162a.217.217 0 0 1-.412 0L3.407 5.69A2.17 2.17 0 0 0 2.31 4.593l-1.162-.387a.217.217 0 0 1 0-.412l1.162-.387A2.17 2.17 0 0 0 3.407 2.31z"/>
                  </svg>
                  <span>Special Feature</span>
                </div>
                <p class="highlight-text">{{ p.highlight }}</p>
              </div>

              <ul class="academic-tags project-tags">
                <li v-for="t in p.tech" :key="t" class="academic-tag">{{ t }}</li>
              </ul>

              <div class="project-actions">
                <a
                  v-if="p.isExternal"
                  :href="p.link"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="view-details external-link"
                >
                  <span>Visit Live Site</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" class="bi bi-box-arrow-up-right" viewBox="0 0 16 16">
                    <path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5"/>
                    <path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0z"/>
                  </svg>
                </a>
                <a
                  v-else
                  :href="p.link"
                  class="view-details"
                >
                  <span>View Details</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi-bi-arrow-right" viewBox="0 0 16 16">
                    <path fill-rule="evenodd" d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8"/>
                  </svg>
                </a>

                <a
                  v-if="p.liveLink"
                  :href="p.liveLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="view-details external-link"
                  :aria-label="'Visit live site for ' + p.title"
                >
                  <span>Visit Live Site</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" class="bi bi-box-arrow-up-right" viewBox="0 0 16 16" aria-hidden="true">
                    <path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5"/>
                    <path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0z"/>
                  </svg>
                </a>

                <a
                  v-if="p.backupLink"
                  :href="p.backupLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="project-backup-btn"
                  title="Alternative backup mirror link"
                >
                  <span>Mirror</span>
                  <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor" viewBox="0 0 16 16">
                    <path fill-rule="evenodd" d="M8.636 3.5a.5.5 0 0 0-.5-.5H1.5A1.5 1.5 0 0 0 0 4.5v10A1.5 1.5 0 0 0 1.5 16h10a1.5 1.5 0 0 0 1.5-1.5V7.864a.5.5 0 0 0-1 0V14.5a.5.5 0 0 1-.5.5h-10a.5.5 0 0 1-.5-.5v-10a.5.5 0 0 1 .5-.5h6.636a.5.5 0 0 0 .5-.5"/>
                    <path fill-rule="evenodd" d="M16 .5a.5.5 0 0 0-.5-.5h-5a.5.5 0 0 0 0 1h3.793L6.146 9.146a.5.5 0 1 0 .708.708L15 1.707V5.5a.5.5 0 0 0 1 0z"/>
                  </svg>
                </a>
              </div>
            </div>
          </div>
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
          <section
            v-for="group in techGroups"
            :key="group.name"
            :class="[
              'tech-group',
              'tech-group--' + group.accent,
              'tech-group--span-' + (group.span || 2),
              'tech-group--cols-' + (group.pillCols || 2)
            ]"
            :aria-label="group.name"
          >
            <div class="tech-group-header">
              <div class="tech-group-top">
                <div class="tech-group-heading">
                  <span class="tech-group-icon" aria-hidden="true">
                    <!-- Code / Languages -->
                    <svg v-if="group.icon === 'code'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="16 18 22 12 16 6"></polyline>
                      <polyline points="8 6 2 12 8 18"></polyline>
                    </svg>
                    <!-- Frontend / Lightning -->
                    <svg v-else-if="group.icon === 'frontend'" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M13 2L4.5 13.5h6.25L9.5 22l9.5-12h-6.25L13 2z"/>
                    </svg>
                    <!-- Backend / Gear -->
                    <svg v-else-if="group.icon === 'backend'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="12" cy="12" r="3"></circle>
                      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
                    </svg>
                    <!-- Databases -->
                    <svg v-else-if="group.icon === 'database'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <ellipse cx="12" cy="5" rx="9" ry="3"></ellipse>
                      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path>
                      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path>
                    </svg>
                    <!-- Machine Learning & AI -->
                    <svg v-else-if="group.icon === 'ml'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="4" y="8" width="16" height="12" rx="3"></rect>
                      <path d="M12 4v4"></path>
                      <circle cx="12" cy="3" r="1" fill="currentColor"></circle>
                      <circle cx="9" cy="14" r="1.2" fill="currentColor"></circle>
                      <circle cx="15" cy="14" r="1.2" fill="currentColor"></circle>
                      <path d="M2 14h2"></path>
                      <path d="M20 14h2"></path>
                    </svg>
                    <!-- DevOps & Cloud -->
                    <svg v-else-if="group.icon === 'devops'" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z"/>
                    </svg>
                    <!-- Developer Tools / Wrench -->
                    <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
                    </svg>
                  </span>
                  <h3 class="tech-group-title">{{ group.name }}</h3>
                </div>
                <span class="tech-group-count">{{ group.tools.length }} tools</span>
              </div>
              <p class="tech-group-desc">{{ group.description }}</p>
            </div>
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
