import { Router } from "express";
import { APTITUDE_DATA, ROLE_MAP } from "../lib/scoring";

const router = Router();

router.get("/roles", (_req, res) => {
  const roles: Array<{ slug: string; title: string }> = [];

  for (const [slug, title] of Object.entries(ROLE_MAP)) {
    if (APTITUDE_DATA[title] && roles.length < 12) {
      roles.push({ slug, title });
    }
  }

  return res.json(roles);
});

router.get("/:slug", (req, res) => {
  const { slug } = req.params;
  const role = ROLE_MAP[slug];

  if (!role || !APTITUDE_DATA[role]) {
    return res.status(404).json({ error: "Aptitude test not found" });
  }

  const questions = APTITUDE_DATA[role].map((q) => ({
    question: q.question,
    options: q.options,
    correctAnswer: q.correct_answer,
  }));

  return res.json({ role, slug, questions });
});

router.post("/:slug/submit", (req, res) => {
  const { slug } = req.params;
  const role = ROLE_MAP[slug];

  if (!role || !APTITUDE_DATA[role]) {
    return res.status(404).json({ error: "Aptitude test not found" });
  }

  const { answers } = req.body;
  const questions = APTITUDE_DATA[role];

  if (!Array.isArray(answers)) {
    return res.status(400).json({ error: "Answers must be an array" });
  }

  let score = 0;
  const results = questions.map((q, i) => {
    const userAnswer = answers[i] || "";
    const isCorrect = userAnswer === q.correct_answer;
    if (isCorrect) score++;
    return {
      question: q.question,
      options: q.options,
      userAnswer,
      correctAnswer: q.correct_answer,
      isCorrect,
    };
  });

  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 1000) / 10 : 0;

  return res.json({ role, score, total, percentage, results });
});

export default router;
