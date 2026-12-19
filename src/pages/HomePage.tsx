import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { CinematicHero } from '@/components/CinematicHero';
import { InstagramPresence } from '@/components/InstagramPresence';
import { ReviewsSection } from '@/components/ReviewsSection';
import { SectionHeading } from '@/components/SectionHeading';
import { EditorialImage } from '@/components/EditorialImage';
import { ProjectCard } from '@/components/ProjectCard';
import { StoryCard } from '@/components/StoryCard';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { Lightbox } from '@/components/Lightbox';
import { VideoModal } from '@/components/VideoModal';
import { portfolioFrames } from '@/data/portfolio';
import { weddingStories } from '@/data/stories';
import { filmsCatalog } from '@/data/films';
import type { FilmItem, MediaAsset } from '@/types/content';
import { siteConfig } from '@/data/siteConfig';

const whyFramvixPillars = [
  {
    number: '01',
    title: 'Emotion-Driven Storytelling',
    description:
      'We watch for the unspoken gestures—a parent’s quiet breath, a fleeting glance during the pheras, and laughter that cannot be staged.',
  },
  {
    number: '02',
    title: 'Creative Visual Direction',
    description:
      'Every frame is composed with architectural balance, intentional negative space, and timeless shadow-and-light depth.',
  },
  {
    number: '03',
    title: 'Attention to Detail',
    description:
      'From heirloom weave and dark mehndi to ambient candlelight, we document the textures that bring your memory back in full.',
  },
  {
    number: '04',
    title: 'Professional Photography',
    description:
      'True-to-skin color science and fine-art darkroom restraint so your photographs feel dignified decades from today.',
  },
  {
    number: '05',
    title: 'Cinematic Filmmaking',
    description:
      'Narrative-led wedding films shaped by natural sound, measured pacing, and atmospheric color grading—never generic highlight templates.',
  },
  {
    number: '06',
    title: 'Personalized Experiences',
    description:
      'We take on select celebrations so every couple receives unhurried preparation, thoughtful guidance, and calm presence on the day.',
  },
];

