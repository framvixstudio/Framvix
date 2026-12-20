import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Film, Play } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PublicPageHero } from '@/components/PublicPageHero';
import { CategoryFilter } from '@/components/CategoryFilter';
import { EditorialImage } from '@/components/EditorialImage';
import { VideoModal } from '@/components/VideoModal';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { filmCategories, filmsCatalog } from '@/data/films';
import { usePublicWebsiteContent } from '@/hooks/usePublicWebsiteContent';
import type { FilmCategory, FilmItem } from '@/types/content';

export function FilmsPage() {
  const { content: websiteContent, loading: websiteContentLoading } = usePublicWebsiteContent();
  const [activeCategory, setActiveCategory] = useState<FilmCategory>('All');
  const [selectedFilm, setSelectedFilm] = useState<FilmItem | null>(null);
  const publishedFilms = useMemo(() => [
    ...websiteContent.films.filter((film) => film.published).map((film): FilmItem => ({
      id: film.id,
      title: film.title,
      category: film.category,
      location: film.location,
      duration: film.duration,
      description: film.description,
      poster: film.posterUrl,
      posterAlt: film.posterAlt,
      videoUrl: film.videoUrl,
      sourceType: film.sourceType,
      featured: film.featured,
    })),
    ...filmsCatalog.filter((film) => !film.isSampleShowcase && film.sourceType !== 'pending' && !film.poster.includes('/media/placeholders/')),
  ], [websiteContent.films]);

  const filteredFilms = useMemo(() => {
    if (activeCategory === 'All') return publishedFilms;
    return publishedFilms.filter((film) => film.category === activeCategory);
  }, [activeCategory, publishedFilms]);

  return (
    <>
      <SEO
        title="Cinematography & Wedding Films | FRAMVIX Studio"
        description="Watch wedding films, pre-wedding motion studies, and event highlights crafted by FRAMVIX Studio."
        path="/films"
      />

      <section className="bg-void pb-24 sm:pb-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <PublicPageHero
            eyebrow="FRAMVIX Films"
            title="A memory in"
            accent="motion."
            description="Wedding films shaped around real sound, unhurried moments and the atmosphere of your celebration. Press play and step back into the day."
            imageSrc={publishedFilms[0]?.poster}
            imageAlt={publishedFilms[0]?.posterAlt ?? "FRAMVIX Studio cinematic wedding film"}
            imageLabel="Cinematography"
            meta="Wedding films · Motion stories"
          />

          <div id="collection-content" className="mt-10">
            <CategoryFilter
              categories={filmCategories}
              active={activeCategory}
              onChange={setActiveCategory}
              ariaLabel="Film categories"
            />
          </div>

          {filteredFilms.length === 0 ? websiteContentLoading ? (
            <div className="mt-12 fvx-empty-state"><p className="text-sm text-white/60">Loading completed FRAMVIX films…</p></div>
          ) : (
            <div className="mt-12 fvx-empty-state">
              <div className="max-w-lg">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d6a36d]/20 bg-[#d6a36d]/[0.08] text-[#e6b987]"><Film className="h-6 w-6" /></span>
                <h2 className="mt-5 font-serif text-3xl font-light text-white sm:text-4xl">A little more time in the edit.</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/50">Only completed FRAMVIX films will appear here. The next cinematic stories are being prepared for release.</p>
              </div>
            </div>
          ) : (
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
            {filteredFilms.map((film, idx) => {
              const isPlayable = Boolean(
                film.videoUrl && film.videoUrl.trim().length > 0 && film.sourceType !== 'pending'
              );

              return (
                <Reveal key={film.id} delay={(idx % 2) * 0.08}>
                  <article className="group flex h-full flex-col border border-hairline bg-charcoal/50">
                    {isPlayable ? (
                      <button
                        type="button"
                        onClick={() => setSelectedFilm(film)}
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
                        <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-ivory/60 bg-void/75 text-ivory backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:border-copper group-hover:text-copper">
                          <Play className="ml-0.5 h-6 w-6" strokeWidth={1.5} />
                        </span>
                        <span className="absolute bottom-3 right-3 border border-ivory/20 bg-void/80 px-2.5 py-1 text-[10px] uppercase tracking-editorial text-ivory">
                          {film.duration}
                        </span>
                      </button>
                    ) : (
                      <div className="relative overflow-hidden">
                        <EditorialImage
                          src={film.poster}
                          alt={film.posterAlt}
                          aspect="wide"
                          imgClassName="opacity-55"
                        />
                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-void/55 px-6 text-center">
                          <Film className="h-6 w-6 text-copper" strokeWidth={1.5} />
                          <span className="mt-2 text-[11px] uppercase tracking-widest2 text-copper">
                            Coming Soon
                          </span>
                          <span className="mt-1 text-xs text-muted">
                            This reel is currently in studio post-production.
                          </span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-[11px] uppercase tracking-widest2 text-copper">
                            {film.category}
                          </span>
                          <span className="text-[11px] uppercase tracking-editorial text-muted">
                            {film.location}
                          </span>
                        </div>
                        <h2 className="mt-3 font-serif text-3xl font-light text-ivory">
                          {film.title}
                        </h2>
                        <p className="mt-3 text-sm leading-relaxed text-muted">
                          {film.description}
                        </p>
                      </div>

                      <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4">
                        {isPlayable ? (
                          <button
                            type="button"
                            onClick={() => setSelectedFilm(film)}
                            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-copper transition-colors hover:text-ivory"
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>Watch Film</span>
                          </button>
                        ) : (
                          <span className="text-xs uppercase tracking-editorial text-muted">
                            Awaiting Film Link
                          </span>
                        )}

                        {film.storySlug && (
                          <Link
                            to={`/stories/${film.storySlug}`}
                            className="inline-flex items-center gap-1.5 text-xs uppercase tracking-editorial text-ivory/85 transition-colors hover:text-copper"
                          >
                            <span>View Story</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
          )}
        </div>
      </section>

      <BookingCTA />

      <VideoModal film={selectedFilm} onClose={() => setSelectedFilm(null)} />
    </>
  );
}
