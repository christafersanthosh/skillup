import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight, BadgeIndianRupee, BookOpenCheck, BrainCircuit, Clock, GraduationCap,
  LineChart, PlayCircle, Search, Sparkles, Star, Users, Video
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { jobReadyDataSkills, courses } from "@/data/course";
import { supabase } from "@/integrations/supabase/client";
import heroImage from "@/assets/hero-learning.jpg";

const db = supabase as any;
const categories = [
  ["Python", "Build scripts, automation and applications."], ["Web Development", "Create modern websites and web apps."],
  ["Data Analytics", "Turn business data into useful decisions."], ["AI & ML", "Explore practical AI and machine learning."],
  ["UI/UX", "Design intuitive digital experiences."], ["Cloud", "Learn modern cloud fundamentals."],
  ["Cyber Security", "Understand secure systems and best practices."], ["Mobile Development", "Build mobile-first experiences."],
  ["Digital Marketing", "Learn digital growth and analytics."], ["Business", "Build practical business skills."], ["DevOps", "Learn delivery, automation and tooling."],
];

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "SkillUp — Learn Skills. Build Projects. Get Job-Ready." },
    { name: "description", content: "Affordable, job-oriented online courses with real projects and certificates." },
    { property: "og:title", content: "SkillUp — Learn Skills. Build Projects. Get Job-Ready." },
    { property: "og:description", content: "Practical, affordable online skill courses for students, graduates and working professionals." },
  ] }),
  component: Home,
});

const reasons = [
  { icon: BadgeIndianRupee, title: "Affordable courses", body: "Job-relevant learning starting at ₹299 — priced for students, not corporates." },
  { icon: LineChart, title: "Practical projects", body: "Work with real datasets and build dashboards you can show in interviews." },
  { icon: BookOpenCheck, title: "Job-oriented skills", body: "Only the tools and techniques companies actually ask for." },
  { icon: Sparkles, title: "Beginner-friendly", body: "Every concept is explained in plain, simple language." },
  { icon: GraduationCap, title: "Certificates", body: "Earn a completion certificate for your resume and LinkedIn profile." },
  { icon: Clock, title: "Learn at your own pace", body: "Study after college or after work with recorded lessons." },
];

