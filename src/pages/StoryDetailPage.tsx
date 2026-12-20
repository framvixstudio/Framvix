import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Check, Expand, Share2 } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { EditorialImage } from '@/components/EditorialImage';
import { VideoPlayer } from '@/components/VideoPlayer';
import { Lightbox, type LightboxItem } from '@/components/Lightbox';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { getNextStory, getStoryBySlug } from '@/data/stories';
import { siteConfig } from '@/data/siteConfig';
import { usePublicWebsiteContent } from '@/hooks/usePublicWebsiteContent';
import type { WeddingStory } from '@/types/content';

export function StoryDetailPage() {
  const { slug = '' } = useParams<{ slug: string }>();
  const { content: websiteContent, loading: websiteContentLoading } = usePublicWebsiteContent();
  const managedStory = websiteContent.stories.find((item) => item.slug === slug && item.published);
  const staticStory = getStoryBySlug(slug);
  const story: WeddingStory | undefined = useMemo(() => staticStory ?? (managedStory ? {
    slug: managedStory.slug,
    title: managedStory.title,
    subtitle: managedStory.subtitle,
    category: managedStory.category,
    location: managedStory.location,
    coverImage: managedStory.coverUrl,
    coverAlt: managedStory.coverAlt,
    intro: managedStory.intro,
    closingNote: managedStory.closingNote,
    featured: false,
    isSampleShowcase: false,
    chapters: [{
      id: 'the-celebration',
      title: 'The Celebration',
      narrative: managedStory.closingNote || managedStory.intro,
      images: [{
        src: managedStory.coverUrl,
        alt: managedStory.coverAlt,
        caption: managedStory.title,
        aspect: 'wide',
      }],
    }],
    seo: {
      title: managedStory.title + ' | FRAMVIX Studio',
      description: managedStory.intro.slice(0, 155),
    },
  } : undefined), [staticStory, managedStory]);
  const nextStory = managedStory ? undefined : getNextStory(slug);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const allLightboxImages: LightboxItem[] = useMemo(() => {
    if (!story) return [];
    const list: LightboxItem[] = [];
    story.chapters.forEach((chapter) => {
      chapter.images.forEach((img, idx) => {
        list.push({
          id: `${chapter.id}-${idx}`,
          src: img.src,
          alt: img.alt,
          caption: img.caption || `${chapter.title} — ${story.title}`,
          category: chapter.title,
        });
      });
    });
    return list;
  }, [story]);

  if (!story && websiteContentLoading) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-void px-5 pt-28 text-center">
        <p className="text-xs uppercase tracking-widest2 text-muted">Loading published story…</p>
      </section>
    );
  }

  if (!story) {
    return (
      <>
        <SEO
          title="Story Not Found | FRAMVIX Studio"
          description="The wedding story you requested could not be found."
          path={`/stories/${slug}`}
        />
        <section className="flex min-h-[75vh] flex-col items-center justify-center bg-void px-5 pt-28 text-center">
          <span className="text-xs uppercase tracking-widest2 text-copper">404 · Story</span>
          <h1 className="mt-4 font-serif text-4xl font-light text-ivory sm:text-5xl">
            This Story Could Not Be Found.
          </h1>
          <p className="mt-4 max-w-md text-sm text-muted">
            The story link may have moved or is no longer published. Explore our curated wedding
            journals instead.
          </p>
          <Link
            to="/stories"
            className="mt-8 inline-flex items-center gap-2 border border-copper px-6 py-3.5 text-xs uppercase tracking-editorial text-ivory transition-colors hover:bg-copper hover:text-void"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to All Stories</span>
          </Link>
        </section>
      </>
    );
  }

  const canonicalUrl = `${siteConfig.domain}/stories/${story.slug}`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: story.title,
          text: story.intro,
          url: canonicalUrl,
        });
        return;
      } catch {
        // Fallback to clipboard below if user cancels or share fails
      }
    }

    try {
      await navigator.clipboard.writeText(canonicalUrl);
      setCopiedShare(true);
      window.setTimeout(() => setCopiedShare(false), 2600);
    } catch {
      setCopiedShare(false);
    }
  };

  let runningPhotoIndex = 0;

  return (
    <>
      <SEO
        title={story.seo.title}
        description={story.seo.description}
        path={`/stories/${story.slug}`}
        image={story.coverImage}
        type="article"
      />

      {/* Fullscreen Editorial Cover */}
      <section className="relative flex min-h-[85svh] items-end overflow-hidden bg-void pb-16 pt-32 sm:pb-24">
        <div className="absolute inset-0">
          <img
            src={story.coverImage}
            alt={story.coverAlt}
            className="h-full w-full object-cover opacity-75"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-void via-void/50 to-void/40"
          />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-5xl px-5 sm:px-8">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Link
              to="/stories"
              className="inline-flex items-center gap-2 text-xs uppercase tracking-editorial text-ivory/80 transition-colors hover:text-copper"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>All Stories</span>
            </Link>
            <span className="h-3 w-px bg-hairline" aria-hidden="true" />
            <span className="text-xs uppercase tracking-widest2 text-copper">
              {story.category}
            </span>
            {story.isSampleShowcase && (
              <>
                <span className="h-3 w-px bg-hairline" aria-hidden="true" />
                <span className="border border-copper/40 bg-void/60 px-2.5 py-0.5 text-[10px] uppercase tracking-editorial text-copper">
                  Editorial Showcase
                </span>
              </>
            )}
          </div>

          <h1 className="font-serif text-4xl font-light leading-[1.06] text-ivory sm:text-6xl lg:text-7xl">
            {story.title}
          </h1>

          <p className="mt-4 font-serif text-xl italic text-ivory/85 sm:text-2xl">
            {story.subtitle}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-ivory/15 pt-6">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs uppercase tracking-editorial text-muted">
              <span>{story.location}</span>
              {story.seasonOrYear && <span>{story.seasonOrYear}</span>}
              <span>{allLightboxImages.length} Photographs</span>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 border border-ivory/25 bg-void/60 px-4 py-2 text-xs uppercase tracking-editorial text-ivory backdrop-blur-sm transition-colors hover:border-copper hover:text-copper"
            >
              {copiedShare ? (
                <>
                  <Check className="h-3.5 w-3.5 text-copper" />
                  <span>Canonical Link Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" />
                  <span>Share Story</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Narrative Intro */}
      <section className="border-t border-hairline bg-void py-16 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <Reveal>
            <p className="font-serif text-2xl font-light leading-relaxed text-ivory sm:text-3xl">
              {story.intro}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Highlight Film (only when configured) */}
      {story.highlightFilm && (
        <section className="border-t border-hairline bg-charcoal/40 py-16 sm:py-24">
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <Reveal>
              <div className="mb-8 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <span className="text-[11px] uppercase tracking-widest2 text-copper">
                    Highlight Film
                  </span>
                  <h2 className="mt-2 font-serif text-3xl font-light text-ivory">
                    {story.highlightFilm.title}
                  </h2>
                </div>
                {story.highlightFilm.duration && (
                  <span className="text-xs uppercase tracking-editorial text-muted">
                    Duration · {story.highlightFilm.duration}
                  </span>
                )}
              </div>

              <VideoPlayer
                title={story.highlightFilm.title}
                poster={story.highlightFilm.poster}
                videoUrl={story.highlightFilm.videoUrl}
                sourceType={story.highlightFilm.sourceType}
              />
            </Reveal>
          </div>
        </section>
      )}

      {/* Event Chapters */}
      <div className="divide-y divide-hairline border-t border-hairline bg-void">
        {story.chapters.map((chapter, chapterIdx) => (
          <section key={chapter.id} className="py-16 sm:py-24">
            <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
              <Reveal>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-end">
                  <div className="lg:col-span-5">
                    <span className="text-[11px] uppercase tracking-widest2 text-copper">
                      Chapter 0{chapterIdx + 1}
                    </span>
                    <h2 className="mt-2 font-serif text-3xl font-light text-ivory sm:text-4xl">
                      {chapter.title}
                    </h2>
                  </div>
                  <div className="lg:col-span-7">
                    <p className="text-sm leading-relaxed text-muted sm:text-base">
                      {chapter.narrative}
                    </p>
                  </div>
                </div>
              </Reveal>

              <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
                {chapter.images.map((img, imgIdx) => {
                  const globalIdx = runningPhotoIndex++;
                  const isWide = img.aspect === 'wide' || chapter.images.length === 1;
                  return (
                    <Reveal
                      key={`${chapter.id}-${imgIdx}`}
                      delay={imgIdx * 0.08}
                      className={isWide ? 'md:col-span-12' : 'md:col-span-6'}
                    >
                      <figure className="group border border-hairline/80 bg-charcoal">
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(globalIdx)}
                          aria-label={`View ${img.caption || img.alt} in lightbox`}
                          className="relative block w-full overflow-hidden text-left"
                        >
                          <EditorialImage
                            src={img.src}
                            alt={img.alt}
                            aspect={img.aspect}
                            imgClassName="group-hover:scale-[1.02]"
                          />
                          <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center border border-ivory/25 bg-void/65 text-ivory opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                            <Expand className="h-3.5 w-3.5" />
                          </div>
                        </button>
                        {img.caption && (
                          <figcaption className="px-5 py-3.5 text-xs text-muted">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </section>
        ))}
      </div>

      {/* Emotional Closing Note */}
      <section className="border-t border-hairline bg-charcoal/40 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-5 text-center sm:px-8">
          <Reveal>
            <span className="text-[11px] uppercase tracking-widest2 text-copper">
              Closing Frame
            </span>
            <p className="mt-5 font-serif text-2xl font-light italic leading-relaxed text-ivory sm:text-3xl">
              &ldquo;{story.closingNote}&rdquo;
            </p>
          </Reveal>
        </div>
      </section>

      {/* Next Story Recommendation */}
      {nextStory && (
        <section className="border-t border-hairline bg-void py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col items-start justify-between gap-8 border border-hairline bg-charcoal/50 p-6 sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-xl">
                <span className="text-[11px] uppercase tracking-widest2 text-copper">
                  Next Wedding Story
                </span>
                <h3 className="mt-2 font-serif text-3xl font-light text-ivory">
                  {nextStory.title}
                </h3>
                <p className="mt-2 text-sm text-muted">{nextStory.intro}</p>
              </div>

              <Link
                to={`/stories/${nextStory.slug}`}
                className="inline-flex shrink-0 items-center gap-2 border border-copper px-6 py-3.5 text-xs font-medium uppercase tracking-editorial text-ivory transition-colors hover:bg-copper hover:text-void"
              >
                <span>Read Next Story</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      )}

      <BookingCTA />

      <Lightbox
        items={allLightboxImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </>
  );
}
