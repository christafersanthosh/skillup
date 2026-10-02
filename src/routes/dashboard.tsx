import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { allLessons, getCourse } from "@/data/course";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "My Dashboard — SkillUp" },
      { name: "description", content: "Your enrolled SkillUp courses and learning progress." },
      { property: "og:title", content: "My Dashboard — SkillUp" },
      { property: "og:description", content: "Track your SkillUp courses and progress." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { session, profile, loading } = useAuth();
  const { data } = useQuery({
    queryKey: ["dashboard", session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const [{ data: enr }, { data: prog }] = await Promise.all([
        supabase.from("enrollments").select("course_slug"),
        supabase.from("lesson_progress").select("course_slug"),
      ]);
      return { enr: enr ?? [], prog: prog ?? [] };
    },
  });

  if (loading) return <div className="p-12 text-center text-muted-foreground">Loading…</div>;
  if (!session)
    return (
      <div className="mx-auto max-w-md p-12 text-center">
        <p>Please log in to see your dashboard.</p>
        <Button asChild className="mt-4">
          <Link to="/auth" search={{ mode: "login", redirect: "/dashboard" }}>Log in</Link>
        </Button>
      </div>
    );

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-extrabold">Hi {profile?.full_name || "there"} 👋</h1>
      <h2 className="mt-8 text-xl font-bold">My courses</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {data?.enr.length === 0 && (
          <p className="text-muted-foreground">
            No courses yet. <Link to="/courses" className="font-semibold text-primary">Browse courses</Link>
          </p>
        )}
        {data?.enr.map(({ course_slug }) => {
          const course = getCourse(course_slug);
          if (!course) return null;
          const total = allLessons(course).length;
          const doneCount = data.prog.filter((p) => p.course_slug === course_slug).length;
          const pct = Math.round((doneCount / total) * 100);
          return (
            <div key={course_slug} className="surface-card p-5">
              <p className="font-bold">{course.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{doneCount}/{total} lessons · {pct}%</p>
              <Progress value={pct} className="mt-3" />
              <Button asChild className="mt-4" size="sm">
                <Link to="/learn/$slug" params={{ slug: course_slug }}>Continue learning</Link>
              </Button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
