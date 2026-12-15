/**
 * Crisp inline SVG weather & alert icons for Smart TVs.
 * Mapped from official BMKG weather_code (0-97), zero external image fetches.
 */
export function WeatherIcon({
  code,
  size = 44,
}: {
  code: number;
  size?: number;
}) {
  // 95-97: Hujan Petir (Thunderstorm)
  if (code >= 95) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M14 29H35C38.866 29 42 25.866 42 22C42 18.4 39.27 15.44 35.77 15.05C34.55 10.42 30.33 7 25.3 7C19.34 7 14.5 11.84 14.5 17.8C14.5 18.14 14.52 18.48 14.55 18.81C11.4 19.34 9 22.08 9 25.38C9 27.43 11.24 29 14 29Z"
          fill="#d9c6be"
        />
        <path d="M25 27L19 37H25L22 45L32 34H26L29 27H25Z" fill="#f6b26b" />
      </svg>
    );
  }

  // 60-85: Hujan Ringan / Sedang / Lebat / Lokal (Rain)
  if (code >= 60) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M14 28H35C38.866 28 42 24.866 42 21C42 17.4 39.27 14.44 35.77 14.05C34.55 9.42 30.33 6 25.3 6C19.34 6 14.5 10.84 14.5 16.8C14.5 17.14 14.52 17.48 14.55 17.81C11.4 18.34 9 21.08 9 24.38C9 26.43 11.24 28 14 28Z"
          fill="#e7d6ce"
        />
        <line x1="17" y1="32" x2="14" y2="40" stroke="#8fd3fe" strokeWidth="3" strokeLinecap="round" />
        <line x1="25" y1="32" x2="22" y2="42" stroke="#8fd3fe" strokeWidth="3" strokeLinecap="round" />
        <line x1="33" y1="32" x2="30" y2="40" stroke="#8fd3fe" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  // 5-45: Kabut / Asap / Udara Kabur (Mist / Fog)
  if (code >= 5) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <line x1="8" y1="18" x2="40" y2="18" stroke="#e2cfc5" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="12" y1="25" x2="36" y2="25" stroke="#ceb4a6" strokeWidth="3.2" strokeLinecap="round" />
        <line x1="8" y1="32" x2="38" y2="32" stroke="#e2cfc5" strokeWidth="3.2" strokeLinecap="round" />
      </svg>
    );
  }

  // 3-4: Berawan / Berawan Tebal (Cloudy)
  if (code >= 3) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path
          d="M14 34H35C39.418 34 43 30.418 43 26C43 21.9 39.9 18.52 35.92 18.06C34.56 12.84 29.82 9 24.18 9C17.46 9 12 14.46 12 21.18C12 21.58 12.02 21.97 12.06 22.36C8.58 23.02 6 26.08 6 29.75C6 32.1 9.58 34 14 34Z"
          fill="#eedfd6"
        />
      </svg>
    );
  }

  // 1-2: Cerah Berawan (Partly Cloudy)
  if (code >= 1) {
    return (
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <circle cx="19" cy="18" r="8" fill="#f6b26b" />
        <path
          d="M18 36H36C39.866 36 43 32.866 43 29C43 25.4 40.27 22.44 36.77 22.05C35.55 17.42 31.33 14 26.3 14C20.34 14 15.5 18.84 15.5 24.8C15.5 25.14 15.52 25.48 15.55 25.81C12.4 26.34 10 29.08 10 32.38C10 34.43 13.24 36 18 36Z"
          fill="#f7ebe2"
        />
      </svg>
    );
  }

  // 0: Cerah (Clear)
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="10" fill="#f6b26b" />
      <g stroke="#fce1b8" strokeWidth="3" strokeLinecap="round">
        <line x1="24" y1="5" x2="24" y2="10" />
        <line x1="24" y1="38" x2="24" y2="43" />
        <line x1="5" y1="24" x2="10" y2="24" />
        <line x1="38" y1="24" x2="43" y2="24" />
        <line x1="10.6" y1="10.6" x2="14.1" y2="14.1" />
        <line x1="33.9" y1="33.9" x2="37.4" y2="37.4" />
        <line x1="37.4" y1="10.6" x2="33.9" y2="14.1" />
        <line x1="14.1" y1="33.9" x2="10.6" y2="37.4" />
      </g>
    </svg>
  );
}

export function AlertIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3L22 20H2L12 3Z"
        fill="#f59e0b"
        stroke="#fef3c7"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <line x1="12" y1="9" x2="12" y2="14" stroke="#24130d" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="12" cy="17.2" r="1.2" fill="#24130d" />
    </svg>
  );
}
