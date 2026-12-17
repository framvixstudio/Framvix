import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { Reveal } from '@/components/Reveal';
import { BookingCTA } from '@/components/BookingCTA';
import './ServicesPage.css';

const serviceItems = [
  { no: '01', title: 'Wedding photography', copy: 'The ceremony, family, portraits and the quiet moments around them.', image: '/media/placeholders/bridal-portrait.jpg', alt: 'Wedding portrait visual direction', link: '/work?category=Weddings' },
  { no: '02', title: 'Wedding cinematography', copy: 'A film shaped by movement, natural sound and the atmosphere of the day.', image: '/media/placeholders/wedding-varmala.jpg', alt: 'Wedding cinematography visual direction', link: '/films' },
  { no: '03', title: 'Pre-wedding photography & film', copy: 'A relaxed visual story built around your chemistry and a place you love.', image: '/media/placeholders/prewedding-river.jpg', alt: 'Pre-wedding visual direction', link: '/work?category=Pre-Weddings' },
  { no: '04', title: 'Engagements & celebrations', copy: 'The gatherings, traditions and people that make the occasion yours.', image: '/media/placeholders/celebration-sangeet.jpg', alt: 'Celebration visual direction', link: '/work?category=Celebrations' },
];

export function ServicesPage() {
  return (
    <>
      <SEO
        title="Photography & Film Services | FRAMVIX Studio"
        description="Explore wedding photography, wedding films, pre-wedding and celebration coverage by FRAMVIX Studio in Patna and across India."
        path="/services"
      />
      <main className="fvx-services-page">
        <section className="fvx-services-hero">
          <Reveal>
            <span className="fvx-home-kicker">What we create</span>
            <h1>One celebration.<br /><em>Many ways to remember it.</em></h1>
            <p>Choose the coverage that fits your story. Every plan is shaped around your dates, people, location and priorities.</p>
          </Reveal>
        </section>
        <section className="fvx-services-list">
          <div className="fvx-services-heading">
            <span>01 / STUDIO SERVICES</span>
            <small>STUDIO DIRECTION · SAMPLE IMAGERY</small>
          </div>
          <div className="fvx-services-grid">
            {serviceItems.map((item) => (
              <Reveal key={item.no}>
                <article className="fvx-services-card">
                  <div className="fvx-services-image"><img src={item.image} alt={item.alt} loading="lazy" /><span>{item.no}</span></div>
                  <div className="fvx-services-copy">
                    <h2>{item.title}</h2><p>{item.copy}</p>
                    <Link to={item.link}>Explore coverage <span>↗</span></Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
        <section className="fvx-services-note">
          <span className="fvx-home-kicker">Personal, not preset</span>
          <h2>Coverage is planned<br /><em>around your event.</em></h2>
          <p>Share your date, venue and functions. We will discuss the right team, timeline and deliverables in a written proposal. No unverified package prices or fixed promises.</p>
          <Link to="/contact" className="fvx-home-primary">Plan your coverage <span>↗</span></Link>
        </section>
      </main>
      <BookingCTA headline="Let's plan your story." description="Tell us what you are celebrating, and we will help shape the right photography and film coverage." />
    </>
  );
}
