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
        title="A Little Refresh — FRAMVIX Studio"
        description="FRAMVIX Studio is making a few improvements. Please check back shortly."
        path="/"
        noIndex
      />
      <main className="relative grid min-h-[100svh] place-items-center overflow-hidden bg-[#fffaf4] px-5 py-16 text-center text-[#302a35]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_12%_8%,rgba(220,200,255,.48),transparent_34rem),radial-gradient(ellipse_at_92%_88%,rgba(255,203,181,.42),transparent_32rem)]"
        />
        <section className="relative mx-auto w-full max-w-xl rounded-[2rem] border border-[#ece3e9] bg-white/85 px-6 py-10 shadow-[0_24px_80px_rgba(63,48,69,.08)] backdrop-blur-sm sm:px-12 sm:py-14">
          <img
            src={siteConfig.assets.logoHorizontal}
            alt="FRAMVIX Studio"
            className="mx-auto h-10 w-auto max-w-[230px] object-contain"
          />
          <span className="mx-auto mt-10 inline-flex items-center gap-2 rounded-full border border-[#e7dcef] bg-[#f7f0ff] px-4 py-2 text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#7958ae]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9a78ca]" />
            A little refresh in progress
          </span>
          <h1 className="mt-7 font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-6xl">
            We’ll be back
            <span className="mt-1 block font-medium italic text-[#9876c4]">in a little while.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-[#776f7b] sm:text-base">
            {displayMessage}
          </p>
          <div className="mx-auto mt-9 h-px w-20 bg-gradient-to-r from-transparent via-[#d9c6ec] to-transparent" />
          <p className="mt-6 text-[9px] font-extrabold uppercase tracking-[0.2em] text-[#a097a4]">
            FRAMVIX Studio · Stories worth reliving
          </p>
        </section>
      </main>
    </>
  );
}
