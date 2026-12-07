import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About SkillUp — Affordable, job-oriented learning" },
      {
        name: "description",
        content:
          "SkillUp helps students, graduates and working professionals build practical skills through affordable online courses, projects and assessments.",
      },
      { property: "og:title", content: "About SkillUp" },
      {
        property: "og:description",
        content: "Affordable skill development for students and working professionals in India.",
      },
    ],
  }),
  component: AboutPage,
});

const audience = [
  "BSc and BTech students",
  "Fresh graduates",
  "Working professionals",
  "Banking and finance teams",
  "Operations and sales teams",
  "HR and administration staff",
  "Anyone switching careers",
];

function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">About SkillUp</h1>
      <p className="mt-5 text-lg text-muted-foreground">
        SkillUp helps students, graduates and working professionals develop practical skills through
        affordable online courses, hands-on projects and assessments.
      </p>

      <div className="surface-card mt-10 p-8">
        <h2 className="text-xl font-bold">What we believe</h2>
        <p className="mt-3 text-muted-foreground">
          Good training should not cost a month&apos;s salary. We keep courses short, practical and
          affordable, so you can learn a skill, apply it in a real project, and show the result to a
          teacher, a manager or an interviewer.
        </p>
        <p className="mt-3 text-muted-foreground">
          Every course is built around tools that are already used in offices across Kerala and
          India — spreadsheets, databases, dashboards and AI assistants.
        </p>
      </div>

      <div className="surface-card mt-6 p-8">
        <h2 className="text-xl font-bold">Who learns with us</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {audience.map((item) => (
            <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link to="/courses">Explore Courses</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/contact">Contact us</Link>
        </Button>
      </div>
    </div>
  );
}
