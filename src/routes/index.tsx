import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BadgeIndianRupee,
  BookOpenCheck,
  BrainCircuit,
  Clock,
  GraduationCap,
  LineChart,
  Sparkles,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { jobReadyDataSkills } from "@/data/course";
import heroImage from "@/assets/hero-learning.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillUp — Learn Skills. Build Projects. Get Job-Ready." },
      {
        name: "description",
        content:
          "Affordable, job-oriented online courses with real projects and certificates. Start with Job-Ready Data Skills (Excel, SQL, Power BI, Tableau, AI) at ₹299.",
      },
      { property: "og:title", content: "SkillUp — Learn Skills. Build Projects. Get Job-Ready." },
      {
        property: "og:description",
        content:
          "Practical, affordable online skill courses for students, graduates and working professionals.",
      },
    ],
  }),
  component: Home,
});

const reasons = [
  {
    icon: BadgeIndianRupee,
    title: "Affordable courses",
    body: "Job-relevant learning starting at ₹299 — priced for students, not corporates.",
  },
  {
    icon: LineChart,
    title: "Practical projects",
    body: "Work with real datasets and build dashboards you can show in interviews.",
  },
  {
    icon: BookOpenCheck,
    title: "Job-oriented skills",
    body: "Only the tools and techniques companies actually ask for in job descriptions.",
  },
  {
    icon: Sparkles,
    title: "Beginner-friendly",
    body: "No background needed. Every concept is explained in plain, simple language.",
  },
  {
    icon: GraduationCap,
    title: "Certificates",
    body: "Earn a completion certificate to add to your resume and LinkedIn profile.",
  },
  {
    icon: Clock,
    title: "Learn at your own pace",
    body: "Lifetime access to recorded lessons. Study after college or after work.",
  },
];

function Home() {
  const course = jobReadyDataSkills;

  return (
    <>
      <section className="gradient-hero">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="size-3.5" />
              New batch open · Flagship course at ₹299
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">
              Build Skills That <span className="text-gradient-primary">Actually Matter.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">
              Learn practical, job-oriented skills through affordable courses, real-world projects
              and hands-on learning.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/courses">
                  Explore Courses <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/course/$slug" params={{ slug: course.slug }}>
                  Start Learning
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Star className="size-4 fill-accent text-accent" /> Beginner friendly
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpenCheck className="size-4 text-primary" /> Projects + certificate
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-4 text-primary" /> Learn at your own pace
              </span>
            </div>
          </div>

          <div className="relative">
            <img
              src={heroImage}
              alt="Student learning data skills with dashboards on a laptop"
              width={1280}
              height={960}
              className="w-full rounded-2xl border border-border shadow-lift"
            />
            <div className="surface-card absolute -bottom-6 left-4 hidden w-64 p-4 sm:block">
              <p className="text-xs font-semibold text-muted-foreground">Flagship course</p>
              <p className="mt-1 text-sm font-semibold">{course.title}</p>
              <p className="mt-2 text-2xl font-extrabold text-primary">₹{course.price}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="surface-card grid gap-8 p-8 md:grid-cols-[1.4fr_1fr] md:p-10">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">About SkillUp</h2>
            <p className="mt-4 text-muted-foreground">
              SkillUp helps students, graduates and working professionals develop practical skills
              through affordable online courses, hands-on projects and assessments.
            </p>
            <p className="mt-3 text-muted-foreground">
              We started in Kerala with one goal: make job-ready learning something anyone can
              afford. Every lesson is built around skills you can use in an academic project on
              Monday and at work on Tuesday.
            </p>
            <Button asChild variant="link" className="mt-3 px-0">
              <Link to="/about">
                More about us <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { value: "₹299", label: "Starting price" },
              { value: "11", label: "Course modules" },
              { value: "10–18 hrs", label: "Learning time" },
              { value: "100%", label: "Project based" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-secondary p-4">
                <p className="text-xl font-extrabold text-primary">{stat.value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-secondary/40 py-16">
        <div className="mx-auto w-full max-w-6xl px-4">
          <h2 className="text-center text-2xl font-bold sm:text-3xl">Why SkillUp?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">
            Everything is designed around one question: will this help you get work done and get
            hired?
          </p>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {reasons.map((reason) => (
              <div key={reason.title} className="surface-card p-6">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft">
                  <reason.icon className="size-5 text-primary" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{reason.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{reason.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <div className="surface-card overflow-hidden">
          <div className="grid gap-8 p-8 md:grid-cols-[1.5fr_1fr] md:p-10">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary">
                <BrainCircuit className="size-3.5" /> Flagship course
              </span>
              <h2 className="mt-4 text-2xl font-bold sm:text-3xl">{course.title}</h2>
              <p className="mt-1 font-medium text-muted-foreground">{course.subtitle}</p>
              <p className="mt-4 text-sm text-muted-foreground">{course.description}</p>
              <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                {course.includes.map((item) => (
                  <li key={item} className="flex items-center gap-2 text-sm">
                    <span className="size-1.5 rounded-full bg-primary" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex flex-col justify-center rounded-xl bg-secondary p-6">
              <p className="text-sm text-muted-foreground line-through">₹{course.originalPrice}</p>
              <p className="text-4xl font-extrabold text-primary">₹{course.price}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                {course.duration} · {course.level}
              </p>
              <Button asChild size="lg" className="mt-5">
                <Link to="/course/$slug" params={{ slug: course.slug }}>
                  View Course
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
