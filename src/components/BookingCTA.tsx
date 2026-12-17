import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';

interface BookingCTAProps {
  headline?: string;
  description?: string;
  ctaLabel?: string;
}

export function BookingCTA({
  headline = 'Your story deserves to be remembered.',
  description = "Planning a wedding or celebration? Tell us what matters to you and let's shape the coverage around it.",
  ctaLabel = 'Tell us about your event',
}: BookingCTAProps) {
  const reduceMotion = useReducedMotion();
  return (
    <section className="fvx-booking-band">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="mb-7 inline-block text-[9px] font-extrabold uppercase tracking-[.23em]">FRAMVIX Studio / Let's begin</span>
        <h2>{headline}</h2>
        <p>{description}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link to="/contact" className="fvx-button-primary">{ctaLabel} <ArrowUpRight className="h-4 w-4" /></Link>
          <Link to="/stories" className="fvx-button-secondary !border-black/35 !text-black hover:!border-black hover:!bg-black/5 hover:!text-black">Explore stories</Link>
        </div>
      </motion.div>
    </section>
  );
}
