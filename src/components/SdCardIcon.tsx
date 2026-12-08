interface SdCardIconProps {
  className?: string;
}

export function SdCardIcon({ className = 'w-5 h-5' }: SdCardIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
      <path d="M9 6v3" />
      <path d="M12 6v3" />
      <path d="M15 7v2" />
    </svg>
  );
}
