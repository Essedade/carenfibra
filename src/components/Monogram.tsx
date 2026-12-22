type MonogramProps = {
  size?: number
  className?: string
}

export function Monogram({ size = 40, className }: MonogramProps) {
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
        fill="#F7F8FA"
        fillRule="evenodd"
        d="M11.5 16.5h9.2c6.4 0 10.4 3.7 10.4 10.3S27.1 37.1 20.7 37.1H11.5V16.5Zm4.3 4.2v12.2h4.5c3.5 0 5.6-2.3 5.6-6.1s-2.1-6.1-5.6-6.1h-4.5Z"
      />
      <path
        fill="#C67D3B"
        fillRule="evenodd"
        d="M33.4 16.5h9.2c6.4 0 10.4 3.7 10.4 10.3S48.9 37.1 42.6 37.1h-9.2V16.5Zm4.3 4.2v12.2h4.5c3.5 0 5.6-2.3 5.6-6.1s-2.1-6.1-5.6-6.1h-4.5Z"
      />
      <path
        d="M14 46.5c6.4-5.6 12.8-5.6 18 0s11.6 5.6 18 0"
        stroke="#C67D3B"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
