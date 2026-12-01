const volunteerRoles = [
  {
    role: "Member - Web Development Committee - J'puraXtreme 3.0",
    organization: "Organized by the IEEE CS Student Branch Chapter - University of Sri Jayewardenepura",
    period: "May 2026 - Oct 2026",
    tag: "Web Dev",
    logo: "./assets/jpuraxtreme-vol.png",
    logoAlt: "J'puraXtreme 3.0 logo",
    highlights: [
      "Collaborated on designing and developing web assets and platform features for J'puraXtreme 3.0, an inter-university competitive programming hackathon.",
      "Assisted in optimizing site performance and ensuring responsive UI components for participant registration and event information."
    ],
    skills: ["Next.js", "Web Project Management"]
  },
  {
    role: "Member - Programming & Web Development Committee - Beauty of Cloud 2.0",
    organization: "Organized by the IEEE CS Student Branch Chapter - University of Sri Jayewardenepura",
    location: "Nugegoda, Western Province, Sri Lanka",
    period: "Apr 2026 - Oct 2026",
    tag: "Web Dev",
    logo: "./assets/boc-vol.png",
    logoAlt: "Beauty of Cloud 2.0 logo",
    highlights: [
      "Contributed to problem drafting, platform testing, and technical logistics for Beauty of Cloud 2.0, an inter-university cloud ideathon.",
      "Supported participant technical queries and evaluation workflows during the event lifecycle."
    ],
    skills: ["Next.js", "Web Project Management"]
  },
  {
    role: "Member - Web Development Team - Sathsara Dahana 2026",
    organization: "Organized by the Students' Union, Faculty of Applied Sciences - University of Sri Jayewardenepura",
    period: "May 2026 - Dec 2026",
    tag: "Web Dev",
    logo: "./assets/dahana-vol.png",
    logoAlt: "Sathsara Dahana 2026 logo",
    highlights: [
      "Designed and developed interactive web experiences for the faculty's flagship annual cultural extravaganza, engaging the university community with dynamic media and live event updates.",
      "Built and shipped core platform features including real-time audition results publishing, an interactive 15-puzzle minigame, and a time-portal interface for event flow."
    ],
    skills: ["Next.js", "React", "Tailwind CSS", "Web Development"]
  },
  {
    role: "Member - Organizing Committee - CODEXIA",
    organization: "Organized by the Computer Science Association (CSA), Dept. of Computer Science - University of Sri Jayewardenepura",
    period: "Oct 2026",
    tag: "Organizing",
    logo: "./assets/codexia-vol.png",
    logoAlt: "CODEXIA logo",
    highlights: [
      "Collaborated within a dedicated 21-member team from the Computer Science Special Batch (22/23) to plan, coordinate, and execute the inaugural edition of CODEXIA from concept to completion.",
      "Helped craft an interactive Computer Science competition format moving beyond conventional quizzes to foster active student engagement, problem-solving, and friendly competition."
    ],
    skills: ["Event Planning", "Teamwork", "Competition Design", "Community Building"]
  },
  {
    role: "Subject Combination Representative",
    organization: "University of Sri Jayewardenepura",
    period: "March 2025 - September 2026",
    tag: "Leadership",
    logo: "./assets/uni-logo.png",
    logoAlt: "University of Sri Jayewardenepura logo",
    paddedLogo: true,
    highlights: [
      "Represented a subject combination of 30+ undergraduate students across academic semesters.",
      "Communicated student concerns to lecturers and coordinated academic updates and schedules for the cohort."
    ],
    skills: ["Student Representation", "Communication", "Academic Coordination"]
  }
];

const Volunteer = {
  data: () => ({
    roles: volunteerRoles,
    expanded: volunteerRoles.map(() => false)
  }),
  methods: {
    toggleDetails(index) {
      this.expanded[index] = !this.expanded[index];
    }
  },
  template: `
    <div class="volunteer-section">
      <div class="section-title">
        <h2>Leadership & Volunteering</h2>
      </div>
      <div class="section-intro">
        <p>Leadership & Community</p>
      </div>

      <div class="volunteer-container">
        <article
          v-for="(item, index) in roles"
          :key="item.role"
          class="volunteer-card"
        >
          <div class="card-header">
            <div class="card-header-main">
              <div
                class="volunteer-card-media"
                :class="{ 'volunteer-card-media--padded': item.paddedLogo }"
              >
                <img :src="item.logo" :alt="item.logoAlt" loading="lazy">
              </div>

              <div class="role-title-group">
                <h3 class="volunteer-role">{{ item.role }}</h3>
                <p class="volunteer-location">{{ item.organization }}</p>
                <p v-if="item.location" class="volunteer-location volunteer-sublocation">{{ item.location }}</p>
                <p class="volunteer-org">{{ item.period }}</p>
              </div>
            </div>
            <span class="volunteer-tag">{{ item.tag }}</span>
          </div>

          <button
            type="button"
            class="volunteer-details-toggle"
            :aria-expanded="expanded[index]"
            :aria-controls="'volunteer-details-' + index"
            @click="toggleDetails(index)"
          >
            {{ expanded[index] ? 'Hide details' : 'Show details' }}
            <span aria-hidden="true">{{ expanded[index] ? '−' : '+' }}</span>
          </button>

          <div
            :id="'volunteer-details-' + index"
            class="volunteer-details"
            :class="{ 'is-expanded': expanded[index] }"
          >
            <ul class="volunteer-highlights">
              <li v-for="point in item.highlights" :key="point">{{ point }}</li>
            </ul>
            <ul class="academic-tags volunteer-skills" aria-label="Skills">
              <li v-for="skill in item.skills" :key="skill" class="academic-tag">{{ skill }}</li>
            </ul>
          </div>
        </article>
      </div>
    </div>
  `
};

export default Volunteer;
