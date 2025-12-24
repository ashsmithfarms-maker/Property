import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { type InsertAttempt } from "@shared/schema";

export function useScenarios() {
  return useQuery({
    queryKey: [api.scenarios.list.path],
    queryFn: async () => {
      const res = await fetch(api.scenarios.list.path);
      if (!res.ok) throw new Error("Failed to fetch scenarios");
      return api.scenarios.list.responses[200].parse(await res.json());
    },
  });
}

export function useScenario(id: number) {
  return useQuery({
    queryKey: [api.scenarios.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.scenarios.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) throw new Error("Scenario not found");
      if (!res.ok) throw new Error("Failed to fetch scenario");
      return api.scenarios.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useSubmitAttempt() {
  return useMutation({
    mutationFn: async (data: InsertAttempt) => {
      const res = await fetch(api.attempts.create.path, {
        method: api.attempts.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      
      if (!res.ok) {
        if (res.status === 400) {
          throw new Error("Invalid submission data");
        }
        throw new Error("Failed to submit attempt");
      }
      return api.attempts.create.responses[201].parse(await res.json());
    },
  });
}

export function useAIFeedback() {
  return useMutation({
    mutationFn: async ({ scenarioId, answerIndex, questionId }: { scenarioId: number, answerIndex: number, questionId: number }) => {
      const res = await fetch(api.ai.generateFeedback.path, {
        method: api.ai.generateFeedback.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenarioId, answerIndex, questionId }),
      });
      
      if (!res.ok) throw new Error("Failed to generate AI feedback");
      return api.ai.generateFeedback.responses[200].parse(await res.json());
    },
  });
}
