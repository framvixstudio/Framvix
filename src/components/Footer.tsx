import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, Instagram, Lock, MapPin, Shield, Smartphone, Sparkles } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';
import { useConsent } from '@/contexts/ConsentContext';
import { triggerInstallModal } from './PwaManager';

export function Footer() {
  const currentYear = new Date().getFullYear();
  const { openPreferencesModal } = useConsent();

  return (
    <footer className="fvx-footer relative overflow-hidden border-t border-white/[0.07] bg-[#08080b] text-[#f5f1eb]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_0%,rgba(214,163,109,0.1),transparent_36rem)]" />
      <div className="relative mx-auto max-w-[1440px] px-4 py-12 sm:px-7 sm:py-16 lg:px-10 lg:py-20">
        <div className="mb-9 overflow-hidden rounded-[2rem] border border-[#d6a36d]/20 bg-[radial-gradient(ellipse_at_86%_50%,rgba(214,163,109,0.15),transparent_33%),linear-gradient(120deg,rgba(255,255,255,0.055),rgba(255,255,255,0.012))] p-6 sm:p-9 lg:flex lg:items-center lg:justify-between lg:gap-8 lg:p-11">
          <div className="max-w-2xl">
            <span className="fvx-kicker"><Sparkles className="h-3 w-3" /> Your story, beautifully told</span>
            <h2 className="mt-4 font-serif text-3xl font-light leading-[1.02] tracking-tight text-white sm:text-4xl lg:text-5xl">
              Some moments deserve to be kept forever.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/50">
              Tell us what you are celebrating. We will help you plan the photographs and films around it.
            </p>
          </div>
          <Link to="/contact" className="fvx-button-primary mt-6 w-full sm:w-auto lg:mt-0">
            Start a conversation <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-10 rounded-[2rem] border border-white/[0.07] bg-white/[0.018] p-6 sm:p-8 md:grid-cols-2 lg:grid-cols-12 lg:gap-8 lg:p-10">
          <div className="lg:col-span-4">
            <Link to="/" aria-label="FRAMVIX Studio Home" className="inline-flex items-center gap-3">
              <img src={siteConfig.assets.logoHorizontal} alt="FRAMVIX Studio" className="h-9 w-auto object-contain" />
            </Link>
            <p className="mt-6 max-w-sm font-serif text-2xl font-light italic text-white/90">
              &ldquo;{siteConfig.secondaryTagline}&rdquo;
            </p>
            <p className="mt-3 text-sm text-white/45">Wedding Photography &amp; Cinematography</p>
            <p className="mt-3 inline-flex items-start gap-2 text-xs leading-5 text-white/45">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d6a36d]" />
              <span>{siteConfig.locationFull}</span>
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <button type="button" onClick={triggerInstallModal} className="fvx-button-secondary !min-h-0 !px-4 !py-2.5 !text-[9px]">
                <Smartphone className="h-3.5 w-3.5" /> Install app
              </button>
              <a href={siteConfig.instagramUrl} target="_blank" rel="noopener noreferrer" className="fvx-button-secondary !min-h-0 !px-4 !py-2.5 !text-[9px]">
                <Instagram className="h-3.5 w-3.5" /> Instagram
              </a>
              <a href={siteConfig.googleBusinessUrl} target="_blank" rel="noopener noreferrer" className="fvx-button-secondary !min-h-0 !px-4 !py-2.5 !text-[9px]">
                <MapPin className="h-3.5 w-3.5" /> Google Maps
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#d6a36d]">Explore</h3>
            <ul className="mt-5 space-y-3.5">
              {siteConfig.navigation.map((item) => (
                <li key={item.path}>
                  <Link to={item.path} className="text-sm text-white/50 transition-colors hover:text-[#edc08d]">{item.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#d6a36d]">Client access</h3>
            <ul className="mt-5 space-y-3.5 text-sm">
              <li><a href="https://lens.framvix.in/client" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-white/75 hover:text-[#edc08d]"><ExternalLink className="h-3.5 w-3.5 text-[#d6a36d]" /> Open private client gallery</a></li>
              <li><Link to="/privacy-policy" className="text-white/45 hover:text-white">Privacy policy</Link></li>
              <li><Link to="/cookie-policy" className="text-white/45 hover:text-white">Cookie policy</Link></li>
              <li><Link to="/privacy-center" className="inline-flex items-center gap-2 text-white/45 hover:text-white"><Shield className="h-3.5 w-3.5 text-[#d6a36d]" /> Privacy center</Link></li>
              <li><Link to="/privacy-requests" className="text-white/45 hover:text-white">Data requests</Link></li>
              <li><Link to="/grievance-redressal" className="text-white/45 hover:text-white">Grievance redressal</Link></li>
              <li><button type="button" onClick={openPreferencesModal} className="text-[#edc08d] hover:text-white">Cookie preferences</button></li>
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#d6a36d]">Founder &amp; direction</h3>
            <p className="mt-5 text-sm leading-6 text-white/50">
              The creative vision and cinematography behind FRAMVIX, led by {siteConfig.founderName}.
            </p>
            <a
              href={siteConfig.founderInstagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-[#edc08d] transition-colors hover:text-white"
            >
              <Instagram className="h-3.5 w-3.5" /> {siteConfig.founderHandle}
              <ArrowUpRight className="h-3 w-3" />
            </a>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 px-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white/30 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {currentYear} {siteConfig.brandName}. All rights reserved.</p>
          <p className="flex flex-wrap items-center gap-1.5">
            <span>Build and developed by</span>
            <a
              href="https://aslicreative.in"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#edc08d] transition-colors hover:text-white hover:underline"
            >
              AsliCreative
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
