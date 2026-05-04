import { pgTable, text, serial, integer, real, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ id: true, createdAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;

export const interviewResultsTable = pgTable("interview_results", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  role: text("role").notNull(),
  totalScore: integer("total_score").notNull().default(0),
  maxScore: integer("max_score").notNull().default(0),
  answeredCount: integer("answered_count").notNull().default(0),
  totalQuestions: integer("total_questions").notNull().default(5),
  emotionSummary: text("emotion_summary").default(""),
  questions: text("questions").notNull().default("[]"),
  userAnswers: text("user_answers").notNull().default("[]"),
  scores: text("scores").notNull().default("[]"),
  interviewDate: timestamp("interview_date").defaultNow().notNull(),
});

export const insertInterviewResultSchema = createInsertSchema(interviewResultsTable).omit({ id: true, interviewDate: true });
export type InsertInterviewResult = z.infer<typeof insertInterviewResultSchema>;
export type InterviewResult = typeof interviewResultsTable.$inferSelect;
