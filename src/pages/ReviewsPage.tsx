import { MessageCircle, Star } from 'lucide-react';
import { SEO } from '@/components/SEO';
import { SectionHeading } from '@/components/SectionHeading';
import { ReviewsSection } from '@/components/ReviewsSection';
import { ReviewForm } from '@/components/ReviewForm';

export function ReviewsPage() {
  return (
    <>
      <SEO
        title="Client Reviews — FRAMVIX Studio"
        description="Read real client experiences and share your own FRAMVIX Studio story."
        path="/reviews"
      />
      <section className="fvx-reviews-page-hero">
        <div className="mx-auto max-w-7xl px-5 pt-32 pb-14 sm:px-8 sm:pt-40 lg:px-12">
          <span className="fvx-kicker"><Star size={13} fill="currentColor" /> The good words</span>
          <h1>What it felt like, <em>from their side.</em></h1>
          <p>Every review comes from a client who trusted us with a real celebration. Read their words, then leave a little note of your own.</p>
          <div className="fvx-reviews-page-meta"><MessageCircle size={16} /> Real experiences · Reviewed by our studio before publishing</div>
        </div>
      </section>
      <div className="py-16 sm:py-20">
        <ReviewsSection limit={60} showMoreLink={false} />
      </div>
      <section className="fvx-review-write-section">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-9 px-5 sm:px-8 lg:grid-cols-[.75fr_1.25fr] lg:gap-14 lg:px-12">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHeading
              eyebrow="Your words matter"
              title="Leave a little love."
              subtitle="If we have been part of your day, we would be honoured to hear what the experience meant to you."
            />
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-[#817884]">We keep your contact details private. Your review is stored securely and only appears on this website after studio approval.</p>
          </div>
          <ReviewForm />
        </div>
      </section>
    </>
  );
}
