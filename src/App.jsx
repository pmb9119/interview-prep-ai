import { Link } from 'react-router-dom'
import CareerNavigatorLogo from './components/CareerNavigatorLogo'

export default function App() {
  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(180deg, #F8F9FC 0%, #FFFFFF 100%)" }}>
      {/* Header */}
      <header style={{
        padding: "20px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottom: "1px solid #E2E4ED",
        background: "white",
      }}>
        <CareerNavigatorLogo size="small" showPoweredBy />
        <div style={{ display: "flex", gap: 12 }}>
          <Link to="/practice" style={{
            padding: "10px 24px", borderRadius: 10, border: "2px solid #1B1464",
            background: "transparent", color: "#1B1464", fontSize: 14, fontWeight: 600,
            textDecoration: "none", transition: "all 0.2s",
          }}>Practice Interview</Link>
          <Link to="/admin/corpus" style={{
            padding: "10px 24px", borderRadius: 10, border: "none",
            background: "linear-gradient(135deg, #1B1464, #2A2080)", color: "white",
            fontSize: 14, fontWeight: 600, textDecoration: "none", transition: "all 0.2s",
          }}>Corpus Builder</Link>
        </div>
      </header>

      {/* Hero */}
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "80px 32px", textAlign: "center" }}>
        <div style={{ marginBottom: 32 }}>
          <CareerNavigatorLogo size="large" showPoweredBy />
        </div>
        <h1 style={{
          fontSize: 48, fontWeight: 800, color: "#1B1464", lineHeight: 1.15,
          letterSpacing: "-0.03em", marginBottom: 16, marginTop: 32,
        }}>
          Interview <span style={{ color: "#E6007E" }}>Intelligence</span>
        </h1>
        <p style={{
          fontSize: 18, color: "#6B7094", lineHeight: 1.6, maxWidth: 560,
          margin: "0 auto 48px",
        }}>
          Practice with realistic interviews shaped by 20,000+ real questions from actual hiring processes.
          Get scored feedback across 6 dimensions to level up fast.
        </p>

        <div style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
          <Link to="/practice" style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            padding: "36px 40px", borderRadius: 16, textDecoration: "none",
            background: "white", border: "2px solid #E2E4ED",
            boxShadow: "0 4px 24px rgba(27, 20, 100, 0.06)",
            transition: "all 0.2s", width: 280, cursor: "pointer",
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: "linear-gradient(135deg, #E6007E, #FF2D9B)",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 16, fontSize: 24, color: "white",
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#1B1464", marginBottom: 8 }}>
              Practice Interview
            </span>
            <span style={{ fontSize: 13, color: "#6B7094", lineHeight: 1.5 }}>
              Practice with questions drawn from real interviews. Scored across 6 dimensions.
            </span>
          </Link>

          <Link to="/admin/corpus" style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            padding: "36px 40px", borderRadius: 16, textDecoration: "none",
            background: "white", border: "2px solid #E2E4ED",
            boxShadow: "0 4px 24px rgba(27, 20, 100, 0.06)",
            transition: "all 0.2s", width: 280, cursor: "pointer",
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14,
              background: "linear-gradient(135deg, #1B1464, #2A2080)",
              display: "flex", alignItems: "center", justifyContent: "center",
              marginBottom: 16, fontSize: 24, color: "white",
            }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="12" y1="18" x2="12" y2="12"/>
                <line x1="9" y1="15" x2="15" y2="15"/>
              </svg>
            </div>
            <span style={{ fontSize: 18, fontWeight: 700, color: "#1B1464", marginBottom: 8 }}>
              Corpus Builder
            </span>
            <span style={{ fontSize: 13, color: "#6B7094", lineHeight: 1.5 }}>
              Interview hiring managers to build realistic AI interview profiles.
            </span>
          </Link>
        </div>

        {/* Feature highlights */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 24,
          marginTop: 64, textAlign: "left",
        }}>
          {[
            { title: "Question Intelligence", desc: "Predicted questions powered by 20,000+ verified interviews across 15 industries, with confidence scoring." },
            { title: "Adaptive Difficulty", desc: "Standard, challenging, or intense. Interviewers probe deeper, push back harder, and raise the bar." },
            { title: "6-Dimension Scoring", desc: "Get scored on Content Quality, Structure, Specificity, Communication, Confidence, and Role Relevance." },
          ].map((f, i) => (
            <div key={i} style={{ padding: "24px", borderRadius: 12, background: "white", border: "1px solid #E2E4ED" }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%",
                background: i === 0 ? "#E6007E" : i === 1 ? "#1B1464" : "#10B981",
                marginBottom: 12,
              }} />
              <h3 style={{ fontSize: 15, fontWeight: 700, color: "#1B1464", marginBottom: 6 }}>{f.title}</h3>
              <p style={{ fontSize: 13, color: "#6B7094", lineHeight: 1.5 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer style={{
        padding: "24px 32px", textAlign: "center",
        borderTop: "1px solid #E2E4ED", color: "#9498B0", fontSize: 12,
      }}>
        Career Navigator Interview Intelligence &middot; Powered by Kaplan
      </footer>
    </div>
  )
}
