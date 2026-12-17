import { SEO } from '@/components/SEO';
import { CinematicHero } from '@/components/CinematicHero';

export function HomePage() {
  return (
    <>
      <SEO
        title="FRAMVIX Studio — The day, as it felt."
        description="Enter the FRAMVIX wedding story. Wedding photography and cinematic films from Patna, Bihar, and across India."
      />
      <CinematicHero />
    </>
  );
}
