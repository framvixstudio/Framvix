import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { SEO } from '@/components/SEO';
import { BookingCTA } from '@/components/BookingCTA';

const offerings = [
  { no:'01', title:'Wedding photography', copy:'The people, rituals, details and honest moments that give a wedding its own character.', image:'/media/placeholders/bridal-portrait.jpg' },
  { no:'02', title:'Wedding cinematography', copy:'A film that brings back the voices, movement, energy and feeling of the celebration.', image:'/media/placeholders/celebration-sangeet.jpg' },
  { no:'03', title:'Pre-wedding stories', copy:'A relaxed session shaped around your place, personality and the way you are together.', image:'/media/placeholders/prewedding-river.jpg' },
  { no:'04', title:'Engagements & celebrations', copy:'Thoughtful coverage for mehndi, engagement, family gatherings and special events.', image:'/media/placeholders/mehndi-artistry.jpg' },
];

export function ServicesPage() {
  return (
    <>
      <SEO title="Services — FRAMVIX Studio" description="Wedding photography, cinematography, pre-wedding sessions and celebration coverage by FRAMVIX Studio." />
      <section className="fvx-editorial-section !border-0">
        <div className="fvx-editorial-wrap">
          <div className="fvx-section-topline"><span>FRAMVIX / Services</span><span>Photography · Films · Celebrations</span></div>
          <h1 className="fvx-section-title mt-9">Every story has <em>its own shape.</em></h1>
          <p className="fvx-section-intro mt-7">We build coverage around your celebration, your people and the moments you do not want to miss. No one-size-fits-all approach.</p>
          <div className="mt-16 grid gap-5">
            {offerings.map((item, index) => (
              <motion.article
                key={item.no}
                className="fvx-service-detail-card grid overflow-hidden border border-[#eee5e8] bg-white md:grid-cols-[.8fr_1.2fr]"
                initial={{ opacity:0, y:24 }}
                whileInView={{ opacity:1, y:0 }}
                viewport={{ once:true, amount:.15 }}
                transition={{ duration:.55, delay:index*.05 }}
              >
                <div className="min-h-[260px] overflow-hidden">
                  <img src={item.image} alt="" className="h-full w-full object-cover transition duration-700 hover:scale-105" loading="lazy" />
                </div>
                <div className="flex flex-col justify-between p-7 sm:p-10">
                  <small className="text-[9px] font-bold tracking-[.2em] text-[#ff8069]">{item.no} / SERVICE</small>
                  <div className="my-9"><h2 className="font-serif text-4xl text-[#302b36] sm:text-5xl">{item.title}</h2><p className="mt-4 max-w-xl text-sm leading-7 text-[#817887]">{item.copy}</p></div>
                  <Link to="/contact" className="fvx-text-link">Discuss your coverage <ArrowUpRight className="h-4 w-4" /></Link>
                </div>
              </motion.article>
            ))}
          </div>
          <p className="fvx-sample-note">Images shown are sample visual references, not commissioned client assignments.</p>
        </div>
      </section>
      <BookingCTA headline="Let's plan the way you remember it." />
    </>
  );
}
