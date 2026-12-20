/**
 * FRAMVIX Studio — Central Brand & Contact Configuration
 * -----------------------------------------------------
 * Update your real WhatsApp number, email address, studio phone, and optional
 * form endpoint right here. Until live contact details are entered, the
 * Contact page gracefully surfaces fallback status without faking delivery.
 */

export const siteConfig = {
  brandName: 'FRAMVIX STUDIO',
  shortName: 'FRAMVIX',
  domain: 'https://framvix.in',
  adminDomain: 'https://admin.framvix.in',
  lensDomain: 'https://lens.framvix.in',
  headline: 'Stories Worth Reliving.',
  secondaryTagline: 'Every Frame Holds a Story.',
  serviceLine: 'Wedding Photography & Cinematography',
  locationShort: 'Patna, India',
  locationFull: 'Patna, Bihar · Available Across India',
  founderName: 'Kaushal Prajapati',
  founderRole: 'Founder & Cinematographer',
  founderHandle: '@HackerKD',
  founderInstagramUrl: 'https://www.instagram.com/HackerKD/',
  instagramHandle: '@framvix_studio',
  instagramUrl: 'https://www.instagram.com/framvix_studio/',
  googleBusinessUrl: 'https://maps.app.goo.gl/CVj1gtFbSnv6L11x7',

  /**
   * Authentic FRAMVIX Studio Brand Assets (located in /public/brand/)
   */
  assets: {
    logoHorizontal: '/brand/framvix-logo-horizontal-dark.svg',
    logoHorizontalOnDark: '/brand/framvix-logo-horizontal.png',
    markDark: '/brand/framvix-mark-dark.jpg',
    markLight: '/brand/framvix-mark-light.jpg',
  },

  /**
   * Contact & Booking Configuration
   * ---------------------------------
   * Replace the null / placeholder values below before going live:
   * - whatsappNumber: International digits without '+' (e.g., '919876543210')
   * - email: Studio booking email (e.g., 'bookings@framvix.in')
   * - phoneDisplay: Formatted phone string for display (e.g., '+91 98765 43210')
   * - formEndpoint: Optional Formspree / Web3Forms / serverless webhook URL
   */
  contact: {
    whatsappNumber: '' as string,
    email: '' as string,
    phoneDisplay: '' as string,
    studioCity: 'Patna, Bihar, India',
    availability: 'Available across India for weddings & destination celebrations',
    formEndpoint: '' as string,
  },

  services: [
    'Wedding Photography',
    'Wedding Cinematography',
    'Pre-Wedding Photography',
    'Pre-Wedding Films',
    'Engagement Photography',
    'Mehndi Photography',
    'Wedding Events',
    'Celebrations and Special Events',
  ],

  navigation: [
    { label: 'Home', path: '/' },
    { label: 'Work', path: '/work' },
    { label: 'Stories', path: '/stories' },
    { label: 'Films', path: '/films' },
    { label: 'Reviews', path: '/reviews' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ],
} as const;

export function hasConfiguredWhatsApp(): boolean {
  return siteConfig.contact.whatsappNumber.trim().length >= 8;
}

export function hasConfiguredEmail(): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(siteConfig.contact.email.trim());
}

export function buildWhatsAppLink(prefilledText: string): string | null {
  if (!hasConfiguredWhatsApp()) return null;
  const digits = siteConfig.contact.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(prefilledText)}`;
}
