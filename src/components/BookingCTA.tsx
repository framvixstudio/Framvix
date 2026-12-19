import { Link } from 'react-router-dom';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { Reveal } from './Reveal';

interface BookingCTAProps {
  headline?: string;
  description?: string;
  ctaLabel?: string;
}

export function BookingCTA({
  headline = 'Big day coming up? Let’s make it unforgettable.',
  description = "Tell us what you are celebrating. We’ll bring the cameras, good energy and lots of heart.",
  ctaLabel = 'Tell us about your celebration',
}: BookingCTAProps) {
  return (
    <section className="fvx-home-booking-cta">
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgba(214,163,109,0.12),transparent_58%)]" />
      <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.12em]">
            <Sparkles className="h-3.5 w-3.5" /> Let's make it memorable
          </span>
          <h2 className="mx-auto mt-7 max-w-4xl">
            {headline}
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 sm:text-base">{description}</p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link to="/contact" className="fvx-button-primary">{ctaLabel} <ArrowUpRight className="h-4 w-4" /></Link>
            <Link to="/stories" className="fvx-button-secondary">Explore stories</Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
