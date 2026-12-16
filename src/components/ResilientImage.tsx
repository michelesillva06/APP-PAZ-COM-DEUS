import React, { useState } from 'react';
import { DoveEmblem } from './BrandIcons';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackGradientClass?: string;
}

export const ResilientImage: React.FC<ResilientImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackGradientClass = 'from-[#22402C] via-[#2C4E37] to-[#7A5B2A]',
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        aria-label={alt}
        className={`w-full h-full bg-gradient-to-br ${fallbackGradientClass} flex items-center justify-center`}
      >
        <DoveEmblem className="w-12 h-12 opacity-25" color="#FAF8F4" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
