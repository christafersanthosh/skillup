import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { BadgeCheck, Check, Clock, Loader2, PlayCircle, Signal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { getCourse } from "@/data/course";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AiExplainer } from "@/components/ai-explainer";

export const Route = createFileRoute("/course/$slug")({
  loader: ({ params }) => {
    const course = getCourse(params.slug);
    if (!course) throw notFound();
    return { course };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Course unavailable — SkillUp" }, { name: "robots", content: "noindex" }] };
    }
    const { course } = loaderData;
    const description = `${course.subtitle}. ${course.duration}, ${course.level}. Just ₹${course.price} with projects and a certificate.`;
    return {
      meta: [
        { title: `${course.title} — SkillUp` },
        { name: "description", content: description },
        { property: "og:title", content: `${course.title} — SkillUp` },
        { property: "og:description", content: description },
      ],
    };
  },
  component: CoursePage,
});

function CoursePage() {
  const { course } = Route.useLoaderData();
  const { session } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [enrolling, setEnrolling] = useState(false);

  const { data: enrolled } = useQuery({
    queryKey: ["enrollment", course.slug, session?.user.id],
    enabled: !!session,
    queryFn: async () => {
      const { data } = await supabase
        .from("enrollments")
        .select("id")
        .eq("course_slug", course.slug)
        .maybeSingle();
      return !!data;
    },
  });

  const totalLessons = course.modules.reduce((sum, m) => sum + m.lessons.length, 0);

  const handleEnroll = async () => {
    if (!session) {
      navigate({
        to: "/auth",
        search: { mode: "register", redirect: `/course/${course.slug}` },
      });
      return;
    }
    setEnrolling(true);
    const { error } = await supabase
      .from("enrollments")
      .insert({ user_id: session.user.id, course_slug: course.slug });
    setEnrolling(false);
    if (error && !error.message.includes("duplicate")) {
      toast.error("Could not enrol. Please try again.");
      return;
    }
    await queryClient.invalidateQueries({ queryKey: ["enrollment", course.slug] });
    toast.success("You're enrolled! The course is now in your dashboard.");
    navigate({ to: "/learn/$slug", params: { slug: course.slug } });
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12">
      <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{course.title}</h1>
          <p className="mt-2 text-lg font-medium text-muted-foreground">{course.subtitle}</p>

          <div className="mt-5 flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Clock className="size-4 text-primary" /> {course.duration}
            </span>
            <span className="flex items-center gap-1.5">
              <Signal className="size-4 text-primary" /> {course.level}
            </span>
            <span className="flex items-center gap-1.5">
              <PlayCircle className="size-4 text-primary" /> {totalLessons} lessons
            </span>
          </div>

          <p className="mt-6 text-muted-foreground">{course.description}</p>

          <section className="mt-10">
            <h2 className="text-xl font-bold">What you will be able to do</h2>
            <ul className="mt-4 grid gap-2">
              {course.outcomes.map((outcome) => (
                <li key={outcome} className="flex items-start gap-2 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" />
                  {outcome}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-bold">Course modules</h2>
            <Accordion type="single" collapsible className="mt-4">
              {course.modules.map((module, index) => (
                <AccordionItem key={module.id} value={module.id}>
                  <AccordionTrigger className="text-left">
                    <span>
                      <span className="text-xs font-semibold text-primary">
                        Module {index + 1}
                      </span>
                      <span className="block text-sm font-semibold">{module.title}</span>
                    </span>
                    <span className="ml-auto mr-3 whitespace-nowrap text-xs text-muted-foreground">
                      {module.lessons.length} lessons · {module.duration}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <ul className="space-y-2">
                      {module.lessons.map((lesson) => (
                        <li
                          key={lesson.id}
                          className="flex items-center justify-between text-sm text-muted-foreground"
                        >
                          <span className="flex items-center gap-2">
                            <PlayCircle className="size-4" />
                            {lesson.title}
                          </span>
                          <span className="text-xs">{lesson.duration}</span>
                        </li>
                      ))}
                    </ul>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          <div className="mt-10">
            <AiExplainer courseSlug={course.slug} />
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="surface-card p-6">
            <p className="text-sm text-muted-foreground line-through">₹{course.originalPrice}</p>
            <p className="text-4xl font-extrabold text-primary">₹{course.price}</p>
            <p className="mt-1 text-xs text-muted-foreground">One-time payment · lifetime access</p>

            {enrolled ? (
              <Button asChild size="lg" className="mt-5 w-full">
                <Link to="/learn/$slug" params={{ slug: course.slug }}>
                  Continue Learning
                </Link>
              </Button>
            ) : (
              <Button size="lg" className="mt-5 w-full" onClick={handleEnroll} disabled={enrolling}>
                {enrolling && <Loader2 className="size-4 animate-spin" />}
                Enroll Now
              </Button>
            )}

            {!session && (
              <p className="mt-3 text-center text-xs text-muted-foreground">
                You&apos;ll create an account or log in to complete enrolment.
              </p>
            )}

            <ul className="mt-6 space-y-2 border-t border-border pt-5">
              {course.includes.map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <BadgeCheck className="size-4 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
