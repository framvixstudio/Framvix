import { type PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import './CinematicHero.css';

export function CinematicHero() {
  const reduceMotion = useReducedMotion();
  const rotateXRaw = useMotionValue(-5);
  const rotateYRaw = useMotionValue(-14);
  const rotateX = useSpring(rotateXRaw, { stiffness: 110, damping: 18, mass: 0.7 });
  const rotateY = useSpring(rotateYRaw, { stiffness: 110, damping: 18, mass: 0.7 });

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    rotateXRaw.set(-5 - y * 13);
    rotateYRaw.set(-14 + x * 18);
  };

  const resetPointer = () => {
    rotateXRaw.set(-5);
    rotateYRaw.set(-14);
  };

  return (
    <section className="fvx-hero" aria-label="FRAMVIX Studio">
      <div className="fvx-hero-atmosphere" aria-hidden="true" />
      <div className="fvx-hero-grid" aria-hidden="true" />

      <div className="fvx-hero-inner">
        <div className="fvx-hero-copy">
          <div className="fvx-hero-kicker"><span /> PHOTO · FILM · EXPERIENCE</div>
          <h1>
            Stories are
            <span>made to <em>move.</em></span>
          </h1>
          <p>Photography and films shaped around real people, real feeling and the moments in between.</p>
          <div className="fvx-hero-actions">
            <a href="#studio-work" className="fvx-hero-primary">Explore the gallery <span>↗</span></a>
            <Link to="/contact" className="fvx-hero-secondary">Start a conversation</Link>
          </div>
          <div className="fvx-hero-meta">
            <span>PATNA, INDIA</span><i /> AVAILABLE ACROSS INDIA
          </div>
        </div>

        <div
          className="fvx-camera-stage"
          onPointerMove={handlePointerMove}
          onPointerLeave={resetPointer}
        >
          <div className="fvx-camera-orbit fvx-camera-orbit-one" aria-hidden="true" />
          <div className="fvx-camera-orbit fvx-camera-orbit-two" aria-hidden="true" />
          <div className="fvx-camera-floor" aria-hidden="true" />

          <motion.div
            className="fvx-camera-object"
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            initial={reduceMotion ? false : { opacity: 0, y: 42, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.1, delay: 0.18, ease: [0.18, 0.75, 0.25, 1] }}
            whileHover={reduceMotion ? undefined : { y: -7 }}
          >
            <div className="fvx-camera-top">
              <span className="fvx-camera-hotshoe" />
              <span className="fvx-camera-dial" />
              <span className="fvx-camera-button" />
            </div>
            <div className="fvx-camera-body">
              <div className="fvx-camera-viewfinder"><span /></div>
              <div className="fvx-camera-brand">FRAMVIX <small>STUDIO</small></div>
              <div className="fvx-camera-screen"><span>01:24</span><i /></div>
              <span className="fvx-camera-grip" />
              <span className="fvx-camera-shutter" />
              <a
                href="#studio-work"
                aria-label="Enter the FRAMVIX gallery"
                className="fvx-camera-lens"
              >
                <span className="fvx-lens-ring fvx-lens-ring-outer" />
                <span className="fvx-lens-ring fvx-lens-ring-mid" />
                <span className="fvx-lens-glass"><i /><b /></span>
                <span className="fvx-lens-enter">ENTER<br />GALLERY</span>
              </a>
            </div>
            <div className="fvx-camera-side" aria-hidden="true" />
            <div className="fvx-camera-under" aria-hidden="true" />
          </motion.div>

          <div className="fvx-camera-photo fvx-camera-photo-back" aria-hidden="true">
            <img src="/media/placeholders/hero-wedding.jpg" alt="" />
            <span>STUDIO PREVIEW</span>
          </div>
          <div className="fvx-camera-photo fvx-camera-photo-front" aria-hidden="true">
            <img src="/media/placeholders/mehndi-artistry.jpg" alt="" />
            <span>VISUAL STUDY</span>
          </div>
          <div className="fvx-camera-hint"><span>01</span> MOVE TO EXPLORE · TAP THE LENS TO ENTER</div>
        </div>
      </div>

      <div className="fvx-hero-bottom">
        <span>FRAMVIX STUDIO</span>
        <span>THE ART OF SEEING WHAT MATTERS</span>
        <a href="#studio-work">SCROLL TO DISCOVER <b>↓</b></a>
      </div>
    </section>
  );
}
