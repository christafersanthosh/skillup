import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock, Layers, Signal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { courses } from "@/data/course";

export const Route = createFileRoute("/courses")({
  head: () => ({
    meta: [
      { title: "Courses — SkillUp" },
      {
        name: "description",
        content:
          "Browse affordable, job-oriented SkillUp courses. Job-Ready Data Skills: Excel, SQL, Power BI, Tableau and AI for ₹299.",
      },
      { property: "og:title", content: "Courses — SkillUp" },
      {
        property: "og:description",
        content: "Affordable, project-based online courses with certificates.",
      },
    ],
  }),
  component: CoursesPage,
});

function CoursesPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Course catalogue</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Short, practical courses built around the skills employers ask for. More courses are on the
        way.
      </p>

      <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {courses.map((course) => (
          <article key={course.slug} className="surface-card flex flex-col p-6">
            <div className="flex flex-wrap gap-2">
              {course.tools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary"
                >
                  {tool}
                </span>
              ))}
            </div>
            <h2 className="mt-4 text-lg font-bold">{course.title}</h2>
            <p className="mt-1 text-sm font-medium text-muted-foreground">{course.subtitle}</p>

            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2">
                <Clock className="size-4 text-primary" /> {course.duration}
              </li>
              <li className="flex items-center gap-2">
                <Signal className="size-4 text-primary" /> {course.level}
              </li>
              <li className="flex items-center gap-2">
                <Layers className="size-4 text-primary" /> {course.modules.length} modules ·
                certificate
              </li>
            </ul>

            <div className="mt-6 flex items-end justify-between">
              <div>
                <p className="text-xs text-muted-foreground line-through">
                  ₹{course.originalPrice}
                </p>
                <p className="text-2xl font-extrabold text-primary">₹{course.price}</p>
              </div>
              <Button asChild>
                <Link to="/course/$slug" params={{ slug: course.slug }}>
                  View Course
                </Link>
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
