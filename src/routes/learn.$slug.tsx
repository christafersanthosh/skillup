import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AiExplainer } from "@/components/ai-explainer";
import { allLessons, getCourse } from "@/data/course";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/learn/$slug")({
  loader: ({ params }) => {
    const course = getCourse(params.slug);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `Learn: ${loaderData.course.title} — SkillUp` : "Unavailable — SkillUp" },
      { name: "description", content: "Watch lessons, track progress and ask the AI Tutor on SkillUp." },
      { property: "og:title", content: "Learning on SkillUp" },
      { property: "og:description", content: "Lessons, progress tracking and an AI Tutor." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: LearnPage,
});

function LearnPage() {
  const { course } = Route.useLoaderData();
  const { session, loading } = useAuth();
  const queryClient = useQueryClient();
  const items = allLessons(course);
  const [currentId, setCurrentId] = useState(items[0]?.lesson.id);
  const current = items.find((i) => i.lesson.id === currentId) ?? items[0]!;
  const [videoUrl, setVideoUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");

  useEffect(() => {
    let active = true;
    setVideoUrl("");
    setVideoTitle("");
    void (async () => {
      const { data } = await (supabase as any)
        .from("class_videos")
        .select("storage_path,title")
        .eq("course_slug", course.slug)
        .eq("lesson_id", current.lesson.id)
        .maybeSingle();
      if (!data?.storage_path) return;
      const { data: signed } = await supabase.storage.from("class-videos").createSignedUrl(data.storage_path, 4 * 60 * 60);
      if (active) { setVideoUrl(signed?.signedUrl ?? ""); setVideoTitle(data.title ?? ""); }
    })();
    return () => { active = false; };
  }, [course.slug, current.lesson.id]);

  const { data: done = [] } = useQuery({
    queryKey: ["progress", course.slug, session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data } = await supabase
        .from("lesson_progress")
        .select("lesson_id")
        .eq("course_slug", course.slug);
      return (data ?? []).map((r) => r.lesson_id);
    },
  });

  if (loading) return <div className="p-12 text-center text-muted-foreground">Loading…</div>;
  if (!session)
    return (
      <div className="mx-auto max-w-md p-12 text-center">
        <p>Please log in to access your course.</p>
        <Button asChild className="mt-4">
          <Link to="/auth" search={{ mode: "login", redirect: `/learn/${course.slug}` }}>Log in</Link>
        </Button>
      </div>
    );

  const isDone = done.includes(current.lesson.id);
  const markComplete = async () => {
    await supabase.from("lesson_progress").insert({
      user_id: session.user.id,
      course_slug: course.slug,
      lesson_id: current.lesson.id,
    });
    await queryClient.invalidateQueries({ queryKey: ["progress", course.slug] });
    const idx = items.findIndex((i) => i.lesson.id === current.lesson.id);
    const next = items[idx + 1]; if (next) setCurrentId(next.lesson.id);
  };
  const pct = Math.round((done.length / items.length) * 100);

  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold text-primary">{current.module.title}</p>
          <h1 className="text-2xl font-extrabold">{current.lesson.title}</h1>
        </div>
        {videoUrl ? (
          <div className="overflow-hidden rounded-xl border border-border bg-black">
            <video src={videoUrl} controls preload="metadata" className="aspect-video w-full" />
            {videoTitle && <p className="bg-background px-4 py-3 text-sm font-medium">{videoTitle}</p>}
          </div>
        ) : (
          <div className="gradient-hero flex aspect-video items-center justify-center rounded-xl text-center text-muted-foreground">
            <div><p>Lesson video · {current.lesson.duration}</p><p className="mt-1 text-xs">The instructor has not uploaded this lesson video yet.</p></div>
          </div>
        )}
        <Button onClick={markComplete} disabled={isDone}>
          {isDone ? "Completed" : "Mark as complete"}
        </Button>
        <AiExplainer
          courseSlug={course.slug}
          lessonId={current.lesson.id}
          lessonTitle={current.lesson.title}
        />
      </div>
      <aside className="surface-card h-fit p-4">
        <p className="text-sm font-semibold">Your progress: {pct}%</p>
        <Progress value={pct} className="mt-2" />
        <div className="mt-4 max-h-[70vh] space-y-4 overflow-y-auto">
          {course.modules.map((m) => (
            <div key={m.id}>
              <p className="text-xs font-bold text-muted-foreground">{m.title}</p>
              <ul className="mt-1">
                {m.lessons.map((l) => (
                  <li key={l.id}>
                    <button
                      onClick={() => setCurrentId(l.id)}
                      className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm hover:bg-secondary ${l.id === current.lesson.id ? "bg-secondary font-semibold" : ""}`}
                    >
                      {done.includes(l.id) ? (
                        <CheckCircle2 className="size-4 shrink-0 text-success" />
                      ) : (
                        <Circle className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      {l.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
