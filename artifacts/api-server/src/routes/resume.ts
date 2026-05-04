import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { detectRole, getMatchedSkills, ROLE_QUESTIONS, ROLE_KEYWORDS, generateResumeFeedback } from "../lib/scoring";

const upload = multer({ dest: "/tmp/uploads/" });
const router = Router();

async function extractText(filePath: string, ext: string): Promise<string> {
  try {
    if (ext === ".txt") {
      return await fs.readFile(filePath, "utf-8");
    }
    if (ext === ".pdf") {
      const pdfParse = (await import("pdf-parse")).default;
      const buffer = await fs.readFile(filePath);
      const data = await pdfParse(buffer);
      return data.text;
    }
    if (ext === ".docx") {
      const mammoth = await import("mammoth");
      const result = await mammoth.extractRawText({ path: filePath });
      return result.value;
    }
  } catch (err) {
    console.error("Text extraction error:", err);
  }
  return "";
}

router.post("/upload", upload.single("resume"), async (req, res) => {
  if (!req.session?.username) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const file = req.file;
  if (!file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const ext = path.extname(file.originalname).toLowerCase();
  if (![".pdf", ".txt", ".docx"].includes(ext)) {
    await fs.unlink(file.path).catch(() => {});
    return res.status(400).json({ error: "Invalid file type. Allowed: PDF, TXT, DOCX" });
  }

  try {
    const rawText = await extractText(file.path, ext);
    await fs.unlink(file.path).catch(() => {});

    const resumeText = rawText.replace(/\s+/g, " ").trim();
    const role = detectRole(resumeText);
    const matchedSkills = getMatchedSkills(role, resumeText);
    const atsScore = Math.round(
      (matchedSkills.length / Math.max((ROLE_KEYWORDS[role] || []).length, 1)) * 100
    );
    const questions = (ROLE_QUESTIONS[role] || ["Describe your role responsibilities."]).slice(0, 5);
    const resumeFeedback = generateResumeFeedback(role, atsScore);

    req.session.resumeUploaded = true;
    req.session.detectedRole = role;
    req.session.atsScore = atsScore;
    req.session.questions = questions;
    req.session.userAnswers = Array(questions.length).fill("");
    req.session.scores = Array(questions.length).fill(0);
    req.session.resumeText = resumeText;
    req.session.resumeFeedback = resumeFeedback;
    req.session.matchedSkills = matchedSkills.join(", ");

    return res.json({
      success: true,
      role,
      atsScore,
      matchedSkills: matchedSkills.join(", "),
      questionsCount: questions.length,
      resumeFeedback,
      questions,
    });
  } catch (err) {
    req.log.error({ err }, "Resume upload error");
    await fs.unlink(file.path).catch(() => {});
    return res.status(500).json({ error: "Failed to process resume" });
  }
});

export default router;
