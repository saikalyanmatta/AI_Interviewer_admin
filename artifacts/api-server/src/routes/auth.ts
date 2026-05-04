import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

declare module "express-session" {
  interface SessionData {
    username?: string;
    role?: string;
    resumeUploaded?: boolean;
    detectedRole?: string;
    atsScore?: number;
    questions?: string[];
    userAnswers?: string[];
    scores?: number[];
    resumeText?: string;
    resumeFeedback?: string[];
    matchedSkills?: string;
  }
}

const router = Router();

router.post("/register", async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    return res.status(400).json({ error: "All fields required" });
  }
  if (!["user", "admin"].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }

  try {
    const hashed = await bcrypt.hash(password, 10);
    const [user] = await db
      .insert(usersTable)
      .values({ username, password: hashed, role })
      .returning();

    req.session.username = user.username;
    req.session.role = user.role;
    req.session.resumeUploaded = false;

    return res.json({ success: true, username: user.username, role: user.role, message: "Registration successful" });
  } catch (err: unknown) {
    const e = err as { code?: string };
    if (e.code === "23505") {
      return res.status(400).json({ error: "Username already exists" });
    }
    req.log.error({ err }, "Register error");
    return res.status(500).json({ error: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "All fields required" });
  }

  try {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.username, username));

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    req.session.username = user.username;
    req.session.role = user.role;
    req.session.resumeUploaded = false;
    req.session.detectedRole = undefined;
    req.session.atsScore = undefined;
    req.session.questions = [];
    req.session.userAnswers = [];
    req.session.scores = [];
    req.session.resumeText = "";
    req.session.resumeFeedback = [];
    req.session.matchedSkills = "";

    return res.json({ success: true, username: user.username, role: user.role, message: "Login successful" });
  } catch (err) {
    req.log.error({ err }, "Login error");
    return res.status(500).json({ error: "Login failed" });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: "Logged out" });
  });
});

router.get("/me", (req, res) => {
  if (!req.session.username) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  return res.json({
    username: req.session.username,
    role: req.session.role || "user",
    resumeUploaded: req.session.resumeUploaded || false,
    detectedRole: req.session.detectedRole || "",
    atsScore: req.session.atsScore || 0,
    questions: req.session.questions || [],
    resumeFeedback: req.session.resumeFeedback || [],
    matchedSkills: req.session.matchedSkills || "",
  });
});

export default router;
