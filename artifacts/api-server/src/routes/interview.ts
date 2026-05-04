import { Router } from "express";
import { db, interviewResultsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { scoreAnswer, analyzeIntro, ROLE_ANSWERS } from "../lib/scoring";

const router = Router();

function requireAuth(req: any, res: any): boolean {
  if (!req.session?.username) {
    res.status(401).json({ error: "Not authenticated" });
    return false;
  }
  return true;
}

router.get("/session", (req, res) => {
  if (!requireAuth(req, res)) return;
  return res.json({
    resumeUploaded: req.session.resumeUploaded || false,
    currentQuestionIndex: 0,
    questions: req.session.questions || [],
    scores: req.session.scores || [],
    userAnswers: req.session.userAnswers || [],
    detectedRole: req.session.detectedRole || "",
    totalQuestions: (req.session.questions || []).length,
  });
});

router.post("/submit-answer", (req, res) => {
  if (!requireAuth(req, res)) return;

  const { questionIndex, answer } = req.body;
  const role = req.session.detectedRole || "Software Developer";
  const questions = req.session.questions || [];

  if (questionIndex < 0 || questionIndex >= questions.length) {
    return res.status(400).json({ error: "Invalid question index" });
  }

  const { score, feedback } = scoreAnswer(answer || "", role, questionIndex);

  const userAnswers = req.session.userAnswers || Array(questions.length).fill("");
  const scores = req.session.scores || Array(questions.length).fill(0);

  userAnswers[questionIndex] = answer || "";
  scores[questionIndex] = score;

  req.session.userAnswers = userAnswers;
  req.session.scores = scores;

  return res.json({ success: true, score, feedback, maxScore: 5 });
});

router.post("/finish", async (req, res) => {
  if (!requireAuth(req, res)) return;

  const { answers, scores, emotionSummary } = req.body;
  const username = req.session.username!;
  const role = req.session.detectedRole || "Software Developer";
  const questions = req.session.questions || [];

  const finalAnswers = answers || req.session.userAnswers || [];
  const finalScores = scores || req.session.scores || [];

  const totalScore = finalScores.reduce((a: number, b: number) => a + b, 0);
  const maxScore = questions.length * 5;
  const answeredCount = finalAnswers.filter((a: string) => a && a.trim()).length;
  const totalQuestions = questions.length;

  try {
    const [result] = await db
      .insert(interviewResultsTable)
      .values({
        username,
        role,
        totalScore,
        maxScore,
        answeredCount,
        totalQuestions,
        emotionSummary: emotionSummary || "",
        questions: JSON.stringify(questions),
        userAnswers: JSON.stringify(finalAnswers),
        scores: JSON.stringify(finalScores),
      })
      .returning();

    const correctAnswers = ROLE_ANSWERS[role] || [];
    const confidenceScore = Math.floor(Math.random() * 20) + 75;
    const clarityScore = Math.min(confidenceScore + Math.floor(Math.random() * 5), 98);

    return res.json({
      id: result.id,
      totalScore,
      maxScore,
      percentage: maxScore > 0 ? Math.round((totalScore / maxScore) * 100 * 10) / 10 : 0,
      answeredCount,
      totalQuestions,
      role,
      emotionSummary: emotionSummary || "",
      questions,
      userAnswers: finalAnswers,
      scores: finalScores,
      correctAnswers,
      confidenceScore,
      clarityScore,
    });
  } catch (err) {
    req.log.error({ err }, "Finish interview error");
    return res.status(500).json({ error: "Failed to save results" });
  }
});

router.post("/analyze-intro", (req, res) => {
  if (!requireAuth(req, res)) return;

  const { text, role } = req.body;
  const username = req.session.username!;

  if (!text || !role) {
    return res.status(400).json({ error: "Text and role required" });
  }

  const result = analyzeIntro(text, role, username);
  return res.json(result);
});

router.get("/", async (req, res) => {
  if (!requireAuth(req, res)) return;

  try {
    const results = await db
      .select()
      .from(interviewResultsTable)
      .where(eq(interviewResultsTable.username, req.session.username!))
      .orderBy(desc(interviewResultsTable.interviewDate));

    return res.json(
      results.map((r) => ({
        id: r.id,
        role: r.role,
        totalScore: r.totalScore,
        maxScore: r.maxScore,
        percentage: r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 1000) / 10 : 0,
        answeredCount: r.answeredCount,
        totalQuestions: r.totalQuestions,
        emotionSummary: r.emotionSummary || "",
        interviewDate: r.interviewDate?.toISOString() || "",
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Get interviews error");
    return res.status(500).json({ error: "Failed to fetch interviews" });
  }
});

router.get("/:id", async (req, res) => {
  if (!requireAuth(req, res)) return;

  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  try {
    const [result] = await db
      .select()
      .from(interviewResultsTable)
      .where(
        and(
          eq(interviewResultsTable.id, id),
          eq(interviewResultsTable.username, req.session.username!)
        )
      );

    if (!result) return res.status(404).json({ error: "Interview not found" });

    const questions: string[] = JSON.parse(result.questions || "[]");
    const userAnswers: string[] = JSON.parse(result.userAnswers || "[]");
    const scores: number[] = JSON.parse(result.scores || "[]");
    const correctAnswers = ROLE_ANSWERS[result.role] || [];

    return res.json({
      id: result.id,
      role: result.role,
      totalScore: result.totalScore,
      maxScore: result.maxScore,
      percentage: result.maxScore > 0 ? Math.round((result.totalScore / result.maxScore) * 1000) / 10 : 0,
      answeredCount: result.answeredCount,
      totalQuestions: result.totalQuestions,
      emotionSummary: result.emotionSummary || "",
      interviewDate: result.interviewDate?.toISOString() || "",
      questions,
      userAnswers,
      scores,
      correctAnswers,
    });
  } catch (err) {
    req.log.error({ err }, "Get interview by id error");
    return res.status(500).json({ error: "Failed to fetch interview" });
  }
});

export default router;
