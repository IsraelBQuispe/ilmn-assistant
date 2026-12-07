interface IlmnLogoProps {
  className?: string;
}

/**
 * Logotipo geométrico hexagonal-orbital futurista de ILMN ASSISTANT (sin triángulos).
 */
export function IlmnLogo({ className = 'h-16 w-16' }: IlmnLogoProps) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ilmn-hex-grad" x1="8" y1="8" x2="88" y2="88" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00F0FF" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#FF007F" />
        </linearGradient>
        <linearGradient id="ilmn-orbit-grad" x1="12" y1="80" x2="84" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#D946EF" />
          <stop offset="100%" stopColor="#00F0FF" />
        </linearGradient>
      </defs>

      {/* Marco hexagonal exterior */}
      <polygon
        points="48,6 84,27 84,69 48,90 12,69 12,27"
        stroke="url(#ilmn-hex-grad)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Hexágono interno rotado suavemente */}
      <polygon
        points="48,18 74,33 74,63 48,78 22,63 22,33"
        stroke="currentColor"
        strokeOpacity="0.25"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Órbitas elípticas simétricas */}
      <ellipse
        cx="48"
        cy="48"
        rx="28"
        ry="11"
        transform="rotate(30 48 48)"
        stroke="url(#ilmn-orbit-grad)"
        strokeWidth="1.6"
      />
      <ellipse
        cx="48"
        cy="48"
        rx="28"
        ry="11"
        transform="rotate(-30 48 48)"
        stroke="url(#ilmn-hex-grad)"
        strokeWidth="1.6"
      />

      {/* Núcleo circular central */}
      <circle
        cx="48"
        cy="48"
        r="7.5"
        fill="currentColor"
        stroke="url(#ilmn-hex-grad)"
        strokeWidth="2"
      />

      {/* Nodos orbitales */}
      <circle cx="48" cy="6" r="2.6" fill="#00F0FF" />
      <circle cx="84" cy="69" r="2.6" fill="#FF007F" />
      <circle cx="12" cy="69" r="2.6" fill="#3B82F6" />
    </svg>
  );
}
