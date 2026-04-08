import { CONFIDENCE_TIERS, STAGE_DATA } from "../data/questionIntelligence";

const S = {
  navy: "#1B1464", magenta: "#E6007E", white: "#FFFFFF",
  gray100: "#F0F1F6", gray200: "#E2E4ED", gray400: "#9498B0",
  gray500: "#6B7094", gray600: "#4A4E6A", gray700: "#2E3148",
  border: "#E2E4ED", success: "#10B981", warning: "#F59E0B",
};

export default function QuestionPredictions({ predictions, stage, onClose }) {
  if (!predictions || predictions.length === 0) return null;

  const stageInfo = STAGE_DATA[stage];
  const grouped = {};
  predictions.forEach(q => {
    if (!grouped[q.tier]) grouped[q.tier] = [];
    grouped[q.tier].push(q);
  });

  const tierOrder = ["Near Certain", "Highly Likely", "Likely", "Possible", "Low Probability"];

  return (
    <div style={{ animation: "fadeIn 0.3s ease" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: S.navy, margin: "0 0 4px" }}>
            Question Intelligence
          </h2>
          <p style={{ fontSize: 12, color: S.gray500, margin: 0 }}>
            Predicted questions based on your role, industry, stage, and interviewer profile
          </p>
        </div>
        {onClose && (
          <button onClick={onClose} style={{
            padding: "6px 14px", borderRadius: 8, border: `1px solid ${S.border}`,
            background: S.white, color: S.gray500, fontSize: 11, fontWeight: 600,
            cursor: "pointer", fontFamily: "inherit",
          }}>Close</button>
        )}
      </div>

      {/* Stage predictability indicator */}
      {stageInfo && (
        <div style={{
          display: "flex", alignItems: "center", gap: 12, marginBottom: 16,
          padding: "10px 14px", borderRadius: 10,
          background: "rgba(27, 20, 100, 0.03)", border: `1px solid ${S.border}`,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10,
            background: `conic-gradient(${S.navy} ${stageInfo.predictability}%, ${S.gray200} 0%)`,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: 7, background: S.white,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 700, color: S.navy,
            }}>{stageInfo.predictability}%</div>
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: S.navy }}>
              {stage} Predictability: {stageInfo.predictability}%
            </div>
            <div style={{ fontSize: 11, color: S.gray500 }}>
              {stageInfo.predictability >= 75 ? "Highly formulaic — these predictions are very reliable" :
               stageInfo.predictability >= 55 ? "Moderately predictable — prepare for these plus curveballs" :
               "Variable stage — interviewer style matters more here"}
            </div>
          </div>
        </div>
      )}

      {/* Predicted questions by tier */}
      {tierOrder.map(tierName => {
        const questions = grouped[tierName];
        if (!questions || questions.length === 0) return null;
        const tier = CONFIDENCE_TIERS[tierName];

        return (
          <div key={tierName} style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: tier.color }} />
              <span style={{ fontSize: 12, fontWeight: 700, color: tier.color, textTransform: "uppercase", letterSpacing: 0.5 }}>
                {tierName}
              </span>
              <span style={{ fontSize: 11, color: S.gray400 }}>
                ({questions.length}) — {tier.label}
              </span>
            </div>

            {questions.map((q, i) => (
              <div key={q.id} style={{
                display: "flex", alignItems: "flex-start", gap: 12,
                padding: "10px 14px", marginBottom: 4, borderRadius: 10,
                background: S.white, border: `1px solid ${S.border}`,
              }}>
                {/* Confidence score */}
                <div style={{
                  minWidth: 36, height: 36, borderRadius: 8,
                  background: `${tier.color}12`, border: `1px solid ${tier.color}30`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 13, fontWeight: 700, color: tier.color,
                  flexShrink: 0,
                }}>{q.confidence}</div>

                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 500, color: S.gray700, margin: "0 0 4px", lineHeight: 1.4 }}>
                    {q.text}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    <span style={{
                      fontSize: 10, padding: "1px 7px", borderRadius: 8,
                      background: S.gray100, color: S.gray500, fontWeight: 500,
                    }}>{q.category}</span>
                    {q.subCategory && (
                      <span style={{
                        fontSize: 10, padding: "1px 7px", borderRadius: 8,
                        background: S.gray100, color: S.gray500, fontWeight: 500,
                      }}>{q.subCategory}</span>
                    )}
                    {q.followUpProb >= 75 && (
                      <span style={{
                        fontSize: 10, padding: "1px 7px", borderRadius: 8,
                        background: "rgba(230,0,126,0.06)", color: S.magenta, fontWeight: 600,
                      }}>Follow-ups likely ({q.followUpProb}%)</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        );
      })}

      {/* Source attribution */}
      <div style={{
        marginTop: 12, padding: "8px 12px", borderRadius: 8,
        background: S.gray100, fontSize: 10, color: S.gray400, lineHeight: 1.5,
      }}>
        <strong>Sources:</strong> InterviewPal 2025 study (20,918 verified interview questions across 15 industries),
        Glassdoor (100,000+ interview reviews), Wall Street Oasis, Tech Interview Handbook,
        and industry-specific repositories. Confidence scores use a 5-factor weighted model:
        Industry Frequency (25%) + Role Function Match (25%) + Seniority Modifier (20%) + Stage Probability (20%) + Interviewer Alignment (10%).
      </div>
    </div>
  );
}
