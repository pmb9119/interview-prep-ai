import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import CareerNavigatorLogo from "./CareerNavigatorLogo";

const STEPS = ["profile", "interview", "review", "published"];

const INDUSTRIES = ["Technology","Finance","Consulting","Healthcare","Consumer","Energy","Manufacturing","Media","Education","Government","Legal","Retail"];
const FUNCTIONS = ["Engineering","Product","Sales","Marketing","Finance","Operations","HR/People","Data/Analytics","Design","Legal","Executive/General Management","Customer Success"];
const LEVELS = ["Entry","Mid","Senior","Staff/Principal","Director","VP","C-Suite"];
const INTERVIEW_TYPES = ["Behavioral","Technical","Case Study","Situational","Culture Fit","System Design","Coding","Product Sense","Leadership"];

const S = {
  navy: "#1B1464", navyDark: "#120E45", navyLight: "#2A2080",
  magenta: "#E6007E", magentaLight: "#FF2D9B",
  white: "#FFFFFF", bg: "#F8F9FC",
  gray50: "#F8F9FC", gray100: "#F0F1F6", gray200: "#E2E4ED",
  gray300: "#C5C8D8", gray400: "#9498B0", gray500: "#6B7094",
  gray600: "#4A4E6A", gray700: "#2E3148",
  success: "#10B981", warning: "#F59E0B", error: "#EF4444",
  cardBg: "#FFFFFF", border: "#E2E4ED",
  accentDim: "rgba(27, 20, 100, 0.06)",
};

const EXTRACTION_PROMPT = `You are analyzing a conversation where an interviewer described how they conduct job interviews. Extract structured data from this conversation.

Return ONLY valid JSON (no markdown, no backticks, no explanation):
{
  "questions": [
    {
      "text": "<the actual question they ask>",
      "category": "<behavioral|technical|situational|culture|case|other>",
      "followUps": ["<follow-up probe 1>", "<follow-up probe 2>"],
      "whatGoodLooksLike": "<what a strong answer includes>",
      "redFlags": ["<red flag 1>", "<red flag 2>"],
      "timeAllocation": "<how long they spend on this, if mentioned>"
    }
  ],
  "styleProfile": {
    "pace": "<fast|moderate|deliberate>",
    "warmth": "<warm|professional|intense>",
    "formality": "<casual|professional|formal>",
    "challengeLevel": "<low|moderate|high|aggressive>",
    "usesSilence": <true|false>,
    "interruptionStyle": "<lets candidate finish|probes mid-answer|redirects quickly>"
  },
  "evaluationCriteria": {
    "topPriorities": ["<what they care about most>"],
    "dealBreakers": ["<instant disqualifiers>"],
    "greenFlags": ["<things that excite them>"],
    "weightings": "<description of how they weight different factors>"
  },
  "interviewStructure": {
    "typicalDuration": "<minutes>",
    "openingApproach": "<how they start>",
    "closingApproach": "<how they end>",
    "typicalQuestionCount": "<number or range>"
  },
  "completenessScore": <0-100>,
  "gaps": ["<information we still need>"]
}`;

