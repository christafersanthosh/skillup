import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { explainInContext } from "@/lib/explain.functions";
import { useAuth } from "@/lib/auth";

export function AiExplainer({
  courseSlug,
  lessonId,
  lessonTitle,
}: {
  courseSlug: string;
  lessonId?: string;
  lessonTitle?: string;
}) {
  const { session } = useAuth();
  const explain = useServerFn(explainInContext);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim().length < 3) return;
    setLoading(true);
    setError(null);
    setAnswer(null);
    try {
      const res = await explain({ data: { courseSlug, lessonId, question } });
      if ("error" in res && res.error) setError(res.error);
      else if ("answer" in res) setAnswer(res.answer ?? null);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="surface-card p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        <Sparkles className="size-5 text-primary" /> Ask the AI Tutor
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Paste a question or a confusing passage
        {lessonTitle ? ` from "${lessonTitle}"` : ""} and get a simple explanation.
      </p>
      {!session ? (
        <p className="mt-4 text-sm">
          <Link to="/auth" search={{ mode: "login" }} className="font-semibold text-primary">
            Log in
          </Link>{" "}
          to use the AI Tutor.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-3">
          <Textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={4000}
            rows={4}
            placeholder="e.g. What's the difference between VLOOKUP and XLOOKUP?"
          />
          <Button type="submit" disabled={loading || question.trim().length < 3}>
            {loading && <Loader2 className="size-4 animate-spin" />}
            {loading ? "Explaining…" : "Explain this"}
          </Button>
        </form>
      )}
      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}
      {answer && (
        <div className="mt-5 whitespace-pre-wrap rounded-lg bg-secondary p-4 text-sm leading-relaxed">
          {answer}
        </div>
      )}
    </section>
  );
}