function Home() {
  const navigate = useNavigate();
  const course = jobReadyDataSkills;
  const [search, setSearch] = useState("");
  const { data: instructors = [] } = useQuery({ queryKey: ["home-instructors"], queryFn: async () => { const { data } = await db.from("instructors").select("id,name,title,bio,avatar_url").eq("active", true).order("created_at").limit(3); return data ?? []; } });
  const { data: faqs = [] } = useQuery({ queryKey: ["home-faqs"], queryFn: async () => { const { data } = await db.from("faqs").select("id,question,answer").eq("active", true).order("display_order").limit(8); return data ?? []; } });
  const { data: testimonials = [] } = useQuery({ queryKey: ["home-testimonials"], queryFn: async () => { const { data } = await db.from("testimonials").select("*").eq("active", true).order("created_at", { ascending: false }).limit(6); return data ?? []; } });
  const { data: introPath } = useQuery({ queryKey: ["home-intro-video"], queryFn: async () => { const { data } = await db.from("site_settings").select("value").eq("key", "intro_video_path").maybeSingle(); return data?.value ?? ""; } });
  const [introUrl, setIntroUrl] = useState("");
  useEffect(() => { if (!introPath) { setIntroUrl(""); return; } if (introPath.startsWith("http")) { setIntroUrl(introPath); return; } void supabase.storage.from("site-media").createSignedUrl(introPath, 4 * 60 * 60).then(({ data }) => setIntroUrl(data?.signedUrl ?? "")); }, [introPath]);
  const submitSearch = () => { const q = search.trim(); void navigate({ to: "/courses", search: q ? { q } : {} }); };

  return <>
    <section className="gradient-hero">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 py-16 lg:grid-cols-2 lg:py-24">
        <div><span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary"><Sparkles className="size-3.5" /> New batch open · Flagship course at ₹299</span>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">Learn Today. <span className="text-gradient-primary">Build Tomorrow.</span></h1>
          <p className="mt-5 max-w-xl text-base text-muted-foreground sm:text-lg">Learn practical, job-oriented skills through affordable courses, real-world projects and hands-on learning.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Button asChild size="lg"><Link to="/courses">Explore Courses <ArrowRight className="size-4" /></Link></Button><Button asChild size="lg" variant="outline"><Link to="/course/$slug" params={{ slug: course.slug }}>Start Learning</Link></Button></div>
          <form className="mt-8 flex max-w-xl items-center gap-2 rounded-xl border bg-background p-2 shadow-sm" onSubmit={(e) => { e.preventDefault(); submitSearch(); }}><Search className="ml-2 size-5 text-muted-foreground" /><Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="What do you want to learn?" className="border-0 shadow-none focus-visible:ring-0" /><Button type="submit">Search</Button></form>
          <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground"><span>₹299 starting price</span><span>50+ learning hours</span><span>Certificates</span></div>
        </div>
        <div className="relative"><img src={heroImage} alt="Student learning data skills with dashboards on a laptop" width={1280} height={960} className="w-full rounded-2xl border border-border shadow-lift" /><div className="surface-card absolute -bottom-6 left-4 hidden w-64 p-4 sm:block"><p className="text-xs font-semibold text-muted-foreground">Flagship course</p><p className="mt-1 text-sm font-semibold">{course.title}</p><p className="mt-2 text-2xl font-extrabold text-primary">₹{course.price}</p></div></div>
      </div>
    </section>

    <section className="mx-auto w-full max-w-6xl px-4 py-16"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{[{ icon: Users, value: "Growing", label: "learning community" }, { icon: GraduationCap, value: `${courses.length}+`, label: "course" }, { icon: Video, value: "50+", label: "hours planned" }, { icon: Sparkles, value: "100%", label: "project focused" }].map((s) => <div key={s.label} className="surface-card p-5"><s.icon className="size-5 text-primary" /><p className="mt-3 text-2xl font-extrabold">{s.value}</p><p className="text-sm text-muted-foreground">{s.label}</p></div>)}</div></section>

    <section className="bg-secondary/40 py-16"><div className="mx-auto w-full max-w-6xl px-4"><div className="flex items-end justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Featured</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">Featured courses</h2></div><Button asChild variant="outline"><Link to="/courses">View all</Link></Button></div><div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{courses.map((c) => <article key={c.slug} className="surface-card p-6"><div className="flex flex-wrap gap-2">{c.tools.slice(0, 4).map((t) => <span key={t} className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">{t}</span>)}</div><h3 className="mt-4 text-lg font-bold">{c.title}</h3><p className="mt-2 text-sm text-muted-foreground">{c.subtitle}</p><div className="mt-5 flex items-center justify-between"><span className="text-2xl font-extrabold text-primary">₹{c.price}</span><Button asChild><Link to="/course/$slug" params={{ slug: c.slug }}>View Course</Link></Button></div></article>)}</div></div></section>

    <section className="mx-auto w-full max-w-6xl px-4 py-16"><div className="flex items-end justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Explore</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">Popular categories</h2></div><Button asChild variant="link"><Link to="/courses">Browse courses <ArrowRight className="size-4" /></Link></Button></div><div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">{categories.map(([name, desc]) => <button key={name} type="button" onClick={() => void navigate({ to: "/courses", search: { category: name } })} className="surface-card p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lift"><span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft"><BookOpenCheck className="size-5 text-primary" /></span><h3 className="mt-4 font-semibold">{name}</h3><p className="mt-1 text-xs leading-5 text-muted-foreground">{desc}</p></button>)}</div></section>

    <section className="bg-secondary/40 py-16"><div className="mx-auto w-full max-w-6xl px-4"><h2 className="text-center text-2xl font-bold sm:text-3xl">Why SkillUp?</h2><p className="mx-auto mt-3 max-w-2xl text-center text-muted-foreground">Everything is designed around one question: will this help you build useful skills?</p><div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{reasons.map((r) => <div key={r.title} className="surface-card p-6"><span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft"><r.icon className="size-5 text-primary" /></span><h3 className="mt-4 font-semibold">{r.title}</h3><p className="mt-2 text-sm text-muted-foreground">{r.body}</p></div>)}</div></div></section>

    <section className="mx-auto w-full max-w-6xl px-4 py-16"><div className="surface-card overflow-hidden"><div className="grid gap-8 p-6 md:grid-cols-[1.35fr_1fr] md:p-10"><div><span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold text-primary"><BrainCircuit className="size-3.5" /> About SkillUp</span><h2 className="mt-4 text-2xl font-bold sm:text-3xl">Practical learning, built for real work.</h2><p className="mt-4 text-muted-foreground">SkillUp helps students, graduates and professionals develop practical skills through affordable courses, projects and assessments.</p><Button asChild variant="link" className="mt-3 px-0"><Link to="/about">More about us <ArrowRight className="size-4" /></Link></Button></div><div className="grid grid-cols-2 gap-4">{[{ value: "₹299", label: "Starting price" }, { value: "11", label: "Course modules" }, { value: "10–18 hrs", label: "Learning time" }, { value: "100%", label: "Project based" }].map((s) => <div key={s.label} className="rounded-xl bg-secondary p-4"><p className="text-xl font-extrabold text-primary">{s.value}</p><p className="mt-1 text-xs text-muted-foreground">{s.label}</p></div>)}</div></div></div></section>

    <section className="bg-secondary/40 py-16"><div className="mx-auto w-full max-w-6xl px-4"><div className="flex items-end justify-between gap-4"><div><p className="text-sm font-semibold text-primary">Learn from experts</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">Our instructors</h2></div><Button asChild variant="outline"><Link to="/instructors">Meet all instructors</Link></Button></div>{instructors.length === 0 ? <div className="surface-card mt-8 p-8 text-center text-sm text-muted-foreground">Instructor profiles will appear here as they are added by the admin.</div> : <div className="mt-8 grid gap-5 md:grid-cols-3">{instructors.map((i: any) => <div key={i.id} className="surface-card p-6">{i.avatar_url ? <img src={i.avatar_url} alt={i.name} className="size-16 rounded-2xl object-cover" /> : <div className="flex size-16 items-center justify-center rounded-2xl bg-primary-soft"><GraduationCap className="size-7 text-primary" /></div>}<h3 className="mt-4 font-semibold">{i.name}</h3><p className="text-sm text-primary">{i.title}</p><p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{i.bio}</p></div>)}</div>}</div></section>

    <section className="mx-auto w-full max-w-6xl px-4 py-16"><div className="surface-card overflow-hidden p-6 md:p-10"><div className="flex items-center gap-2 text-sm font-semibold text-primary"><PlayCircle className="size-5" /> Discover SkillUp</div><h2 className="mt-2 text-2xl font-bold sm:text-3xl">See how SkillUp works</h2>{introUrl ? <video src={introUrl} controls preload="metadata" className="mt-6 aspect-video w-full rounded-2xl bg-black" /> : <div className="mt-6 flex aspect-video items-center justify-center rounded-2xl bg-secondary text-center text-sm text-muted-foreground"><div><Video className="mx-auto size-8" /><p className="mt-2">The SkillUp introduction video will appear here.</p></div></div>}<p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground">Learn practical skills through structured courses, hands-on projects, quizzes and expert guidance.</p></div></section>

    <section className="bg-secondary/40 py-16"><div className="mx-auto w-full max-w-6xl px-4"><h2 className="text-center text-2xl font-bold sm:text-3xl">What students say</h2>{testimonials.length === 0 ? <div className="surface-card mx-auto mt-8 max-w-2xl p-8 text-center text-sm text-muted-foreground">Student testimonials will appear here after they are approved by the admin.</div> : <div className="mt-8 grid gap-5 md:grid-cols-3">{testimonials.slice(0,3).map((t: any) => <div key={t.id} className="surface-card p-6"><div className="flex gap-1">{Array.from({ length: t.rating }).map((_, i) => <Star key={i} className="size-4 fill-accent text-accent" />)}</div><p className="mt-4 text-sm leading-6">“{t.review}”</p><p className="mt-5 font-semibold">{t.student_name}</p><p className="text-xs text-muted-foreground">{t.course_name}</p></div>)}</div>}</div></section>

    <section id="faq" className="mx-auto w-full max-w-4xl px-4 py-16"><h2 className="text-center text-2xl font-bold sm:text-3xl">Frequently asked questions</h2>{faqs.length === 0 ? <p className="mt-8 text-center text-sm text-muted-foreground">FAQs will be published here by the SkillUp admin.</p> : <Accordion type="single" collapsible className="mt-8">{faqs.map((f: any) => <AccordionItem key={f.id} value={f.id}><AccordionTrigger className="text-left">{f.question}</AccordionTrigger><AccordionContent className="text-muted-foreground">{f.answer}</AccordionContent></AccordionItem>)}</Accordion>}</section>

    <section className="mx-auto w-full max-w-6xl px-4 pb-20"><div className="gradient-hero rounded-2xl border p-8 text-center md:p-12"><h2 className="text-2xl font-bold sm:text-3xl">Ready to start learning?</h2><p className="mx-auto mt-3 max-w-2xl text-muted-foreground">Choose a course, build new skills and take the next step toward your goals.</p><div className="mt-6 flex flex-wrap justify-center gap-3"><Button asChild size="lg"><Link to="/courses">Explore Courses</Link></Button><Button asChild size="lg" variant="outline"><Link to="/auth" search={{ mode: "register" }}>Create Free Account</Link></Button></div></div></section>
  </>;
}
