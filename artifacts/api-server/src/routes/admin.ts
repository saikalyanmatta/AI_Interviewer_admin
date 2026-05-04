import { Router } from "express";
import { db, usersTable, interviewResultsTable } from "@workspace/db";
import { eq, desc, count, avg, sql } from "drizzle-orm";

const router = Router();

function requireAdmin(req: any, res: any): boolean {
  if (!req.session?.username) {
    res.status(401).json({ error: "Not authenticated" });
    return false;
  }
  if (req.session.role !== "admin") {
    res.status(403).json({ error: "Admin access required" });
    return false;
  }
  return true;
}

router.get("/stats", async (req, res) => {
  if (!requireAdmin(req, res)) return;

  try {
    const [totalUsersRow] = await db.select({ count: count() }).from(usersTable);
    const [totalInterviewsRow] = await db.select({ count: count() }).from(interviewResultsTable);
    const [avgScoreRow] = await db
      .select({
        avg: avg(sql<number>`${interviewResultsTable.totalScore} * 1.0 / NULLIF(${interviewResultsTable.maxScore}, 0)`),
      })
      .from(interviewResultsTable);

    const recentRows = await db
      .select()
      .from(interviewResultsTable)
      .orderBy(desc(interviewResultsTable.interviewDate))
      .limit(5);

    const recentInterviews = recentRows.map((r) => ({
      id: r.id,
      username: r.username,
      role: r.role,
      totalScore: r.totalScore,
      maxScore: r.maxScore,
      percentage: r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 1000) / 10 : 0,
      answeredCount: r.answeredCount,
      totalQuestions: r.totalQuestions,
      emotionSummary: r.emotionSummary || "",
      interviewDate: r.interviewDate?.toISOString() || "",
    }));

    return res.json({
      totalUsers: totalUsersRow.count,
      totalInterviews: totalInterviewsRow.count,
      avgScore: avgScoreRow.avg ? Math.round(Number(avgScoreRow.avg) * 1000) / 10 : 0,
      recentInterviews,
    });
  } catch (err) {
    req.log.error({ err }, "Admin stats error");
    return res.status(500).json({ error: "Failed to fetch stats" });
  }
});

router.get("/users", async (req, res) => {
  if (!requireAdmin(req, res)) return;

  try {
    const users = await db
      .select()
      .from(usersTable)
      .orderBy(desc(usersTable.createdAt));

    const interviewCounts = await db
      .select({
        username: interviewResultsTable.username,
        count: count(),
      })
      .from(interviewResultsTable)
      .groupBy(interviewResultsTable.username);

    const countMap = new Map(interviewCounts.map((r) => [r.username, r.count]));

    return res.json(
      users.map((u) => ({
        id: u.id,
        username: u.username,
        role: u.role,
        createdAt: u.createdAt?.toISOString() || "",
        interviewCount: countMap.get(u.username) || 0,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "Admin users error");
    return res.status(500).json({ error: "Failed to fetch users" });
  }
});

router.delete("/users/:id", async (req, res) => {
  if (!requireAdmin(req, res)) return;

  const id = parseInt(req.params.id);
  if (isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  try {
    await db.delete(usersTable).where(eq(usersTable.id, id));
    return res.json({ success: true, message: "User deleted" });
  } catch (err) {
    req.log.error({ err }, "Delete user error");
    return res.status(500).json({ error: "Failed to delete user" });
  }
});

router.get("/interviews", async (req, res) => {
  if (!requireAdmin(req, res)) return;

  try {
    const results = await db
      .select()
      .from(interviewResultsTable)
      .orderBy(desc(interviewResultsTable.interviewDate));

    return res.json(
      results.map((r) => ({
        id: r.id,
        username: r.username,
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
    req.log.error({ err }, "Admin interviews error");
    return res.status(500).json({ error: "Failed to fetch interviews" });
  }
});

export default router;
