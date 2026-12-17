import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, LockKeyhole, Smartphone } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';
import { useConsent } from '@/contexts/ConsentContext';
import { triggerInstallModal } from './PwaManager';

export function Footer() {
  const year = new Date().getFullYear();
  const { openPreferencesModal } = useConsent();

  return (
    <footer className="fvx-footer">
      <div className="fvx-footer-main">
        <div className="fvx-footer-grid">
          <div>
            <Link to="/" aria-label="FRAMVIX Studio home"><img className="fvx-footer-logo" src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" /></Link>
            <p className="fvx-footer-statement mt-6 max-w-xs font-serif text-3xl leading-tight">Every frame holds <em className="text-[#ef866e]">a story.</em></p>
            <p className="mt-4 max-w-xs text-[11px] leading-6 text-white/45">Wedding photography and cinematography, made with care in Patna and across India.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href={siteConfig.instagramUrl} target="_blank" rel="noreferrer" className="fvx-button-secondary !min-h-[42px] !px-4 !text-[9px]"><Instagram className="mr-2 h-3.5 w-3.5" /> Instagram</a>
              <button type="button" onClick={triggerInstallModal} className="fvx-button-secondary !min-h-[42px] !px-4 !text-[9px]"><Smartphone className="mr-2 h-3.5 w-3.5" /> Install app</button>
            </div>
          </div>
          <div>
            <h2 className="fvx-footer-heading">Explore</h2>
            <nav className="fvx-footer-links">
              {siteConfig.navigation.map((item) => <Link key={item.path} to={item.path}>{item.label}</Link>)}
            </nav>
          </div>
          <div>
            <h2 className="fvx-footer-heading">Private & legal</h2>
            <nav className="fvx-footer-links">
              <Link to="/portal/login"><LockKeyhole className="mr-2 inline h-3.5 w-3.5" />Client gallery</Link>
              <Link to="/privacy-policy">Privacy policy</Link>
              <Link to="/cookie-policy">Cookie policy</Link>
              <Link to="/privacy-center">Privacy centre</Link>
              <Link to="/privacy-requests">Data requests</Link>
              <Link to="/grievance-redressal">Grievance redressal</Link>
              <button type="button" onClick={openPreferencesModal}>Cookie preferences</button>
            </nav>
          </div>
          <div>
            <h2 className="fvx-footer-heading">Start a conversation</h2>
            <p className="mt-5 max-w-xs text-[11px] leading-6 text-white/45">Tell us about the day, the people and the moments you want to hold on to.</p>
            <Link to="/contact" className="fvx-text-link mt-6">Enquire with the studio <ArrowUpRight className="h-4 w-4" /></Link>
            <p className="mt-7 text-[10px] text-white/35">{siteConfig.locationFull}</p>
          </div>
        </div>
        <div className="fvx-footer-bottom">
          <span>© {year} {siteConfig.brandName}. All rights reserved.</span>
          <span>Made with care / Patna, India</span>
        </div>
      </div>
    </footer>
  );
}
