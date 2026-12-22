import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowRight, Sparkles, School, GraduationCap, Landmark, Languages,
  Code2, Palette, BriefcaseBusiness, Play, BrainCircuit, BookOpen,
  Video, ClipboardCheck, Library, Cpu, Menu, X
} from 'lucide-react'
import { useState } from 'react'
import heroArt from '../assets/hero.png'

const categories = [
  { title: 'School Education', text: 'Standards 1–12', Icon: School, tone: 'violet' },
  { title: 'Undergraduate', text: 'Degrees & core skills', Icon: GraduationCap, tone: 'cyan' },
  { title: 'Postgraduate', text: 'Advanced study paths', Icon: Landmark, tone: 'pink' },
  { title: 'Communication', text: 'Speak with confidence', Icon: Languages, tone: 'amber' },
  { title: 'Programming', text: 'Build real projects', Icon: Code2, tone: 'blue' },
  { title: 'Drawing & Creativity', text: 'Create with imagination', Icon: Palette, tone: 'green' },
  { title: 'Professional Skills', text: 'Prepare for your career', Icon: BriefcaseBusiness, tone: 'rose' },
]

const discoveryCards = [
  { title: 'Discover New Skills', text: 'Explore practical learning paths.', Icon: Sparkles, tone: 'purple' },
  { title: 'Interactive Learning', text: 'Learn through guided activities.', Icon: Cpu, tone: 'cyan' },
  { title: 'Practice & Improve', text: 'Test ideas and strengthen mastery.', Icon: ClipboardCheck, tone: 'green' },
]

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  return (
    <div className="premium-home">
      <div className="premium-shell">
        <nav className="premium-navbar" aria-label="Main navigation">
          <Link to="/" className="premium-brand" onClick={closeMenu}>
            <span className="premium-brand-mark">J</span>
            <span>Jlearning <b>AI</b></span>
          </Link>

          <button className="premium-menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle navigation">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className={`premium-nav-links ${menuOpen ? 'open' : ''}`}>
            <Link to="/" onClick={closeMenu}>Home</Link>
            <a href="#about" onClick={closeMenu}>About Us</a>
            <a href="#courses" onClick={closeMenu}>Courses</a>
            <Link to="/app/learning" onClick={closeMenu}>Learning</Link>
            <a href="#resources" onClick={closeMenu}>Blog</a>
            <a href="#contact" onClick={closeMenu}>Contact</a>
          </div>

          <Link to="/register" className="premium-join">Join Now <ArrowRight size={15} /></Link>
        </nav>

        <main>
          <section className="premium-hero">
            <motion.article className="bento-card bento-main" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .55 }}>
              <div className="bento-main-copy">
                <div className="premium-kicker"><Sparkles size={13} /> PERSONALIZED AI LEARNING</div>
                <h1>Unlock Your<br />Potential Through <span>Learning.</span></h1>
                <p>Explore knowledge, develop skills, and build your future with interactive learning experiences.</p>
                <Link to="/register" className="premium-cta">Start Learning <ArrowRight size={17} /></Link>
              </div>
              <div className="bento-main-art" aria-hidden="true">
                <div className="orbital orbital-one" /><div className="orbital orbital-two" />
                <div className="floating-core"><span /><i /><b /></div>
                <div className="art-chip chip-a"><BrainCircuit size={16} /><span>AI Tutor</span></div>
                <div className="art-chip chip-b"><BookOpen size={16} /><span>Daily Lessons</span></div>
              </div>
            </motion.article>

            <motion.article className="bento-card bento-explore" initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .12, duration: .55 }}>
              <div className="explore-art" aria-hidden="true"><span /><i /><b /></div>
              <div className="bento-card-footer">
                <div><small>DISCOVER</small><h2>Explore New Knowledge</h2></div>
                <Link to="/app/learning" aria-label="Explore learning"><ArrowRight size={19} /></Link>
              </div>
            </motion.article>

            <motion.article className="bento-card bento-ai" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, duration: .55 }}>
              <div className="ai-art"><img src={heroArt} alt="Futuristic learning cube" /></div>
              <div className="ai-copy">
                <small>INTELLIGENT EDUCATION</small>
                <h2>Learn Smarter with AI</h2>
                <p>Personalized learning experiences shaped around your goals.</p>
                <Link to="/app/assistant">Discover More <ArrowRight size={16} /></Link>
              </div>
            </motion.article>

            <motion.article className="bento-card bento-media" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .26, duration: .55 }}>
              <div className="media-art"><div className="play-orb"><Play size={22} fill="currentColor" /></div><span className="media-ring ring-a" /><span className="media-ring ring-b" /></div>
              <div className="bento-card-footer"><div><small>WATCH & UNDERSTAND</small><h2>Learn Through Videos</h2></div><Link to="/app/learning" aria-label="Watch learning videos"><ArrowRight size={18} /></Link></div>
            </motion.article>

            <motion.article className="bento-card bento-featured" id="resources" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .32, duration: .55 }}>
              <div className="featured-copy">
                <small>STRUCTURED PROGRESS</small>
                <h2>From Beginner to Advanced Learning</h2>
                <p>Build your knowledge step by step with structured lessons, practical examples, and interactive resources.</p>
                <Link to="/app/learning">Explore Learning <ArrowRight size={16} /></Link>
              </div>
              <div className="featured-art" aria-hidden="true">
                <div className="featured-sphere"><span /><i /><b /></div>
                <div className="feature-node node-a" /><div className="feature-node node-b" />
              </div>
            </motion.article>

            <motion.article className="bento-card bento-books" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .38, duration: .55 }}>
              <div className="books-art"><span /><i /><b /><em /></div>
              <div className="bento-card-footer"><div><small>READ & GROW</small><h2>Educational Books</h2></div><Link to="/app/learning" aria-label="Explore books"><ArrowRight size={18} /></Link></div>
            </motion.article>

            <motion.article className="bento-card bento-stats" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .44, duration: .55 }}>
              <div><strong>135+</strong><span>Courses</span></div>
              <div><strong>70K+</strong><span>Learning resources</span></div>
              <div><strong>25+</strong><span>Subjects</span></div>
              <div><strong>10+</strong><span>Categories</span></div>
            </motion.article>
          </section>

          <section className="premium-categories" id="courses">
            <div className="premium-section-heading">
              <div><span>EXPLORE YOUR PATH</span><h2>Learning categories for every goal</h2></div>
              <Link to="/app/learning">View all categories <ArrowRight size={16} /></Link>
            </div>
            <div className="premium-category-grid">
              {categories.map(({ title, text, Icon, tone }, index) => (
                <motion.div className="premium-category-card" key={title} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .04 }}>
                  <div className={`category-visual ${tone}`}><span className="category-grid-lines" /><Icon size={33} /><i /></div>
                  <div className="category-content"><div><h3>{title}</h3><p>{text}</p></div><Link to="/app/learning" aria-label={`Explore ${title}`}><ArrowRight size={17} /></Link></div>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="premium-discovery" id="about">
            <div className="premium-section-heading">
              <div><span>MORE WAYS TO GROW</span><h2>Choose how you want to learn</h2></div>
            </div>
            <div className="discovery-grid">
              {discoveryCards.map(({ title, text, Icon, tone }) => (
                <Link to="/app/learning" className={`discovery-card discovery-${tone}`} key={title}>
                  <div className="discovery-icon"><Icon size={21} /></div>
                  <div><h3>{title}</h3><p>{text}</p></div>
                  <ArrowRight className="discovery-arrow" size={18} />
                </Link>
              ))}
            </div>
          </section>
        </main>

        <footer className="premium-footer" id="contact">
          <Link to="/" className="premium-brand"><span className="premium-brand-mark">J</span><span>Jlearning <b>AI</b></span></Link>
          <p>Learn Anything. Practice Everything. Grow Every Day.</p>
          <div><Link to="/app/learning">Courses</Link><a href="#about">About</a><a href="#contact">Support</a></div>
        </footer>
      </div>
    </div>
  )
}
