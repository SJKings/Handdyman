import { ICONS, type ServiceId } from '@handdyman/shared';

export function ServiceIcon({ id, color, size = 28 }: { id: string; color: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[id as ServiceId] || ''} />
    </svg>
  );
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M20 18v28 M44 18v28 M20 32h24" fill="none" stroke="#0B3B2C" strokeWidth={7} strokeLinecap="round" />
      <circle cx="48" cy="16" r="5" fill="#fff" />
    </svg>
  );
}

export function Check({ color = '#fff', size = 15 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function PlayMark() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 3.2v17.6c0 .5.5.8.9.6L20 12.6c.5-.3.5-.9 0-1.2L4.9 2.6c-.4-.2-.9.1-.9.6z" fill="#2ED18A" />
    </svg>
  );
}
