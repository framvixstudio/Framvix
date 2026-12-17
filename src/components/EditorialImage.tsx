import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import type { AspectPreset } from '@/types/content';

interface EditorialImageProps {
  src: string;
  alt: string;
  aspect?: AspectPreset;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  sizes?: string;
}

const aspectClasses: Record<AspectPreset, string> = {
  landscape: 'aspect-[4/3]',
  portrait: 'aspect-[3/4]',
  wide: 'aspect-[16/9]',
  square: 'aspect-square',
};

export function EditorialImage({
  src,
  alt,
  aspect,
  className = '',
  imgClassName = '',
  priority = false,
  sizes = '(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw',
}: EditorialImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  return (
    <div
      className={`relative overflow-hidden bg-charcoal ${
        aspect ? aspectClasses[aspect] : ''
      } ${className}`}
    >
      {!loaded && !errored && (
        <div
          aria-hidden="true"
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#1a1a1c] via-[#141416] to-[#0b0b0c]"
        />
      )}

      {errored ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full min-h-[200px] w-full flex-col items-center justify-center gap-3 border border-white/10 bg-[#141416] px-6 text-center text-muted"
        >
          <ImageOff className="h-5 w-5 text-copper/70" strokeWidth={1.5} />
          <span className="text-xs uppercase tracking-editorial">Frame Unavailable</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          sizes={sizes}
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`h-full w-full object-cover transition-all duration-700 ease-cinematic ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}
    </div>
  );
}
