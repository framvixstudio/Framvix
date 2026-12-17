import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SEO } from '@/components/SEO';
import { ArrowUpRight } from 'lucide-react';
import { PublicPageHero } from '@/components/PublicPageHero';
import { CategoryFilter } from '@/components/CategoryFilter';
import { GalleryGrid } from '@/components/GalleryGrid';
import { Lightbox } from '@/components/Lightbox';
import { BookingCTA } from '@/components/BookingCTA';
import { portfolioCategories, portfolioFrames } from '@/data/portfolio';
import type { PortfolioCategory } from '@/types/content';

export function WorkPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const paramCategory = searchParams.get('category') as PortfolioCategory | null;

  const initialCategory: PortfolioCategory =
    paramCategory && portfolioCategories.includes(paramCategory) ? paramCategory : 'All';

  const [activeCategory, setActiveCategory] = useState<PortfolioCategory>(initialCategory);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (paramCategory && portfolioCategories.includes(paramCategory)) {
      setActiveCategory(paramCategory);
    } else if (!paramCategory) {
      setActiveCategory('All');
    }
  }, [paramCategory]);

  const handleCategoryChange = (category: PortfolioCategory) => {
    setActiveCategory(category);
    setLightboxIndex(null);
    if (category === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category });
    }
  };

  const authenticFrames = portfolioFrames.filter((frame) => !frame.isPlaceholder && !frame.src.includes('/media/placeholders/'));
  const filteredFrames = useMemo(() => {
    if (activeCategory === 'All') return authenticFrames;
    return authenticFrames.filter((frame) => frame.category === activeCategory);
  }, [activeCategory, authenticFrames]);

  return (
    <>
      <SEO
        title="Selected Frames — Photography Portfolio | FRAMVIX Studio"
        description="Explore curated wedding, pre-wedding, engagement, mehndi, and celebration photography by FRAMVIX Studio."
        path="/work"
      />

      <section className="bg-void pb-20 sm:pb-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <PublicPageHero
            eyebrow="Selected Portfolio"
            title="Frames with"
            accent="a feeling."
            description="A considered collection of weddings, pre-weddings and intimate celebrations—photographed with a documentary eye and an editorial finish."
            imageSrc={authenticFrames[0]?.src}
            imageAlt={authenticFrames[0]?.alt ?? "FRAMVIX Studio selected wedding photograph"}
            imageLabel="A selected frame"
            meta="Wedding · Pre-wedding · Celebrations"
          />

          <div id="collection-content" className="mt-10">
            <CategoryFilter
              categories={portfolioCategories}
              active={activeCategory}
              onChange={handleCategoryChange}
              ariaLabel="Portfolio categories"
            />
          </div>

          <div className="mt-4 flex items-center justify-between text-xs uppercase tracking-editorial text-muted">
            <span>
              Showing {filteredFrames.length}{' '}
              {filteredFrames.length === 1 ? 'Frame' : 'Frames'}
            </span>
            <span className="hidden sm:inline">Click any photograph for fullscreen view</span>
          </div>

          <div className="mt-10">
            {filteredFrames.length > 0 ? (
              <GalleryGrid frames={filteredFrames} onOpenLightbox={(idx) => setLightboxIndex(idx)} />
            ) : (
              <div className="fvx-empty-state">
                <div className="mx-auto max-w-lg">
                  <span className="text-[9px] font-extrabold uppercase tracking-[.2em] text-[#e6a16e]">COLLECTION IN PROGRESS</span>
                  <h2 className="mt-5 font-serif text-3xl font-light text-white sm:text-4xl">The next frame is being prepared.</h2>
                  <p className="mt-3 text-sm leading-relaxed text-white/50">We publish only real FRAMVIX assignments here. New photographs will appear after the studio has curated and approved the collection.</p>
                  <a href="/contact" className="fvx-button-secondary mt-6">Plan a shoot <ArrowUpRight className="h-4 w-4" /></a>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <BookingCTA />

      <Lightbox
        items={filteredFrames}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />
    </>
  );
}
