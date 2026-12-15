// Hero illustration: an airmail envelope with a resume sliding out, a ₹ stamp and a postmark.
export default function HeroArt() {
  return (
    <svg
      className="hero-art"
      viewBox="0 0 440 340"
      role="img"
      aria-label="An airmail envelope with a resume sliding out of it"
    >
      <defs>
        <pattern id="airmail" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="40" height="40" fill="#fff" />
          <rect x="0" width="12" height="40" fill="#C8323C" />
          <rect x="20" width="12" height="40" fill="#2457A6" />
        </pattern>
        <clipPath id="env">
          <rect x="40" y="130" width="360" height="190" rx="10" />
        </clipPath>
        <filter id="soft" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="12" floodColor="#16264A" floodOpacity="0.18" />
        </filter>
      </defs>

      {/* Resume sheet */}
      <g filter="url(#soft)" transform="rotate(-4 220 120)">
        <rect x="110" y="18" width="210" height="250" rx="6" fill="#fff" />
        <rect x="132" y="42" width="46" height="46" rx="23" fill="#DCE5F3" />
        <rect x="192" y="48" width="104" height="12" rx="3" fill="#16264A" />
        <rect x="192" y="68" width="74" height="8" rx="3" fill="#8A96A8" />
        <rect x="132" y="108" width="60" height="7" rx="3" fill="#2457A6" />
        {[124, 138, 152].map((y) => (
          <rect key={y} x="132" y={y} width={y === 152 ? 120 : 164} height="6" rx="3" fill="#D5DCE6" />
        ))}
        <rect x="132" y="176" width="60" height="7" rx="3" fill="#2457A6" />
        {[192, 206, 220].map((y) => (
          <rect key={y} x="132" y={y} width={y === 220 ? 96 : 164} height="6" rx="3" fill="#D5DCE6" />
        ))}
      </g>

      {/* Envelope body with airmail border */}
      <g filter="url(#soft)">
        <rect x="40" y="130" width="360" height="190" rx="10" fill="url(#airmail)" />
        <rect x="52" y="142" width="336" height="166" rx="5" fill="#F7F9FC" />
        <g clipPath="url(#env)">
          <path d="M52 142 L220 248 L388 142" fill="none" stroke="#C9D3E1" strokeWidth="2" />
        </g>
        {/* Address lines */}
        <rect x="150" y="262" width="150" height="8" rx="3" fill="#16264A" />
        <rect x="150" y="278" width="110" height="7" rx="3" fill="#8A96A8" />
      </g>

      {/* Stamp */}
      <g transform="rotate(6 350 178)">
        <rect x="318" y="150" width="62" height="70" fill="#fff" stroke="#C8323C" strokeWidth="2" strokeDasharray="4 3" />
        <rect x="326" y="158" width="46" height="54" fill="#C8323C" />
        <text x="349" y="194" textAnchor="middle" fontFamily="Bricolage Grotesque, sans-serif" fontWeight="700" fontSize="26" fill="#fff">
          ₹
        </text>
      </g>

      {/* Postmark */}
      <g opacity="0.75" stroke="#16264A" fill="none" strokeWidth="2">
        <circle cx="292" cy="196" r="26" />
        <circle cx="292" cy="196" r="19" strokeWidth="1" />
      </g>
      <text x="292" y="200" textAnchor="middle" fontFamily="Public Sans, sans-serif" fontSize="9" fontWeight="700" fill="#16264A" opacity="0.75">
        SENT
      </text>

      {/* Motion lines */}
      <g stroke="#2457A6" strokeWidth="3" strokeLinecap="round" opacity="0.35">
        <line x1="0" y1="190" x2="26" y2="190" />
        <line x1="8" y1="214" x2="30" y2="214" />
        <line x1="0" y1="238" x2="22" y2="238" />
      </g>
    </svg>
  );
}
