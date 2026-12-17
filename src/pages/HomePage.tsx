import { ArrowUpRight, LockKeyhole } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { CinematicHero } from '@/components/CinematicHero';

const studioDestinations = [
  { number: '01', title: 'Our Work', detail: 'A closer look at the frames we create.', path: '/work' },
  { number: '02', title: 'Wedding Stories', detail: 'Celebrations told from beginning to end.', path: '/stories' },
  { number: '03', title: 'Films', detail: 'The sound, movement and feeling of the day.', path: '/films' },
  { number: '04', title: 'Services', detail: 'Photography and films for every chapter.', path: '/services' },
  { number: '05', title: 'About the Studio', detail: 'Meet the people behind the camera.', path: '/about' },
  { number: '06', title: 'Contact', detail: 'Tell us what you are planning.', path: '/contact' },
];

export function HomePage() {
  return (
    <>
      <SEO
        title="FRAMVIX Studio — The day, as it felt."
        description="Enter the FRAMVIX wedding story. Wedding photography and cinematic films from Patna, Bihar, and across India."
      />
      <CinematicHero />

      <section id="studio-explore" className="fvx-home-explore" aria-labelledby="studio-explore-title">
        <div className="fvx-home-explore-inner">
          <div className="fvx-home-explore-heading">
            <span className="fvx-home-explore-kicker">THE STUDIO, BEYOND THE FIRST FRAME</span>
            <h2 id="studio-explore-title">Stay for the <em>whole story.</em></h2>
            <p>The moving frames are only the beginning. Explore our work, the stories we tell and the people behind FRAMVIX.</p>
          </div>

          <div className="fvx-home-explore-grid">
            {studioDestinations.map((destination) => (
              <Link key={destination.path} to={destination.path} className="fvx-home-explore-card">
                <span className="fvx-home-explore-number">{destination.number}</span>
                <span className="fvx-home-explore-copy">
                  <strong>{destination.title}</strong>
                  <small>{destination.detail}</small>
                </span>
                <ArrowUpRight className="fvx-home-explore-arrow" aria-hidden="true" />
              </Link>
            ))}
          </div>

          <div className="fvx-home-explore-footer">
            <Link to="/contact" className="fvx-home-explore-primary">
              Plan your celebration <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/portal/login" className="fvx-home-explore-client">
              <LockKeyhole className="h-3.5 w-3.5" /> Client gallery access
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
