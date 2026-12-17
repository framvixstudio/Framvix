import { Link } from 'react-router-dom';
import { ArrowUpRight, Expand } from 'lucide-react';
import { EditorialImage } from './EditorialImage';
import type { MediaAsset } from '@/types/content';

interface ProjectCardProps {
  item: MediaAsset;
  onSelect?: (item: MediaAsset) => void;
  className?: string;
}

export function ProjectCard({ item, onSelect, className = '' }: ProjectCardProps) {
  const handleClick = () => onSelect?.(item);

  return (
    <article className={`group relative overflow-hidden rounded-[4px] border border-white/[0.09] bg-[#141416] shadow-none transition-all duration-500 hover:-translate-y-1 hover:border-[#ff6347]/45 ${className}`}>
      <button
        type="button"
        onClick={handleClick}
        className="block w-full text-left focus-visible:outline-none"
        aria-label={`View ${item.caption || item.alt}`}
      >
        <div className="relative overflow-hidden">
          <EditorialImage
            src={item.src}
            alt={item.alt}
            aspect={item.aspect}
            imgClassName="transition-transform duration-700 group-hover:scale-[1.045]"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/5 to-black/5 opacity-90 transition-opacity duration-500 group-hover:opacity-100" />
          <span className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:opacity-100">
            <Expand className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
            <span className="inline-flex rounded-[3px] border border-[#ff8b73]/35 bg-black/40 px-3 py-1 text-[9px] font-bold uppercase tracking-[0.2em] text-[#ff8b73] backdrop-blur-md">
              {item.category}
            </span>
            <h3 className="mt-3 max-w-xl font-serif text-2xl font-light leading-tight text-white sm:text-3xl">
              {item.caption || item.alt}
            </h3>
          </div>
        </div>
      </button>

      {item.storySlug && (
        <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-3.5 sm:px-7">
          <span className="truncate text-[10px] font-semibold uppercase tracking-[0.17em] text-white/35">
            {item.locationLabel || 'Featured story'}
          </span>
          <Link to={`/stories/${item.storySlug}`} className="inline-flex shrink-0 items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70 transition-colors hover:text-[#ff8b73]">
            Open story <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </article>
  );
}
