export default function CareerNavigatorLogo({ size = "default", showPoweredBy = false }) {
  const h = size === "small" ? 28 : size === "large" ? 48 : 36;
  const iconH = h;
  const fontSize = size === "small" ? 13 : size === "large" ? 22 : 16;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: size === "small" ? 8 : 12 }}>
      {/* Career Navigator Arrow Icon */}
      <svg width={iconH * 0.85} height={iconH} viewBox="0 0 34 40" fill="none">
        <path d="M4 36L17 4L24 18" stroke="#E6007E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M17 4L30 36" stroke="#1B1464" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M24 18L30 36" stroke="#E6007E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
        <span style={{ fontSize, fontWeight: 800, color: "#1B1464", letterSpacing: "-0.02em" }}>
          CAREER
        </span>
        <span style={{ fontSize: fontSize * 1.05, fontWeight: 700, color: "#1B1464", letterSpacing: "0.06em" }}>
          NAVIGATOR
        </span>
        {showPoweredBy && (
          <span style={{ fontSize: fontSize * 0.55, color: "#9498B0", fontWeight: 500, marginTop: 2, letterSpacing: "0.02em" }}>
            POWERED BY KAPLAN
          </span>
        )}
      </div>
    </div>
  );
}
