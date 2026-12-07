import { createFileRoute } from "@tanstack/react-router";
import { Linkedin, Instagram, Globe, UserRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/instructors")({
  head: () => ({ meta: [{ title: "Instructors — SkillUp" }, { name: "description", content: "Meet the instructors behind SkillUp courses." }] }),
  component: InstructorsPage,
});

function InstructorsPage() {
  const { data: instructors = [], isLoading } = useQuery({
    queryKey: ["public-instructors"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).from("instructors").select("*").eq("active", true).order("created_at", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">Our instructors</p>
        <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">Learn from people who build and teach.</h1>
        <p className="mt-3 text-muted-foreground">Meet the instructors creating practical, job-oriented learning experiences on SkillUp.</p>
      </div>
      {isLoading ? <p className="mt-10 text-muted-foreground">Loading instructors…</p> : instructors.length === 0 ? (
        <div className="surface-card mt-10 p-10 text-center text-muted-foreground">Our instructor profiles are being prepared. Check back soon.</div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {instructors.map((item: any) => (
            <article key={item.id} className="surface-card p-6">
              {item.avatar_url ? <img src={item.avatar_url} alt={item.name} className="size-20 rounded-2xl object-cover" /> : <div className="flex size-20 items-center justify-center rounded-2xl bg-primary-soft"><UserRound className="size-8 text-primary" /></div>}
              <h2 className="mt-5 text-lg font-bold">{item.name}</h2>
              <p className="text-sm font-medium text-primary">{item.title}</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{item.bio}</p>
              <div className="mt-5 flex gap-2">
                {item.linkedin_url && <a href={item.linkedin_url} target="_blank" rel="noreferrer" className="rounded-lg border p-2"><Linkedin className="size-4" /></a>}
                {item.instagram_url && <a href={item.instagram_url} target="_blank" rel="noreferrer" className="rounded-lg border p-2"><Instagram className="size-4" /></a>}
                {item.website_url && <a href={item.website_url} target="_blank" rel="noreferrer" className="rounded-lg border p-2"><Globe className="size-4" /></a>}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
