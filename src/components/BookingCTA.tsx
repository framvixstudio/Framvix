import { Link } from 'react-router-dom';
import { Reveal } from './Reveal';
import './BookingCTA.css';

interface BookingCTAProps {
  headline?: string;
  description?: string;
  ctaLabel?: string;
}

export function BookingCTA({
  headline = 'Your story could be our next favourite.',
  description = "Planning a wedding or celebration? Let's create something meaningful together.",
  ctaLabel = 'Tell us about your event',
}: BookingCTAProps) {
  return (
    <section className="fvx-booking-cta">
      <div className="fvx-booking-cta-inner">
        <Reveal>
          <span className="fvx-booking-kicker">FRAMVIX STUDIO · NOW BOOKING</span>
          <h2>{headline}</h2>
          <p>{description}</p>
          <div className="fvx-booking-actions">
            <Link to="/contact" className="fvx-booking-primary">{ctaLabel}<span>↗</span></Link>
            <Link to="/stories" className="fvx-booking-secondary">Explore stories</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
