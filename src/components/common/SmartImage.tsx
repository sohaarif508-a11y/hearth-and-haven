import React, { useEffect, useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
}

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
      <rect width="800" height="800" fill="#F3EFE9"/>
      <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#57534E" font-family="sans-serif" font-size="24">Hearth &amp; Haven</text>
    </svg>`
  );

export const SmartImage: React.FC<SmartImageProps> = ({ src, alt, className = '' }) => {
  const [imgSrc, setImgSrc] = useState(src || FALLBACK_SVG);

  useEffect(() => {
    setImgSrc(src || FALLBACK_SVG);
  }, [src]);

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      onError={() => setImgSrc(FALLBACK_SVG)}
      className={className}
    />
  );
};
