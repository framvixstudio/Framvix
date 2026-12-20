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
import { useHomepageContent } from '@/hooks/useHomepageContent';

const whyFramvixPillars = [
  {
    number: '01',
    title: 'We notice the little things',
    description:
      'We look for the real stuff: your people laughing, a proud parent getting emotional and the moments nobody planned.',
  },
  {
    number: '02',
    title: 'Your day, your kind of magic',
    description:
      'No one-size-fits-all poses. We make space for your personalities, your traditions and your own kind of fun.',
  },
  {
    number: '03',
    title: 'The tiny details matter',
    description:
      'The flowers, the bangles, the decor, the happy mess backstage—we love the little things that make your day yours.',
  },
  {
    number: '04',
    title: 'Colours that feel like you',
    description:
      'We keep skin tones natural and colours full of life, so your photos still feel like you years from now.',
  },
  {
    number: '05',
    title: 'Films with all the feels',
    description:
      'Your vows, the music, the laughter and the dance floor. We bring the day back to life, not just into a montage.',
  },
  {
    number: '06',
    title: 'A team that feels like family',
    description:
      'From planning to posing to delivery, we keep communication clear and the experience easy for you and your family.',
  },
];

export function HomePage() {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeFilm, setActiveFilm] = useState<FilmItem | null>(null);
  const homepageContent = useHomepageContent();

  const curatedFrames: MediaAsset[] = homepageContent.featuredPhotos.map((photo) => ({
    id: photo.id,
    src: photo.imageUrl,
    alt: photo.alt,
    caption: photo.caption,
    category: 'Weddings',
    aspect: 'landscape',
    featured: true,
  }));
  const featuredFrames = curatedFrames.length > 0
    ? curatedFrames.slice(0, 6)
    : portfolioFrames.filter((frame) => frame.featured && !frame.isPlaceholder && !frame.src.includes('/media/placeholders/')).slice(0, 6);
  const featuredStories = weddingStories.filter((story) => !story.isSampleShowcase && !story.coverImage.includes('/media/placeholders/')).slice(0, 3);
  const featuredFilms = filmsCatalog.filter((film) => film.sourceType !== 'pending' && !film.isSampleShowcase && !film.poster.includes('/media/placeholders/')).slice(0, 3);
  const homeCategories = homepageContent.celebrationCards;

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
        className="fvx-home-intro border-t py-16 sm:py-20"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-16 lg:px-12">
          <div className="lg:col-span-6">
            <Reveal>
              <span className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-widest2 text-copper">
                <span className="h-px w-6 bg-copper/60" aria-hidden="true" />
                A quick hello
              </span>
              <h2 className="mt-5 font-serif text-4xl font-light leading-[1.1] text-ivory sm:text-5xl lg:text-6xl">
                Big feelings. Little details. All yours.
              </h2>
              <p className="mt-7 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Every celebration has a rhythm. Every couple has a story. At FRAMVIX Studio, we
                catch the happy tears, the loud laughs and all the tiny moments that make
                your celebration unmistakably yours.
              </p>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted/85">
                Rooted in Patna and happy to travel across India, we bring the cameras, good energy and a little extra care to every celebration.
              </p>
              <div className="mt-9">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 border-b border-copper/70 pb-1.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:border-copper hover:text-copper"
                >
                  <span>Get to know us</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-6">
            <Reveal delay={0.12}>
              <div className="fvx-home-intro-art relative mx-auto flex min-h-[430px] max-w-xl items-center justify-center overflow-hidden rounded-[2rem] border p-8 sm:min-h-[500px]">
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
      <section className="fvx-home-work border-t py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Fresh from the frame"
              title="A few moments we absolutely loved."
              subtitle="A little peek at the smiles, happy chaos and beautiful details we have been lucky to capture."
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
      <section className="fvx-home-categories-section border-t py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="A little bit of everything"
            title="Your kind of celebration. Our kind of happy."
            subtitle="From the big shaadi energy to the tiny in-between moments, these are the stories we love being part of."
          />
          <div className="fvx-home-category-grid mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
            {homeCategories.map((category, index) => (
              <Reveal key={category.category} delay={index * 0.05}>
                <Link
                  to={`/work?category=${encodeURIComponent(category.category)}`}
                  className={`fvx-category-card fvx-category-card--${index + 1} group relative isolate flex min-h-[250px] h-full flex-col justify-between overflow-hidden`}
                >
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 scale-105 bg-cover bg-center blur-[2px] transition-transform duration-700 group-hover:scale-110" style={{ backgroundImage: 'url("' + category.imageUrl + '")' }} />
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-t from-black/90 via-black/45 to-black/20" />
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="text-[10px] font-bold tracking-[0.22em] text-[#edc08d]">0{index + 1}</span>
                    <ArrowUpRight className="h-4 w-4 text-white/35 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#edc08d]" />
                  </div>
                  <div className="relative z-10">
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
      <section className="fvx-home-stories border-t py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="The whole happy story"
              title="Real weddings. Real people. All the feels."
              subtitle="Take a closer look at the days, families and little details that made each celebration one of a kind."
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
      <section className="fvx-home-films border-t py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <SectionHeading
              eyebrow="Press play"
              title="The smiles move. The memories stay."
              subtitle="Watch the hugs, happy tears, dance-floor madness and all the little sounds that make a day yours."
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
                <article className="fvx-film-card group border">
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
      <section className="fvx-home-why border-t py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <SectionHeading
            eyebrow="Why folks pick us"
            title="Good people. Good pictures. Great memories."
            subtitle="We keep things thoughtful, relaxed and full of heart—from the first hello to the final gallery."
          />

          <div className="fvx-why-grid mt-10">
            {whyFramvixPillars.map((pillar, idx) => (
              <Reveal key={pillar.number} delay={idx * 0.05} className={`fvx-why-card fvx-why-card--${idx + 1}`}>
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

      {/* Studio team — managed from the Website admin screen */}
      {homepageContent.teamMembers.length > 0 && (
        <section className="fvx-home-team border-t py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
            <SectionHeading
              eyebrow="The people behind the frames"
              title="A little team. A whole lot of heart."
              subtitle="Meet the creative people who bring every story to life."
            />
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {[...homepageContent.teamMembers].sort((a, b) => a.sortOrder - b.sortOrder).map((member) => (
                <article key={member.id} className="overflow-hidden rounded-[1.5rem] border border-white/10 bg-white/[0.035]">
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#17151a]">
                    {member.imageUrl ? (
                      <img src={member.imageUrl} alt={member.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]" />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[radial-gradient(circle_at_50%_20%,rgba(214,163,109,0.16),transparent_65%)] font-serif text-5xl text-[#edc08d]">
                        {member.name.split(/\\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="p-5 sm:p-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d6a36d]">{member.role}</p>
                    <h3 className="mt-2 font-serif text-2xl font-light text-white">{member.name}</h3>
                    {member.bio && <p className="mt-3 text-sm leading-relaxed text-white/55">{member.bio}</p>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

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
