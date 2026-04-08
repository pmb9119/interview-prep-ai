import { useState, useRef, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import CareerNavigatorLogo from "./CareerNavigatorLogo";
import QuestionPredictions from "./QuestionPredictions";
import {
  INDUSTRIES, LEVELS, STAGES, ROLE_FUNCTIONS,
  INDUSTRY_MATRIX, SENIORITY_DISTRIBUTION, STAGE_DATA,
  predictQuestions, getRelevantChains,
} from "../data/questionIntelligence";

const RAG_DB = {
  google: { coverage: "strong", notes: "Structured rubric-based interviews. Googleyness + Leadership focus." },
  mckinsey: { coverage: "strong", notes: "Case-dominant. Interviewer-led with market sizing and frameworks." },
  amazon: { coverage: "strong", notes: "Leadership Principles-driven. Deep STAR probing on every question." },
  meta: { coverage: "partial", notes: "Product sense + execution. Metrics and trade-off thinking." },
  jpmorgan: { coverage: "partial", notes: "Structured behavioral with technical deep-dives." },
};

function findCompany(jd) {
  if (!jd) return null;
  const l = jd.toLowerCase();
  for (const k of Object.keys(RAG_DB)) if (l.includes(k)) return k;
  return null;
}

// Kaplan Brand Colors
const S = {
  navy: "#1B1464",
  navyDark: "#120E45",
  navyLight: "#2A2080",
  magenta: "#E6007E",
  magentaLight: "#FF2D9B",
  white: "#FFFFFF",
  bg: "#F8F9FC",
  gray50: "#F8F9FC",
  gray100: "#F0F1F6",
  gray200: "#E2E4ED",
  gray300: "#C5C8D8",
  gray400: "#9498B0",
  gray500: "#6B7094",
  gray600: "#4A4E6A",
  gray700: "#2E3148",
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",
  cardBg: "#FFFFFF",
  border: "#E2E4ED",
};

export default function InterviewPrepAI() {
  const [step, setStep] = useState("setup");
  const [resume, setResume] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [interviewType, setInterviewType] = useState("behavioral");
  const [duration, setDuration] = useState(30);
  const [difficulty, setDifficulty] = useState("standard");
  const [extraContext, setExtraContext] = useState("");
  const [interviewerRole, setInterviewerRole] = useState("");
  const [interviewerLevel, setInterviewerLevel] = useState("peer");
  const [ragMatch, setRagMatch] = useState(null);

  // Question Intelligence
  const [industry, setIndustry] = useState("");
  const [level, setLevel] = useState("");
  const [roleFunction, setRoleFunction] = useState("");
  const [stage, setStage] = useState("");
  const [predictions, setPredictions] = useState([]);

  const [msgs, setMsgs] = useState([]);
  const [thinking, setThinking] = useState(false);
  const [started, setStarted] = useState(false);
  const [time, setTime] = useState(0);
  const [qCount, setQCount] = useState(0);
  const [typed, setTyped] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [fbLoading, setFbLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  // Demo mode - auto-generates candidate responses
  const [demoMode, setDemoMode] = useState(false);
  const demoRef = useRef(false);

  // Audio mode
  const [audioMode, setAudioMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef(null);
  const audioRef = useRef(null);

  const convoRef = useRef([]);
  const timerRef = useRef(null);
  const endRef = useRef(null);

  // ElevenLabs TTS
  const speakText = useCallback(async (text) => {
    const key = import.meta.env.VITE_ELEVENLABS_API_KEY;
    if (!key) return;
    setIsSpeaking(true);
    try {
      const r = await fetch("https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM", {
        method: "POST",
        headers: { "Content-Type": "application/json", "xi-api-key": key },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2",
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      });
      if (!r.ok) { setIsSpeaking(false); return; }
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      if (audioRef.current) { audioRef.current.pause(); URL.revokeObjectURL(audioRef.current.src); }
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => { setIsSpeaking(false); URL.revokeObjectURL(url); };
      audio.onerror = () => { setIsSpeaking(false); URL.revokeObjectURL(url); };
      audio.play();
    } catch { setIsSpeaking(false); }
  }, []);

  // Web Speech API STT
  const startListening = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setApiError("Speech recognition not supported in this browser."); return; }
    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    let finalTranscript = "";
    recognition.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalTranscript += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      setTyped(finalTranscript + interim);
    };
    recognition.onend = () => { setIsListening(false); };
    recognition.onerror = () => { setIsListening(false); };
    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
    setTyped("");
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setIsListening(false);
  }, []);

  useEffect(() => {
    if (jobDesc) { const c = findCompany(jobDesc); setRagMatch(c ? { company: c, ...RAG_DB[c] } : null); }
    else setRagMatch(null);
  }, [jobDesc]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  useEffect(() => {
    if (step === "interview" && started) {
      timerRef.current = setInterval(() => setTime(t => t + 1), 1000);
      return () => clearInterval(timerRef.current);
    }
  }, [step, started]);

  const fmt = s => `${String(Math.floor(s/60)).padStart(2,"0")}:${String(s%60).padStart(2,"0")}`;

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
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system, messages }),
      });
      if (!r.ok) {
        const errText = await r.text();
        console.error("API error:", r.status, errText);
        setApiError(`API returned ${r.status}. The interview simulation requires the Anthropic API.`);
        return null;
      }
      const d = await r.json();
      const text = d.content?.filter(b => b.type === "text").map(b => b.text).join("") || null;
      if (!text) { setApiError("Empty response from API."); return null; }
      return text;
    } catch (e) {
      console.error("Fetch error:", e);
      setApiError("Network error calling API: " + e.message);
      return null;
    }
  }, []);

  const sysPrompt = useCallback(() => {
    const rag = ragMatch ? `\nCOMPANY INTEL: ${ragMatch.company} (${ragMatch.coverage} coverage). ${ragMatch.notes} Use this to shape questions authentically.` : "";
    const levelDescriptions = {
      "peer": "You are a peer-level interviewer — collaborative tone, evaluating whether this person would be a strong teammate.",
      "hiring_manager": "You are the hiring manager for this role — you own the headcount and are evaluating fit, capability, and growth potential.",
      "skip_level": "You are a skip-level interviewer (the hiring manager's boss) — evaluating strategic thinking, leadership potential, and organizational fit.",
      "hr": "You are an HR/People team interviewer — evaluating culture fit, values alignment, communication skills, and potential red flags.",
      "executive": "You are a senior executive (VP or C-level) — your time is limited and your bar is high. Sharp, concise questions.",
      "panel": "You are the lead interviewer in a panel setting — occasionally other panelists jump in with follow-ups.",
    };
    const roleContext = interviewerRole ? `\nYour specific role/title: ${interviewerRole}.` : "";
    const levelContext = levelDescriptions[interviewerLevel] || levelDescriptions["peer"];

    // Question Intelligence: predicted questions for this context
    const topQuestions = predictions.length > 0 ? predictions : predictQuestions({ industry, roleFunction, level, stage, interviewerLevel }, 10);
    const questionList = topQuestions.slice(0, 10).map((q, i) => `${i+1}. [${q.tier}, ${q.confidence}%] ${q.text}`).join("\n");

    // Progression chains relevant to this context
    const chains = getRelevantChains({ industry, level });
    const chainText = chains.slice(0, 5).map(c => `- ${c.name}: ${c.trigger} → ${c.steps.join(" → ")}`).join("\n");

    // Industry question distribution
    const indMatrix = industry ? INDUSTRY_MATRIX[industry] : null;
    const indDistText = indMatrix ? `\nINDUSTRY QUESTION MIX (${industry}): Behavioral ${indMatrix.behavioral}%, Technical ${indMatrix.technical}%, Case ${indMatrix.case}%, Culture Fit ${indMatrix.cultureFit}%, Strategic ${indMatrix.strategic}%, Situational ${indMatrix.situational}%` : "";

    // Seniority distribution
    const senDist = level ? SENIORITY_DISTRIBUTION[level] : null;
    const senText = senDist ? `\nSENIORITY MIX (${level}): Behavioral ${senDist.behavioral}%, Technical ${senDist.technical}%, Strategic ${senDist.strategic}%, Culture Fit ${senDist.cultureFit}%` : "";

    // Stage info
    const stageInfo = stage ? STAGE_DATA[stage] : null;
    const stageText = stageInfo ? `\nSTAGE (${stage}, ${stageInfo.predictability}% predictable): Behavioral ${stageInfo.behavioral}%, Technical ${stageInfo.technical}%, Strategic ${stageInfo.strategic}%, Culture Fit ${stageInfo.cultureFit}%` : "";

    return `You are a realistic job interviewer conducting a ${interviewType} interview.

INTERVIEWER PERSONA:
${levelContext}${roleContext}
When you introduce yourself, use a realistic name and title consistent with this persona.

RESUME: ${resume}

JOB DESCRIPTION: ${jobDesc}

CONFIG: Type=${interviewType}, Difficulty=${difficulty}, Duration=${duration}min, Extra=${extraContext||"none"}${rag}
${industry ? `Industry: ${industry}` : ""}${level ? `, Candidate Level: ${level}` : ""}${roleFunction ? `, Function: ${roleFunction}` : ""}${stage ? `, Stage: ${stage}` : ""}
${indDistText}${senText}${stageText}

PREDICTED HIGH-PROBABILITY QUESTIONS (use these as your primary question bank, adapting naturally):
${questionList}

FOLLOW-UP PROGRESSION CHAINS (use these patterns when probing deeper):
${chainText}

RULES:
- Stay in character as the interviewer at all times
- Ask ONE question per turn, wait for response
- Start with brief intro (your name, role, interview structure)
- Draw primarily from the predicted questions above, but adapt wording naturally
- Use the question type distribution for your industry/seniority/stage to guide variety
- When a candidate gives a vague answer, use a relevant progression chain to probe deeper
- Progress: rapport > core competency > deeper probing > wrap-up
- Probe vague answers for specifics, metrics, outcomes
- If "intense" difficulty, push back and challenge weak answers
- Keep responses to 2-4 sentences max
- After 5-7 questions, begin wrapping up
- NEVER break character or mention you are AI`;
  }, [resume, jobDesc, interviewType, duration, difficulty, extraContext, ragMatch, interviewerRole, interviewerLevel, industry, level, roleFunction, stage, predictions]);

  // Keep demoRef in sync with demoMode state
  useEffect(() => { demoRef.current = demoMode; }, [demoMode]);

  const sendRef = useRef(null);

  const demoPrompt = useCallback(() => `You are a job candidate in a mock interview. Respond naturally and convincingly as this person.

RESUME: ${resume}

RULES:
- Answer in first person as the candidate described in the resume
- Give specific, realistic answers with concrete details from the resume
- Use the STAR method when appropriate (Situation, Task, Action, Result)
- Include realistic metrics, team sizes, and outcomes
- Sound natural and conversational, not robotic
- Keep answers to 3-5 sentences
- Show personality — be confident but not arrogant`, [resume]);

  const triggerDemoResponse = useCallback(async () => {
    if (!demoRef.current) return;
    await new Promise(r => setTimeout(r, 1800));
    if (!demoRef.current) return;
    // Build convo from interviewer's perspective (swap roles for the candidate AI)
    const demoConvo = convoRef.current.map(m => ({
      role: m.role === "assistant" ? "user" : "assistant",
      content: m.content,
    }));
    const reply = await callAI(demoConvo, demoPrompt());
    if (reply && demoRef.current && sendRef.current) {
      sendRef.current(reply);
    }
  }, [callAI, demoPrompt]);

  const send = useCallback(async (text) => {
    if (!text.trim() || thinking) return;
    const userMsg = { role: "user", text: text.trim(), time };
    setMsgs(p => [...p, userMsg]);
    convoRef.current.push({ role: "user", content: text.trim() });
    setTyped("");
    setThinking(true);
    const ai = await callAI(convoRef.current, sysPrompt());
    if (ai) {
      convoRef.current.push({ role: "assistant", content: ai });
      setMsgs(p => [...p, { role: "assistant", text: ai, time }]);
      setQCount(q => q + 1);
      if (audioMode) speakText(ai);
      if (demoRef.current) triggerDemoResponse();
    }
    setThinking(false);
  }, [time, thinking, callAI, sysPrompt, audioMode, speakText, triggerDemoResponse]);

  // Keep sendRef in sync
  useEffect(() => { sendRef.current = send; }, [send]);

  const begin = useCallback(async () => {
    setStarted(true);
    setThinking(true);
    const ai = await callAI(
      [{ role: "user", content: "Please begin the interview. Introduce yourself and start." }],
      sysPrompt()
    );
    if (ai) {
      convoRef.current = [
        { role: "user", content: "Please begin the interview." },
        { role: "assistant", content: ai },
      ];
      setMsgs([{ role: "assistant", text: ai, time: 0 }]);
      if (audioMode) speakText(ai);
      if (demoRef.current) triggerDemoResponse();
    }
    setThinking(false);
  }, [callAI, sysPrompt, audioMode, speakText, triggerDemoResponse]);

  const endSession = useCallback(async () => {
    clearInterval(timerRef.current);
    setStep("feedback");
    setFbLoading(true);
    const transcript = convoRef.current
      .map(m => `${m.role === "user" ? "CANDIDATE" : "INTERVIEWER"}: ${m.content}`)
      .join("\n\n");
    const ai = await callAI(
      [{ role: "user", content: `Interview transcript:\n\n${transcript}\n\nBreak character. As an interview coach, analyze this session. Return ONLY valid JSON (no markdown, no backticks):\n{"overallScore":<1-100>,"summary":"<2-3 sentences>","dimensions":[{"name":"Content Quality","score":<1-100>,"feedback":"..."},{"name":"Structure","score":<1-100>,"feedback":"..."},{"name":"Specificity","score":<1-100>,"feedback":"..."},{"name":"Communication","score":<1-100>,"feedback":"..."},{"name":"Confidence","score":<1-100>,"feedback":"..."},{"name":"Role Relevance","score":<1-100>,"feedback":"..."}],"strengths":["...","...","..."],"improvements":["...","...","..."],"questionBreakdown":[{"question":"...","assessment":"...","modelAnswer":"..."}],"nextSteps":["...","...","..."]}` }],
      "Expert interview coach. Return ONLY valid JSON. No markdown. No backticks. No explanation."
    );
    if (ai) {
      try { setFeedback(JSON.parse(ai.replace(/```json|```/g, "").trim())); }
      catch { setFeedback(makeFallbackFeedback()); }
    } else { setFeedback(makeFallbackFeedback()); }
    setFbLoading(false);
  }, [callAI]);

  const makeFallbackFeedback = () => ({
    overallScore: 65, summary: "Session completed. Review the transcript for specific areas to improve.",
    dimensions: [
      { name: "Content Quality", score: 68, feedback: "Add more specific examples." },
      { name: "Structure", score: 62, feedback: "Use STAR consistently." },
      { name: "Specificity", score: 58, feedback: "Include metrics." },
      { name: "Communication", score: 72, feedback: "Clear overall." },
      { name: "Confidence", score: 70, feedback: "Reduce fillers." },
      { name: "Role Relevance", score: 66, feedback: "Tie to requirements." },
    ],
    strengths: ["Completed interview", "Engaged with questions", "Practiced under pressure"],
    improvements: ["Add quantitative results", "Use STAR method", "Research company deeply"],
    questionBreakdown: [], nextSteps: ["Practice again", "Prepare 5 STAR stories", "Research the company"],
  });

  const reset = (full) => {
    setStep(full ? "setup" : "configure");
    setMsgs([]); setTime(0); setStarted(false); setQCount(0);
    setFeedback(null); setTyped(""); setApiError(null);
    setIsListening(false); setIsSpeaking(false);
    if (recognitionRef.current) recognitionRef.current.stop();
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    convoRef.current = [];
    if (full) { setResume(""); setJobDesc(""); setRagMatch(null); setInterviewerRole(""); setInterviewerLevel("peer"); setIndustry(""); setLevel(""); setRoleFunction(""); setStage(""); setPredictions([]); }
  };

  const ScoreRing = ({ score, size = 110 }) => {
    const r = (size - 8) / 2, c = 2 * Math.PI * r;
    const color = score >= 80 ? S.success : score >= 60 ? S.warning : S.error;
    return (
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={S.gray200} strokeWidth={8} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={8}
          strokeDasharray={c} strokeDashoffset={c - (score / 100) * c} strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 1s ease" }} />
        <text x={size/2} y={size/2} textAnchor="middle" dominantBaseline="central" fill={S.navy}
          fontSize={size * 0.28} fontWeight="700" style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>{score}</text>
      </svg>
    );
  };

  const btn = (label, onClick, primary, disabled, stretch) => (
    <button onClick={onClick} disabled={disabled} style={{
      padding: "14px 28px", borderRadius: 12,
      border: primary ? "none" : `1px solid ${S.border}`,
      background: primary ? (disabled ? S.gray200 : `linear-gradient(135deg, ${S.magenta}, ${S.magentaLight})`) : S.white,
      color: primary ? (disabled ? S.gray400 : S.white) : S.gray500,
      fontSize: 14, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer",
      fontFamily: "inherit", transition: "all 0.2s", flex: stretch ? 1 : undefined,
      boxShadow: primary && !disabled ? "0 4px 16px rgba(230, 0, 126, 0.25)" : "none",
    }}>{label}</button>
  );

  const pill = (label, active, onClick) => (
    <button onClick={onClick} style={{
      padding: "8px 18px", borderRadius: 30, fontSize: 13, fontWeight: 500, cursor: "pointer",
      border: active ? `2px solid ${S.magenta}` : `1px solid ${S.border}`,
      background: active ? "rgba(230, 0, 126, 0.06)" : S.white,
      color: active ? S.magenta : S.gray500, transition: "all 0.2s", fontFamily: "inherit",
    }}>{label}</button>
  );

  const card = (children, style) => (
    <div style={{
      background: S.cardBg, border: `1px solid ${S.border}`, borderRadius: 16, padding: 20,
      boxShadow: "0 2px 8px rgba(27, 20, 100, 0.04)", ...style
    }}>{children}</div>
  );

  const sectionLabel = (text) => (
    <div style={{ fontSize: 11, fontWeight: 600, color: S.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 10 }}>{text}</div>
  );

  return (
    <div style={{ minHeight: "100vh", background: S.bg, color: S.gray700, fontFamily: "'Inter', sans-serif" }}>
      {/* Header */}
      <div style={{
        padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between",
        borderBottom: `1px solid ${S.border}`, background: S.white,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Link to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center" }}>
            <CareerNavigatorLogo size="small" />
          </Link>
          <div style={{ width: 1, height: 24, background: S.gray200 }} />
          <span style={{ fontSize: 14, fontWeight: 600, color: S.navy }}>Interview Intelligence</span>
        </div>
        <div style={{ display: "flex", gap: 3 }}>
          {["Setup", "Config", "Intel", "Interview", "Feedback"].map((s, i) => {
            const idx = ["setup","configure","intelligence","interview","feedback"].indexOf(step);
            return (
              <div key={s} style={{ display: "flex", alignItems: "center", gap: 3 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: "50%", fontSize: 10, fontWeight: 600,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: idx === i ? S.magenta : idx > i ? "rgba(230,0,126,0.12)" : S.gray100,
                  color: idx === i ? S.white : idx > i ? S.magenta : S.gray400,
                }}>{i + 1}</div>
                {i < 4 && <div style={{ width: 16, height: 1, background: idx > i ? "rgba(230,0,126,0.3)" : S.gray200 }} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Global error */}
      {apiError && (
        <div style={{ maxWidth: 700, margin: "12px auto", padding: "12px 16px", borderRadius: 10, background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)", fontSize: 13, color: S.error }}>
          {apiError}
        </div>
      )}

      {/* SETUP */}
      {step === "setup" && (
        <div style={{ maxWidth: 740, margin: "0 auto", padding: "36px 28px", animation: "fadeIn 0.3s ease" }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, color: S.navy }}>Set up your interview</h1>
          <p style={{ color: S.gray500, fontSize: 13, marginBottom: 28 }}>Paste your resume and the job description.</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            {[["Resume", resume, setResume, "Paste resume..."], ["Job Description", jobDesc, setJobDesc, "Paste JD..."]].map(([label, val, setter, ph]) => (
              <div key={label}>
                {sectionLabel(label)}
                <textarea value={val} onChange={e => setter(e.target.value)} placeholder={ph}
                  style={{ width: "100%", height: 240, padding: 14, borderRadius: 12, background: S.white, border: `1px solid ${S.border}`, color: S.gray700, fontSize: 12, lineHeight: 1.6, resize: "none", fontFamily: "monospace", boxSizing: "border-box" }} />
              </div>
            ))}
          </div>
          {ragMatch && (
            <div style={{ padding: "14px 18px", borderRadius: 12, marginBottom: 20, background: "rgba(230,0,126,0.04)", border: "1px solid rgba(230,0,126,0.15)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                <div style={{ width: 7, height: 7, borderRadius: "50%", background: ragMatch.coverage === "strong" ? S.success : S.warning }} />
                <span style={{ fontSize: 12, fontWeight: 600, color: S.magenta }}>{ragMatch.coverage === "strong" ? "Strong" : "Partial"} intel: {ragMatch.company.charAt(0).toUpperCase() + ragMatch.company.slice(1)}</span>
              </div>
              <p style={{ fontSize: 11, color: S.gray500, margin: 0 }}>{ragMatch.notes}</p>
            </div>
          )}
          {btn("Continue", () => setStep("configure"), true, !resume.trim() || !jobDesc.trim())}
        </div>
      )}

      {/* CONFIGURE */}
      {step === "configure" && (
        <div style={{ maxWidth: 740, margin: "0 auto", padding: "36px 28px", animation: "fadeIn 0.3s ease" }}>
          <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 4, color: S.navy }}>Configure</h1>
          <p style={{ color: S.gray500, fontSize: 13, marginBottom: 28 }}>
            Choose type, duration, and intensity.
            {ragMatch && <span style={{ color: S.magenta }}> Using {ragMatch.company} intel.</span>}
          </p>
          {card(<>
            {sectionLabel("Interview Type")}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {[["behavioral","Behavioral"],["technical","Technical"],["case","Case Study"],["situational","Situational"],["culture","Culture Fit"]].map(([id,l]) =>
                pill(l, interviewType===id, () => setInterviewType(id))
              )}
            </div>
          </>, { marginBottom: 16 })}
          {card(<>
            {sectionLabel("Who's interviewing you?")}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {[["peer","Peer / Team Member"],["hiring_manager","Hiring Manager"],["skip_level","Skip-Level"],["hr","HR / People"],["executive","Executive"],["panel","Panel"]].map(([id,l]) =>
                pill(l, interviewerLevel===id, () => setInterviewerLevel(id))
              )}
            </div>
            {sectionLabel("Interviewer's role/title (optional)")}
            <input type="text" value={interviewerRole} onChange={e => setInterviewerRole(e.target.value)}
              placeholder="e.g., 'VP of Engineering', 'Director of Product'..."
              style={{ width: "100%", padding: "10px 12px", borderRadius: 10, background: S.white, border: `1px solid ${S.border}`, color: S.gray700, fontSize: 12, fontFamily: "inherit", boxSizing: "border-box" }} />
            <p style={{ fontSize: 11, color: S.gray400, marginTop: 6, marginBottom: 0 }}>
              {interviewerLevel === "peer" && "Collaborative tone. Evaluating teamwork, technical depth, working style."}
              {interviewerLevel === "hiring_manager" && "Owns the headcount. Evaluating capability, impact, day-one readiness."}
              {interviewerLevel === "skip_level" && "Big-picture focus. Strategic thinking, leadership potential."}
              {interviewerLevel === "hr" && "Culture fit, values, behavioral questions, conflict resolution."}
              {interviewerLevel === "executive" && "Sharp, concise, high bar. Strategic thinking, business judgment."}
              {interviewerLevel === "panel" && "Multiple perspectives. Lead interviewer with shifts from other panelists."}
            </p>
          </>, { marginBottom: 16 })}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            {card(<>{sectionLabel("Duration")}<div style={{ display:"flex",gap:6 }}>{[15,30,45].map(d => pill(`${d} min`, duration===d, () => setDuration(d)))}</div></>)}
            {card(<>{sectionLabel("Difficulty")}<div style={{ display:"flex",gap:6 }}>{["standard","challenging","intense"].map(d => pill(d, difficulty===d, () => setDifficulty(d)))}</div></>)}
          </div>
          {card(<>
            {sectionLabel("Industry")}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {INDUSTRIES.map(ind => pill(ind, industry === ind, () => setIndustry(industry === ind ? "" : ind)))}
            </div>
            {sectionLabel("Seniority Level")}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {LEVELS.map(l => pill(l, level === l, () => setLevel(level === l ? "" : l)))}
            </div>
            {sectionLabel("Role Function")}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
              {ROLE_FUNCTIONS.map(rf => pill(rf, roleFunction === rf, () => setRoleFunction(roleFunction === rf ? "" : rf)))}
            </div>
            {sectionLabel("Interview Stage")}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {STAGES.map(s => pill(s, stage === s, () => setStage(stage === s ? "" : s)))}
            </div>
          </>, { marginBottom: 16 })}
          {card(<>
            {sectionLabel("Additional context (optional)")}
            <textarea value={extraContext} onChange={e => setExtraContext(e.target.value)}
              placeholder="e.g., 'Panel with hiring manager', 'Focus on leadership principles'..."
              style={{ width: "100%", height: 60, padding: 12, borderRadius: 10, background: S.gray50, border: `1px solid ${S.border}`, color: S.gray700, fontSize: 12, resize: "none", fontFamily: "inherit", boxSizing: "border-box" }} />
          </>, { marginBottom: 20 })}
          <div style={{ display: "flex", gap: 10 }}>
            {btn("Back", () => setStep("setup"), false, false, false)}
            {btn("View Question Intelligence", () => {
              const preds = predictQuestions({ industry, roleFunction, level, stage, interviewerLevel }, 20);
              setPredictions(preds);
              setStep("intelligence");
            }, true, false, true)}
          </div>
        </div>
      )}

      {/* INTELLIGENCE */}
      {step === "intelligence" && (
        <div style={{ maxWidth: 740, margin: "0 auto", padding: "36px 28px", animation: "fadeIn 0.3s ease" }}>
          <QuestionPredictions predictions={predictions} stage={stage} onClose={null} />
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            {btn("Back to Config", () => setStep("configure"), false, false, false)}
            {btn("Start Interview", () => setStep("interview"), true, false, true)}
          </div>
        </div>
      )}

      {/* INTERVIEW */}
      {step === "interview" && (
        <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 57px)", animation: "fadeIn 0.3s ease" }}>
          <div style={{ padding: "10px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${S.border}`, background: S.white }}>
            <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
              <span style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 600, color: S.magenta }}>{fmt(time)}</span>
              <span style={{ fontSize: 11, color: S.gray400 }}>{interviewType} &middot; {interviewerLevel.replace("_"," ")} &middot; {duration}min &middot; {difficulty}</span>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {/* Interviewer voice toggle */}
              <button onClick={() => { setAudioMode(!audioMode); if (audioRef.current) audioRef.current.pause(); }}
                title={audioMode ? "Interviewer: Voice (click to switch to text)" : "Interviewer: Text (click to switch to voice)"}
                style={{
                  display: "flex", alignItems: "center", gap: 5, padding: "5px 12px", borderRadius: 8,
                  border: `1px solid ${audioMode ? S.magenta : S.border}`,
                  background: audioMode ? "rgba(230,0,126,0.06)" : S.white,
                  color: audioMode ? S.magenta : S.gray400, fontSize: 10, fontWeight: 600,
                  cursor: "pointer", fontFamily: "inherit",
                }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                  {audioMode && <><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></>}
                  {!audioMode && <><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></>}
                </svg>
                {audioMode ? "Voice" : "Text"}
              </button>
              {isSpeaking && (
                <span style={{ fontSize: 10, color: S.magenta, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ display: "inline-flex", gap: 2 }}>
                    {[0,1,2].map(i => <span key={i} style={{ width: 3, height: 10, borderRadius: 1, background: S.magenta, animation: `blink 0.8s ease ${i*0.15}s infinite` }} />)}
                  </span>
                  Speaking
                </span>
              )}
              {started && <button onClick={endSession} style={{ padding: "5px 14px", borderRadius: 8, border: "1px solid rgba(239,68,68,0.3)", background: "rgba(239,68,68,0.06)", color: S.error, fontSize: 10, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>End</button>}
            </div>
          </div>

          {!started ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, padding: "0 28px" }}>
              <h2 style={{ fontSize: 22, fontWeight: 700, margin: 0, color: S.navy }}>Choose your interview mode</h2>
              <p style={{ color: S.gray500, fontSize: 13, textAlign: "center", maxWidth: 440, lineHeight: 1.6, margin: 0 }}>
                Select how the interviewer communicates with you, and how you'd like to respond. You can switch either at any time during the interview.
              </p>

              {/* Interviewer output mode */}
              <div style={{ width: "100%", maxWidth: 440 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: S.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8 }}>Interviewer output</div>
                <div style={{ display: "flex", gap: 10 }}>
                  <button onClick={() => setAudioMode(false)} style={{
                    flex: 1, padding: "16px 14px", borderRadius: 12, cursor: "pointer", fontFamily: "inherit",
                    border: !audioMode ? `2px solid ${S.magenta}` : `1px solid ${S.border}`,
                    background: !audioMode ? "rgba(230,0,126,0.04)" : S.white,
                    textAlign: "center", transition: "all 0.2s",
                  }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={!audioMode ? S.magenta : S.gray400} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 6 }}>
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <div style={{ fontSize: 13, fontWeight: 600, color: !audioMode ? S.navy : S.gray500 }}>Text only</div>
                    <div style={{ fontSize: 11, color: S.gray400, marginTop: 2 }}>Read responses on screen</div>
                  </button>
                  <button onClick={() => setAudioMode(true)} style={{
                    flex: 1, padding: "16px 14px", borderRadius: 12, cursor: "pointer", fontFamily: "inherit",
                    border: audioMode ? `2px solid ${S.magenta}` : `1px solid ${S.border}`,
                    background: audioMode ? "rgba(230,0,126,0.04)" : S.white,
                    textAlign: "center", transition: "all 0.2s",
                  }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={audioMode ? S.magenta : S.gray400} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: 6 }}>
                      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                      <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
                    </svg>
                    <div style={{ fontSize: 13, fontWeight: 600, color: audioMode ? S.navy : S.gray500 }}>Voice</div>
                    <div style={{ fontSize: 11, color: S.gray400, marginTop: 2 }}>Hear responses spoken aloud</div>
                  </button>
                </div>
              </div>

              {/* Candidate input mode info */}
              <div style={{ width: "100%", maxWidth: 440 }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: S.gray400, letterSpacing: 0.5, textTransform: "uppercase", marginBottom: 8 }}>Your input</div>
                <div style={{
                  padding: "14px 16px", borderRadius: 12, background: "rgba(27,20,100,0.03)",
                  border: `1px solid ${S.border}`, display: "flex", alignItems: "center", gap: 12,
                }}>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={S.gray500} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>
                    </svg>
                    <span style={{ color: S.gray300 }}>+</span>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={S.gray500} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                      <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: S.gray700 }}>Type or speak — your choice</div>
                    <div style={{ fontSize: 11, color: S.gray400, marginTop: 2 }}>
                      {audioMode
                        ? "A mic button will appear alongside the text input. Use either at any time."
                        : "Select Voice above to enable the mic button, or type your responses."}
                    </div>
                  </div>
                </div>
              </div>

              {/* Demo mode toggle */}
              <div style={{ width: "100%", maxWidth: 440 }}>
                <button onClick={() => setDemoMode(!demoMode)} style={{
                  width: "100%", padding: "12px 16px", borderRadius: 12, cursor: "pointer", fontFamily: "inherit",
                  border: demoMode ? `2px solid ${S.navy}` : `1px solid ${S.border}`,
                  background: demoMode ? "rgba(27,20,100,0.04)" : S.white,
                  display: "flex", alignItems: "center", gap: 12, textAlign: "left", transition: "all 0.2s",
                }}>
                  <div style={{
                    width: 36, height: 20, borderRadius: 10, position: "relative", flexShrink: 0,
                    background: demoMode ? S.navy : S.gray200, transition: "background 0.2s",
                  }}>
                    <div style={{
                      width: 16, height: 16, borderRadius: 8, background: S.white,
                      position: "absolute", top: 2, left: demoMode ? 18 : 2, transition: "left 0.2s",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    }} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: demoMode ? S.navy : S.gray500 }}>Demo Mode</div>
                    <div style={{ fontSize: 11, color: S.gray400, marginTop: 1 }}>
                      AI auto-responds as the candidate using the resume. Great for demos and walkthroughs.
                    </div>
                  </div>
                </button>
              </div>

              <div style={{ marginTop: 4 }}>
                {btn("Begin Interview", begin, true)}
              </div>
              <p style={{ fontSize: 11, color: S.gray400, margin: 0, textAlign: "center" }}>
                You can switch between text and voice at any time using the controls in the toolbar.
              </p>
            </div>
          ) : (
            <>
              <div style={{ flex: 1, overflow: "auto", padding: "20px 28px", background: S.gray50 }}>
                <div style={{ maxWidth: 640, margin: "0 auto" }}>
                  {msgs.map((m, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 14 }}>
                      <div style={{
                        maxWidth: "78%", padding: "12px 16px", borderRadius: 14,
                        background: m.role === "user" ? "rgba(230,0,126,0.06)" : S.white,
                        border: `1px solid ${m.role === "user" ? "rgba(230,0,126,0.15)" : S.border}`,
                        boxShadow: "0 1px 4px rgba(27,20,100,0.04)",
                      }}>
                        <div style={{ fontSize: 9, fontWeight: 600, color: m.role === "user" ? S.magenta : S.gray400, marginBottom: 5, textTransform: "uppercase", letterSpacing: 0.5 }}>
                          {m.role === "user" ? "You" : "Interviewer"} &middot; {fmt(m.time)}
                        </div>
                        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.65, color: S.gray700 }}>{m.text}</p>
                      </div>
                    </div>
                  ))}
                  {thinking && (
                    <div style={{ display: "flex", justifyContent: "flex-start", marginBottom: 14 }}>
                      <div style={{ padding: "12px 16px", borderRadius: 14, background: S.white, border: `1px solid ${S.border}` }}>
                        <div style={{ display: "flex", gap: 5 }}>
                          {[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: S.magenta, animation: `blink 1.2s ease-in-out ${i*0.2}s infinite` }} />)}
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={endRef} />
                </div>
              </div>
              <div style={{ padding: "14px 28px", borderTop: `1px solid ${S.border}`, background: S.white }}>
                <div style={{ maxWidth: 640, margin: "0 auto", display: "flex", gap: 8, alignItems: "center" }}>
                  {/* Mic button (audio mode) */}
                  {audioMode && (
                    <button onClick={isListening ? stopListening : startListening}
                      disabled={thinking || isSpeaking}
                      style={{
                        width: 44, height: 44, borderRadius: 12, border: "none", flexShrink: 0,
                        background: isListening
                          ? `linear-gradient(135deg, ${S.error}, #F87171)`
                          : (thinking || isSpeaking) ? S.gray100
                          : `linear-gradient(135deg, ${S.magenta}, ${S.magentaLight})`,
                        color: (thinking || isSpeaking) ? S.gray400 : S.white,
                        cursor: (thinking || isSpeaking) ? "not-allowed" : "pointer",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        boxShadow: isListening ? "0 0 0 3px rgba(239,68,68,0.3)" : "none",
                        animation: isListening ? "pulse 1.5s ease infinite" : "none",
                      }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                        <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                        <line x1="12" y1="19" x2="12" y2="23"/>
                        <line x1="8" y1="23" x2="16" y2="23"/>
                      </svg>
                    </button>
                  )}
                  <input type="text" value={typed} onChange={e => setTyped(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !thinking) { if (isListening) stopListening(); send(typed); } }}
                    placeholder={isListening ? "Listening... speak now" : thinking ? "Interviewer is thinking..." : isSpeaking ? "Interviewer is speaking..." : audioMode ? "Speak or type your response..." : "Type your response and press Enter..."}
                    disabled={thinking}
                    style={{
                      flex: 1, padding: "12px 14px", borderRadius: 10, background: S.gray50,
                      border: `1px solid ${isListening ? S.magenta : S.border}`, color: S.gray700, fontSize: 13,
                      fontFamily: "inherit", boxSizing: "border-box", opacity: thinking ? 0.5 : 1,
                    }} />
                  <button onClick={() => { if (isListening) stopListening(); send(typed); }} disabled={!typed.trim() || thinking} style={{
                    padding: "12px 20px", borderRadius: 10, border: "none",
                    background: typed.trim() && !thinking ? `linear-gradient(135deg, ${S.magenta}, ${S.magentaLight})` : S.gray100,
                    color: typed.trim() && !thinking ? S.white : S.gray400,
                    fontSize: 13, fontWeight: 700, cursor: typed.trim() && !thinking ? "pointer" : "not-allowed",
                    fontFamily: "inherit",
                  }}>Send</button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* FEEDBACK */}
      {step === "feedback" && (
        <div style={{ maxWidth: 740, margin: "0 auto", padding: "36px 28px", animation: "fadeIn 0.3s ease" }}>
          {fbLoading ? (
            <div style={{ textAlign: "center", paddingTop: 60 }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: `linear-gradient(135deg, ${S.navy}, ${S.navyLight})`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
              <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 6, color: S.navy }}>Analyzing...</h2>
              <p style={{ color: S.gray500, fontSize: 13 }}>Generating feedback across 6 dimensions</p>
              <div style={{ display: "flex", justifyContent: "center", gap: 6, marginTop: 24 }}>
                {[0,1,2].map(i => <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: S.magenta, animation: `blink 1s ease ${i*0.15}s infinite` }} />)}
              </div>
            </div>
          ) : feedback && (
            <>
              <div style={{ textAlign: "center", marginBottom: 32 }}>
                <h1 style={{ fontSize: 26, fontWeight: 700, marginBottom: 6, color: S.navy }}>Interview Complete</h1>
                <p style={{ color: S.gray500, fontSize: 13 }}>{fmt(time)} &middot; {qCount} exchanges &middot; {interviewType}</p>
              </div>
              {card(
                <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
                  <ScoreRing score={feedback.overallScore} />
                  <div style={{ flex: 1 }}>
                    {sectionLabel("Overall")}
                    <p style={{ fontSize: 13, lineHeight: 1.6, color: S.gray600, margin: 0 }}>{feedback.summary}</p>
                  </div>
                </div>, { marginBottom: 16 }
              )}
              {card(<>
                {sectionLabel("Dimensions")}
                {feedback.dimensions?.map((d, i) => (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 12, fontWeight: 500, color: S.gray700 }}>{d.name}</span>
                      <span style={{ fontSize: 12, fontWeight: 700, color: d.score >= 80 ? S.success : d.score >= 60 ? S.warning : S.error }}>{d.score}</span>
                    </div>
                    <div style={{ height: 3, borderRadius: 2, background: S.gray100, overflow: "hidden", marginBottom: 3 }}>
                      <div style={{ height: "100%", borderRadius: 2, width: `${d.score}%`, background: d.score >= 80 ? S.success : d.score >= 60 ? S.warning : S.error, transition: "width 1s ease" }} />
                    </div>
                    <p style={{ fontSize: 11, color: S.gray500, margin: 0 }}>{d.feedback}</p>
                  </div>
                ))}
              </>, { marginBottom: 16 })}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                {card(<>
                  <div style={{ fontSize: 11, fontWeight: 600, color: S.success, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Strengths</div>
                  {feedback.strengths?.map((s,i) => <p key={i} style={{ fontSize: 12, color: S.gray600, marginBottom: 6, lineHeight: 1.4 }}>&#x2022; {s}</p>)}
                </>)}
                {card(<>
                  <div style={{ fontSize: 11, fontWeight: 600, color: S.warning, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10 }}>Improve</div>
                  {feedback.improvements?.map((s,i) => <p key={i} style={{ fontSize: 12, color: S.gray600, marginBottom: 6, lineHeight: 1.4 }}>&#x2022; {s}</p>)}
                </>)}
              </div>
              {feedback.questionBreakdown?.length > 0 && card(<>
                {sectionLabel("Question Breakdown")}
                {feedback.questionBreakdown.map((q, i) => (
                  <div key={i} style={{ marginBottom: 14, paddingBottom: 14, borderBottom: i < feedback.questionBreakdown.length - 1 ? `1px solid ${S.border}` : "none" }}>
                    <p style={{ fontSize: 12, fontWeight: 600, color: S.gray700, marginBottom: 3 }}>Q: {q.question}</p>
                    <p style={{ fontSize: 11, color: S.gray500, marginBottom: 3, lineHeight: 1.4 }}>{q.assessment}</p>
                    <p style={{ fontSize: 11, color: S.success, lineHeight: 1.4, margin: 0 }}><strong>Model:</strong> {q.modelAnswer}</p>
                  </div>
                ))}
              </>, { marginBottom: 16 })}
              {card(<>
                {sectionLabel("Next Steps")}
                {feedback.nextSteps?.map((s, i) => <p key={i} style={{ fontSize: 12, color: S.gray600, marginBottom: 6, lineHeight: 1.4 }}>{i+1}. {s}</p>)}
              </>, { marginBottom: 20 })}
              <div style={{ display: "flex", gap: 10 }}>
                {btn("Practice Again", () => reset(false), true, false, true)}
                {btn("New Interview", () => reset(true), false, false, false)}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
