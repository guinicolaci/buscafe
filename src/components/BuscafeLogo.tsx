export function BuscafeLogo({ className = "size-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="16" fill="#231610" />
      {/* Vapor suave acima da xícara */}
      <path
        d="M23 19.5C23 16.8 25.5 15.8 25.5 13"
        stroke="#C87D3B"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M31 19.5C31 16.8 33.5 15.8 33.5 13"
        stroke="#C87D3B"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {/* Xícara de café */}
      <path
        d="M16 25H40V37C40 43.6274 34.6274 49 28 49C21.3726 49 16 43.6274 16 37V25Z"
        fill="#F7F3EC"
      />
      {/* Alça da xícara */}
      <path
        d="M40 28.5H44.5C47.5376 28.5 50 30.9624 50 34C50 37.0376 47.5376 39.5 44.5 39.5H40"
        stroke="#C87D3B"
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      {/* Ponto de localização / lupa */}
      <circle cx="48.5" cy="48.5" r="5.5" fill="#C87D3B" />
      <circle cx="48.5" cy="48.5" r="2.2" fill="#231610" />
    </svg>
  );
}
