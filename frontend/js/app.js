import Academic from "./components/Academic.js?v=academic-logo-2"
import Header from "./components/Header.js?v=navbar-logo-2"
import Footer from "./components/Footer.js"
import Contact from "./components/Contact.js?v=clean-cards-1"
import About from "./components/About.js?v=clean-cards-1"
import Projects from "./components/Projects.js?v=rubber-segment-1"
import Volunteer from "./components/Volunteer.js?v=volunteer-codexia-1"
import Certifications from "./components/Certifications.js?v=clean-cards-1"
import SectionNav from "./components/SectionNav.js?v=section-nav-2"
import { initCustomCursor } from "./cursor.js?v=themed-arrow-1";
import { initScrollToTop } from "./scroll-top.js?v=scroll-top-1";
import { initPageAnimatedContent } from "./animated-content.js?v=ac-1";
import { createApp } from "https://unpkg.com/vue@3/dist/vue.esm-browser.js";

const PortfolioApp = {
    data(){
        return{
            currentSection: 'home'
        }
    },
    components:{
        Header, Footer, About, Contact, Projects, Volunteer, Certifications, Academic, SectionNav
    },
    template:`
        <div>
            <a class="skip-link" href="#about">Skip to content</a>
            <SectionNav/>
            <Header/>
            <main>
                <section id="about">
                    <div class="section-title"><h2>About Me</h2></div>
                    <div class="section-intro"><p>Exploring creativity and innovation</p></div>
                    <About/>
                </section>
                <section id="academic"><Academic/></section>
                <section id="projects"><Projects/></section>
                <section id="certifications"><Certifications/></section>
                <section id="volunteer"><Volunteer/></section>
                <section id="contact"><Contact/></section>
            </main>
            <Footer/>
        </div>
    `,
    mounted() {
        this.cleanupCursor = initCustomCursor();
        this.cleanupScrollTop = initScrollToTop();
        this.$nextTick(() => {
            this.cleanupAnimatedContent = initPageAnimatedContent({
                distance: 100,
                direction: 'vertical',
                duration: 0.8,
                ease: 'power3.out',
                blur: 0,
                stagger: 0.08,
                threshold: 0.1
            });
        });
    },
    beforeUnmount() {
        this.cleanupAnimatedContent?.();
        this.cleanupCursor?.();
        this.cleanupScrollTop?.();
    },
    methods:{
        scrollToSection(id){
            document.getElementById(id).scrollIntoView({behavior:"smooth"});
        }
    }
}

const app = createApp(PortfolioApp);
app.mount("#app");
