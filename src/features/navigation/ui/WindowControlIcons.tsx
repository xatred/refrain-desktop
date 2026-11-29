export function MinimizeIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      className="pointer-events-none"
    >
      <rect x="2" y="5" width="8" height="2" rx="0.5" fill="currentColor" />
    </svg>
  );
}

export function MaximizeIcon({ isMaximized }: { isMaximized?: boolean }) {
  if (isMaximized) {
    return (
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        className="pointer-events-none"
      >
        <rect
          x="1.5"
          y="3.5"
          width="6.5"
          height="6.5"
          stroke="currentColor"
          strokeWidth="1.8"
        />
        <path
          d="M4 1.5H9.5C10.05 1.5 10.5 1.95 10.5 2.5V8"
          stroke="currentColor"
          strokeWidth="1.8"
        />
      </svg>
    );
  }

  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      className="pointer-events-none"
    >
      <rect
        x="2"
        y="2"
        width="8"
        height="8"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      className="pointer-events-none"
    >
      <path
        d="M2.5 2.5L9.5 9.5M9.5 2.5L2.5 9.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SearchIcon({
  size = 18,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={
        className ? `pointer-events-none ${className}` : "pointer-events-none"
      }
    >
      <circle cx="10.5" cy="10.5" r="6.5" />
      <line x1="15.5" y1="15.5" x2="20.5" y2="20.5" />
    </svg>
  );
}
