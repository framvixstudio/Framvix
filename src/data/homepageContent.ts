import type { PortfolioCategory } from '@/types/content';

export interface HomepageFeaturedPhoto {
  id: string;
  imageUrl: string;
  alt: string;
  caption: string;
}

export interface HomepageCelebrationCard {
  id: string;
  label: string;
  description: string;
  category: Exclude<PortfolioCategory, 'All'>;
  imageUrl: string;
}

export interface HomepageTeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  imageUrl: string;
  sortOrder: number;
}

export interface HomepageContent {
  heroMainImage: string;
  heroSecondaryImage: string;
  featuredPhotos: HomepageFeaturedPhoto[];
  celebrationCards: HomepageCelebrationCard[];
  teamMembers: HomepageTeamMember[];
}

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  heroMainImage: '/media/placeholders/hero-wedding.jpg',
  heroSecondaryImage: '/media/placeholders/mehndi-artistry.jpg',
  featuredPhotos: [],
  celebrationCards: [
    {
      id: 'weddings',
      label: 'Weddings',
      description: 'The rituals, the people, the moments in between.',
      category: 'Weddings',
      imageUrl: '/media/placeholders/hero-wedding.jpg',
    },
    {
      id: 'pre-weddings',
      label: 'Pre-weddings',
      description: 'A little time together before the forever.',
      category: 'Pre-Weddings',
      imageUrl: '/media/placeholders/couple-embrace.jpg',
    },
    {
      id: 'engagements',
      label: 'Engagements',
      description: 'The beginning of a beautiful new chapter.',
      category: 'Engagements',
      imageUrl: '/media/placeholders/bridal-portrait.jpg',
    },
    {
      id: 'mehndi',
      label: 'Mehndi & celebrations',
      description: 'Colour, rhythm, details and unfiltered joy.',
      category: 'Mehndi',
      imageUrl: '/media/placeholders/mehndi-artistry.jpg',
    },
    {
      id: 'events',
      label: 'Events',
      description: 'The gatherings that become family stories.',
      category: 'Events',
      imageUrl: '/media/placeholders/wedding-mandap.jpg',
    },
  ],
  teamMembers: [
    {
      id: 'founder-kaushal-prazapati',
      name: 'Kaushal Prajapati',
      role: 'Founder & Cinematographer',
      bio: 'Leading the creative direction and visual storytelling behind FRAMVIX.',
      imageUrl: '',
      sortOrder: 0,
    },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

export function normalizeHomepageContent(value: unknown): HomepageContent {
  if (!isRecord(value)) return DEFAULT_HOMEPAGE_CONTENT;

  const featuredPhotos = Array.isArray(value.featuredPhotos)
    ? value.featuredPhotos.filter(isRecord).map((photo, index) => ({
        id: stringValue(photo.id, 'featured-' + index),
        imageUrl: stringValue(photo.imageUrl, ''),
        alt: stringValue(photo.alt, 'FRAMVIX celebration photograph'),
        caption: stringValue(photo.caption, ''),
      })).filter((photo) => photo.imageUrl.length > 0)
    : DEFAULT_HOMEPAGE_CONTENT.featuredPhotos;

  const celebrationCards = Array.isArray(value.celebrationCards)
    ? value.celebrationCards.filter(isRecord).map((card, index) => ({
        id: stringValue(card.id, 'celebration-' + index),
        label: stringValue(card.label, 'Celebration'),
        description: stringValue(card.description, ''),
        category: stringValue(card.category, 'Weddings') as Exclude<PortfolioCategory, 'All'>,
        imageUrl: stringValue(card.imageUrl, ''),
      }))
    : DEFAULT_HOMEPAGE_CONTENT.celebrationCards;

  const teamMembers = Array.isArray(value.teamMembers)
    ? value.teamMembers.filter(isRecord).map((member, index) => ({
        id: stringValue(member.id, 'team-' + index),
        name: stringValue(member.name, ''),
        role: stringValue(member.role, ''),
        bio: stringValue(member.bio, ''),
        imageUrl: stringValue(member.imageUrl, ''),
        sortOrder: typeof member.sortOrder === 'number' ? member.sortOrder : index,
      })).filter((member) => member.name.trim().length > 0)
    : DEFAULT_HOMEPAGE_CONTENT.teamMembers;

  return {
    heroMainImage: stringValue(value.heroMainImage, DEFAULT_HOMEPAGE_CONTENT.heroMainImage),
    heroSecondaryImage: stringValue(value.heroSecondaryImage, DEFAULT_HOMEPAGE_CONTENT.heroSecondaryImage),
    featuredPhotos,
    celebrationCards,
    teamMembers,
  };
}
