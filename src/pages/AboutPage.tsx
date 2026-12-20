import { Link } from 'react-router-dom';
import { ArrowUpRight, Instagram, MapPin } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { siteConfig } from '@/data/siteConfig';
import { portfolioFrames } from '@/data/portfolio';
import { useHomepageContent } from '@/hooks/useHomepageContent';

export function AboutPage() {
  const homepageContent = useHomepageContent();
  const founderProfile = homepageContent.teamMembers.find((member) => member.id === 'founder-kaushal-prazapati')
    ?? homepageContent.teamMembers[0];
  const founderName = founderProfile?.name.trim() || siteConfig.founderName;
  const founderRole = founderProfile?.role.trim() || siteConfig.founderRole;
  const founderBio = founderProfile?.bio.trim()
    || 'Leading the creative direction and visual storytelling behind FRAMVIX, with a focus on honest moments, thoughtful composition and cinematic feeling.';
  const founderImage = founderProfile?.imageUrl || siteConfig.assets.markDark;
  const hasFounderPortrait = Boolean(founderProfile?.imageUrl);
  const aboutFrame = portfolioFrames.find((frame) => !frame.isPlaceholder && !frame.src.includes('/media/placeholders/'));

  return (
    <>
      <SEO
        title="About FRAMVIX Studio — Behind Every Frame"
        description="Meet FRAMVIX Studio, a wedding photography and cinematography studio based in Patna, Bihar and available across India."
        path="/about"
      />

      {/* Editorial Opening */}
      <section className="bg-void pb-20 pt-32 sm:pb-28 sm:pt-40">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <SectionHeading
                eyebrow="About FRAMVIX"
                title="Behind Every Frame, There's a Story."
              />
              <Reveal delay={0.1}>
                <p className="mt-7 text-base leading-relaxed text-ivory/90 sm:text-lg">
                  FRAMVIX Studio is a creative wedding photography and cinematography practice based
                  in Patna, Bihar, documenting celebrations across India.
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                  We believe wedding imagery should never feel like a performance. Our role is to
                  observe with sensitivity, guide gently when needed, and craft photographs and
                  films that stay emotionally true decades from the day they were made.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-4 text-xs uppercase tracking-editorial text-muted">
                  <span className="inline-flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-copper" />
                    {siteConfig.locationFull}
                  </span>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-6">
              <Reveal delay={0.15}>
                <div className="fvx-about-image-panel relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[2rem] border border-white/[0.08] bg-[radial-gradient(circle_at_50%_35%,rgba(214,163,109,0.16),transparent_55%),linear-gradient(145deg,#19181c,#09090c)]">
                  <img
                    src={aboutFrame?.src ?? siteConfig.assets.markDark}
                    alt={aboutFrame?.alt ?? "FRAMVIX Studio brand mark"}
                    className={`absolute inset-0 h-full w-full object-cover ${aboutFrame ? '' : 'object-contain p-10'}`}
                    loading="eager"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#08090b]/90 via-[#08090b]/10 to-[#08090b]/10" />
                  <div aria-hidden="true" className="absolute inset-5 rounded-[1.5rem] border border-white/[0.1]" />
                  <div className="absolute bottom-8 left-8 right-8 z-10">
                    <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#edc08d]">The FRAMVIX perspective</span>
                    <p className="mt-2 max-w-sm font-serif text-3xl font-light leading-tight text-white sm:text-4xl">The feeling is in the details.</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy, Photography & Cinematography */}
      <section className="border-t border-hairline bg-charcoal/40 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12">
            <Reveal className="fvx-surface h-full p-6 sm:p-8">
              <span className="fvx-kicker">
                Creative Philosophy
              </span>
              <h2 className="mt-3 font-serif text-3xl font-light text-ivory">
                Quiet Presence, Honest Light.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Every family carries its own warmth and chaos. Rather than forcing couples into
                over-rehearsed templates, we step into the natural flow of your celebration—letting
                genuine emotion dictate the frame.
              </p>
            </Reveal>

            <Reveal delay={0.08} className="fvx-surface h-full p-6 sm:p-8">
              <span className="fvx-kicker">
                Photography Approach
              </span>
              <h2 className="mt-3 font-serif text-3xl font-light text-ivory">
                Editorial Stillness &amp; Depth.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Inspired by classic cinema and fine-art print magazines, our photography prioritizes
                rich skin tones, expressive shadow, and architectural framing—balancing candid
                documentary work with unhurried portraits.
              </p>
            </Reveal>

            <Reveal delay={0.16} className="fvx-surface h-full p-6 sm:p-8">
              <span className="fvx-kicker">
                Cinematography Approach
              </span>
              <h2 className="mt-3 font-serif text-3xl font-light text-ivory">
                Films Built Around Atmosphere.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                Our films pair natural ambient sound—laughter, vows, music, footsteps—with deliberate
                camera movement and timeless color grading so every replay transports you right back
                into the room.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Founder & Brand Identity Showcase */}
      <section className="border-t border-hairline bg-void py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Reveal>
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-white/[0.09] bg-[radial-gradient(circle_at_50%_20%,rgba(214,163,109,0.16),transparent_65%),linear-gradient(145deg,#19181c,#09090c)] p-3 sm:p-4">
                  <img
                    src={founderImage}
                    alt={hasFounderPortrait ? founderName : 'FRAMVIX Studio monogram'}
                    loading="lazy"
                    className={'h-full w-full rounded-[1.25rem] ' + (hasFounderPortrait ? 'object-cover' : 'object-contain p-10')}
                  />
                  <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-[1.25rem] border border-white/[0.12]" />
                  <span className="absolute bottom-7 left-7 rounded-full border border-white/20 bg-black/55 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.2em] text-white/85 backdrop-blur-sm">
                    Behind the frames
                  </span>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-7">
              <Reveal delay={0.1}>
                <span className="text-[11px] uppercase tracking-widest2 text-copper">
                  Founder &amp; Creative Direction
                </span>
                <h2 className="mt-3 font-serif text-3xl font-light text-ivory sm:text-4xl">
                  {founderName}
                </h2>
                <p className="mt-2 text-xs font-bold uppercase tracking-[0.18em] text-[#edc08d]">
                  {founderRole}
                </p>
                <p className="mt-5 text-sm leading-relaxed text-muted sm:text-base">
                  {founderBio}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
                  At FRAMVIX, each celebration is approached with a documentary eye and a director&apos;s
                  sense of light, rhythm and atmosphere—so the final photographs and film feel personal,
                  timeless and true to the people in them.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-4 border-t border-hairline pt-8 sm:grid-cols-2">
                  <div>
                    <h3 className="text-xs font-medium uppercase tracking-editorial text-ivory">
                      Primary Services
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted">
                      {siteConfig.services.slice(0, 4).map((service) => (
                        <li key={service}>{service}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-xs font-medium uppercase tracking-editorial text-ivory">
                      Celebrations Covered
                    </h3>
                    <ul className="mt-3 space-y-2 text-sm text-muted">
                      {siteConfig.services.slice(4).map((service) => (
                        <li key={service}>{service}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <Link
                    to="/contact"
                    className="inline-flex items-center gap-2 border border-copper bg-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-void transition-colors hover:bg-copper-soft"
                  >
                    <span>Get in Touch</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <a
                    href={siteConfig.founderInstagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 border border-hairline px-6 py-3.5 text-xs uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
                  >
                    <Instagram className="h-4 w-4 text-copper" />
                    <span>{siteConfig.founderHandle}</span>
                  </a>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

    </>
  );
}
