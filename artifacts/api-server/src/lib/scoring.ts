import questionsData from "../data-questions.json" with { type: "json" };
import answersData from "../data-answers.json" with { type: "json" };
import aptitudeData from "../data-aptitude.json" with { type: "json" };
import resumeFeedbackData from "../data-resume-feedback.json" with { type: "json" };

export const ROLE_QUESTIONS = questionsData as Record<string, string[]>;
export const ROLE_ANSWERS = answersData as Record<string, string[]>;
export const APTITUDE_DATA = aptitudeData as Record<string, Array<{
  question: string;
  options: string[];
  correct_answer: string;
}>>;
export const RESUME_FEEDBACK = resumeFeedbackData as Record<string, {
  summary: { strong: string; medium: string; weak: string };
  strengths: string[];
  missing_skills: string[];
}>;

export const ROLE_KEYWORDS: Record<string, string[]> = {
  "Python Developer": ["python", "django", "flask", "pandas", "numpy"],
  "Data Scientist": ["data", "machine learning", "ml", "statistics", "pandas"],
  "Frontend Developer": ["javascript", "react", "html", "css", "frontend"],
  "Backend Developer": ["backend", "api", "server", "database", "sql"],
  "Full Stack Developer": ["frontend", "backend", "react", "django", "node"],
  "Machine Learning Engineer": ["ml", "machine learning", "tensorflow", "pytorch", "deep learning"],
  "DevOps Engineer": ["docker", "kubernetes", "ci/cd", "jenkins", "monitoring"],
  "Cloud Engineer": ["aws", "azure", "gcp", "cloud", "security", "deployment"],
  "Digital Marketer": ["seo", "marketing", "social media", "adwords", "content"],
  "Manager": ["leadership", "team", "strategy", "planning", "project management"],
  "Java Developer": ["java", "jvm", "jdk", "spring", "multithreading"],
  "C++ Developer": ["c++", "pointers", "memory management", "oop", "stl"],
  "Mobile App Developer (Android/iOS)": ["android", "ios", "kotlin", "swift", "mobile"],
  "QA Engineer": ["testing", "automation", "selenium", "cypress", "test cases"],
  "Security Engineer": ["security", "encryption", "vulnerability", "penetration testing", "firewall"],
  "Data Engineer": ["etl", "sql", "nosql", "pipeline", "big data", "spark"],
  "AI Engineer": ["ai", "artificial intelligence", "deep learning", "tensorflow", "pytorch"],
  "UI/UX Designer (Tech-related)": ["ui", "ux", "wireframe", "prototyping", "figma"],
  "Database Administrator": ["sql", "database", "backup", "indexing", "optimization"],
  "Network Engineer": ["network", "tcp/ip", "routing", "switches", "vpn"],
  "Embedded Software Engineer": ["embedded", "microcontroller", "c", "rtos", "firmware"],
  "Game Developer": ["unity", "unreal engine", "game", "physics", "multiplayer"],
  "Blockchain Developer": ["blockchain", "solidity", "smart contracts", "ethereum"],
  "Site Reliability Engineer (SRE)": ["sre", "reliability", "monitoring", "uptime", "incident"],
  "Frontend Framework Specialists (Angular, Vue)": ["angular", "vue", "frontend", "components", "state management"],
  "ERP Developer": ["erp", "sap", "oracle", "workflow", "customization"],
  "Salesforce Developer": ["salesforce", "apex", "visualforce", "crm", "lightning"],
  "Robotics Engineer": ["robotics", "ros", "kinematics", "dynamics", "sensors"],
  "System Analyst": ["system analysis", "uml", "modeling", "requirements", "feasibility"],
  "Firmware Engineer": ["firmware", "embedded", "c", "drivers", "hardware"],
  "AR/VR Developer": ["ar", "vr", "unity", "unreal", "3d", "immersive"],
  "Test Automation Engineer": ["automation", "selenium", "cypress", "testing", "ci/cd"],
  "Business Intelligence Developer": ["bi", "power bi", "tableau", "qlikview", "etl"],
  "API Developer": ["api", "rest", "soap", "authentication", "documentation"],
  "Python Automation Engineer": ["python", "automation", "selenium", "pyautogui", "requests"],
};

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const ROLE_MAP: Record<string, string> = Object.fromEntries(
  Object.keys(APTITUDE_DATA).map((role) => [slugify(role), role])
);

