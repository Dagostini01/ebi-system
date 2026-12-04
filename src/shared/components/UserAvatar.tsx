import { roleAvatarClass } from '@/domain/ebi/auth/roleGuide';
import type { SessionRole } from '@/domain/ebi/services/ebi';

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '');
  return letters.join('') || '?';
}

const SIZES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-16 w-16 text-xl'
} as const;

export function UserAvatar({ name, role, size = 'md' }: { name: string; role: SessionRole; size?: keyof typeof SIZES }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-black shadow-sm ${SIZES[size]} ${roleAvatarClass(role)}`}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}
