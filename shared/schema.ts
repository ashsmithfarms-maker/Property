import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const scenarios = pgTable("scenarios", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(), // "ops", "law", "interview"
  difficulty: text("difficulty").notNull(), // "beginner", "intermediate", "expert"
  imageUrl: text("image_url"),
});

export const questions = pgTable("questions", {
  id: serial("id").primaryKey(),
  scenarioId: integer("scenario_id").references(() => scenarios.id).notNull(),
  text: text("text").notNull(),
  options: jsonb("options").notNull().$type<string[]>(), // Array of choices
  correctAnswer: integer("correct_answer").notNull(), // Index of correct option
  explanation: text("explanation").notNull(),
});

export const attempts = pgTable("attempts", {
  id: serial("id").primaryKey(),
  scenarioId: integer("scenario_id").references(() => scenarios.id).notNull(),
  score: integer("score").notNull(),
  answers: jsonb("answers").notNull().$type<number[]>(), // User's answers
});

export const insertScenarioSchema = createInsertSchema(scenarios);
export const insertQuestionSchema = createInsertSchema(questions);
export const insertAttemptSchema = createInsertSchema(attempts);

export type Scenario = typeof scenarios.$inferSelect;
export type InsertScenario = z.infer<typeof insertScenarioSchema>;
export type Question = typeof questions.$inferSelect;
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Attempt = typeof attempts.$inferSelect;
export type InsertAttempt = z.infer<typeof insertAttemptSchema>;

export type ScenarioWithQuestions = Scenario & { questions: Question[] };

export * from "./models/chat";
