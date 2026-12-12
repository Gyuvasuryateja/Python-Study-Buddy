import { useState } from 'react';

interface UserAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserAvatar({ name, avatarUrl, size = 'sm' }: UserAvatarProps) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'lg' ? 'h-9 w-9 text-xs' : size === 'md' ? 'h-7 w-7 text-[11px]' : 'h-6 w-6 text-[10px]';

  if (avatarUrl && !failed) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} rounded-md object-cover border border-slate-200 shrink-0 bg-slate-100`}
      />
    );
  }

  return (
    <span
      aria-label={name}
      className={`${dims} inline-flex items-center justify-center rounded-md bg-slate-200 text-slate-700 font-semibold shrink-0 select-none`}
    >
      {getInitials(name)}
    </span>
  );
}
