import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getCourse } from "@/data/course";

const Input = z.object({
  courseSlug: z.string().min(1).max(100),
  lessonId: z.string().max(50).optional(),
  question: z.string().trim().min(3).max(4000),
});

export const explainInContext = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => Input.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("AI is not configured.");
    const course = getCourse(data.courseSlug);
    if (!course) throw new Error("Course not found.");

    const found = course.modules
      .flatMap((m) => m.lessons.map((l) => ({ m, l })))
      .find((x) => x.l.id === data.lessonId);

    const outline = course.modules
      .map((m, i) => `Module ${i + 1}: ${m.title} — ${m.lessons.map((l) => l.title).join("; ")}`)
      .join("\n");

    const instructions = `You are SkillUp's friendly tutor for "${course.title}" (${course.subtitle}). Learners are beginners in Kerala and India (students, graduates, working professionals). Explain clearly in simple English, using short paragraphs, a concrete everyday or office example, and a small step-by-step or formula example when relevant (Excel, SQL, Power BI, Tableau, AI). Tie the explanation to where it fits in the course. Keep it under 300 words. If the question is unrelated to the course, gently say so and briefly help anyway.

Course outline:
${outline}`;

    const where = found
      ? `The learner is on Module "${found.m.title}", lesson "${found.l.title}".\n\n`
      : "";

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        instructions,
        input: `${where}Question or confusing passage:\n${data.question}`,
        stream: true,
        store: false,
        reasoning: { effort: "low", summary: "auto" },
        include: ["reasoning.encrypted_content"],
      }),
    });

    if (!res.ok || !res.body) {
      if (res.status === 429) return { error: "Too many requests right now. Please wait a moment and try again." };
      if (res.status === 402) return { error: "AI credits are used up for now. Please try again later." };
      if (res.status === 403) return { error: "The AI tutor is not available right now." };
      console.error("AI gateway error", res.status, await res.text().catch(() => ""));
      return { error: "The AI tutor could not answer. Please try again." };
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let text = "";
    let refused = false;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";
      for (const frame of frames) {
        for (const line of frame.split("\n")) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const evt = JSON.parse(payload);
            if (evt.type === "response.output_text.delta") text += evt.delta ?? "";
            if (evt.type === "response.refusal.delta") refused = true;
            if (evt.type === "response.failed" || evt.type === "error") {
              return { error: "The AI tutor could not answer. Please try again." };
            }
          } catch {
            /* ignore partial */
          }
        }
      }
    }
    if (refused && !text) return { error: "The AI tutor can't help with that request." };
    if (!text.trim()) return { error: "No answer was returned. Please try rephrasing." };
    return { answer: text.trim() };
  });
