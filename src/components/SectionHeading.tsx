import { Reveal } from './Reveal';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  className = '',
}: SectionHeadingProps) {
  const alignment = align === 'center' ? 'mx-auto items-center text-center' : 'items-start text-left';

  return (
    <Reveal className={`flex max-w-3xl flex-col ${alignment} ${className}`}>
      {eyebrow && <span className="fvx-kicker">{eyebrow}</span>}
      <h2 className="fvx-section-title mt-4">
        {title}
      </h2>
      {subtitle && (
        <p className="fvx-section-subtitle mt-5 max-w-2xl">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
