import { Link } from 'react-router-dom';
import { siteConfig } from '@/data/siteConfig';
import { useConsent } from '@/contexts/ConsentContext';
import { triggerInstallModal } from './PwaManager';
import './Footer.css';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { openPreferencesModal } = useConsent();

  return (
    <footer className="fvx-footer-v2">
      <div className="fvx-footer-wrap">
        <section className="fvx-footer-cta">
          <div>
            <span>FRAMVIX STUDIO · NOW BOOKING</span>
            <h2>Something worth<br /><em>remembering starts here.</em></h2>
            <p>Tell us what you are planning. We will help shape the photographs and films around it.</p>
          </div>
          <Link to="/contact">Start a conversation <b>↗</b></Link>
        </section>

        <div className="fvx-footer-grid">
          <div className="fvx-footer-brand">
            <Link to="/" aria-label="FRAMVIX Studio home">
              <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" />
            </Link>
            <p>{siteConfig.secondaryTagline}</p>
            <span>Wedding photography · Cinematography</span>
            <span>{siteConfig.locationFull}</span>
            <div className="fvx-footer-social">
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer">INSTAGRAM ↗</a>
              <button type="button" onClick={triggerInstallModal}>INSTALL APP</button>
            </div>
          </div>

          <nav aria-label="Explore FRAMVIX" className="fvx-footer-links">
            <h3>EXPLORE</h3>
            {siteConfig.navigation.map((item) => (
              <Link key={item.path} to={item.path}>{item.label}</Link>
            ))}
          </nav>

          <nav aria-label="Client and privacy" className="fvx-footer-links">
            <h3>CLIENT & PRIVACY</h3>
            <Link to="/portal/login">Client gallery portal</Link>
            <Link to="/admin/login">Studio admin</Link>
            <Link to="/privacy-policy">Privacy policy</Link>
            <Link to="/cookie-policy">Cookie policy</Link>
            <Link to="/privacy-center">Privacy center</Link>
            <Link to="/privacy-requests">Data requests</Link>
            <Link to="/grievance-redressal">Grievance redressal</Link>
            <button type="button" onClick={openPreferencesModal}>Cookie preferences</button>
          </nav>

          <div className="fvx-footer-contact">
            <h3>LET'S CONNECT</h3>
            <p>Available for weddings, intimate celebrations and destination stories in Patna and across India.</p>
            <Link to="/contact">Discuss your event <b>↗</b></Link>
            <small>{siteConfig.instagramHandle}</small>
          </div>
        </div>

        <div className="fvx-footer-bottom">
          <span>© {currentYear} {siteConfig.brandName}. All rights reserved.</span>
          <span>MADE WITH CARE IN {siteConfig.locationShort.toUpperCase()}</span>
        </div>
      </div>
    </footer>
  );
}
