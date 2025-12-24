import { z } from "zod";
import { insertAttemptSchema, scenarios, questions, attempts } from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  scenarios: {
    list: {
      method: "GET" as const,
      path: "/api/scenarios",
      responses: {
        200: z.array(z.custom<typeof scenarios.$inferSelect>()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/scenarios/:id",
      responses: {
        200: z.custom<typeof scenarios.$inferSelect & { questions: typeof questions.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
  },
  attempts: {
    create: {
      method: "POST" as const,
      path: "/api/attempts",
      input: insertAttemptSchema,
      responses: {
        201: z.custom<typeof attempts.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  ai: {
    generateFeedback: {
      method: "POST" as const,
      path: "/api/ai/feedback",
      input: z.object({
        scenarioId: z.number(),
        answerIndex: z.number(),
        questionId: z.number(),
      }),
      responses: {
        200: z.object({ feedback: z.string() }),
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