const INTERVIEW_PHASES = [
  { id: "opening", label: "Opening & Context", systemNote: "Start by understanding who this person is and what role they interview for.", starterQ: "Thanks for taking the time to help us build better interview preparation. Let's start with the basics \u2014 what's your role, and what types of positions do you typically interview candidates for?" },
  { id: "structure", label: "Interview Structure", systemNote: "Explore how they structure their interviews. Duration, format, number of questions.", starterQ: "Walk me through how you typically structure an interview from start to finish. How long do your interviews usually run, and how do you divide that time?" },
  { id: "questions", label: "Core Questions", systemNote: "Extract their actual questions. For each, get: exact wording, why they ask it, what a great answer looks like. Push for 5-8 specific questions.", starterQ: "Let's get into your actual questions. What's the first question you typically ask after the intro, and what are you really trying to learn from it?" },
  { id: "evaluation", label: "Evaluation & Red Flags", systemNote: "Understand how they evaluate. What criteria matter most? What are instant disqualifiers?", starterQ: "When you're evaluating a candidate, what are the top 2-3 things that determine whether you'd recommend a hire? And what are instant red flags?" },
  { id: "style", label: "Personal Style", systemNote: "Explore their interpersonal style. Warm or intense? Use silence? Push back?", starterQ: "How would you describe your interviewing style? Are you more of a warm conversationalist, or do you intentionally create pressure to see how people respond?" },
  { id: "closing", label: "Wrap-Up & Gaps", systemNote: "Check if there's anything missed. Ask for advice for candidates.", starterQ: "Before we wrap up \u2014 is there anything about how you interview that we haven't covered? Any patterns you notice in the strongest candidates?" },
];

