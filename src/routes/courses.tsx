import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import { Clock, Layers, Search, Signal, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { courses } from "@/data/course";

const categories = ["Python", "Web Development", "Data Analytics", "AI & ML", "UI/UX", "Cloud", "Cyber Security", "Mobile Development", "Digital Marketing", "Business", "DevOps"];

export const Route = createFileRoute("/courses")({
  validateSearch: (search: Record<string, unknown>) => ({
    q: typeof search.q === "string" ? search.q : "",
    category: typeof search.category === "string" ? search.category : "",
    level: typeof search.level === "string" ? search.level : "",
  }),
  head: () => ({
    meta: [
      { title: "Courses — SkillUp" },
      { name: "description", content: "Browse affordable, job-oriented SkillUp courses." },
      { property: "og:title", content: "Courses — SkillUp" },
      { property: "og:description", content: "Affordable, project-based online courses with certificates." },
    ],
  }),
  component: CoursesPage,
});

function CoursesPage() {
  const search = Route.useSearch();
  const filtered = useMemo(() => {
    const q = search.q.trim().toLowerCase();
    return courses.filter((course) => {
      const inferredCategory = course.title.toLowerCase().includes("data") ? "Data Analytics" : "Business";
      const haystack = [course.title, course.subtitle, course.description, inferredCategory, course.level, ...course.tools].join(" ").toLowerCase();
      const matchesQ = !q || haystack.includes(q);
      const matchesCategory = !search.category || inferredCategory === search.category || course.tools.some((tool) => tool.toLowerCase().includes(search.category.toLowerCase()));
      const matchesLevel = !search.level || course.level.toLowerCase().includes(search.level.toLowerCase());
      return matchesQ && matchesCategory && matchesLevel;
    });
  }, [search]);

  const navigate = useNavigate();
  const setSearch = (next: { q?: string; category?: string; level?: string }) => {
    void navigate({ to: "/courses", search: { ...search, ...next } });
  };

  const clear = () => void navigate({ to: "/courses", search: {} });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-primary">Explore SkillUp</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Course catalogue</h1>
        <p className="mt-3 text-muted-foreground">Find practical, job-oriented courses and learn at your own pace.</p>
      </div>

      <div className="surface-card mt-8 space-y-5 p-5">
        <div className="grid gap-3 md:grid-cols-[1fr_180px_180px_auto]">
          <div className="flex items-center rounded-lg border border-input px-3">
            <Search className="size-4 text-muted-foreground" />
            <Input value={search.q} onChange={(e) => setSearch({ q: e.target.value })} placeholder="Search courses, tools or skills..." className="border-0 shadow-none focus-visible:ring-0" />
          </div>
          <Select value={search.category || "all"} onValueChange={(value) => setSearch({ category: value === "all" ? "" : value })}>
            <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All categories</SelectItem>{categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={search.level || "all"} onValueChange={(value) => setSearch({ level: value === "all" ? "" : value })}>
            <SelectTrigger><SelectValue placeholder="Level" /></SelectTrigger>
            <SelectContent><SelectItem value="all">All levels</SelectItem><SelectItem value="Beginner">Beginner</SelectItem><SelectItem value="Intermediate">Intermediate</SelectItem><SelectItem value="Advanced">Advanced</SelectItem></SelectContent>
          </Select>
          <Button variant="outline" onClick={clear}><X className="mr-2 size-4" />Clear</Button>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><SlidersHorizontal className="size-3.5" /> Categories</span>
          {categories.map((category) => <button key={category} type="button" onClick={() => setSearch({ category: search.category === category ? "" : category })} className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${search.category === category ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"}`}>{category}</button>)}
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{filtered.length} course{filtered.length === 1 ? "" : "s"} found</p>
      </div>

      {filtered.length === 0 ? (
        <div className="surface-card mt-5 p-12 text-center">
          <h2 className="text-xl font-bold">No courses found</h2>
          <p className="mt-2 text-sm text-muted-foreground">Try another search or category.</p>
          <Button className="mt-5" onClick={clear}>Clear filters</Button>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <article key={course.slug} className="surface-card flex flex-col p-6">
              <div className="flex flex-wrap gap-2">{course.tools.map((tool) => <span key={tool} className="rounded-full bg-primary-soft px-2.5 py-1 text-xs font-medium text-primary">{tool}</span>)}</div>
              <h2 className="mt-4 text-lg font-bold">{course.title}</h2>
              <p className="mt-1 text-sm font-medium text-muted-foreground">{course.subtitle}</p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center gap-2"><Clock className="size-4 text-primary" /> {course.duration}</li>
                <li className="flex items-center gap-2"><Signal className="size-4 text-primary" /> {course.level}</li>
                <li className="flex items-center gap-2"><Layers className="size-4 text-primary" /> {course.modules.length} modules · certificate</li>
              </ul>
              <div className="mt-6 flex items-end justify-between"><div><p className="text-xs text-muted-foreground line-through">₹{course.originalPrice}</p><p className="text-2xl font-extrabold text-primary">₹{course.price}</p></div><Button asChild><Link to="/course/$slug" params={{ slug: course.slug }}>View Course</Link></Button></div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