export function HomePage() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeFilm, setActiveFilm] = useState<FilmItem | null>(null);

  const featuredFrames = portfolioFrames.filter((frame) => frame.featured && !frame.isPlaceholder && !frame.src.includes('/media/placeholders/')).slice(0, 6);
  const featuredStories = weddingStories.filter((story) => !story.isSampleShowcase && !story.coverImage.includes('/media/placeholders/')).slice(0, 3);
  const featuredFilms = filmsCatalog.filter((film) => film.sourceType !== 'pending' && !film.isSampleShowcase && !film.poster.includes('/media/placeholders/')).slice(0, 3);
  const homeCategories = [
    { label: 'Weddings', detail: 'The rituals, the people, the moments in between.', category: 'Weddings' },
    { label: 'Pre-weddings', detail: 'A little time together before the forever.', category: 'Pre-Weddings' },
    { label: 'Engagements', detail: 'The beginning of a new chapter.', category: 'Engagements' },
    { label: 'Mehndi & celebrations', detail: 'Colour, rhythm, details and unfiltered joy.', category: 'Mehndi' },
    { label: 'Events', detail: 'The gatherings that become family stories.', category: 'Events' },
  ];

  const handleOpenProjectLightbox = (item: MediaAsset) => {
    const idx = featuredFrames.findIndex((f) => f.id === item.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  return (
    <>
      <SEO
        title="FRAMVIX Studio — Wedding Photography & Cinematography | Patna, India"
        description="Every frame holds a story. FRAMVIX Studio crafts timeless wedding photography and cinematic films from Patna, Bihar — available across India."
        path="/"
      />

      {/* Section 2 — Cinematic Hero */}
      <CinematicHero />

      {/* Section 3 — Brand Introduction */}
      <section
        id="brand-introduction"
        className="border-t border-hairline bg-void py-24 sm:py-32"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="lg:col-span-6">
            <Reveal>
              <span className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-widest2 text-copper">
                <span className="h-px w-6 bg-copper/60" aria-hidden="true" />
                The Philosophy
              </span>
              <h2 className="mt-5 font-serif text-4xl font-light leading-[1.1] text-ivory sm:text-5xl lg:text-6xl">
                Not Just Moments. Stories That Stay.
              </h2>
              <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Every celebration has a rhythm. Every couple has a story. At FRAMVIX Studio, we
                capture the emotions, details and unforgettable moments that make your story
                uniquely yours.
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted/85">
                Rooted in Patna and travelling across India, we work quietly in the midst of the
                joy—framing weddings with editorial restraint and cinematic honesty.
              </p>
              <div className="mt-9">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 border-b border-copper/70 pb-1.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
                >
                  <span>Discover Our Approach</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.12}>
              <div className="relative mx-auto flex min-h-[430px] max-w-xl items-center justify-center overflow-hidden rounded-[2rem] border border-white/[0.09] bg-[radial-gradient(circle_at_50%_35%,rgba(214,163,109,0.16),transparent_54%),linear-gradient(145deg,#18171a,#0b0b0e_72%)] p-8 sm:min-h-[500px]">
                <div aria-hidden="true" className="absolute inset-7 rounded-[1.5rem] border border-white/[0.07]" />
                <div aria-hidden="true" className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d6a36d]/15 sm:h-96 sm:w-96" />
                <div className="relative z-10 flex flex-col items-center text-center">
                  <img src={siteConfig.assets.markDark} alt="FRAMVIX Studio brand mark" className="h-40 w-40 rounded-2xl object-contain shadow-[0_25px_80px_rgba(0,0,0,0.35)] sm:h-48 sm:w-48" />
                  <span className="mt-8 text-[10px] font-bold uppercase tracking-[0.34em] text-[#d6a36d]">The art of remembrance</span>
                  <p className="mt-3 max-w-xs font-serif text-3xl font-light leading-tight text-white sm:text-4xl">A frame for every feeling.</p>
                  <span className="mt-5 text-[10px] uppercase tracking-[0.22em] text-white/35">{siteConfig.locationShort} · Available across India</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Section 4 — Featured Work */}
      {featuredFrames.length > 0 && (
      <section className="border-t border-hairline bg-charcoal/50 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Selected Portfolio"
              title="A Collection of Beautiful Stories."
              subtitle="Editorial frames curated across weddings, pre-weddings, and intimate celebrations."
            />
            <Reveal delay={0.1}>
              <Link
                to="/work"
                className="inline-flex items-center gap-2 border border-hairline px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <span>Explore All Work</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-7">
            {featuredFrames.map((item, idx) => {
              const spanClasses = [
                'md:col-span-7',
                'md:col-span-5',
                'md:col-span-5',
                'md:col-span-7',
                'md:col-span-6',
                'md:col-span-6',
              ];
              return (
                <Reveal key={item.id} delay={(idx % 2) * 0.08} className={spanClasses[idx] ?? 'md:col-span-6'}>
                  <ProjectCard item={item} onSelect={handleOpenProjectLightbox} className="h-full" />
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
      )}

      {/* Section 5 — Photography Categories */}
      <section className="border-t border-white/[0.07] bg-[#0d0d11] py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="What we capture"
            title="Every celebration has its own rhythm."
            subtitle="Explore the kind of stories we love to frame. The portfolio will feature only photographs and films from real FRAMVIX assignments."
          />
          <div className="mt-12 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {homeCategories.map((category, index) => (
              <Reveal key={category.category} delay={index * 0.05}>
                <Link
                  to={`/work?category=${encodeURIComponent(category.category)}`}
                  className="group flex h-full min-h-[190px] flex-col justify-between rounded-2xl border border-white/[0.08] bg-gradient-to-br from-white/[0.055] to-white/[0.015] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#d6a36d]/35 hover:from-[#d6a36d]/[0.09]"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-[0.22em] text-[#d6a36d]">0{index + 1}</span>
                    <ArrowUpRight className="h-4 w-4 text-white/35 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#edc08d]" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-light text-white">{category.label}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-white/45">{category.detail}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6 — Wedding Stories */}
      {featuredStories.length > 0 && (
      <section className="border-t border-hairline bg-charcoal/40 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Editorial Journals"
              title="Every Love Story Deserves Its Own Frame."
              subtitle="Step inside complete celebrations—told chapter by chapter through still photographs and motion."
            />
            <Reveal delay={0.1}>
              <Link
                to="/stories"
                className="inline-flex items-center gap-2 border border-hairline px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <span>All Wedding Stories</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredStories.map((story, idx) => (
              <Reveal key={story.slug} delay={idx * 0.08}>
                <StoryCard story={story} aspect="landscape" className="h-full" />
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Section 7 — Cinematic Films */}
      {featuredFilms.length > 0 && (
      <section className="border-t border-hairline bg-void py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Cinematography"
              title="Feel Every Moment Again."
              subtitle="Motion studies graded in warm darkroom tones—designed to preserve voice, atmosphere, and emotion."
            />
            <Reveal delay={0.1}>
              <Link
                to="/films"
                className="inline-flex items-center gap-2 border border-hairline px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
              >
                <span>Explore Films</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-7 lg:grid-cols-3">
            {featuredFilms.map((film, idx) => (
              <Reveal key={film.id} delay={idx * 0.08}>
                <article className="group border border-hairline bg-charcoal/50">
                  <button
                    type="button"
                    onClick={() => setActiveFilm(film)}
                    aria-label={`Play film: ${film.title}`}
                    className="relative block w-full overflow-hidden text-left"
                  >
                    <EditorialImage
                      src={film.poster}
                      alt={film.posterAlt}
                      aspect="wide"
                      imgClassName="group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-void/40 transition-colors duration-300 group-hover:bg-void/25"
                    />
                    <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/60 bg-void/70 text-ivory backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-copper group-hover:text-copper">
                      <Play className="ml-0.5 h-5 w-5" strokeWidth={1.5} />
                    </span>
                    <span className="absolute bottom-3 right-3 border border-ivory/20 bg-void/80 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-ivory">
                      {film.duration}
                    </span>
                  </button>

                  <div className="p-6">
                    <span className="text-[10px] uppercase tracking-widest2 text-copper">
                      {film.category}
                    </span>
                    <h3 className="mt-2 font-serif text-2xl font-light text-ivory">
                      {film.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted">{film.description}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Section 8 — Why FRAMVIX */}
      <section className="border-t border-hairline bg-charcoal/40 py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Craft & Ethos"
            title="Why Couples Choose FRAMVIX."
            subtitle="No fabricated claims—only deliberate visual craft, sincere presence, and respect for your celebration."
          />

          <div className="mt-14 grid grid-cols-1 gap-px border border-hairline bg-hairline sm:grid-cols-2 lg:grid-cols-3">
            {whyFramvixPillars.map((pillar, idx) => (
              <Reveal key={pillar.number} delay={idx * 0.05} className="bg-void p-8 sm:p-10">
                <span className="text-xs font-medium uppercase tracking-widest2 text-copper">
                  {pillar.number}
                </span>
                <h3 className="mt-4 font-serif text-2xl font-light text-ivory">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{pillar.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9 — Instagram & Client Reviews */}
      <InstagramPresence />
      <ReviewsSection limit={3} showMoreLink />

      {/* Section 10 — Booking CTA */}
      <BookingCTA />

      {/* Lightbox & Film Modal */}
      <Lightbox
        items={featuredFrames}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
      <VideoModal film={activeFilm} onClose={() => setActiveFilm(null)} />
    </>
  );
}
