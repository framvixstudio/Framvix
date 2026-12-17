export interface StoryScene {
  id: number;
  title: string;
  detail: string;
  image: string;
  chapter: number;
  chapterLabel: string;
  headline: string;
  alt: string;
}

/**
 * Real FRAMVIX repository preview assets.
 * These are development visual studies, not commissioned client portfolio claims.
 * Replace each source with an approved, nested master photograph for a true seamless loop.
 */
export const storyScenes: StoryScene[] = [
  { id: 1, title: 'The Venue', detail: 'Before the first guest arrives', image: '/media/placeholders/hero-wedding.jpg', chapter: 0, chapterLabel: '01 / THE GATHERING', headline: 'It begins\\nwith a feeling.', alt: 'Wedding venue visual study' },
  { id: 2, title: 'The Mandap', detail: 'A place for the promises', image: '/media/placeholders/wedding-mandap.jpg', chapter: 0, chapterLabel: '01 / THE GATHERING', headline: 'It begins\\nwith a feeling.', alt: 'Wedding mandap visual study' },
  { id: 3, title: 'The Details', detail: 'Little things, remembered forever', image: '/media/placeholders/mehndi-artistry.jpg', chapter: 0, chapterLabel: '01 / THE GATHERING', headline: 'It begins\\nwith a feeling.', alt: 'Mehndi detail visual study' },
  { id: 4, title: 'The Bride', detail: 'A quiet moment before it all', image: '/media/placeholders/bridal-portrait.jpg', chapter: 1, chapterLabel: '02 / THE VOWS', headline: 'Every moment\\nmeans forever.', alt: 'Bridal portrait visual study' },
  { id: 5, title: 'The Groom', detail: 'A moment of his own', image: '/media/placeholders/groom-editorial.jpg', chapter: 1, chapterLabel: '02 / THE VOWS', headline: 'Every moment\\nmeans forever.', alt: 'Groom portrait visual study' },
  { id: 6, title: 'The Promise', detail: 'A beginning held in two hands', image: '/media/placeholders/engagement-hands.jpg', chapter: 1, chapterLabel: '02 / THE VOWS', headline: 'Every moment\\nmeans forever.', alt: 'Engagement rings visual study' },
  { id: 7, title: 'The Varmala', detail: 'The moment becomes a memory', image: '/media/placeholders/wedding-varmala.jpg', chapter: 1, chapterLabel: '02 / THE VOWS', headline: 'Every moment\\nmeans forever.', alt: 'Wedding varmala visual study' },
  { id: 8, title: 'Together', detail: 'The world falls quietly away', image: '/media/placeholders/couple-embrace.jpg', chapter: 2, chapterLabel: '03 / THE CELEBRATION', headline: 'A night\\nto remember.', alt: 'Couple embracing visual study' },
  { id: 9, title: 'The Celebration', detail: 'Colour, rhythm and unfiltered joy', image: '/media/placeholders/celebration-sangeet.jpg', chapter: 2, chapterLabel: '03 / THE CELEBRATION', headline: 'A night\\nto remember.', alt: 'Wedding celebration visual study' },
  { id: 10, title: 'The Afterglow', detail: 'A little more time, together', image: '/media/placeholders/prewedding-river.jpg', chapter: 3, chapterLabel: '04 / THE AFTERGLOW', headline: 'Stories worth\\nreliving.', alt: 'Couple at the river visual study' },
  { id: 11, title: 'Behind the Frame', detail: 'The craft behind every story', image: '/media/placeholders/studio-bts.jpg', chapter: 3, chapterLabel: '04 / THE AFTERGLOW', headline: 'Stories worth\\nreliving.', alt: 'Studio behind the scenes visual study' },
];

export const storyChapters = [
  { label: '01 / THE GATHERING', headline: 'It begins\nwith a feeling.' },
  { label: '02 / THE VOWS', headline: 'Every moment\nmeans forever.' },
  { label: '03 / THE CELEBRATION', headline: 'A night\nto remember.' },
  { label: '04 / THE AFTERGLOW', headline: 'Stories worth\nreliving.' },
];
