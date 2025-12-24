import { db } from "./db";
import {
  scenarios,
  questions,
  attempts,
  type Scenario,
  type Question,
  type Attempt,
  type InsertAttempt,
} from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  getScenarios(): Promise<Scenario[]>;
  getScenario(id: number): Promise<(Scenario & { questions: Question[] }) | undefined>;
  getQuestion(id: number): Promise<Question | undefined>;
  createAttempt(attempt: InsertAttempt): Promise<Attempt>;
}

export class DatabaseStorage implements IStorage {
  async getScenarios(): Promise<Scenario[]> {
    return await db.select().from(scenarios);
  }

  async getScenario(id: number): Promise<(Scenario & { questions: Question[] }) | undefined> {
    const [scenario] = await db.select().from(scenarios).where(eq(scenarios.id, id));
    if (!scenario) return undefined;

    const scenarioQuestions = await db
      .select()
      .from(questions)
      .where(eq(questions.scenarioId, id));

    return { ...scenario, questions: scenarioQuestions };
  }

  async getQuestion(id: number): Promise<Question | undefined> {
    const [question] = await db.select().from(questions).where(eq(questions.id, id));
    return question;
  }

  async createAttempt(attempt: InsertAttempt): Promise<Attempt> {
    const [newAttempt] = await db.insert(attempts).values(attempt).returning();
    return newAttempt;
  }
}

export const storage = new DatabaseStorage();