export default function CorpusBuilder() {
  const [company, setCompany] = useState("");
  const [industry, setIndustry] = useState("");
  const [roleFunction, setRoleFunction] = useState("");
  const [roleLevel, setRoleLevel] = useState("");
  const [interviewTypes, setInterviewTypes] = useState([]);
  const [interviewerName, setInterviewerName] = useState("");
  const [interviewerTitle, setInterviewerTitle] = useState("");

  const [step, setStep] = useState("profile");
  const [phase, setPhase] = useState(0);
  const [msgs, setMsgs] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [typed, setTyped] = useState("");
  const [apiError, setApiError] = useState(null);

  const [extractedData, setExtractedData] = useState(null);
  const [extracting, setExtracting] = useState(false);
  const [published, setPublished] = useState(false);

  const convoRef = useRef([]);
  const endRef = useRef(null);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const callAI = useCallback(async (messages, system) => {
    setApiError(null);
    try {
      const r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1500, system, messages }),
      });
      if (!r.ok) { setApiError(`API returned ${r.status}`); return null; }
      const d = await r.json();
      return d.content?.filter(b => b.type === "text").map(b => b.text).join("") || null;
    } catch (e) { setApiError("Network error: " + e.message); return null; }
  }, []);

  const getSys = useCallback(() => {
    const p = INTERVIEW_PHASES[phase];
    return `You are a skilled research interviewer working for an interview preparation company. Your job is to interview hiring managers to understand EXACTLY how they conduct interviews.

CURRENT PHASE: ${p.label}
${p.systemNote}

CONTEXT:
- Interviewer: ${interviewerName || "Unknown"} (${interviewerTitle || "Unknown title"})
- Company: ${company || "Unknown"}
- They interview for: ${roleFunction} roles at the ${roleLevel} level
- Interview types: ${interviewTypes.join(", ") || "Unknown"}

RULES:
- Be warm, professional, and genuinely curious
- Ask ONE focused follow-up at a time
- Push for SPECIFICS
- When they share a question, always ask what a great answer looks like
- Keep responses to 2-3 sentences max
- After 3-5 exchanges in this phase, suggest moving to the next topic
- NEVER break character`;
  }, [phase, company, roleFunction, roleLevel, interviewTypes, interviewerName, interviewerTitle]);

  const send = useCallback(async (text) => {
    if (!text.trim() || thinking) return;
    setMsgs(p => [...p, { role: "user", text: text.trim() }]);
    convoRef.current.push({ role: "user", content: text.trim() });
    setTyped("");
    setThinking(true);
    const ai = await callAI(convoRef.current, getSys());
    if (ai) {
      convoRef.current.push({ role: "assistant", content: ai });
      setMsgs(p => [...p, { role: "assistant", text: ai }]);
    }
    setThinking(false);
  }, [thinking, callAI, getSys]);

  const startInterview = useCallback(async () => {
    setStep("interview");
    setPhase(0);
    setThinking(true);
    const opener = INTERVIEW_PHASES[0].starterQ;
    convoRef.current = [
      { role: "user", content: "Begin the interviewer research session." },
      { role: "assistant", content: opener },
    ];
    setMsgs([{ role: "assistant", text: opener }]);
    setThinking(false);
  }, []);

  const advancePhase = useCallback(async () => {
    if (phase < INTERVIEW_PHASES.length - 1) {
      const next = phase + 1;
      setPhase(next);
      setThinking(true);
      const transition = INTERVIEW_PHASES[next].starterQ;
      convoRef.current.push({ role: "user", content: `[Moving to: ${INTERVIEW_PHASES[next].label}]` });
      convoRef.current.push({ role: "assistant", content: transition });
      setMsgs(p => [
        ...p,
        { role: "system", text: `Phase: ${INTERVIEW_PHASES[next].label}` },
        { role: "assistant", text: transition },
      ]);
      setThinking(false);
    } else {
      await extractProfile();
    }
  }, [phase]);

  const extractProfile = useCallback(async () => {
    setStep("review");
    setExtracting(true);
    const transcript = convoRef.current
      .map(m => `${m.role === "user" ? "INTERVIEWER_SUBJECT" : "RESEARCHER"}: ${m.content}`)
      .join("\n\n");
    const ai = await callAI(
      [{ role: "user", content: `Transcript of interviewer research session:\n\n${transcript}` }],
      EXTRACTION_PROMPT
    );
    if (ai) {
      try { setExtractedData(JSON.parse(ai.replace(/```json|```/g, "").trim())); }
      catch { setExtractedData({ error: true, raw: ai, questions: [], styleProfile: {}, evaluationCriteria: {}, interviewStructure: {}, completenessScore: 0, gaps: ["Extraction failed \u2014 manual review needed"] }); }
    }
    setExtracting(false);
  }, [callAI]);

  const publishProfile = () => { setPublished(true); setStep("published"); };
  const toggleType = (t) => setInterviewTypes(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]);

  const sectionLabel = (text) => <div style={{ fontSize: 11, fontWeight: 600, color: S.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8 }}>{text}</div>;
  const card = (children, style) => <div style={{ background: S.cardBg, border: `1px solid ${S.border}`, borderRadius: 14, padding: 20, boxShadow: "0 2px 8px rgba(27,20,100,0.04)", ...style }}>{children}</div>;
  const pill = (label, active, onClick) => (
    <button onClick={onClick} style={{
      padding: "7px 14px", borderRadius: 20, fontSize: 12, fontWeight: 500, cursor: "pointer",
      border: active ? `2px solid ${S.navy}` : `1px solid ${S.border}`,
      background: active ? S.accentDim : S.white,
      color: active ? S.navy : S.gray500, transition: "all 0.15s", fontFamily: "inherit",
    }}>{label}</button>
  );
  const input = (value, onChange, placeholder) => (
    <input type="text" value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={{ width: "100%", padding: "10px 12px", borderRadius: 10, background: S.white, border: `1px solid ${S.border}`, color: S.gray700, fontSize: 12, fontFamily: "inherit", boxSizing: "border-box" }} />
  );

  const profileComplete = company && industry && roleFunction && roleLevel && interviewTypes.length > 0;

  return (
    <div style={{ minHeight: "100vh", background: S.bg, color: S.gray700, fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <div style={{ padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${S.border}`, background: S.white }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center" }}>
            <CareerNavigatorLogo size="small" />
          </Link>
          <div style={{ width: 1, height: 24, background: S.gray200 }} />
          <span style={{ fontSize: 14, fontWeight: 600, color: S.navy }}>Corpus Builder</span>
          <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: "rgba(239,68,68,0.08)", color: S.error, fontWeight: 600 }}>ADMIN</span>
        </div>
        <div style={{ display: "flex", gap: 3 }}>
          {["Profile", "Interview", "Review", "Publish"].map((s, i) => {
            const idx = STEPS.indexOf(step);
            return (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%", fontSize: 9, fontWeight: 600,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: idx === i ? S.navy : idx > i ? S.accentDim : S.gray100,
                  color: idx === i ? S.white : idx > i ? S.navy : S.gray400,
                }}>{i + 1}</div>
                {i < 3 && <div style={{ width: 14, height: 1, background: idx > i ? "rgba(27,20,100,0.2)" : S.gray200 }} />}
              </div>
            );
          })}
        </div>
      </div>

      {apiError && <div style={{ maxWidth: 700, margin: "12px auto", padding: "10px 14px", borderRadius: 8, background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)", fontSize: 12, color: S.error }}>{apiError}</div>}

      {/* PROFILE SETUP */}
      {step === "profile" && (
        <div style={{ maxWidth: 700, margin: "0 auto", padding: "32px 28px", animation: "fadeIn 0.3s ease" }}>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4, color: S.navy }}>New Interview Profile</h1>
          <p style={{ color: S.gray500, fontSize: 13, marginBottom: 28 }}>Define the target before we interview the interviewer.</p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
            {card(<>{sectionLabel("Company")}{input(company, setCompany, "e.g., Google, McKinsey...")}</>)}
            {card(<>{sectionLabel("Industry")}<div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{INDUSTRIES.map(i => pill(i, industry === i, () => setIndustry(i)))}</div></>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
            {card(<>{sectionLabel("Role Function")}<div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{FUNCTIONS.map(f => pill(f, roleFunction === f, () => setRoleFunction(f)))}</div></>)}
            {card(<>{sectionLabel("Role Level")}<div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{LEVELS.map(l => pill(l, roleLevel === l, () => setRoleLevel(l)))}</div></>)}
          </div>
          {card(<>{sectionLabel("Interview Types Used")}<div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>{INTERVIEW_TYPES.map(t => pill(t, interviewTypes.includes(t), () => toggleType(t)))}</div></>, { marginBottom: 16 })}
          {card(<>{sectionLabel("Interviewer Details (optional)")}<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>{input(interviewerName, setInterviewerName, "Name (or anonymous)")}{input(interviewerTitle, setInterviewerTitle, "Title")}</div></>, { marginBottom: 20 })}

          {!profileComplete && (
            <p style={{ fontSize: 11, color: S.warning, marginBottom: 12 }}>Fill in company, industry, function, level, and at least one interview type to continue.</p>
          )}

          <button onClick={startInterview} disabled={!profileComplete} style={{
            width: "100%", padding: "14px", borderRadius: 12, border: "none",
            background: profileComplete ? `linear-gradient(135deg, ${S.navy}, ${S.navyLight})` : S.gray200,
            color: profileComplete ? S.white : S.gray400,
            fontSize: 14, fontWeight: 700, cursor: profileComplete ? "pointer" : "not-allowed",
            fontFamily: "inherit", boxShadow: profileComplete ? "0 4px 16px rgba(27,20,100,0.2)" : "none",
          }}>Begin Interviewer Research Session</button>
        </div>
      )}

      {/* INTERVIEW SESSION */}
      {step === "interview" && (
        <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 53px)", animation: "fadeIn 0.3s ease" }}>
          <div style={{ padding: "10px 28px", borderBottom: `1px solid ${S.border}`, background: S.white }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: S.navy }}>{INTERVIEW_PHASES[phase].label}</span>
              <span style={{ fontSize: 11, color: S.gray400 }}>Phase {phase + 1} of {INTERVIEW_PHASES.length} &middot; {company} &middot; {roleFunction} &middot; {roleLevel}</span>
            </div>
            <div style={{ display: "flex", gap: 3 }}>
              {INTERVIEW_PHASES.map((p, i) => (
                <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= phase ? S.navy : S.gray200, transition: "background 0.3s" }} />
              ))}
            </div>
          </div>

          <div style={{ flex: 1, overflow: "auto", padding: "20px 28px", background: S.gray50 }}>
            <div style={{ maxWidth: 640, margin: "0 auto" }}>
              {msgs.map((m, i) => (
                m.role === "system" ? (
                  <div key={i} style={{ textAlign: "center", margin: "16px 0 8px", fontSize: 10, fontWeight: 600, color: S.navy, letterSpacing: 0.5, textTransform: "uppercase" }}>{m.text}</div>
                ) : (
                  <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 12 }}>
                    <div style={{
                      maxWidth: "80%", padding: "11px 15px", borderRadius: 13,
                      background: m.role === "user" ? S.accentDim : S.white,
                      border: `1px solid ${m.role === "user" ? "rgba(27,20,100,0.12)" : S.border}`,
                      boxShadow: "0 1px 4px rgba(27,20,100,0.04)",
                    }}>
                      <div style={{ fontSize: 9, fontWeight: 600, color: m.role === "user" ? S.navy : S.gray400, marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>
                        {m.role === "user" ? "Interviewer Subject" : "Researcher"}
                      </div>
                      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: S.gray700 }}>{m.text}</p>
                    </div>
                  </div>
                )
              ))}
              {thinking && (
                <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 12 }}>
                  <div style={{ padding: "11px 15px", borderRadius: 13, background: S.white, border: `1px solid ${S.border}` }}>
                    <div style={{ display: "flex", gap: 5 }}>
                      {[0,1,2].map(i => <div key={i} style={{ width: 6, height: 6, borderRadius: "50%", background: S.navy, animation: `blink 1.2s ease ${i*0.2}s infinite` }} />)}
                    </div>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>

          <div style={{ padding: "14px 28px", borderTop: `1px solid ${S.border}`, background: S.white }}>
            <div style={{ maxWidth: 640, margin: "0 auto" }}>
              <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <input type="text" value={typed} onChange={e => setTyped(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !thinking) send(typed); }}
                  placeholder={thinking ? "Processing..." : "Type the interviewer's response..."}
                  disabled={thinking}
                  style={{ flex: 1, padding: "11px 14px", borderRadius: 10, background: S.gray50, border: `1px solid ${S.border}`, color: S.gray700, fontSize: 13, fontFamily: "inherit", boxSizing: "border-box", opacity: thinking ? 0.5 : 1 }} />
                <button onClick={() => send(typed)} disabled={!typed.trim() || thinking} style={{
                  padding: "11px 18px", borderRadius: 10, border: "none",
                  background: typed.trim() && !thinking ? `linear-gradient(135deg, ${S.navy}, ${S.navyLight})` : S.gray100,
                  color: typed.trim() && !thinking ? S.white : S.gray400,
                  fontSize: 12, fontWeight: 700, cursor: typed.trim() && !thinking ? "pointer" : "not-allowed", fontFamily: "inherit",
                }}>Send</button>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 11, color: S.gray400 }}>Type what the interviewer says. The researcher AI will ask follow-ups.</span>
                <button onClick={advancePhase} disabled={thinking} style={{
                  padding: "6px 14px", borderRadius: 8, border: `1px solid ${S.border}`,
                  background: "transparent", color: S.navy, fontSize: 11, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit",
                }}>{phase < INTERVIEW_PHASES.length - 1 ? `Next: ${INTERVIEW_PHASES[phase + 1].label}` : "Finish & Extract"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW */}
      {step === "review" && (
        <div style={{ maxWidth: 740, margin: "0 auto", padding: "32px 28px", animation: "fadeIn 0.3s ease" }}>
          {extracting ? (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: `linear-gradient(135deg, ${S.navy}, ${S.navyLight})`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6, color: S.navy }}>Extracting interview intelligence...</h2>
              <p style={{ color: S.gray500, fontSize: 13 }}>Analyzing the conversation to build a structured profile</p>
              <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 20 }}>
                {[0,1,2].map(i => <div key={i} style={{ width: 8, height: 8, borderRadius: "50%", background: S.navy, animation: `blink 1s ease ${i*0.15}s infinite` }} />)}
              </div>
            </div>
          ) : extractedData && (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
                <div>
                  <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 4, color: S.navy }}>Review Extracted Profile</h1>
                  <p style={{ color: S.gray500, fontSize: 13, margin: 0 }}>{company} &middot; {roleFunction} &middot; {roleLevel} &middot; {interviewerTitle || "Anonymous"}</p>
                </div>
                {extractedData.completenessScore !== undefined && (
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: 28, fontWeight: 700, color: extractedData.completenessScore >= 70 ? S.success : extractedData.completenessScore >= 40 ? S.warning : S.error }}>
                      {extractedData.completenessScore}%
                    </div>
                    <div style={{ fontSize: 10, color: S.gray400 }}>Complete</div>
                  </div>
                )}
              </div>

              {extractedData.gaps?.length > 0 && (
                <div style={{ padding: "12px 16px", borderRadius: 10, marginBottom: 16, background: "rgba(245,158,11,0.06)", border: "1px solid rgba(245,158,11,0.2)" }}>
                  <div style={{ fontSize: 11, fontWeight: 600, color: S.warning, marginBottom: 6 }}>GAPS - Consider a follow-up session</div>
                  {extractedData.gaps.map((g, i) => <p key={i} style={{ fontSize: 12, color: S.gray600, margin: "0 0 4px" }}>&#x2022; {g}</p>)}
                </div>
              )}

              {card(<>
                {sectionLabel(`Questions Extracted (${extractedData.questions?.length || 0})`)}
                {extractedData.questions?.map((q, i) => (
                  <div key={i} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: i < extractedData.questions.length - 1 ? `1px solid ${S.border}` : "none" }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: S.gray700, marginBottom: 4 }}>"{q.text}"</p>
                    <div style={{ display: "flex", gap: 6, marginBottom: 4 }}>
                      <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: S.accentDim, color: S.navy }}>{q.category}</span>
                      {q.timeAllocation && <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 10, background: S.gray100, color: S.gray500 }}>{q.timeAllocation}</span>}
                    </div>
                    {q.whatGoodLooksLike && <p style={{ fontSize: 11, color: S.success, margin: "4px 0 2px" }}>Good: {q.whatGoodLooksLike}</p>}
                    {q.redFlags?.length > 0 && <p style={{ fontSize: 11, color: S.error, margin: "2px 0" }}>Red flags: {q.redFlags.join("; ")}</p>}
                    {q.followUps?.length > 0 && <p style={{ fontSize: 11, color: S.gray500, margin: "2px 0" }}>Follow-ups: {q.followUps.join(" \u2192 ")}</p>}
                  </div>
                ))}
              </>, { marginBottom: 16 })}

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
                {card(<>
                  {sectionLabel("Interview Style")}
                  {extractedData.styleProfile && Object.entries(extractedData.styleProfile).map(([k, v]) => (
                    <div key={k} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                      <span style={{ fontSize: 11, color: S.gray500, textTransform: "capitalize" }}>{k.replace(/([A-Z])/g, " $1")}</span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: S.gray700 }}>{String(v)}</span>
                    </div>
                  ))}
                </>)}
                {card(<>
                  {sectionLabel("Evaluation Criteria")}
                  {extractedData.evaluationCriteria?.topPriorities?.length > 0 && <>
                    <p style={{ fontSize: 10, color: S.navy, fontWeight: 600, margin: "0 0 4px", textTransform: "uppercase" }}>Priorities</p>
                    {extractedData.evaluationCriteria.topPriorities.map((p, i) => <p key={i} style={{ fontSize: 11, color: S.gray600, margin: "0 0 3px" }}>&#x2022; {p}</p>)}
                  </>}
                  {extractedData.evaluationCriteria?.dealBreakers?.length > 0 && <>
                    <p style={{ fontSize: 10, color: S.error, fontWeight: 600, margin: "8px 0 4px", textTransform: "uppercase" }}>Deal Breakers</p>
                    {extractedData.evaluationCriteria.dealBreakers.map((d, i) => <p key={i} style={{ fontSize: 11, color: S.gray600, margin: "0 0 3px" }}>&#x2022; {d}</p>)}
                  </>}
                  {extractedData.evaluationCriteria?.greenFlags?.length > 0 && <>
                    <p style={{ fontSize: 10, color: S.success, fontWeight: 600, margin: "8px 0 4px", textTransform: "uppercase" }}>Green Flags</p>
                    {extractedData.evaluationCriteria.greenFlags.map((g, i) => <p key={i} style={{ fontSize: 11, color: S.gray600, margin: "0 0 3px" }}>&#x2022; {g}</p>)}
                  </>}
                </>)}
              </div>

              {extractedData.interviewStructure && card(<>
                {sectionLabel("Interview Structure")}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 10 }}>
                  {Object.entries(extractedData.interviewStructure).map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontSize: 10, color: S.gray400, textTransform: "capitalize", marginBottom: 2 }}>{k.replace(/([A-Z])/g, " $1")}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: S.gray700 }}>{v || "\u2014"}</div>
                    </div>
                  ))}
                </div>
              </>, { marginBottom: 20 })}

              <div style={{ display: "flex", gap: 10 }}>
                <button onClick={() => { setStep("interview"); setPhase(INTERVIEW_PHASES.length - 1); }} style={{
                  padding: "14px 28px", borderRadius: 12, border: `1px solid ${S.border}`,
                  background: "transparent", color: S.gray500, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
                }}>Continue Interview</button>
                <button onClick={publishProfile} style={{
                  flex: 1, padding: "14px", borderRadius: 12, border: "none",
                  background: `linear-gradient(135deg, ${S.navy}, ${S.navyLight})`,
                  color: S.white, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                  boxShadow: "0 4px 16px rgba(27,20,100,0.2)",
                }}>Publish to RAG Repository</button>
              </div>
            </>
          )}
        </div>
      )}

      {/* PUBLISHED */}
      {step === "published" && (
        <div style={{ maxWidth: 500, margin: "0 auto", padding: "80px 28px", textAlign: "center", animation: "fadeIn 0.3s ease" }}>
          <div style={{ width: 64, height: 64, borderRadius: 16, background: `linear-gradient(135deg, ${S.success}, #34D399)`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8, color: S.navy }}>Profile Published</h1>
          <p style={{ color: S.gray500, fontSize: 13, marginBottom: 6 }}>{company} &middot; {roleFunction} &middot; {roleLevel}</p>
          <p style={{ color: S.gray500, fontSize: 13, marginBottom: 6 }}>{extractedData?.questions?.length || 0} questions &middot; {interviewTypes.join(", ")}</p>
          <p style={{ color: S.gray400, fontSize: 12, marginBottom: 32 }}>
            This profile is now available in the RAG repository. Candidates interviewing for matching roles will receive simulations grounded in this data.
          </p>
          <button onClick={() => {
            setStep("profile"); setCompany(""); setIndustry(""); setRoleFunction(""); setRoleLevel("");
            setInterviewTypes([]); setInterviewerName(""); setInterviewerTitle("");
            setMsgs([]); setExtractedData(null); setPublished(false); setTyped("");
            convoRef.current = [];
          }} style={{
            padding: "14px 36px", borderRadius: 12, border: "none",
            background: `linear-gradient(135deg, ${S.navy}, ${S.navyLight})`,
            color: S.white, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
            boxShadow: "0 4px 16px rgba(27,20,100,0.2)",
          }}>Create Another Profile</button>
        </div>
      )}
    </div>
  );
}
