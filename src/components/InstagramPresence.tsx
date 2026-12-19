import { useEffect, useState } from 'react';
import { ArrowUpRight, Heart, Instagram, MessageCircle, Sparkles } from 'lucide-react';
import { siteConfig } from '@/data/siteConfig';
import { supabase } from '@/lib/supabase';
import { Reveal } from '@/components/Reveal';

interface PublicContact {
  instagram?: string;
  whatsappNumber?: string;
}

function getWhatsAppUrl(number: string, handle: string) {
  const digits = number.replace(/\D/g, '');
  if (digits.length < 8) return null;
  const message = `Hi FRAMVIX Studio! I found you on Instagram (${handle}) and would love to discuss a photography or film project.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function InstagramPresence() {
  const [contact, setContact] = useState<PublicContact>({});

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!supabase) return;
      const { data } = await supabase
        .from('site_settings')
        .select('key, value_json')
        .in('key', ['studio_profile', 'contact_config'])
        .eq('is_public', true);

      if (!active || !data) return;
      const next: PublicContact = {};
      for (const row of data) {
        const value = row.value_json as Record<string, unknown>;
        if (row.key === 'studio_profile' && typeof value.instagram === 'string') next.instagram = value.instagram;
        if (row.key === 'contact_config' && typeof value.whatsappNumber === 'string') next.whatsappNumber = value.whatsappNumber;
      }
      setContact(next);
    };
    void load();
    return () => { active = false; };
  }, []);

  const handle = (contact.instagram || siteConfig.instagramHandle).replace(/^@/, '');
  const instagramUrl = `https://www.instagram.com/${handle}/`;
  const whatsappUrl = contact.whatsappNumber ? getWhatsAppUrl(contact.whatsappNumber, `@${handle}`) : null;

  return (
    <section className="fvx-instagram-section">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-9 px-5 sm:px-8 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:gap-16 lg:px-12">
        <Reveal>
          <span className="fvx-kicker"><Sparkles size={13} /> Outside the frame</span>
          <h2 className="fvx-instagram-title">A little more of us, <em>every day.</em></h2>
          <p className="fvx-instagram-copy">The behind-the-scenes, the happy chaos, the tiny details and the stories we are lucky enough to witness. Come say hello between the big moments.</p>
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="fvx-instagram-handle">
            <span className="fvx-instagram-icon"><Instagram size={22} /></span>
            <span><small>FOLLOW ALONG ON INSTAGRAM</small><strong>@{handle}</strong></span>
            <ArrowUpRight size={18} />
          </a>
          <div className="fvx-instagram-actions">
            <a href={instagramUrl} target="_blank" rel="noreferrer" className="fvx-button-primary">Visit our Instagram <ArrowUpRight size={15} /></a>
            {whatsappUrl && (
              <a href={whatsappUrl} target="_blank" rel="noreferrer" className="fvx-button-secondary">
                <MessageCircle size={15} /> Chat on WhatsApp
              </a>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <a href={instagramUrl} target="_blank" rel="noreferrer" className="fvx-instagram-board" aria-label={`Visit FRAMVIX Studio on Instagram, @${handle}`}>
            <div className="fvx-instagram-board-top">
              <span className="fvx-instagram-board-mark"><Instagram size={17} /></span>
              <span><strong>@{handle}</strong><small>FRAMVIX STUDIO · STORIES WORTH RELIVING</small></span>
              <ArrowUpRight size={17} />
            </div>
            <div className="fvx-instagram-board-art">
              <div className="fvx-instagram-tile fvx-instagram-tile--peach"><Heart size={23} /><span>THE<br />FEELING</span></div>
              <div className="fvx-instagram-tile fvx-instagram-tile--photo"><span>REAL MOMENTS.<br />REAL PEOPLE.</span></div>
              <div className="fvx-instagram-tile fvx-instagram-tile--lilac"><Sparkles size={24} /><span>THE LITTLE<br />DETAILS</span></div>
            </div>
            <div className="fvx-instagram-board-bottom"><span>A LITTLE MORE FRAMVIX, EVERY DAY.</span><span>FOLLOW THE JOURNEY ↗</span></div>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