export function detectRole(resumeText: string): string {
  const lower = resumeText.toLowerCase();
  const scores: Record<string, number> = {};
  for (const [role, keywords] of Object.entries(ROLE_KEYWORDS)) {
    const match = keywords.filter((k) => lower.includes(k)).length;
    if (match > 0) scores[role] = match;
  }
  if (Object.keys(scores).length === 0) return "Software Developer";
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

export function getMatchedSkills(role: string, resumeText: string): string[] {
  const lower = resumeText.toLowerCase();
  return (ROLE_KEYWORDS[role] || []).filter((k) => lower.includes(k));
}

export function calculateSemanticSimilarity(user: string, correct: string): number {
  const userWords = new Set(user.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
  const correctWords = correct.toLowerCase().split(/\W+/).filter((w) => w.length > 2);
  if (correctWords.length === 0) return 0;
  const matched = correctWords.filter((w) => userWords.has(w)).length;
  return matched / correctWords.length;
}

export function calculateKeywordSimilarity(user: string, correct: string): number {
  const stopWords = new Set(["that", "with", "this", "have", "from", "they", "will", "been", "were"]);
  const keywords = correct
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 3 && !stopWords.has(w));
  if (keywords.length === 0) return 0;
  const userLower = user.toLowerCase();
  const matched = keywords.filter((k) => userLower.includes(k)).length;
  return matched / keywords.length;
}

export function calculateLengthSimilarity(user: string, correct: string): number {
  const userLen = user.split(/\s+/).length;
  const correctLen = correct.split(/\s+/).length;
  if (correctLen === 0) return 0;
  const ratio = Math.min(userLen / correctLen, 1.0);
  if (ratio >= 0.3) return 0.8;
  if (ratio >= 0.1) return 0.4;
  return 0.1;
}

export function scoreAnswer(
  userAnswer: string,
  role: string,
  questionIndex: number
): { score: number; feedback: string } {
  const usr = userAnswer.trim().toLowerCase();
  if (!usr || ["", "no answer", "could not understand", "error"].includes(usr)) {
    return { score: 0, feedback: "No answer provided" };
  }

  const correctAnswers = ROLE_ANSWERS[role] || [];
  if (questionIndex >= correctAnswers.length) {
    return { score: 0, feedback: "Question index error" };
  }

  const correct = correctAnswers[questionIndex];
  const semantic = calculateSemanticSimilarity(usr, correct);
  const keyword = calculateKeywordSimilarity(usr, correct);
  const length = calculateLengthSimilarity(usr, correct);
  const similarity = Math.min(semantic * 0.5 + keyword * 0.4 + length * 0.1, 1.0);

  let score: number;
  if (similarity >= 0.8) score = 5;
  else if (similarity >= 0.6) score = 4;
  else if (similarity >= 0.5) score = 3;
  else if (similarity >= 0.4) score = 2;
  else if (similarity >= 0.2) score = 1;
  else score = 0;

  const pct = Math.round(similarity * 100);
  const feedbacks: Record<number, string> = {
    5: `Excellent! Your answer perfectly matches the expected response (${pct}% match)`,
    4: `Very Good! Your answer closely matches the expected response (${pct}% match)`,
    3: `Good! Your answer covers most key points (${pct}% match)`,
    2: `Fair! Your answer includes some relevant points (${pct}% match)`,
    1: `Basic! Your answer has minimal relevance (${pct}% match)`,
    0: "Poor! Your answer doesn't match the expected response",
  };

  return { score, feedback: feedbacks[score] };
}

export function generateResumeFeedback(role: string, atsScore: number): string[] {
  const roleData = RESUME_FEEDBACK[role];
  if (!roleData) {
    return [
      "Your resume shows general technical exposure but lacks strong role-specific alignment.",
      "Some relevant skills are present, but clearer specialization is needed.",
      "Improve keyword alignment, project clarity, and resume structure.",
    ];
  }

  const para1 =
    atsScore >= 80
      ? roleData.summary.strong
      : atsScore >= 50
      ? roleData.summary.medium
      : roleData.summary.weak;

  const para2 =
    "Key strengths identified in your resume include " +
    roleData.strengths.slice(0, 4).join(", ") +
    ". These areas indicate relevant exposure and foundational capability for the selected role.";

  const para3 =
    "To further improve your resume, focus on strengthening areas such as " +
    roleData.missing_skills.slice(0, 4).join(", ") +
    ". Adding project-based evidence and measurable impact will significantly improve shortlisting chances.";

  return [para1, para2, para3];
}

export function analyzeIntro(
  text: string,
  role: string,
  username: string
): {
  score: number;
  strengths: string[];
  improvements: string[];
  communication: string[];
  suggestedIntro: string;
} {
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const strengths: string[] = [];
  const improvements: string[] = [];
  const communication: string[] = [];
  let score = 10;

  if (wordCount < 40) {
    improvements.push("Your introduction is too short. Expand on your background and experience.");
    score -= 2;
  } else if (wordCount > 120) {
    improvements.push("Your introduction is too long. Keep it concise and focused.");
    score -= 1;
  } else {
    strengths.push("Good introduction length with balanced content.");
  }

  if (!text.toLowerCase().includes(role.toLowerCase())) {
    improvements.push(`You did not clearly mention your target role (${role}).`);
    score -= 1;
  } else {
    strengths.push("Clearly aligned your introduction with your target role.");
  }

  if (!["year", "experience", "worked", "background"].some((x) => text.toLowerCase().includes(x))) {
    improvements.push("You should mention your experience level or professional background.");
    score -= 1;
  } else {
    strengths.push("Experience was mentioned clearly.");
  }

  const skillKeywords = ["python", "java", "react", "node", "ai", "ml", "flask", "django", "sql"];
  const mentionedSkills = skillKeywords.filter((s) => text.toLowerCase().includes(s));
  if (mentionedSkills.length === 0) {
    improvements.push("No technical skills were mentioned. Include your core skills.");
    score -= 2;
  } else {
    strengths.push(`Mentioned relevant skills: ${mentionedSkills.join(", ")}`);
  }

  const confidenceWords = ["confident", "passionate", "strong", "excited", "motivated"];
  if (confidenceWords.some((w) => text.toLowerCase().includes(w))) {
    strengths.push("Confident and positive language detected.");
  } else {
    improvements.push("Use confident words like 'passionate', 'motivated', or 'excited'.");
    score -= 1;
  }

  const fillerWords = ["uh", "um", "like", "you know"];
  const fillerCount = fillerWords.reduce((acc, w) => acc + (text.toLowerCase().split(w).length - 1), 0);
  if (fillerCount > 3) {
    communication.push("Filler words detected. Try to speak more fluently.");
    score -= 1;
  } else {
    communication.push("Minimal filler words detected.");
  }

  score = Math.max(score, 4);

  const suggestedIntro = `Hi, I'm ${username}, a ${role}. I have hands-on experience building real-world applications, working with modern technologies, and continuously improving my skills. I'm excited to apply my knowledge and grow within a challenging role. I enjoy solving problems, learning from feedback, and collaborating with teams to deliver reliable and scalable solutions. I am highly motivated to contribute my skills while continuously evolving as a professional.`;

  return { score, strengths, improvements, communication, suggestedIntro };
}
