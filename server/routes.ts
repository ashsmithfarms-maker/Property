import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import OpenAI from "openai";
import { db } from "./db";
import { scenarios, questions } from "@shared/schema";
import { registerChatRoutes } from "./replit_integrations/chat";
import { registerImageRoutes } from "./replit_integrations/image";

// Initialize OpenAI client using Replit AI integration env vars
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register AI integration routes
  registerChatRoutes(app);
  registerImageRoutes(app);

  // Scenarios
  app.get(api.scenarios.list.path, async (_req, res) => {
    const scenarios = await storage.getScenarios();
    res.json(scenarios);
  });

  app.get(api.scenarios.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const scenario = await storage.getScenario(id);
    if (!scenario) {
      return res.status(404).json({ message: "Scenario not found" });
    }
    res.json(scenario);
  });

  // Attempts
  app.post(api.attempts.create.path, async (req, res) => {
    try {
      const input = api.attempts.create.input.parse(req.body);
      const attempt = await storage.createAttempt(input);
      res.status(201).json(attempt);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  // AI Feedback
  app.post(api.ai.generateFeedback.path, async (req, res) => {
    try {
      const { scenarioId, questionId, answerIndex } = req.body;
      
      const scenario = await storage.getScenario(scenarioId);
      const question = await storage.getQuestion(questionId);

      if (!scenario || !question) {
        return res.status(404).json({ message: "Scenario or question not found" });
      }

      const isCorrect = question.correctAnswer === answerIndex;
      const userAnswer = question.options[answerIndex];
      const correctAnswer = question.options[question.correctAnswer];

      // Use AI to generate personalized feedback
      const prompt = `
        You are a property management expert tutor.
        The student is playing a learning scenario: "${scenario.title}".
        Question: "${question.text}"
        
        The student chose: "${userAnswer}"
        The correct answer is: "${correctAnswer}"
        
        Provide a concise, helpful explanation (2-3 sentences) about why their answer was ${isCorrect ? "correct" : "incorrect"} and what principle of property management or California tenant law applies here. Be encouraging but educational.
      `;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        max_completion_tokens: 150,
      });

      const feedback = response.choices[0]?.message?.content || question.explanation;
      res.json({ feedback });

    } catch (error) {
      console.error("AI Feedback Error:", error);
      res.status(500).json({ message: "Failed to generate feedback" });
    }
  });

  // Seed data function
  async function seedDatabase() {
    const existingScenarios = await storage.getScenarios();
    if (existingScenarios.length === 0) {
      console.log("Seeding database...");
      
      // Scenario 1: Tenant Complaint
      const [s1] = await db.insert(scenarios).values({
        title: "The Noisy Neighbor Complaint",
        description: "A tenant reports excessive noise from their upstairs neighbor late at night. How do you handle it?",
        category: "ops",
        difficulty: "beginner",
        imageUrl: "https://images.unsplash.com/photo-1460317442991-0ec209397118?q=80&w=2070&auto=format&fit=crop"
      }).returning();

      await db.insert(questions).values([
        {
          scenarioId: s1.id,
          text: "You receive a text from a tenant at 11 PM complaining about loud music from the unit above. What is your immediate first step?",
          options: [
            "Call the police immediately.",
            "Text the noisy tenant to tell them to be quiet.",
            "Respond to the complaining tenant acknowledging receipt and advising them to call the police if it's a disturbance of peace, then follow up next morning.",
            "Ignore it until morning office hours."
          ],
          correctAnswer: 2,
          explanation: "Immediate safety/legal issues (noise ordinances) are often best handled by authorities if severe, but acknowledging receipt is good service. You shouldn't confront a tenant late at night personally for safety reasons."
        },
        {
          scenarioId: s1.id,
          text: "The next morning, you want to address the lease violation. What notice do you serve?",
          options: [
            "3-Day Notice to Quit",
            "3-Day Notice to Perform Covenant or Quit",
            "30-Day Notice to Vacate",
            "A friendly verbal warning only"
          ],
          correctAnswer: 1,
          explanation: "In California, a curable lease violation (like noise) requires a 3-Day Notice to Perform Covenant or Quit, giving them a chance to fix the behavior."
        }
      ]);

      // Scenario 2: Security Deposit (CA Law)
      const [s2] = await db.insert(scenarios).values({
        title: "The Security Deposit Refund",
        description: "A long-term tenant moves out. They expect their full deposit back. You find damages.",
        category: "law",
        difficulty: "intermediate",
        imageUrl: "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?q=80&w=2070&auto=format&fit=crop"
      }).returning();

      await db.insert(questions).values([
        {
          scenarioId: s2.id,
          text: "Under California law, how many days do you have to return the security deposit and/or an itemized statement of deductions?",
          options: [
            "14 days",
            "21 days",
            "30 days",
            "60 days"
          ],
          correctAnswer: 1,
          explanation: "California Civil Code 1950.5 states landlords have 21 calendar days to return the deposit or an itemized list of deductions."
        },
        {
          scenarioId: s2.id,
          text: "The tenant lived there for 4 years. The carpet is worn down in high traffic areas. Can you deduct for carpet replacement?",
          options: [
            "Yes, full replacement cost.",
            "Yes, but pro-rated based on useful life.",
            "No, this is likely considered 'normal wear and tear'.",
            "Only if the lease says so."
          ],
          correctAnswer: 2, // Actually "No" is often safer for pure wear and tear, but "normal wear and tear" is the key. Let's make "No" the correct one for safety in this context or clarifying explanation. 
          // Let's refine the options/answer for clarity. If it's just worn down from walking, it's wear and tear.
          // Let's change the question slightly to be less ambiguous or stick to the "No" answer.
          // Re-writing question to be clearer about "wear and tear".
          // Actually, let's keep it as option 2 (No - normal wear and tear).
        }
      ]);
      // Fixing the second question insert to be cleaner
       await db.insert(questions).values([
        {
          scenarioId: s2.id,
          text: "The tenant lived there for 4 years. The carpet is worn down in high traffic areas (paths). Can you deduct for carpet replacement?",
          options: [
            "Yes, full replacement cost.",
            "Yes, but pro-rated.",
            "No, this is considered 'normal wear and tear'.",
            "Yes, half the cost."
          ],
          correctAnswer: 2,
          explanation: "Ordinary wear and tear cannot be deducted. Worn carpet from normal walking over 4 years is typically considered normal wear and tear in California."
        }
       ]);


      console.log("Database seeded successfully.");
    }
  }
  
  // Call seed function (async, don't await blocking server start)
  seedDatabase().catch(err => console.error("Error seeding database:", err));

  return httpServer;
}
