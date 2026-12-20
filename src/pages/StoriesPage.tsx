import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, BookOpen } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { PublicPageHero } from '@/components/PublicPageHero';
import { CategoryFilter } from '@/components/CategoryFilter';
import { StoryCard } from '@/components/StoryCard';
import { EditorialImage } from '@/components/EditorialImage';
import { BookingCTA } from '@/components/BookingCTA';
import { Reveal } from '@/components/Reveal';
import { weddingStories } from '@/data/stories';
import { supabase } from '@/lib/supabase';
import { usePublicWebsiteContent } from '@/hooks/usePublicWebsiteContent';
import type { PublicStorySummary } from '@/types/publicStories';

export function StoriesPage() {
  const { content: websiteContent, loading: websiteContentLoading } = usePublicWebsiteContent();
  const [publicStories, setPublicStories] = useState<PublicStorySummary[]>([]);
  const [publicStoriesLoading, setPublicStoriesLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadPublicStories = async () => {
      if (!supabase) {
        setPublicStoriesLoading(false);
        return;
      }
      const { data, error } = await supabase.functions.invoke('public-wedding-stories', { body: {} });
      if (!active) return;
      setPublicStories(error ? [] : ((data?.stories as PublicStorySummary[]) ?? []));
      setPublicStoriesLoading(false);
    };
    void loadPublicStories();
    return () => { active = false; };
  }, []);

  const publishedStories = useMemo(() => weddingStories.filter((story) => !story.isSampleShowcase && !story.coverImage.includes('/media/placeholders/')), []);
  const managedStories = useMemo(() => websiteContent.stories.filter((story) => story.published), [websiteContent.stories]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set([...publishedStories.map((s) => s.category), ...managedStories.map((s) => s.category)]));
    return ['All', ...unique] as const;
  }, [publishedStories, managedStories]);

  const [activeCategory, setActiveCategory] = useState<string>('All');

  const filteredStories = useMemo(() => {
    if (activeCategory === 'All') return publishedStories;
    return publishedStories.filter((story) => story.category === activeCategory);
  }, [activeCategory, publishedStories]);

  const filteredManagedStories = useMemo(() => activeCategory === 'All' ? managedStories : managedStories.filter((story) => story.category === activeCategory), [activeCategory, managedStories]);

  const featuredLead = filteredStories[0];
  const remainingStories = filteredStories.slice(1);

  return (
    <>
      <SEO
        title="Wedding Stories — Editorial Journals | FRAMVIX Studio"
        description="Explore complete wedding and pre-wedding stories told chapter by chapter by FRAMVIX Studio."
        path="/stories"
      />

      <section className="bg-void pb-24 sm:pb-32">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <PublicPageHero
            eyebrow="Wedding Journals"
            title="Every love story"
            accent="has its own frame."
            description="Step inside full celebrations through intimate visual chapters—from quiet beginnings to the final moments on the dance floor."
            imageSrc={publishedStories[0]?.coverImage ?? managedStories[0]?.coverUrl ?? publicStories[0]?.coverUrl}
            imageAlt={publishedStories[0]?.coverAlt ?? "FRAMVIX Studio wedding journal"}
            imageLabel="The wedding journals"
            meta="Real celebrations · Told with care"
          />

          <div id="collection-content" className="mt-10">
            <CategoryFilter
              categories={categories}
              active={activeCategory}
              onChange={setActiveCategory}
              ariaLabel="Wedding story categories"
            />
          </div>

          {publicStories.length > 0 && (
            <section className="mt-14">
              <div className="flex flex-col justify-between gap-3 border-b border-hairline pb-5 sm:flex-row sm:items-end">
                <div>
                  <span className="text-[11px] uppercase tracking-widest2 text-copper">Real Client Stories</span>
                  <h2 className="mt-2 font-serif text-3xl font-light text-ivory sm:text-4xl">Captured With Permission.</h2>
                </div>
                <p className="max-w-md text-xs leading-relaxed text-muted">Published wedding stories from selected FRAMVIX assignments.</p>
              </div>
              <div className="mt-7 grid grid-cols-1 gap-7 md:grid-cols-2">
                {publicStories.map((story, idx) => (
                  <Reveal key={story.slug} delay={idx * 0.05}>
                    <article className="group h-full overflow-hidden border border-hairline bg-charcoal/50">
                      <Link to={`/stories/project/${story.slug}`} className="block">
                        <EditorialImage src={story.coverUrl} alt={story.title} aspect="wide" imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" />
                      </Link>
                      <div className="p-6 sm:p-7">
                        <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-widest2 text-copper">
                          <span>{story.eventType}</span>
                          <span>{story.mediaCount} selected frames</span>
                        </div>
                        <Link to={`/stories/project/${story.slug}`} className="mt-3 block">
                          <h3 className="font-serif text-2xl font-light text-ivory transition-colors group-hover:text-copper sm:text-3xl">{story.title}</h3>
                        </Link>
                        {story.subtitle && <p className="mt-1 font-serif text-base italic text-muted">{story.subtitle}</p>}
                        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">{story.intro}</p>
                        <Link to={`/stories/project/${story.slug}`} className="mt-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-copper hover:text-ivory">
                          Explore Wedding Story <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>
          )}
          {filteredManagedStories.length > 0 && (
            <section className="mt-14">
              <div className="flex flex-col justify-between gap-3 border-b border-hairline pb-5 sm:flex-row sm:items-end">
                <div>
                  <span className="text-[11px] uppercase tracking-widest2 text-copper">FRAMVIX Journal</span>
                  <h2 className="mt-2 font-serif text-3xl font-light text-ivory sm:text-4xl">Stories from the Studio.</h2>
                </div>
                <p className="max-w-md text-xs leading-relaxed text-muted">Editorial journals curated and published by the FRAMVIX team.</p>
              </div>
              <div className="mt-7 grid grid-cols-1 gap-7 md:grid-cols-2">
                {filteredManagedStories.map((story, idx) => (
                  <Reveal key={story.id} delay={idx * 0.05}>
                    <article className="group h-full overflow-hidden border border-hairline bg-charcoal/50">
                      <Link to={'/stories/' + story.slug} className="block">
                        <EditorialImage src={story.coverUrl} alt={story.coverAlt} aspect="wide" imgClassName="transition-transform duration-700 group-hover:scale-[1.03]" />
                      </Link>
                      <div className="p-6 sm:p-7">
                        <div className="flex items-center justify-between gap-3 text-[10px] uppercase tracking-widest2 text-copper">
                          <span>{story.category}</span><span>{story.location}</span>
                        </div>
                        <Link to={'/stories/' + story.slug} className="mt-3 block">
                          <h3 className="font-serif text-2xl font-light text-ivory transition-colors group-hover:text-copper sm:text-3xl">{story.title}</h3>
                        </Link>
                        {story.subtitle && <p className="mt-1 font-serif text-base italic text-muted">{story.subtitle}</p>}
                        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">{story.intro}</p>
                        <Link to={'/stories/' + story.slug} className="mt-6 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-copper hover:text-ivory">
                          Read Story <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>
          )}
          {publicStoriesLoading && (
            <p className="mt-10 text-center text-[11px] uppercase tracking-editorial text-muted">Loading published stories…</p>
          )}

          {featuredLead && (
            <Reveal className="mt-12">
              <article className="group grid grid-cols-1 overflow-hidden border border-hairline bg-charcoal/50 lg:grid-cols-12">
                <Link
                  to={`/stories/${featuredLead.slug}`}
                  className="relative block overflow-hidden lg:col-span-7"
                >
                  <EditorialImage
                    src={featuredLead.coverImage}
                    alt={featuredLead.coverAlt}
                    aspect="wide"
                    priority
                    className="h-full"
                    imgClassName="group-hover:scale-[1.03]"
                  />
                </Link>

                <div className="flex flex-col justify-between p-7 sm:p-10 lg:col-span-5">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="border border-ivory/20 px-3 py-1 text-[10px] uppercase tracking-widest2 text-ivory">
                        Featured Story
                      </span>
                      <span className="border border-copper/40 px-3 py-1 text-[10px] uppercase tracking-widest2 text-copper">
                        {featuredLead.category}
                      </span>
                    </div>

                    <p className="mt-6 text-xs uppercase tracking-editorial text-muted">
                      {featuredLead.location}
                    </p>
                    <Link to={`/stories/${featuredLead.slug}`} className="mt-2 block">
                      <h2 className="font-serif text-3xl font-light text-ivory transition-colors group-hover:text-copper sm:text-4xl">
                        {featuredLead.title}
                      </h2>
                    </Link>
                    <p className="mt-1 font-serif text-lg italic text-muted">
                      {featuredLead.subtitle}
                    </p>
                    <p className="mt-5 text-sm leading-relaxed text-muted">
                      {featuredLead.intro}
                    </p>
                  </div>

                  <div className="mt-8 flex items-center justify-between border-t border-hairline pt-5">
                    <span className="text-xs uppercase tracking-editorial text-muted">
                      {featuredLead.chapters.length} Chapters
                    </span>
                    <Link
                      to={`/stories/${featuredLead.slug}`}
                      className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-editorial text-copper transition-colors hover:text-ivory"
                    >
                      <span>Explore Story</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          )}

          {remainingStories.length > 0 && (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2">
              {remainingStories.map((story, idx) => (
                <Reveal key={story.slug} delay={idx * 0.08}>
                  <StoryCard story={story} aspect="landscape" className="h-full" />
                </Reveal>
              ))}
            </div>
          )}
          {!featuredLead && publicStories.length === 0 && filteredManagedStories.length === 0 && !publicStoriesLoading && !websiteContentLoading && (
            <div className="mt-12 fvx-empty-state">
              <div className="max-w-lg">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[#d6a36d]/20 bg-[#d6a36d]/[0.08] text-[#e6b987]"><BookOpen className="h-6 w-6" /></span>
                <h2 className="mt-5 font-serif text-3xl font-light text-white sm:text-4xl">Stories worth sharing, soon.</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/50">This journal is reserved for real couples and real celebrations captured by FRAMVIX Studio. We are preparing the first stories for publication.</p>
                <Link to="/contact" className="fvx-button-secondary mt-6">Start your story <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <BookingCTA />
    </>
  );
}
