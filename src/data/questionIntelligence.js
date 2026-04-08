// Question Intelligence Engine - Research Data (April 2026)
// Sources: InterviewPal 2025 (n=20,918), Glassdoor (100K+ reviews),
// Wall Street Oasis, Tech Interview Handbook, industry-specific repos

export const QUESTION_DB = [
  { id:"Q001", text:"Tell me about yourself / Walk me through your resume", category:"Behavioral", subCategory:"Introduction", industries:["All"], functions:["All"], levels:["All"], stages:["Phone Screen","Round 1"], interviewers:["Recruiter","HR","Hiring Manager"], baseFreq:92, followUpProb:85, tier:"Near Certain" },
  { id:"Q002", text:"Why are you interested in this role / company?", category:"Behavioral", subCategory:"Motivation", industries:["All"], functions:["All"], levels:["All"], stages:["Phone Screen","Round 1","Round 2"], interviewers:["Recruiter","HR","Hiring Manager"], baseFreq:87, followUpProb:70, tier:"Near Certain" },
  { id:"Q003", text:"Tell me about a time you faced a difficult challenge", category:"Behavioral", subCategory:"Problem-Solving", industries:["All"], functions:["All"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","Panel"], baseFreq:78, followUpProb:90, tier:"Highly Likely" },
  { id:"Q004", text:"What are your greatest strengths?", category:"Behavioral", subCategory:"Self-Assessment", industries:["All"], functions:["All"], levels:["Entry","Mid"], stages:["Phone Screen","Round 1"], interviewers:["Recruiter","HR"], baseFreq:74, followUpProb:60, tier:"Highly Likely" },
  { id:"Q005", text:"Tell me about a time you showed leadership", category:"Behavioral", subCategory:"Leadership", industries:["All"], functions:["All"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","Senior Leader"], baseFreq:71, followUpProb:85, tier:"Highly Likely" },
  { id:"Q006", text:"Where do you see yourself in 5 years?", category:"Behavioral", subCategory:"Career Goals", industries:["All"], functions:["All"], levels:["Entry","Mid"], stages:["Phone Screen","Round 1"], interviewers:["Recruiter","HR"], baseFreq:68, followUpProb:50, tier:"Highly Likely" },
  { id:"Q007", text:"Tell me about a time you failed / made a mistake", category:"Behavioral", subCategory:"Self-Awareness", industries:["All"], functions:["All"], levels:["All"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","Panel"], baseFreq:67, followUpProb:90, tier:"Highly Likely" },
  { id:"Q008", text:"Why are you leaving your current role?", category:"Behavioral", subCategory:"Motivation", industries:["All"], functions:["All"], levels:["All"], stages:["Phone Screen"], interviewers:["Recruiter","HR"], baseFreq:65, followUpProb:40, tier:"Likely" },
  { id:"Q009", text:"Describe a time you worked with a difficult team member", category:"Behavioral", subCategory:"Conflict Resolution", industries:["All"], functions:["All"], levels:["All"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","Panel"], baseFreq:63, followUpProb:80, tier:"Likely" },
  { id:"Q010", text:"What questions do you have for us?", category:"Closing", subCategory:"Engagement", industries:["All"], functions:["All"], levels:["All"], stages:["All"], interviewers:["All"], baseFreq:95, followUpProb:30, tier:"Near Certain" },
  { id:"Q011", text:"Walk me through a project you're most proud of", category:"Behavioral", subCategory:"Achievement", industries:["All"], functions:["All"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","Panel"], baseFreq:61, followUpProb:85, tier:"Likely" },
  { id:"Q012", text:"How do you prioritize competing deadlines?", category:"Situational", subCategory:"Time Management", industries:["All"], functions:["All"], levels:["Mid","Senior"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager"], baseFreq:58, followUpProb:65, tier:"Likely" },
  { id:"Q013", text:"Describe your leadership style / management philosophy", category:"Behavioral", subCategory:"Leadership", industries:["All"], functions:["All"], levels:["Director","VP","C-Suite"], stages:["Round 2","Final Round"], interviewers:["VP","SVP","C-Suite"], baseFreq:72, followUpProb:80, tier:"Highly Likely" },
  { id:"Q014", text:"What's your 90-day plan?", category:"Strategic", subCategory:"Vision", industries:["All"], functions:["All"], levels:["VP","C-Suite"], stages:["Final Round"], interviewers:["C-Suite","Board"], baseFreq:65, followUpProb:75, tier:"Likely" },
  { id:"Q015", text:"Tell me about a time you had to make an unpopular decision", category:"Behavioral", subCategory:"Decision-Making", industries:["All"], functions:["All"], levels:["Senior","Director","VP","C-Suite"], stages:["Round 2","Final Round"], interviewers:["VP","C-Suite"], baseFreq:55, followUpProb:80, tier:"Likely" },
  { id:"Q016", text:"Design a system that handles X at scale", category:"Technical", subCategory:"System Design", industries:["Technology"], functions:["Engineering"], levels:["Mid","Senior","Staff"], stages:["Round 2"], interviewers:["Technical Lead","Staff Engineer"], baseFreq:82, followUpProb:95, tier:"Near Certain" },
  { id:"Q017", text:"Walk me through a DCF analysis", category:"Technical", subCategory:"Valuation", industries:["Finance"], functions:["Finance","IB"], levels:["Entry","Mid","Senior"], stages:["Round 1"], interviewers:["VP","Director","MD"], baseFreq:85, followUpProb:90, tier:"Near Certain" },
  { id:"Q018", text:"Your client's profitability dropped 20%. Walk me through your approach.", category:"Case", subCategory:"Profitability", industries:["Consulting"], functions:["Consulting","Strategy"], levels:["All"], stages:["Round 1","Round 2"], interviewers:["Case Interviewer","Partner"], baseFreq:90, followUpProb:95, tier:"Near Certain" },
  { id:"Q019", text:"A physician orders something you believe is inappropriate. What do you do?", category:"Situational", subCategory:"Clinical Ethics", industries:["Healthcare"], functions:["Clinical","Nursing"], levels:["All"], stages:["Round 1","Round 2"], interviewers:["Clinical Director","Nurse Manager"], baseFreq:75, followUpProb:90, tier:"Highly Likely" },
  { id:"Q020", text:"Tell me about a time you dealt with an angry/difficult customer", category:"Situational", subCategory:"Conflict Resolution", industries:["Retail","Hospitality","Service"], functions:["Sales","Customer Success"], levels:["Entry","Mid"], stages:["Round 1"], interviewers:["Hiring Manager","Store Manager"], baseFreq:80, followUpProb:75, tier:"Highly Likely" },
  { id:"Q021", text:"How do you stay current with industry trends and developments?", category:"Behavioral", subCategory:"Learning Agility", industries:["All"], functions:["All"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager"], baseFreq:52, followUpProb:40, tier:"Likely" },
  { id:"Q022", text:"Describe a time you influenced someone without direct authority", category:"Behavioral", subCategory:"Influence", industries:["All"], functions:["All"], levels:["Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","VP"], baseFreq:58, followUpProb:80, tier:"Likely" },
  { id:"Q023", text:"What salary range are you expecting?", category:"Logistics", subCategory:"Compensation", industries:["All"], functions:["All"], levels:["All"], stages:["Phone Screen"], interviewers:["Recruiter","HR"], baseFreq:70, followUpProb:30, tier:"Highly Likely" },
  { id:"Q024", text:"How do you handle feedback or criticism?", category:"Behavioral", subCategory:"Self-Awareness", industries:["All"], functions:["All"], levels:["Entry","Mid"], stages:["Round 1"], interviewers:["Hiring Manager","HR"], baseFreq:55, followUpProb:60, tier:"Likely" },
  { id:"Q025", text:"Tell me about a time you worked under pressure or tight deadlines", category:"Behavioral", subCategory:"Resilience", industries:["All"], functions:["All"], levels:["All"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","Panel"], baseFreq:60, followUpProb:75, tier:"Likely" },
  { id:"Q026", text:"What's your approach to building and developing teams?", category:"Strategic", subCategory:"People Leadership", industries:["All"], functions:["All"], levels:["Director","VP","C-Suite"], stages:["Round 2","Final Round"], interviewers:["VP","C-Suite"], baseFreq:68, followUpProb:80, tier:"Highly Likely" },
  { id:"Q027", text:"Describe a decision you made with incomplete data", category:"Behavioral", subCategory:"Decision-Making", industries:["All"], functions:["All"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","VP"], baseFreq:50, followUpProb:75, tier:"Likely" },
  { id:"Q028", text:"What do you know about our company/products?", category:"Culture Fit", subCategory:"Research", industries:["All"], functions:["All"], levels:["All"], stages:["Phone Screen","Round 1"], interviewers:["Recruiter","HR","Hiring Manager"], baseFreq:62, followUpProb:40, tier:"Likely" },
  { id:"Q029", text:"How do you approach learning a new technical skill or tool?", category:"Behavioral", subCategory:"Learning Agility", industries:["Technology","Healthcare","Finance"], functions:["Engineering","Data","IT"], levels:["Entry","Mid"], stages:["Round 1"], interviewers:["Hiring Manager","Technical Lead"], baseFreq:48, followUpProb:50, tier:"Possible" },
  { id:"Q030", text:"What's your vision for this function over the next 3 years?", category:"Strategic", subCategory:"Vision", industries:["All"], functions:["All"], levels:["C-Suite"], stages:["Final Round"], interviewers:["CEO","Board"], baseFreq:75, followUpProb:85, tier:"Highly Likely" },
  { id:"Q031", text:"Walk me through your experience with [specific technology/tool from JD]", category:"Technical", subCategory:"Skill Verification", industries:["Technology","Finance","Data"], functions:["Engineering","Data","Finance"], levels:["All"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","Technical Lead"], baseFreq:70, followUpProb:80, tier:"Highly Likely" },
  { id:"Q032", text:"Tell me about a time you drove organizational change", category:"Behavioral", subCategory:"Change Management", industries:["All"], functions:["All"], levels:["VP","C-Suite"], stages:["Round 2","Final Round"], interviewers:["C-Suite","Board"], baseFreq:60, followUpProb:85, tier:"Likely" },
  { id:"Q033", text:"How would your current/previous manager describe you?", category:"Behavioral", subCategory:"Self-Awareness", industries:["All"], functions:["All"], levels:["All"], stages:["Phone Screen","Round 1"], interviewers:["Recruiter","HR"], baseFreq:45, followUpProb:50, tier:"Possible" },
  { id:"Q034", text:"Describe your experience with [regulatory framework - HIPAA/SOX/GDPR/etc.]", category:"Technical", subCategory:"Compliance", industries:["Healthcare","Finance","Technology","Legal"], functions:["Compliance","Legal","Operations"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","Compliance Lead"], baseFreq:65, followUpProb:70, tier:"Likely" },
  { id:"Q035", text:"Size the market for X", category:"Case", subCategory:"Market Sizing", industries:["Consulting","Product","Strategy"], functions:["PM","Consulting","Strategy"], levels:["All"], stages:["Round 1"], interviewers:["Case Interviewer","PM Lead"], baseFreq:85, followUpProb:90, tier:"Near Certain" },
  { id:"Q036", text:"How do you balance short-term execution with long-term strategy?", category:"Strategic", subCategory:"Prioritization", industries:["All"], functions:["All"], levels:["Director","VP","C-Suite"], stages:["Round 2","Final Round"], interviewers:["VP","C-Suite"], baseFreq:55, followUpProb:70, tier:"Likely" },
  { id:"Q037", text:"Tell me about a time you had to fire or let someone go", category:"Behavioral", subCategory:"Tough Decisions", industries:["All"], functions:["All"], levels:["Director","VP","C-Suite"], stages:["Round 2","Final Round"], interviewers:["VP","C-Suite","HR Leader"], baseFreq:50, followUpProb:85, tier:"Likely" },
  { id:"Q038", text:"What's a product/feature you'd improve and why?", category:"Product Sense", subCategory:"Product Thinking", industries:["Technology"], functions:["Product Management"], levels:["All"], stages:["Round 1","Round 2"], interviewers:["PM Lead","VP Product"], baseFreq:80, followUpProb:85, tier:"Highly Likely" },
  { id:"Q039", text:"Describe your process for conducting safety/quality reviews", category:"Technical", subCategory:"Safety/Quality", industries:["Manufacturing","Energy","Healthcare"], functions:["Engineering","Operations"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Engineering Manager","Safety Director"], baseFreq:70, followUpProb:75, tier:"Highly Likely" },
  { id:"Q040", text:"How do you build trust with a board of directors?", category:"Strategic", subCategory:"Governance", industries:["All"], functions:["All"], levels:["C-Suite"], stages:["Final Round"], interviewers:["CEO","Board"], baseFreq:60, followUpProb:80, tier:"Likely" },
  { id:"Q041", text:"Write code to solve [algorithmic problem]", category:"Technical", subCategory:"Coding", industries:["Technology"], functions:["Engineering"], levels:["Entry","Mid","Senior"], stages:["Round 2"], interviewers:["Technical Lead","Staff Engineer"], baseFreq:90, followUpProb:85, tier:"Near Certain" },
  { id:"Q042", text:"Tell me about your teaching philosophy", category:"Behavioral", subCategory:"Philosophy", industries:["Education"], functions:["Teaching","Administration"], levels:["All"], stages:["Round 1"], interviewers:["Principal","Department Head"], baseFreq:85, followUpProb:70, tier:"Near Certain" },
  { id:"Q043", text:"Describe your approach to fundraising / donor relations", category:"Behavioral", subCategory:"Fundraising", industries:["Nonprofit"], functions:["Development","Executive"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["ED","Board"], baseFreq:75, followUpProb:80, tier:"Highly Likely" },
  { id:"Q044", text:"Walk me through a deal you worked on", category:"Technical", subCategory:"Deal Experience", industries:["Finance"], functions:["IB","PE","Corp Dev"], levels:["All"], stages:["Round 1"], interviewers:["VP","Director","MD"], baseFreq:80, followUpProb:90, tier:"Highly Likely" },
  { id:"Q045", text:"How do you handle ambiguity in requirements?", category:"Situational", subCategory:"Adaptability", industries:["Technology","Consulting"], functions:["PM","Engineering","Consulting"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","PM Lead"], baseFreq:55, followUpProb:70, tier:"Likely" },
  { id:"Q046", text:"Describe a market shift you anticipated and how you responded", category:"Strategic", subCategory:"Market Awareness", industries:["All"], functions:["All"], levels:["VP","C-Suite"], stages:["Final Round"], interviewers:["C-Suite","Board"], baseFreq:50, followUpProb:80, tier:"Likely" },
  { id:"Q047", text:"What's your experience with [specific EHR/EMR system]?", category:"Technical", subCategory:"Systems Knowledge", industries:["Healthcare"], functions:["Clinical","IT","Administration"], levels:["All"], stages:["Round 1"], interviewers:["IT Director","Clinical Director"], baseFreq:70, followUpProb:60, tier:"Highly Likely" },
  { id:"Q048", text:"How do you ensure compliance with [industry regulation]?", category:"Technical", subCategory:"Regulatory", industries:["Finance","Healthcare","Legal","Energy"], functions:["Compliance","Legal","Operations"], levels:["Mid","Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Compliance Lead","General Counsel"], baseFreq:68, followUpProb:70, tier:"Highly Likely" },
  { id:"Q049", text:"Role-play: a client/customer presents this scenario...", category:"Role-Play", subCategory:"Applied Skills", industries:["Retail","Sales","Consulting","Legal"], functions:["Sales","Account Management"], levels:["All"], stages:["Round 2"], interviewers:["Hiring Manager","Sales Director"], baseFreq:55, followUpProb:85, tier:"Likely" },
  { id:"Q050", text:"What metrics do you use to measure success in your function?", category:"Strategic", subCategory:"Performance", industries:["All"], functions:["All"], levels:["Senior","Director","VP","C-Suite"], stages:["Round 1","Round 2"], interviewers:["Hiring Manager","VP"], baseFreq:52, followUpProb:70, tier:"Likely" },
];

export const PROGRESSION_CHAINS = [
  { id:"PC001", name:"STAR Drill-Down", trigger:"Candidate gives vague behavioral answer", steps:["Tell me about a time you [behavioral prompt]","Can you be more specific about what YOU did?","What was the measurable result?","What would you do differently?"], industries:["All"], levels:["All"], tests:"Specificity, ownership, self-awareness" },
  { id:"PC002", name:"Contradiction Probe", trigger:"Answer conflicts with resume or prior answer", steps:["Earlier you said X, but now you're describing Y","Which was the bigger factor?","Help me reconcile those two experiences","What did you learn from that gap?"], industries:["All"], levels:["Mid","Senior","Director","VP","C-Suite"], tests:"Honesty, narrative coherence" },
  { id:"PC003", name:"Stress Escalation", trigger:"Interviewer tests composure", steps:["What if the deadline was cut by 50%?","And your best team member just quit","The client is now threatening to leave","How do you prioritize in that scenario?"], industries:["All"], levels:["Mid","Senior","Director","VP","C-Suite"], tests:"Composure, prioritization, real-time thinking" },
  { id:"PC004", name:"Why Chain", trigger:"Surface-level motivation answer", steps:["Why this company?","Why now specifically?","What about our approach specifically appeals to you?","How does this fit your 5-year trajectory?"], industries:["All"], levels:["All"], tests:"Depth of research, genuine motivation" },
  { id:"PC005", name:"Circle-Back", trigger:"Interviewer noted a weak earlier answer", steps:["[2-3 unrelated questions asked first]","Going back to that team conflict...","What happened at the next meeting?","Did that relationship recover?"], industries:["All"], levels:["All"], tests:"Whether rehearsed answer holds under re-examination" },
  { id:"PC006", name:"Tech System Design Drill", trigger:"System design question posed", steps:["Design a system that handles X","What happens at 10x scale?","Where are the single points of failure?","What trade-offs did you make and why?"], industries:["Technology"], levels:["Mid","Senior","Staff"], tests:"Architecture thinking, scalability awareness" },
  { id:"PC007", name:"Finance Valuation Chain", trigger:"Valuation question posed", steps:["Walk me through a DCF","What assumptions drive the terminal value?","How sensitive is the output to WACC changes?","Would you invest based on this analysis?"], industries:["Finance"], levels:["All"], tests:"Technical depth, judgment, conviction" },
  { id:"PC008", name:"Consulting Case Flow", trigger:"Case question posed", steps:["Client profitability dropped 20%","What framework would you use?","Focus on revenue side - what's driving the decline?","Summarize your recommendation to the CEO in 30 seconds"], industries:["Consulting"], levels:["All"], tests:"Structured thinking, synthesis, communication" },
  { id:"PC009", name:"Clinical Escalation", trigger:"Patient safety scenario posed", steps:["A physician orders something inappropriate","What's your first action?","The physician pushes back","How do you document this?"], industries:["Healthcare"], levels:["All"], tests:"Patient safety, escalation judgment, documentation" },
  { id:"PC010", name:"Customer Recovery Chain", trigger:"Angry customer scenario posed", steps:["A customer is irate about a defective product","The customer refuses your first solution","They ask for a manager","How do you prevent this from happening again?"], industries:["Retail","Hospitality"], levels:["Entry","Mid"], tests:"De-escalation, problem-solving, systems thinking" },
  { id:"PC011", name:"Leadership Philosophy Probe", trigger:"Leadership question posed at exec level", steps:["Describe your leadership style","Give me an example where that style didn't work","How did you adapt?","What's the biggest gap in your leadership?"], industries:["All"], levels:["Director","VP","C-Suite"], tests:"Self-awareness, adaptability, growth mindset" },
  { id:"PC012", name:"Ethics Gray Area Chain", trigger:"Ethical dilemma scenario posed", steps:["A client asks you to do something in a gray area","Where does the ethical line fall?","The partner tells you to proceed","How do you protect the client AND the firm?"], industries:["Legal","Finance"], levels:["Mid","Senior","Director","VP","C-Suite"], tests:"Ethical judgment, political navigation" },
  { id:"PC013", name:"Product Sense Drill", trigger:"Product question posed", steps:["What product would you improve?","Who is the target user?","What metric would you move?","How would you prioritize this vs other work?"], industries:["Technology"], levels:["All"], tests:"Product thinking, prioritization, metrics" },
  { id:"PC014", name:"Change Management Probe", trigger:"Organizational change question", steps:["Tell me about a time you drove change","Who resisted and why?","How did you bring them along?","What would you do differently?"], industries:["All"], levels:["VP","C-Suite"], tests:"Change leadership, stakeholder management" },
  { id:"PC015", name:"Board/Governance Probe", trigger:"C-Suite governance question", steps:["How do you build trust with a board?","Describe a time you delivered bad news to stakeholders","How did you frame the message?","What was the outcome?"], industries:["All"], levels:["C-Suite"], tests:"Executive presence, governance, communication" },
];

export const INDUSTRY_MATRIX = {
  "Technology":              { behavioral:35, technical:40, case:10, cultureFit:10, strategic:5, situational:0 },
  "Finance / Banking":       { behavioral:40, technical:35, case:10, cultureFit:10, strategic:5, situational:0 },
  "Consulting":              { behavioral:25, technical:5,  case:55, cultureFit:10, strategic:5, situational:0 },
  "Healthcare / Clinical":   { behavioral:35, technical:20, case:5,  cultureFit:10, strategic:5, situational:25 },
  "Legal":                   { behavioral:40, technical:15, case:15, cultureFit:10, strategic:10, situational:10 },
  "Retail / Hospitality":    { behavioral:35, technical:5,  case:5,  cultureFit:25, strategic:5, situational:25 },
  "Manufacturing / Engineering": { behavioral:30, technical:35, case:5, cultureFit:10, strategic:5, situational:15 },
  "Education":               { behavioral:40, technical:10, case:5,  cultureFit:20, strategic:10, situational:15 },
  "Government / Public Sector": { behavioral:50, technical:10, case:5, cultureFit:15, strategic:10, situational:10 },
  "Real Estate":             { behavioral:35, technical:20, case:10, cultureFit:15, strategic:10, situational:10 },
  "Energy / Utilities":      { behavioral:30, technical:25, case:5,  cultureFit:10, strategic:10, situational:20 },
  "Media / Entertainment":   { behavioral:35, technical:10, case:10, cultureFit:20, strategic:10, situational:15 },
  "Nonprofit":               { behavioral:40, technical:5,  case:5,  cultureFit:25, strategic:15, situational:10 },
  "Pharmaceuticals / Biotech": { behavioral:30, technical:35, case:5, cultureFit:10, strategic:10, situational:10 },
  "Insurance":               { behavioral:35, technical:25, case:10, cultureFit:10, strategic:10, situational:10 },
};

export const SENIORITY_DISTRIBUTION = {
  "Entry":    { behavioral:40, technical:35, strategic:5,  cultureFit:20 },
  "Mid":      { behavioral:45, technical:30, strategic:10, cultureFit:15 },
  "Senior":   { behavioral:35, technical:25, strategic:25, cultureFit:15 },
  "Director": { behavioral:25, technical:15, strategic:40, cultureFit:20 },
  "VP":       { behavioral:20, technical:10, strategic:50, cultureFit:20 },
  "C-Suite":  { behavioral:15, technical:5,  strategic:60, cultureFit:20 },
};

export const STAGE_DATA = {
  "Phone Screen":    { predictability:85, behavioral:30, technical:5,  strategic:0,  cultureFit:15, logistics:50 },
  "Round 1":         { predictability:72, behavioral:50, technical:25, strategic:10, cultureFit:15, logistics:0 },
  "Round 2":         { predictability:58, behavioral:25, technical:40, strategic:20, cultureFit:15, logistics:0 },
  "Final Round":     { predictability:45, behavioral:15, technical:5,  strategic:45, cultureFit:30, logistics:5 },
  "Technical Assessment": { predictability:78, behavioral:5, technical:90, strategic:0, cultureFit:5, logistics:0 },
};

export const CONFIDENCE_TIERS = {
  "Near Certain":  { min:85, max:100, color:"#10B981", label:"This question will almost certainly be asked." },
  "Highly Likely": { min:65, max:84,  color:"#1B1464", label:"We're highly confident a version of this will come up." },
  "Likely":        { min:45, max:64,  color:"#F59E0B", label:"There's a good chance you'll encounter this." },
  "Possible":      { min:25, max:44,  color:"#9498B0", label:"This may come up depending on the interviewer." },
  "Low Probability":{ min:0,  max:24,  color:"#C5C8D8", label:"Unlikely but worth knowing about." },
};

// Confidence Score Model: 5-factor weighted composite
// Industry Baseline (25%) + Role Function Match (25%) + Seniority Modifier (20%) + Stage Probability (20%) + Interviewer Alignment (10%)
export function calculateConfidence(question, { industry, roleFunction, level, stage, interviewerLevel }) {
  let industryScore = 0, roleScore = 0, seniorityScore = 0, stageScore = 0, interviewerScore = 0;

  // Industry Baseline (25%): base frequency adjusted by industry match
  const industryMatch = question.industries.includes("All") || question.industries.some(i => industry?.toLowerCase().includes(i.toLowerCase()));
  industryScore = industryMatch ? question.baseFreq : question.baseFreq * 0.3;

  // Role Function Match (25%)
  const roleMatch = question.functions.includes("All") || question.functions.some(f => roleFunction?.toLowerCase().includes(f.toLowerCase()));
  roleScore = roleMatch ? question.baseFreq : question.baseFreq * 0.2;

  // Seniority Modifier (20%)
  const levelMap = { "peer":"Mid", "hiring_manager":"Senior", "skip_level":"Director", "hr":"Mid", "executive":"VP", "panel":"Senior" };
  const candidateLevel = level || levelMap[interviewerLevel] || "Mid";
  const levelMatch = question.levels.includes("All") || question.levels.some(l => candidateLevel.includes(l));
  seniorityScore = levelMatch ? question.baseFreq * 1.1 : question.baseFreq * 0.3;

  // Stage Probability (20%)
  const stageMatch = !stage || question.stages.includes("All") || question.stages.some(s => stage.includes(s));
  stageScore = stageMatch ? question.baseFreq * 1.0 : question.baseFreq * 0.2;

  // Interviewer Role Alignment (10%)
  const interviewerMap = { "peer":"Technical Lead", "hiring_manager":"Hiring Manager", "skip_level":"VP", "hr":"HR", "executive":"C-Suite", "panel":"Panel" };
  const mappedInterviewer = interviewerMap[interviewerLevel] || "Hiring Manager";
  const interviewerMatch = question.interviewers.includes("All") || question.interviewers.some(i => mappedInterviewer.includes(i) || i.includes(mappedInterviewer));
  interviewerScore = interviewerMatch ? question.baseFreq * 1.0 : question.baseFreq * 0.4;

  // Weighted composite (normalize to 0-100)
  const raw = (0.25 * industryScore) + (0.25 * roleScore) + (0.20 * seniorityScore) + (0.20 * stageScore) + (0.10 * interviewerScore);
  return Math.min(100, Math.max(0, Math.round(raw)));
}

export function getTier(score) {
  if (score >= 85) return "Near Certain";
  if (score >= 65) return "Highly Likely";
  if (score >= 45) return "Likely";
  if (score >= 25) return "Possible";
  return "Low Probability";
}

export function predictQuestions({ industry, roleFunction, level, stage, interviewerLevel }, topN = 15) {
  return QUESTION_DB
    .map(q => ({ ...q, confidence: calculateConfidence(q, { industry, roleFunction, level, stage, interviewerLevel }) }))
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, topN)
    .map(q => ({ ...q, tier: getTier(q.confidence) }));
}

export function getRelevantChains({ industry, level }) {
  return PROGRESSION_CHAINS.filter(c => {
    const indMatch = c.industries.includes("All") || c.industries.some(i => industry?.toLowerCase().includes(i.toLowerCase()));
    const lvlMatch = c.levels.includes("All") || c.levels.some(l => level?.includes(l));
    return indMatch && lvlMatch;
  });
}

export const INDUSTRIES = Object.keys(INDUSTRY_MATRIX);
export const LEVELS = ["Entry","Mid","Senior","Director","VP","C-Suite"];
export const STAGES = Object.keys(STAGE_DATA);
export const ROLE_FUNCTIONS = ["Engineering","Product","Sales","Marketing","Finance","Operations","HR/People","Data/Analytics","Design","Legal","Executive/General Management","Customer Success","Consulting","Strategy","Clinical/Nursing","Teaching","IB/PE"];
