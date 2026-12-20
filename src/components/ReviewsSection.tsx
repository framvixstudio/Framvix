import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageSquareQuote, RefreshCw, Star } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/Reveal';
import { supabase } from '@/lib/supabase';
import { siteConfig } from '@/data/siteConfig';

export interface PublicStudioReview {
  id: string;
  public_name: string;
  event_type: string;
  rating: number;
  review_text: string;
  created_at: string;
  is_featured: boolean;
}

interface ReviewsSectionProps {
  limit?: number;
  showMoreLink?: boolean;
}

export function ReviewsSection({ limit = 3, showMoreLink = true }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<PublicStudioReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;

    const loadReviews = async () => {
      setLoading(true);
      setLoadError('');
      if (!supabase) {
        if (active) {
          setLoadError('Reviews will appear here once the studio database is connected.');
          setLoading(false);
        }
        return;
      }

      const { data, error } = await supabase.rpc('get_public_studio_reviews');
      if (!active) return;

      if (error) {
        setLoadError('We could not load reviews right now. Please check back soon.');
        setReviews([]);
      } else {
        setReviews((data as PublicStudioReview[] | null) ?? []);
      }
      setLoading(false);
    };

    void loadReviews();
    return () => { active = false; };
  }, [retryCount]);

  const visibleReviews = reviews.slice(0, limit);
  const averageRating = reviews.length
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section className="fvx-reviews-section">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            eyebrow="Kind words, kept close"
            title="Our clients said it better than we ever could."
            subtitle="The hugs, happy tears and lovely little details do not end when the celebration does. Here are a few words from the people who shared their day with us."
          />
          <div className="fvx-reviews-summary">
            <span className="fvx-reviews-summary-icon"><MessageSquareQuote className="h-5 w-5" /></span>
            <div>
              <strong>{averageRating ?? '—'} <span>/ 5</span></strong>
              <div className="fvx-stars" aria-label={averageRating ? `Average rating ${averageRating} out of 5` : 'No published reviews yet'}>
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} size={12} fill={averageRating && index < Math.round(Number(averageRating)) ? 'currentColor' : 'none'} />
                ))}
              </div>
              <small>{reviews.length} published {reviews.length === 1 ? 'review' : 'reviews'}</small>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="fvx-reviews-empty mt-10">Loading client stories…</div>
        ) : visibleReviews.length > 0 ? (
          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleReviews.map((review, index) => (
              <Reveal key={review.id} delay={index * 0.06}>
                <article className="fvx-review-card h-full">
                  <div className="fvx-review-card-top">
                    <span className="fvx-review-quote">“</span>
                    <span className="fvx-review-rating">
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star key={starIndex} size={13} fill={starIndex < review.rating ? 'currentColor' : 'none'} />
                      ))}
                    </span>
                  </div>
                  <p className="fvx-review-copy">{review.review_text}</p>
                  <div className="fvx-review-author">
                    <span className="fvx-review-avatar">{review.public_name.trim().slice(0, 1).toUpperCase()}</span>
                    <span className="min-w-0">
                      <strong>{review.public_name}</strong>
                      <small>{review.event_type}</small>
                    </span>
                    {review.is_featured && <span className="fvx-review-featured">Studio favourite</span>}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="fvx-reviews-empty mt-10">
            <MessageSquareQuote size={24} />
            <h3>Every lovely story starts with a first hello.</h3>
            <p>{loadError || 'Our first approved client reviews will find their place here soon. Be the first to share a little love.'}</p>
            {loadError && (
              <button type="button" className="fvx-review-retry" onClick={() => setRetryCount((count) => count + 1)}>
                <RefreshCw size={13} /> Try loading again
              </button>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={siteConfig.googleBusinessUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="fvx-button-secondary"
          >
            <Star size={15} fill="currentColor" /> Read reviews on Google <ArrowRight size={15} />
          </a>
          {showMoreLink && (
            <>
              <Link to="/reviews#write-review" className="fvx-button-primary">
                Share your experience <ArrowRight size={15} />
              </Link>
              <Link to="/reviews" className="fvx-button-secondary">
                Read more reviews <ArrowRight size={15} />
              </Link>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
