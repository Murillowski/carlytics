export default function FuelGaugeIcon({ size = 20, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Tank body */}
      <rect x="3" y="6" width="13" height="14" rx="2" />
      {/* Fuel cap nozzle */}
      <path d="M16 10h2a1 1 0 0 1 1 1v2a1 1 0 0 0 1 1h0a1 1 0 0 0 1-1V9l-2-2" />
      {/* Fuel level indicator */}
      <rect x="5.5" y="13" width="8" height="4.5" rx="1" fill={color} stroke="none" opacity="0.9" />
      {/* Top line */}
      <line x1="7" y1="6" x2="7" y2="3" />
      <line x1="12" y1="6" x2="12" y2="3" />
      <line x1="7" y1="3" x2="12" y2="3" />
    </svg>
  )
}
