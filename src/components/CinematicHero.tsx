import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';

export function CinematicHero() {
  const ref = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '16%']);

  return (
    <section ref={ref} className="fvx-home-hero" aria-label="FRAMVIX Studio introduction">
      <div className="fvx-home-hero-media" aria-hidden="true">
        <motion.img
          src="/media/placeholders/wedding-varmala.jpg"
          alt=""
          style={reduceMotion ? undefined : { y: imageY, scale: 1.06 }}
          initial={reduceMotion ? false : { scale: 1.14, opacity: 0.5 }}
          animate={{ scale: 1.06, opacity: 1 }}
          transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <div className="fvx-home-hero-content">
        <motion.div
          className="fvx-home-hero-kicker"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          Wedding photography / Films / Patna, India
        </motion.div>
        <motion.h1
          initial={reduceMotion ? false : { opacity: 0, y: 38 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          The day,
          <br />
          <em>as it felt.</em>
        </motion.h1>
        <motion.div
          className="fvx-home-hero-bottom"
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.24 }}
        >
          <p>
            Honest photographs. Thoughtful films. The small, unrepeatable moments that make your celebration yours.
            Made with care in Patna and wherever your story takes us.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/work" className="fvx-button-primary">
              Explore the work <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="fvx-button-secondary">Plan your date</Link>
          </div>
        </motion.div>
        <div className="fvx-home-hero-stamp">FRAMVIX Studio / {siteConfig.locationShort}</div>
      </div>
      <div className="fvx-home-hero-meta">A little life, held in a frame</div>
      <a href="#the-work" className="absolute bottom-7 right-8 hidden items-center gap-3 text-[9px] font-bold uppercase tracking-[.2em] text-white/65 transition hover:text-white md:flex">
        Scroll to explore <ArrowDown className="h-4 w-4" />
      </a>
    </section>
  );
}
