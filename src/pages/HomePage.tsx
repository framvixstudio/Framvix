import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { CinematicHero } from '@/components/CinematicHero';
import { BookingCTA } from '@/components/BookingCTA';
import { siteConfig } from '@/data/siteConfig';

const visualFrames = [
  { src: '/media/placeholders/bridal-portrait.jpg', label: 'Portraits', title: 'The quiet in-between' },
  { src: '/media/placeholders/celebration-sangeet.jpg', label: 'Celebrations', title: 'Colour. Rhythm. People.' },
  { src: '/media/placeholders/prewedding-river.jpg', label: 'Pre-wedding', title: 'A little time, together' },
];

const services = [
  { number: '01', title: 'Wedding photography', text: 'People, rituals, atmosphere and the fleeting details that make a day unmistakably yours.' },
  { number: '02', title: 'Wedding films', text: 'A considered film shaped by real sound, movement and the rhythm of your celebration.' },
  { number: '03', title: 'Pre-wedding stories', text: 'Unforced portraits and films built around your own pace, place and personality.' },
  { number: '04', title: 'Celebrations', text: 'Mehndi, engagements and the gatherings that deserve to be remembered in full.' },
];

const process = [
  { no: '01', title: 'We listen', text: 'A conversation about your people, plans, priorities and the feeling you want to keep.' },
  { no: '02', title: 'We prepare', text: 'A thoughtful coverage plan, clear communication and a calm approach to the day.' },
  { no: '03', title: 'We notice', text: 'The gestures, expressions and atmosphere that happen naturally around you.' },
  { no: '04', title: 'You relive', text: 'Carefully edited photographs and films, delivered through a private client gallery.' },
];

export function HomePage() {
  return (
    <>
      <SEO
        title="FRAMVIX Studio — Wedding Photography & Cinematography"
        description="Wedding photography and cinematic films from Patna, Bihar. Real moments, thoughtful storytelling and destination coverage across India."
      />
      <CinematicHero />

      <section id="the-work" className="fvx-editorial-section">
        <div className="fvx-editorial-wrap">
          <div className="fvx-section-topline">
            <span>01 / A glimpse of the craft</span>
            <span>Photography · Films · Stories</span>
          </div>
          <div className="mt-7 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <h2 className="fvx-section-title">A feeling, <em>not a pose.</em></h2>
            <div className="max-w-sm">
              <p className="fvx-section-intro">We look for the moments that happen between the planned ones. A visual direction preview while our approved client portfolio is being curated.</p>
              <Link to="/work" className="fvx-text-link mt-6">See the work <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </div>
          <div className="fvx-work-grid">
            <Link to="/work" className="fvx-work-tile group">
              <img src={visualFrames[0].src} alt="Editorial bridal portrait sample" loading="lazy" />
              <span className="fvx-work-tile-copy"><small>Visual study / {visualFrames[0].label}</small><strong>{visualFrames[0].title}</strong></span>
            </Link>
            <div className="fvx-work-stack">
              {visualFrames.slice(1).map((frame) => (
                <Link to="/work" className="fvx-work-tile group" key={frame.src}>
                  <img src={frame.src} alt={`${frame.label} photography sample`} loading="lazy" />
                  <span className="fvx-work-tile-copy"><small>Visual study / {frame.label}</small><strong>{frame.title}</strong></span>
                </Link>
              ))}
            </div>
          </div>
          <p className="fvx-sample-note">Sample imagery for art direction only · Not represented as commissioned client work</p>
        </div>
      </section>

      <section className="fvx-editorial-section">
        <div className="fvx-editorial-wrap">
          <div className="fvx-section-topline"><span>02 / What we make</span><span>One studio, many ways to remember</span></div>
          <h2 className="fvx-section-title">Made for your <em>kind of forever.</em></h2>
          <div className="fvx-service-grid">
            {services.map((service) => (
              <article className="fvx-service-card" key={service.number}>
                <small>{service.number} / SERVICE</small>
                <div><h3>{service.title}</h3><p>{service.text}</p></div>
                <Link to="/services">Discover more <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fvx-editorial-section">
        <div className="fvx-editorial-wrap">
          <div className="fvx-section-topline"><span>03 / Moving pictures</span><span>Films that bring it all back</span></div>
          <div className="fvx-film-feature">
            <Link to="/films" className="fvx-film-poster group" aria-label="Explore FRAMVIX films">
              <img src="/media/placeholders/framvix-hero-reel.mp4" alt="" onError={(event) => { event.currentTarget.src = '/media/placeholders/wedding-mandap.jpg'; }} />
              <span className="fvx-film-play"><Play className="h-5 w-5 fill-current" /></span>
            </Link>
            <div className="fvx-film-copy">
              <p className="fvx-home-hero-kicker">A story in motion</p>
              <h3 className="mt-5">Some things are better <em className="text-[#ff8069]">felt again.</em></h3>
              <p>Films built from the sounds, movement and emotion of a celebration — not just a sequence of pretty shots.</p>
              <Link to="/films" className="fvx-text-link mt-8">Watch the film collection <ArrowUpRight className="h-4 w-4" /></Link>
              <p className="fvx-sample-note">Preview media / Replace with approved studio film before launch</p>
            </div>
          </div>
        </div>
      </section>

      <section className="fvx-editorial-section">
        <div className="fvx-editorial-wrap">
          <div className="fvx-section-topline"><span>04 / The experience</span><span>Clear, considered, personal</span></div>
          <h2 className="fvx-section-title">From first hello to <em>the last frame.</em></h2>
          <div className="fvx-process-grid">
            {process.map((step) => (
              <article className="fvx-process-step" key={step.no}>
                <small>{step.no} /</small><h3>{step.title}</h3><p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="fvx-editorial-section !border-0">
        <div className="fvx-editorial-wrap">
          <div className="fvx-studio-band">
            <div><span className="fvx-section-topline !text-[#c63e2b]">05 / The studio</span><h2 className="mt-7">A little more <em>human.</em></h2></div>
            <div>
              <p>FRAMVIX is a photography and cinematography studio based in Patna, Bihar. We believe the best work starts with listening, moves with intention and leaves room for real life to happen.</p>
              <p className="mt-5">From intimate gatherings to multi-day celebrations, we approach every story with preparation, sensitivity and care.</p>
              <Link to="/about" className="fvx-text-link mt-8">Meet the studio <ArrowUpRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>

      <BookingCTA
        headline="Let's make something worth keeping."
        description="Tell us what you're planning, where it will happen and what matters most to you."
        ctaLabel="Start a conversation"
      />
    </>
  );
}
