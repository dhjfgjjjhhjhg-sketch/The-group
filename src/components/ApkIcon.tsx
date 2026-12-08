interface ApkIconProps {
  className?: string;
}

export function ApkIcon({ className = 'w-7 h-6' }: ApkIconProps) {
  return (
    <svg
      viewBox="0 0 32 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <text
        x="16"
        y="12.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontFamily="Rubik, Heebo, system-ui, sans-serif"
        fontWeight="700"
        fontSize="11"
        letterSpacing="1.1"
        transform="translate(16, 12.5) scale(1.08, 1) translate(-16, -12.5)"
      >
        APK
      </text>
    </svg>
  );
}
