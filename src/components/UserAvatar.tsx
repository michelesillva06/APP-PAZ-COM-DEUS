import React from 'react';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  sizeClass?: string;
  textClass?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  name,
  avatarUrl,
  sizeClass = 'w-10 h-10',
  textClass = 'text-sm',
}) => {
  const initial = (name.trim().charAt(0) || 'P').toUpperCase();

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        className={`${sizeClass} rounded-full object-cover shrink-0`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${sizeClass} rounded-full bg-[#22402C] text-[#FAF8F4] font-serif font-semibold flex items-center justify-center shrink-0 select-none ${textClass}`}
    >
      {initial}
    </div>
  );
};
