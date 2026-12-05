interface BrandMarkProps {
  size?: number
}

function BrandMark({ size = 22 }: BrandMarkProps) {
  return (
    <svg
      className="brand-glyph"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="4.2" y="5" width="3.1" height="14" rx="0.9" fill="currentColor" />
      <path
        d="M11.2 5h3.2a7 7 0 0 1 0 14h-3.2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M12.8 12.2l1.7 1.7 3.4-3.6"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default BrandMark
