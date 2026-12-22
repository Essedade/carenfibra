type MonogramProps = {
  size?: number
  className?: string
}

export function Monogram({ size = 36, className }: MonogramProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#0B1F3A" />
      <rect
        x="1.5"
        y="1.5"
        width="61"
        height="61"
        rx="14.5"
        stroke="#C67D3B"
        strokeWidth="1.5"
      />
      <path
        d="M12 42c7.2-8.4 14.4-8.4 20 0s12.8 8.4 20 0"
        stroke="#C67D3B"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16.5 22.5h11.2c5.6 0 9.1 2.9 9.1 7.8s-3.5 7.8-9.1 7.8H16.5V22.5Zm6.4 4.6v6.4h4.3c2.4 0 3.8-1.2 3.8-3.2s-1.4-3.2-3.8-3.2h-4.3Z"
        fill="#F7F8FA"
      />
      <path
        d="M38.4 22.5H51v4.4h-7.8v2.6H50v4.2h-6.8v4.4h-4.8V22.5Z"
        fill="#C67D3B"
      />
    </svg>
  )
}
