interface ApkIconProps {
  className?: string;
}

export function ApkIcon({ className = 'w-7 h-6' }: ApkIconProps) {
  return (
    <svg
      viewBox="0 0 32 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {/* A */}
      <path d="M4.5 17.5L7.5 6.5L10.5 17.5" />
      <path d="M5.6 14H9.4" />
      {/* P */}
      <path d="M13.5 17.5V6.5H16.8A2.7 2.7 0 0 1 16.8 11.9H13.5" />
      {/* K */}
      <path d="M22 6.5V17.5" />
      <path d="M27.5 6.5L22 12" />
      <path d="M23.8 10.2L27.5 17.5" />
    </svg>
  );
}
