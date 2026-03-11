export function EntelLogo({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <text
        x="0"
        y="24"
        fontFamily="Arial, Helvetica, sans-serif"
        fontWeight="800"
        fontSize="28"
        fill="currentColor"
        letterSpacing="-0.5"
      >
        entel
      </text>
    </svg>
  )
}

export function AtlasLogo({ className = '' }: { className?: string }) {
  return (
    <img
      src="https://www.atlasdigital.cl/images/logo-Atlas-blanco.png"
      alt="Atlas Digital"
      className={className}
    />
  )
}
