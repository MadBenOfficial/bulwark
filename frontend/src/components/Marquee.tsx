'use client';

interface MarqueeProps {
  items: string[];
  className?: string;
  fast?: boolean;
}

export function Marquee({ items, className = '', fast = false }: MarqueeProps) {
  const sep = '\u00A0\u00A0/\u00A0\u00A0';
  const line = items.join(sep);
  return (
    <div className={`overflow-hidden ${className}`}>
      <div className={`marquee-track ${fast ? 'animate-marquee-fast' : 'animate-marquee'}`}>
        <span className="px-2">{line}</span>
        <span className="px-2">{sep}</span>
        <span className="px-2">{line}</span>
        <span className="px-2">{sep}</span>
      </div>
    </div>
  );
}
