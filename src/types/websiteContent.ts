import type { FilmCategory, PortfolioCategory } from '@/types/content';

export const PUBLIC_WEBSITE_CONTENT_KEY = 'public_website_content';
export const PRIVATE_WEBSITE_CONTENT_KEY = 'studio_website_content';
export const PUBLIC_WEBSITE_MEDIA_BUCKET = 'framvix-public-site';

export type PublicFrameCategory = Exclude<PortfolioCategory, 'All'>;
export type PublicFilmCategory = Exclude<FilmCategory, 'All'>;

export interface PublicPortfolioItem {
  id: string;
  title: string;
  caption: string;
  category: PublicFrameCategory;
  alt: string;
  imageUrl: string;
  imagePath: string;
  location: string;
  featured: boolean;
  published: boolean;
  sortOrder: number;
}

export interface PublicStoryItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: PublicFrameCategory;
  location: string;
  coverUrl: string;
  coverPath: string;
  coverAlt: string;
  intro: string;
  closingNote: string;
  published: boolean;
}

export interface PublicFilmItem {
  id: string;
  title: string;
  category: PublicFilmCategory;
  location: string;
  duration: string;
  description: string;
  posterUrl: string;
  posterPath: string;
  posterAlt: string;
  videoUrl: string;
  videoPath: string;
  sourceType: 'mp4' | 'youtube' | 'vimeo';
  featured: boolean;
  published: boolean;
}

export interface PublicWebsiteContent {
  frames: PublicPortfolioItem[];
  stories: PublicStoryItem[];
  films: PublicFilmItem[];
}

export const EMPTY_PUBLIC_WEBSITE_CONTENT: PublicWebsiteContent = {
  frames: [],
  stories: [],
  films: [],
};

const FRAME_CATEGORIES: PublicFrameCategory[] = [
  'Weddings', 'Pre-Weddings', 'Engagements', 'Mehndi', 'Events', 'Celebrations',
];
const FILM_CATEGORIES: PublicFilmCategory[] = [
  'Wedding Films', 'Pre-Wedding Films', 'Highlights', 'Event Films',
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function bool(value: unknown, fallback = false): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function list(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

function frameCategory(value: unknown): PublicFrameCategory {
  return FRAME_CATEGORIES.includes(value as PublicFrameCategory)
    ? value as PublicFrameCategory
    : 'Weddings';
}

function filmCategory(value: unknown): PublicFilmCategory {
  return FILM_CATEGORIES.includes(value as PublicFilmCategory)
    ? value as PublicFilmCategory
    : 'Wedding Films';
}

export function normalizePublicWebsiteContent(value: unknown): PublicWebsiteContent {
  if (!isRecord(value)) return EMPTY_PUBLIC_WEBSITE_CONTENT;

  const frames = list(value.frames).filter(isRecord).map((item, index): PublicPortfolioItem => ({
    id: text(item.id, `frame-${index}`),
    title: text(item.title, 'FRAMVIX photograph'),
    caption: text(item.caption),
    category: frameCategory(item.category),
    alt: text(item.alt, text(item.title, 'FRAMVIX photograph')),
    imageUrl: text(item.imageUrl),
    imagePath: text(item.imagePath),
    location: text(item.location),
    featured: bool(item.featured),
    published: bool(item.published),
    sortOrder: typeof item.sortOrder === 'number' ? item.sortOrder : index,
  })).filter((item) => item.imageUrl.length > 0);

  const stories = list(value.stories).filter(isRecord).map((item, index): PublicStoryItem => ({
    id: text(item.id, `story-${index}`),
    slug: text(item.slug),
    title: text(item.title, 'Wedding story'),
    subtitle: text(item.subtitle),
    category: frameCategory(item.category),
    location: text(item.location),
    coverUrl: text(item.coverUrl),
    coverPath: text(item.coverPath),
    coverAlt: text(item.coverAlt, text(item.title, 'FRAMVIX wedding story')),
    intro: text(item.intro),
    closingNote: text(item.closingNote),
    published: bool(item.published),
  })).filter((item) => item.slug.length >= 3 && item.coverUrl.length > 0);

  const films = list(value.films).filter(isRecord).map((item, index): PublicFilmItem => ({
    id: text(item.id, `film-${index}`),
    title: text(item.title, 'FRAMVIX film'),
    category: filmCategory(item.category),
    location: text(item.location),
    duration: text(item.duration),
    description: text(item.description),
    posterUrl: text(item.posterUrl),
    posterPath: text(item.posterPath),
    posterAlt: text(item.posterAlt, text(item.title, 'FRAMVIX film poster')),
    videoUrl: text(item.videoUrl),
    videoPath: text(item.videoPath),
    sourceType: item.sourceType === 'youtube' || item.sourceType === 'vimeo' ? item.sourceType : 'mp4',
    featured: bool(item.featured),
    published: bool(item.published),
  })).filter((item) => item.posterUrl.length > 0 && item.videoUrl.length > 0);

  return { frames, stories, films };
}
