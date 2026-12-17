import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EditorialImage } from './EditorialImage';
import type { AspectPreset, WeddingStory } from '@/types/content';

interface StoryCardProps {
  story: WeddingStory;
  aspect?: AspectPreset;
  className?: string;
}

export function StoryCard({ story, aspect = 'landscape', className = '' }: StoryCardProps) {
  const totalPhotos = story.chapters.reduce((sum, chapter) => sum + chapter.images.length, 0);

  return (
    <article className={`group flex h-full flex-col overflow-hidden rounded-[4px] border border-white/[0.09] bg-[#141416] transition-all duration-500 hover:-translate-y-1 hover:border-[#ff6347]/45 ${className}`}>
      <Link to={`/stories/${story.slug}`} className="block overflow-hidden">
        <div className="relative overflow-hidden">
          <EditorialImage src={story.coverImage} alt={story.coverAlt} aspect={aspect} imgClassName="transition-transform duration-700 group-hover:scale-[1.045]" />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
          <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/35 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
            {story.category}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/40">
            <span>{story.location}</span>
            {totalPhotos > 0 && <><span className="h-1 w-1 rounded-full bg-[#ff6347]" /><span>{totalPhotos} photographs</span></>}
          </div>
          <Link to={`/stories/${story.slug}`} className="mt-3 block">
            <h3 className="font-serif text-2xl font-light leading-tight text-white transition-colors group-hover:text-[#ff8b73] sm:text-3xl">{story.title}</h3>
          </Link>
          <p className="mt-3 text-sm leading-6 text-white/50">{story.intro}</p>
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4">
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/35">{story.chapters.length} {story.chapters.length === 1 ? 'chapter' : 'chapters'}</span>
          <Link to={`/stories/${story.slug}`} className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-[#ff8b73]">
            Explore story <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
