import { SEO } from '@/components/SEO';
import { siteConfig } from '@/data/siteConfig';

interface MaintenancePageProps {
  message?: string;
}

export function MaintenancePage({ message }: MaintenancePageProps) {
  const displayMessage = message?.trim()
    || 'We are making a few improvements. Please check back shortly.';

  return (
    <>
      <SEO
        title="Temporarily Unavailable — FRAMVIX Studio"
        description="FRAMVIX Studio is carrying out scheduled website maintenance."
        path="/"
        noIndex
      />
      <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[#08090b] px-5 py-16 text-center text-[#f5f1eb]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(214,163,109,.15),transparent_55%)]" />
        <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-0" />
        <section className="relative z-10 mx-auto w-full max-w-xl">
          <img
            src={siteConfig.assets.logoHorizontal}
            alt="FRAMVIX Studio"
            className="mx-auto h-9 w-auto max-w-[220px] object-contain"
          />
          <span className="mx-auto mt-12 inline-flex items-center gap-2 rounded-full border border-[#d6a36d]/25 bg-[#d6a36d]/[0.08] px-4 py-2 text-[9px] font-bold uppercase tracking-[0.24em] text-[#edc08d]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#edc08d]" />
            Scheduled maintenance
          </span>
          <h1 className="mt-7 font-serif text-4xl font-light leading-tight tracking-tight sm:text-6xl">
            A little pause.<br />
            <span className="italic text-[#d6a36d]">A better frame.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-white/55 sm:text-base">
            {displayMessage}
          </p>
          <div className="mx-auto mt-10 h-px w-20 bg-gradient-to-r from-transparent via-[#d6a36d]/70 to-transparent" />
          <p className="mt-6 text-[9px] font-semibold uppercase tracking-[0.22em] text-white/30">
            FRAMVIX Studio · Photography &amp; Films
          </p>
        </section>
      </main>
    </>
  );
}
