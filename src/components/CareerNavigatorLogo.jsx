export default function CareerNavigatorLogo({ size = "default", showPoweredBy = false }) {
  const h = size === "small" ? 28 : size === "large" ? 52 : 36;
  const iconH = h;
  const fontSize = size === "small" ? 12 : size === "large" ? 22 : 16;

  return (
    <div style={{ display: "flex", alignItems: "center", gap: size === "small" ? 8 : 12 }}>
      {/* Career Navigator N-Arrow Icon */}
      <svg width={iconH * 0.75} height={iconH} viewBox="0 0 30 40" fill="none">
        {/* Left leg of the N — navy */}
        <path d="M3 38L15 4" stroke="#1B1464" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Diagonal connector — magenta */}
        <path d="M3 38L27 4" stroke="#E6007E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Right leg of the N — navy */}
        <path d="M27 4L27 38" stroke="#1B1464" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
        {/* Upper magenta accent */}
        <path d="M15 4L27 4" stroke="#E6007E" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
        <span style={{ fontSize, fontWeight: 800, color: "#1B1464", letterSpacing: "0.04em" }}>
          CAREER
        </span>
        <span style={{ fontSize: fontSize * 1.05, fontWeight: 700, color: "#1B1464", letterSpacing: "0.02em" }}>
          NAVIGATOR
        </span>
        {showPoweredBy && (
          <span style={{
            fontSize: fontSize * 0.5, color: "#9498B0", fontWeight: 500,
            marginTop: 3, letterSpacing: "0.06em", textTransform: "uppercase",
          }}>
            Powered by <span style={{ fontWeight: 700, color: "#6B7094" }}>KAPLAN</span>
          </span>
        )}
      </div>
    </div>
  );
}
