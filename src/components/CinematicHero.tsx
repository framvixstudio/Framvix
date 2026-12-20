import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, ArrowUpRight, Heart, Sparkles } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';
import { supabase } from '@/lib/supabase';
import { useHomepageContent } from '@/hooks/useHomepageContent';

interface HeroMediaSetting {
  enabled?: boolean;
  url?: string;
  type?: 'image' | 'video';
  poster?: string;
}

const defaultHeroVideo = '/media/placeholders/framvix-hero-reel.mp4';

export function CinematicHero() {
  const reduceMotion = useReducedMotion();
  const homepageContent = useHomepageContent();
  const [heroMedia, setHeroMedia] = useState<HeroMediaSetting | null>(null);

  useEffect(() => {
    let active = true;
    const loadHeroMedia = async () => {
      if (!supabase) return;
      const { data } = await supabase
        .from('site_settings')
        .select('value_json')
        .eq('key', 'home_hero_media')
        .eq('is_public', true)
        .maybeSingle();
      if (!active || !data) return;
      setHeroMedia(data.value_json as HeroMediaSetting);
    };
    void loadHeroMedia();
    return () => { active = false; };
  }, []);

  const mediaEnabled = heroMedia?.enabled !== false;
  const mediaUrl = heroMedia?.url || (heroMedia === null ? defaultHeroVideo : '');
  const mediaType = heroMedia?.type || (heroMedia === null ? 'video' : 'image');
  const poster = heroMedia?.poster || '/media/placeholders/hero-wedding.jpg';

  return (
    <section aria-label="FRAMVIX Studio introduction" className="fvx-playful-hero">
      {mediaEnabled && mediaUrl && (
        <div className="fvx-hero-background-media" aria-hidden="true">
          {mediaType === 'video' && !reduceMotion ? (
            <video autoPlay muted loop playsInline preload="metadata" poster={poster}>
              <source src={mediaUrl} />
            </video>
          ) : (
            <img src={mediaType === 'video' ? poster : mediaUrl} alt="" fetchPriority="high" />
          )}
          <div className="fvx-hero-background-overlay" />
        </div>
      )}

      <div className="fvx-playful-hero-grid">
        <div className="fvx-playful-copy">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
            className="fvx-playful-eyebrow"
          >
            <span aria-hidden="true" />
            <Sparkles className="h-3.5 w-3.5" />
            <span>INDEPENDENT PHOTO &amp; FILM STUDIO</span>
          </motion.div>

          <motion.h1
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.06, ease: [0.2, 0.7, 0.2, 1] }}
            className="fvx-playful-title"
          >
            Good stories<br />
            deserve a<br />
            <em>great</em> frame.
          </motion.h1>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.2, 0.7, 0.2, 1] }}
            className="fvx-playful-intro"
          >
            We make photographs, films and happy little memories for people doing lovely things.
            Rooted in {siteConfig.locationShort}, available across India.
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
            className="fvx-playful-actions"
          >
            <Link to="/contact" className="fvx-button-primary">
              Let's create together <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link to="/work" className="fvx-button-secondary">
              Take a peek at our work <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="fvx-playful-note">
            <span className="fvx-playful-note-mark"><Heart className="h-4 w-4" fill="currentColor" /></span>
            <span>Real people. Real moments.<br /><b>Always a little extra heart.</b></span>
          </div>
        </div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 18, scale: .97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: .85, delay: .12, ease: [0.2, 0.7, 0.2, 1] }}
          className="fvx-playful-art"
          aria-label="FRAMVIX visual studies. Sample imagery, not published client work."
        >
          <div className="fvx-playful-shape is-lilac" aria-hidden="true" />
          <div className="fvx-playful-shape is-peach" aria-hidden="true" />
          <div className="fvx-playful-frame is-main">
            <img src={homepageContent.heroMainImage} alt="FRAMVIX wedding photography" fetchPriority="high" />
          </div>
          <div className="fvx-playful-frame is-small">
            <img src={homepageContent.heroSecondaryImage} alt="FRAMVIX celebration photography" loading="lazy" />
          </div>
          <span className="fvx-playful-sticker is-top">hey, you! <Heart className="inline h-3.5 w-3.5" fill="currentColor" /></span>
          <span className="fvx-playful-sticker is-bottom">made with <b>feeling ✳</b></span>
          <span className="fvx-playful-spark is-one" aria-hidden="true">✳</span>
          <span className="fvx-playful-spark is-two" aria-hidden="true">✳</span>
          <span className="fvx-playful-sample">STORIES · FEELINGS · FRAMES</span>
        </motion.div>
      </div>

      <div className="fvx-playful-hero-foot">
        <span>{siteConfig.locationFull.toUpperCase()}</span>
        <a href="#brand-introduction" className="inline-flex items-center gap-2">
          SCROLL A LITTLE <ArrowDown className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
