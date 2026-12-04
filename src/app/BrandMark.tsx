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
      <rect
        x="3.25"
        y="3.25"
        width="17.5"
        height="17.5"
        rx="1.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M7 8h10M7 11.5h7M7 15h9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="square"
      />
      <rect x="16" y="13.5" width="3" height="3" fill="var(--accent)" />
    </svg>
  )
}

export default BrandMark
