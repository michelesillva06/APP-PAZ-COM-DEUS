import React from 'react';

export const DoveEmblem: React.FC<{
  className?: string;
  color?: string;
  branchColor?: string;
}> = ({ className = 'w-10 h-10', color = '#FAF8F4', branchColor = '#C59B52' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Dove silhouette */}
    <path
      d="M44.5 16.5C39.2 16.5 34.8 19.6 32.8 24.1C28.4 17.8 20.5 13.6 12.2 14.8C16.2 19.4 18.6 24.4 19.1 29.2C14.7 28.4 10.6 29.7 7.5 32.5C13.6 34.4 19.3 36.1 24.8 35.2C22.4 39.2 18.5 42.4 13.2 44.3C21.8 46.8 31.6 43.9 37.8 36.8C41.8 32.2 43.7 27.6 44.6 23.6C46.5 23.1 48.6 21.8 50.2 20.1C48.4 18.5 46.7 16.5 44.5 16.5Z"
      fill={color}
    />
    {/* Olive branch */}
    <path
      d="M47 21.5C50.5 22.8 53.8 25.4 56 28.5M50.5 23.5C51.6 21.6 53.2 20.4 55 20M53.2 25.8C55 24.9 56.8 24.8 58.2 25.5"
      stroke={branchColor}
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

export const DiscreteCrossIcon: React.FC<{
  className?: string;
  strokeWidth?: number;
}> = ({ className = 'w-4 h-4', strokeWidth = 1.8 }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 3v18" />
    <path d="M7 9h10" />
  </svg>
);

export const PrayingHandsIcon: React.FC<{ className?: string; strokeWidth?: number }> = ({
  className = 'w-6 h-6',
  strokeWidth = 1.75,
}) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 3v9" />
    <path d="M12 12c-1.5-2.5-3.2-5.5-3.5-7.5-.2-1.2.8-2 1.8-1.3.9.6 1.7 2.2 1.7 3.8" />
    <path d="M12 12c1.5-2.5 3.2-5.5 3.5-7.5.2-1.2-.8-2-1.8-1.3-.9.6-1.7 2.2-1.7 3.8" />
    <path d="M8.5 11.5L5.8 15.8c-.6 1-.2 2.2.8 2.7L9.5 20l2.5-2" />
    <path d="M15.5 11.5l2.7 4.3c.6 1 .2 2.2-.8 2.7L14.5 20 12 18" />
    <path d="M12 18v3" />
  </svg>
);
