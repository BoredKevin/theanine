import type { ThemePreset } from "@/sdk/layout/presets";

/**
 * Pure static inline SVG vector scenes for each cozy theme.
 * Zero network requests, razor-sharp at 720p/1080p/4K, and 0% idle CPU on Smart TVs.
 */
export function VectorBackdrop({ themeId }: { themeId: ThemePreset["id"] }) {
  if (themeId === "matcha-dusk") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 z-0 h-full w-full"
      >
        <defs>
          <linearGradient id="m-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#101914" />
            <stop offset="55%" stopColor="#1d2f25" />
            <stop offset="100%" stopColor="#35523e" />
          </linearGradient>
          <linearGradient id="m-cup" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#384d3f" />
            <stop offset="100%" stopColor="#213026" />
          </linearGradient>
          <linearGradient id="m-tea" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#7eb06a" />
            <stop offset="100%" stopColor="#a7d494" />
          </linearGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#m-sky)" />
        {/* Soft ambient tea-house glow */}
        <circle cx="960" cy="490" r="360" fill="#8ab878" opacity="0.08" />
        {/* Warm wooden table surface */}
        <rect x="0" y="675" width="1920" height="405" fill="#15211a" />
        <rect x="0" y="675" width="1920" height="3" fill="#b8d8a8" opacity="0.12" />
        {/* Gentle rising steam ribbons */}
        <path
          d="M895 405 C870 340, 930 290, 900 220"
          fill="none"
          stroke="#d9f0ce"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.22"
        />
        <path
          d="M965 390 C940 320, 1005 265, 975 190"
          fill="none"
          stroke="#d9f0ce"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.28"
        />
        <path
          d="M1035 410 C1015 350, 1065 300, 1040 235"
          fill="none"
          stroke="#d9f0ce"
          strokeWidth="9"
          strokeLinecap="round"
          opacity="0.2"
        />
        {/* Cozy ceramic matcha bowl (chawan) */}
        <ellipse cx="960" cy="692" rx="195" ry="26" fill="#0b120e" opacity="0.55" />
        <path
          d="M775 470 Q785 675 960 685 Q1135 675 1145 470 Z"
          fill="url(#m-cup)"
          stroke="#b8d8a8"
          strokeOpacity="0.2"
          strokeWidth="3"
        />
        <ellipse cx="960" cy="470" rx="185" ry="38" fill="#2c3e32" stroke="#b8d8a8" strokeOpacity="0.25" strokeWidth="3" />
        <ellipse cx="960" cy="476" rx="156" ry="26" fill="url(#m-tea)" />
        {/* Frothy matcha whisk highlight */}
        <ellipse cx="930" cy="474" rx="54" ry="8" fill="#e4f6dc" opacity="0.35" />
        {/* Subtle decorative tea leaves */}
        <path d="M1260 660 Q1310 615 1365 650 Q1315 685 1260 660 Z" fill="#6b965a" opacity="0.35" />
        <path d="M1330 672 Q1370 645 1415 672 Q1372 695 1330 672 Z" fill="#8ab878" opacity="0.28" />
      </svg>
    );
  }

  if (themeId === "espresso-hearth") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 z-0 h-full w-full"
      >
        <defs>
          <linearGradient id="e-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#16100d" />
            <stop offset="55%" stopColor="#2c1e18" />
            <stop offset="100%" stopColor="#543829" />
          </linearGradient>
          <linearGradient id="e-cup" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4f392e" />
            <stop offset="100%" stopColor="#2b1e18" />
          </linearGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#e-sky)" />
        {/* Warm cafe lamp arc */}
        <circle cx="960" cy="480" r="370" fill="#e6b88a" opacity="0.09" />
        {/* Table horizon */}
        <rect x="0" y="680" width="1920" height="400" fill="#19120f" />
        <rect x="0" y="680" width="1920" height="3" fill="#e6b88a" opacity="0.14" />
        {/* Warm coffee steam */}
        <path
          d="M915 415 C885 345, 950 295, 920 225"
          fill="none"
          stroke="#f5dec4"
          strokeWidth="10"
          strokeLinecap="round"
          opacity="0.22"
        />
        <path
          d="M990 400 C965 330, 1025 275, 995 200"
          fill="none"
          stroke="#f5dec4"
          strokeWidth="11"
          strokeLinecap="round"
          opacity="0.26"
        />
        {/* Saucer */}
        <ellipse cx="960" cy="692" rx="255" ry="34" fill="#0d0806" opacity="0.6" />
        <ellipse cx="960" cy="676" rx="235" ry="30" fill="#3a2820" stroke="#e6b88a" strokeOpacity="0.2" strokeWidth="3" />
        {/* Cup handle */}
        <path
          d="M1115 505 C1195 505, 1195 620, 1105 620"
          fill="none"
          stroke="#4b352a"
          strokeWidth="26"
          strokeLinecap="round"
        />
        {/* Espresso cup body */}
        <path
          d="M800 475 L825 635 Q835 675 960 675 Q1085 675 1095 635 L1120 475 Z"
          fill="url(#e-cup)"
          stroke="#e6b88a"
          strokeOpacity="0.22"
          strokeWidth="3"
        />
        <ellipse cx="960" cy="475" rx="160" ry="30" fill="#3b2820" stroke="#e6b88a" strokeOpacity="0.25" strokeWidth="3" />
        {/* Rich crema */}
        <ellipse cx="960" cy="480" rx="134" ry="20" fill="#b87846" />
        <ellipse cx="940" cy="478" rx="46" ry="7" fill="#f3d2ae" opacity="0.35" />
      </svg>
    );
  }

  if (themeId === "midnight-cinema") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 1920 1080"
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 z-0 h-full w-full"
      >
        <defs>
          <linearGradient id="n-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d1018" />
            <stop offset="60%" stopColor="#191e30" />
            <stop offset="100%" stopColor="#2a314c" />
          </linearGradient>
        </defs>
        <rect width="1920" height="1080" fill="url(#n-sky)" />
        {/* Subtle crescent moon */}
        <circle cx="960" cy="300" r="88" fill="#dbe6ff" opacity="0.85" />
        <circle cx="992" cy="280" r="82" fill="#141826" />
        {/* Calm stars */}
        <circle cx="420" cy="210" r="3" fill="#dbe6ff" opacity="0.5" />
        <circle cx="640" cy="160" r="2.5" fill="#dbe6ff" opacity="0.4" />
        <circle cx="1310" cy="190" r="3" fill="#dbe6ff" opacity="0.5" />
        <circle cx="1540" cy="260" r="2" fill="#dbe6ff" opacity="0.35" />
        <circle cx="780" cy="250" r="2" fill="#dbe6ff" opacity="0.4" />
        {/* Layered night hills */}
        <path d="M0 680 Q460 560 960 650 Q1440 730 1920 600 L1920 1080 L0 1080 Z" fill="#151929" />
        <path d="M0 740 Q520 650 1080 730 Q1520 790 1920 700 L1920 1080 L0 1080 Z" fill="#0f121e" />
      </svg>
    );
  }

  // Default: Sunset Classic — Serene Sunset Lake Vector Scene
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1920 1080"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none fixed top-0 right-0 bottom-0 left-0 z-0 h-full w-full"
    >
      <defs>
        <linearGradient id="s-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b1019" />
          <stop offset="42%" stopColor="#4f2331" />
          <stop offset="76%" stopColor="#b24d34" />
          <stop offset="100%" stopColor="#f09c59" />
        </linearGradient>
        <linearGradient id="s-lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#8c3b2f" />
          <stop offset="45%" stopColor="#3c1b26" />
          <stop offset="100%" stopColor="#180e16" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="1920" height="630" fill="url(#s-sky)" />

      {/* Warm glowing setting sun */}
      <circle cx="960" cy="545" r="210" fill="#f7b972" opacity="0.16" />
      <circle cx="960" cy="555" r="132" fill="#fbd295" opacity="0.92" />

      {/* Distant mountain ridge */}
      <path
        d="M0 620 L260 485 L520 570 L790 460 L1080 575 L1390 450 L1690 555 L1920 495 L1920 630 L0 630 Z"
        fill="#441f2d"
        opacity="0.88"
      />
      {/* Closer mountain silhouette */}
      <path
        d="M0 630 L190 540 L440 610 L690 535 L960 618 L1240 530 L1560 605 L1920 545 L1920 635 L0 635 Z"
        fill="#2b1420"
      />

      {/* Calm sunset lake */}
      <rect x="0" y="628" width="1920" height="452" fill="url(#s-lake)" />

      {/* Soft golden water reflections */}
      <rect x="830" y="646" width="260" height="8" rx="4" fill="#fbd295" opacity="0.65" />
      <rect x="865" y="668" width="190" height="7" rx="3.5" fill="#f6b26b" opacity="0.52" />
      <rect x="895" y="690" width="130" height="6" rx="3" fill="#f6b26b" opacity="0.38" />
      <rect x="920" y="712" width="80" height="5" rx="2.5" fill="#f6b26b" opacity="0.25" />

      {/* Cozy foreground shoreline */}
      <path d="M0 725 Q320 695 620 760 L0 795 Z" fill="#1a0e16" opacity="0.7" />
      <path d="M1920 715 Q1580 690 1280 765 L1920 800 Z" fill="#1a0e16" opacity="0.7" />
    </svg>
  );
}
