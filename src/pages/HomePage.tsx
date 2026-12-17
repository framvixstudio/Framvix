import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { SEO } from '@/components/SEO';
import { CinematicHero } from '@/components/CinematicHero';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { portfolioFrames } from '@/data/portfolio';
import { filmsCatalog } from '@/data/films';
import { siteConfig } from '@/data/siteConfig';
import './HomePage.css';

const previewFrames = portfolioFrames.filter((frame) => frame.isPlaceholder).slice(0, 4);
const previewFilms = filmsCatalog.filter((film) => film.isSampleShowcase && film.sourceType !== 'pending').slice(0, 2);

const services = [
  {
    number: '01',
    title: 'Wedding photography',
    copy: 'The people, rituals and in-between moments.',
    image: '/media/placeholders/bridal-portrait.jpg',
    category: 'Weddings',
  },
  {
    number: '02',
    title: 'Wedding films',
    copy: 'A moving record of sound, place and feeling.',
    image: '/media/placeholders/wedding-varmala.jpg',
    category: 'Wedding Films',
  },
  {
    number: '03',
    title: 'Pre-wedding stories',
    copy: 'A little room to be yourselves, beautifully framed.',
    image: '/media/placeholders/prewedding-river.jpg',
    category: 'Pre-Weddings',
  },
  {
    number: '04',
    title: 'Celebrations & events',
    copy: 'The details and energy that make it yours.',
    image: '/media/placeholders/celebration-sangeet.jpg',
    category: 'Events',
  },
];

const process = [
  { number: '01', title: 'The conversation', copy: 'Tell us the date, the place and what matters to you.' },
  { number: '02', title: 'The direction', copy: 'We shape the coverage around your people and your pace.' },
  { number: '03', title: 'The memories', copy: 'Photographs and films, delivered through a private client experience.' },
];

export function HomePage() {
  return (
    <>
      <SEO
        title="FRAMVIX Studio — Wedding Photography & Cinematography | Patna, India"
        description="FRAMVIX Studio creates thoughtful wedding photography, cinematic films and visual stories in Patna and across India."
        path="/"
      />

      <CinematicHero />

      <main className="fvx-home">
        <section className="fvx-home-intro" id="studio-work">
          <div className="fvx-home-section-head">
            <Reveal>
              <span className="fvx-home-kicker">A studio for stories</span>
              <h2>Made with feeling.<br /><em>Remembered in frames.</em></h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p>We bring a thoughtful eye to photography and film—keeping the experience personal and the work honest.</p>
              <Link to="/about" className="fvx-text-link">Meet the studio <span>↗</span></Link>
            </Reveal>
          </div>

          <div className="fvx-home-gallery-meta">
            <span>01 / SELECTED VISUALS</span>
            <span>STUDIO DIRECTION · SAMPLE IMAGERY</span>
          </div>
          <div className="fvx-home-gallery-grid">
            {previewFrames.map((frame, index) => (
              <Reveal key={frame.id} delay={index * 0.06} className={index === 0 ? 'fvx-gallery-featured' : ''}>
                <motion.div whileHover={{ y: -7, rotateX: 1.5, rotateY: index % 2 ? -1.5 : 1.5 }} transition={{ type: 'spring', stiffness: 180, damping: 18 }} className="fvx-home-image-card">
                  <Link to="/work" aria-label={`Explore FRAMVIX ${frame.category} photography`}>
                    <img src={frame.src} alt={frame.alt} loading={index === 0 ? 'eager' : 'lazy'} />
                    <span className="fvx-image-index">0{index + 1}</span>
                    <span className="fvx-image-caption"><b>{frame.category}</b><i>EXPLORE ↗</i></span>
                  </Link>
                </motion.div>
              </Reveal>
            ))}
          </div>
          <div className="fvx-home-gallery-foot">
            <span>Imagery shown is a visual-direction preview.</span>
            <Link to="/work" className="fvx-text-link">Enter the full gallery <span>↗</span></Link>
          </div>
        </section>

        <section className="fvx-home-services">
          <div className="fvx-home-section-head fvx-home-section-head-light">
            <Reveal>
              <span className="fvx-home-kicker">What we create</span>
              <h2>Every celebration<br /><em>has its own rhythm.</em></h2>
            </Reveal>
            <Reveal delay={0.08}>
              <p>Different stories call for different ways of seeing. Choose a starting point and explore the work.</p>
              <Link to="/services" className="fvx-text-link">All services <span>↗</span></Link>
            </Reveal>
          </div>

          <div className="fvx-service-grid">
            {services.map((service) => (
              <Reveal key={service.number}>
                <Link to={service.category === "Wedding Films" ? "/films" : `/work?category=${encodeURIComponent(service.category)}`} className="fvx-service-card">
                  <div className="fvx-service-image"><img src={service.image} alt="" loading="lazy" /><span>{service.number}</span></div>
                  <div className="fvx-service-copy"><h3>{service.title}</h3><p>{service.copy}</p><b>VIEW WORK <i>↗</i></b></div>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="fvx-home-film">
          <div className="fvx-film-copy">
            <Reveal>
              <span className="fvx-home-kicker">The moving picture</span>
              <h2>Not just how it looked.<br /><em>How it felt.</em></h2>
              <p>Sound, movement and atmosphere come together in films made to be watched again.</p>
              <Link to="/films" className="fvx-home-primary">Explore films <span>↗</span></Link>
            </Reveal>
          </div>
          <div className="fvx-film-cards">
            {previewFilms.map((film, index) => (
              <Reveal key={film.id} delay={index * 0.1} className={index === 1 ? 'fvx-film-card-offset' : ''}>
                <Link to="/films" className="fvx-film-card">
                  <img src={film.poster} alt="" loading="lazy" />
                  <span className="fvx-film-play">PLAY FILM <i>↗</i></span>
                  <small>{film.title} · SAMPLE</small>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="fvx-home-process">
          <div className="fvx-process-heading">
            <Reveal>
              <span className="fvx-home-kicker">A considered process</span>
              <h2>Easy from the<br /><em>first hello.</em></h2>
            </Reveal>
          </div>
          <div className="fvx-process-list">
            {process.map((step) => (
              <Reveal key={step.number}>
                <div className="fvx-process-step">
                  <span>{step.number}</span>
                  <div><h3>{step.title}</h3><p>{step.copy}</p></div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="fvx-home-studio">
          <Reveal>
            <div className="fvx-studio-mark">
              <img src={siteConfig.assets.markDark} alt="FRAMVIX Studio mark" loading="lazy" />
            </div>
            <div className="fvx-studio-copy">
              <span className="fvx-home-kicker">Patna · Available across India</span>
              <h2>Good stories deserve<br /><em>to be seen again.</em></h2>
              <p>FRAMVIX is an independent photography and filmmaking studio, creating thoughtful visual stories for weddings, people and celebrations.</p>
              <Link to="/about" className="fvx-text-link">More about FRAMVIX <span>↗</span></Link>
            </div>
          </Reveal>
        </section>

        <div className="fvx-home-booking"><BookingCTA /></div>
      </main>
    </>
  );
}
