import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { allLessons, courses } from "@/data/course";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { useIsAdmin } from "@/hooks/use-is-admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ArrowDown, ArrowUp, Check, Inbox, Loader2, Pencil, Play, Plus, Trash2, Upload, Video } from "lucide-react";

const db = supabase as any;
type MessageStatus = "new" | "read" | "replied" | "archived";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — SkillUp" }, { name: "robots", content: "noindex" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { session, loading } = useAuth();
  const { data: isAdmin, isLoading: roleLoading } = useIsAdmin();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !session) void navigate({ to: "/auth", search: { mode: "login", redirect: "/admin" } });
  }, [loading, session, navigate]);

  if (loading || roleLoading) return <div className="p-12 text-center text-muted-foreground">Checking admin access…</div>;
  if (!session) return null;
  if (!isAdmin) return <div className="mx-auto max-w-lg px-4 py-20 text-center"><h1 className="text-2xl font-bold">Admin access required</h1><p className="mt-2 text-muted-foreground">This area is restricted to SkillUp administrators.</p><Button asChild className="mt-5"><Link to="/">Back home</Link></Button></div>;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm font-semibold text-primary">SkillUp control center</p><h1 className="mt-1 text-3xl font-extrabold">Admin dashboard</h1><p className="mt-2 text-muted-foreground">Manage videos, enquiries, instructors, FAQs and site media.</p></div>
      </div>
      <div className="mt-8"><AdminTabs /></div>
    </div>
  );
}

function AdminTabs() {
  const qc = useQueryClient();
  const { data: messages = [] } = useQuery({ queryKey: ["admin-messages"], queryFn: async () => { const { data, error } = await db.from("contact_messages").select("*").order("created_at", { ascending: false }); if (error) throw error; return data ?? []; } });
  const unread = messages.filter((m: any) => m.status === "new").length;
  const refresh = () => void qc.invalidateQueries({ queryKey: ["admin-messages"] });

  return <Tabs defaultValue="videos" className="w-full">
    <TabsList className="grid h-auto w-full grid-cols-2 gap-1 md:grid-cols-5">
      <TabsTrigger value="videos">Lesson Videos</TabsTrigger>
      <TabsTrigger value="inbox" className="gap-2"><Inbox className="size-4" />Inbox {unread > 0 && <Badge variant="destructive">{unread}</Badge>}</TabsTrigger>
      <TabsTrigger value="media">Intro Video</TabsTrigger>
      <TabsTrigger value="instructors">Instructors</TabsTrigger>
      <TabsTrigger value="faqs">FAQs</TabsTrigger>
    </TabsList>
    <TabsContent value="videos"><LessonVideos /></TabsContent>
    <TabsContent value="inbox"><InboxPanel messages={messages} refresh={refresh} /></TabsContent>
    <TabsContent value="media"><IntroVideoManager /></TabsContent>
    <TabsContent value="instructors"><InstructorManager /></TabsContent>
    <TabsContent value="faqs"><FaqManager /></TabsContent>
  </Tabs>;
}

function LessonVideos() {
  const qc = useQueryClient();
  const [courseSlug, setCourseSlug] = useState(courses[0]?.slug ?? "");
  const selectedCourse = courses.find((c) => c.slug === courseSlug) ?? courses[0];
  const lessonItems = selectedCourse ? allLessons(selectedCourse) : [];
  const [lessonId, setLessonId] = useState(lessonItems[0]?.lesson.id ?? "");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => { setLessonId(lessonItems[0]?.lesson.id ?? ""); }, [courseSlug]);
  const { data: videos = [] } = useQuery({ queryKey: ["admin-videos"], queryFn: async () => { const { data, error } = await db.from("class_videos").select("*").order("created_at", { ascending: false }); if (error) throw error; return data ?? []; } });

  const upload = async () => {
    if (!file || !courseSlug || !lessonId) return toast.error("Select a lesson and video file.");
    if (!/\.(mp4|mov|webm)$/i.test(file.name)) return toast.error("Use an MP4, MOV or WebM video.");
    if (file.size > 2 * 1024 * 1024 * 1024) return toast.error("Video must be 2GB or smaller.");
    setUploading(true);
    const path = `${courseSlug}/${lessonId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const { error: storageError } = await supabase.storage.from("class-videos").upload(path, file, { contentType: file.type, upsert: false });
    if (storageError) { setUploading(false); return toast.error(storageError.message); }
    const selected = lessonItems.find((x) => x.lesson.id === lessonId);
    const { error } = await db.from("class_videos").insert({ course_slug: courseSlug, lesson_id: lessonId, title: title.trim() || selected?.lesson.title || file.name, description: description.trim(), storage_path: path });
    setUploading(false);
    if (error) { await supabase.storage.from("class-videos").remove([path]); return toast.error(error.message); }
    setFile(null); setTitle(""); setDescription("");
    toast.success("Lesson video uploaded.");
    void qc.invalidateQueries({ queryKey: ["admin-videos"] });
  };

  const remove = async (video: any) => {
    if (!confirm(`Delete ${video.title}?`)) return;
    await supabase.storage.from("class-videos").remove([video.storage_path]);
    const { error } = await db.from("class_videos").delete().eq("id", video.id);
    if (error) return toast.error(error.message);
    toast.success("Video deleted.");
    void qc.invalidateQueries({ queryKey: ["admin-videos"] });
  };

  return <div className="mt-5 grid gap-6 lg:grid-cols-[360px_1fr]">
    <div className="surface-card space-y-4 p-5">
      <h2 className="text-lg font-bold">Upload lesson video</h2>
      <div className="space-y-2"><Label>Course</Label><Select value={courseSlug} onValueChange={setCourseSlug}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{courses.map((c) => <SelectItem key={c.slug} value={c.slug}>{c.title}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label>Lesson</Label><Select value={lessonId} onValueChange={setLessonId}><SelectTrigger><SelectValue placeholder="Select lesson" /></SelectTrigger><SelectContent>{lessonItems.map(({ lesson, module }) => <SelectItem key={lesson.id} value={lesson.id}>{module.title} — {lesson.title}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2"><Label>Video title</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Lesson video title" /></div>
      <div className="space-y-2"><Label>Description</Label><Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Optional description" rows={3} /></div>
      <div className="space-y-2"><Label>Video file</Label><Input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
      <p className="text-xs text-muted-foreground">Private storage · MP4/MOV/WebM · up to 2GB</p>
      <Button className="w-full" onClick={upload} disabled={uploading}>{uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Upload video</Button>
    </div>
    <div className="surface-card overflow-hidden"><div className="border-b p-5"><h2 className="text-lg font-bold">Uploaded videos</h2></div><div className="divide-y">{videos.length === 0 ? <p className="p-8 text-center text-muted-foreground">No lesson videos uploaded yet.</p> : videos.map((video: any) => <div key={video.id} className="flex flex-wrap items-center justify-between gap-4 p-5"><div className="min-w-0"><p className="font-semibold">{video.title}</p><p className="mt-1 text-xs text-muted-foreground">{video.course_slug} · {video.lesson_id}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={async () => { const { data } = await supabase.storage.from("class-videos").createSignedUrl(video.storage_path, 60 * 60); if (data?.signedUrl) window.open(data.signedUrl, "_blank"); else toast.error("Could not create preview link."); }}><Play className="mr-1 size-4" />Preview</Button><Button size="sm" variant="destructive" onClick={() => remove(video)}><Trash2 className="size-4" /></Button></div></div>)}</div></div>
  </div>;
}

function InboxPanel({ messages, refresh }: { messages: any[]; refresh: () => void }) {
  const [filter, setFilter] = useState<MessageStatus | "all">("all");
  const [selected, setSelected] = useState<any | null>(null);
  const list = messages.filter((m) => filter === "all" || m.status === filter);
  const update = async (id: string, status: MessageStatus) => { const { error } = await db.from("contact_messages").update({ status, updated_at: new Date().toISOString() }).eq("id", id); if (error) return toast.error(error.message); toast.success(`Marked as ${status}.`); refresh(); setSelected((v: any) => v ? { ...v, status } : v); };
  return <div className="mt-5 surface-card overflow-hidden"><div className="flex flex-wrap items-center justify-between gap-3 border-b p-5"><div><h2 className="text-lg font-bold">Student enquiries</h2><p className="text-sm text-muted-foreground">Review contact form messages.</p></div><Select value={filter} onValueChange={(v) => setFilter(v as any)}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All</SelectItem><SelectItem value="new">New</SelectItem><SelectItem value="read">Read</SelectItem><SelectItem value="replied">Replied</SelectItem><SelectItem value="archived">Archived</SelectItem></SelectContent></Select></div><div className="divide-y">{list.length === 0 ? <p className="p-10 text-center text-muted-foreground">No messages in this view.</p> : list.map((m) => <button key={m.id} onClick={() => setSelected(m)} className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-secondary/50"><div className="min-w-0"><div className="flex items-center gap-2"><p className="font-semibold truncate">{m.subject || "No subject"}</p><Badge variant={m.status === "new" ? "default" : "secondary"}>{m.status}</Badge></div><p className="mt-1 text-sm text-muted-foreground">{m.name} · {m.email}</p><p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{m.message}</p></div><span className="shrink-0 text-xs text-muted-foreground">{new Date(m.created_at).toLocaleDateString()}</span></button>)}</div><Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}><DialogContent><DialogHeader><DialogTitle>{selected?.subject || "Student enquiry"}</DialogTitle></DialogHeader>{selected && <div className="space-y-4"><div><p className="font-semibold">{selected.name}</p><p className="text-sm text-muted-foreground">{selected.email}</p></div><p className="whitespace-pre-wrap text-sm leading-6">{selected.message}</p><div className="flex flex-wrap gap-2"><Button size="sm" variant="outline" onClick={() => update(selected.id, "read")}>Read</Button><Button size="sm" onClick={() => update(selected.id, "replied")}>Replied</Button><Button size="sm" variant="secondary" onClick={() => update(selected.id, "archived")}>Archive</Button></div></div>}</DialogContent></Dialog></div>;
}

function IntroVideoManager() {
  const qc = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [currentPath, setCurrentPath] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const { data: setting } = useQuery({ queryKey: ["intro-video-setting"], queryFn: async () => { const { data, error } = await db.from("site_settings").select("key,value").eq("key", "intro_video_path").maybeSingle(); if (error) throw error; return data; } });
  useEffect(() => { if (setting?.value) { setCurrentPath(setting.value); void makeSigned(setting.value); } }, [setting?.value]);
  const makeSigned = async (path: string) => { const { data } = await supabase.storage.from("site-media").createSignedUrl(path, 4 * 60 * 60); setPreviewUrl(data?.signedUrl ?? ""); };
  const upload = async () => {
    if (!file && !url.trim()) return toast.error("Choose a video file or provide a video URL.");
    setUploading(true);
    let path = url.trim();
    if (file) {
      if (!/\.(mp4|mov|webm)$/i.test(file.name)) { setUploading(false); return toast.error("Use an MP4, MOV or WebM video."); }
      if (currentPath) await supabase.storage.from("site-media").remove([currentPath]);
      path = `intro/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error } = await supabase.storage.from("site-media").upload(path, file, { contentType: file.type, upsert: false });
      if (error) { setUploading(false); return toast.error(error.message); }
    }
    const { error } = await db.from("site_settings").upsert({ key: "intro_video_path", value: path, updated_at: new Date().toISOString() });
    setUploading(false);
    if (error) return toast.error(error.message);
    setFile(null); setUrl(""); setCurrentPath(path); await makeSigned(path); toast.success("Intro video updated."); void qc.invalidateQueries({ queryKey: ["intro-video-setting"] });
  };
  const remove = async () => { if (!currentPath) return; if (!currentPath.startsWith("http")) await supabase.storage.from("site-media").remove([currentPath]); await db.from("site_settings").delete().eq("key", "intro_video_path"); setCurrentPath(""); setPreviewUrl(""); toast.success("Intro video removed."); };
  return <div className="mt-5 grid gap-6 lg:grid-cols-[360px_1fr]"><div className="surface-card space-y-4 p-5"><h2 className="text-lg font-bold">Manage home intro video</h2><div className="space-y-2"><Label>Upload video</Label><Input type="file" accept="video/mp4,video/quicktime,video/webm" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div><div className="text-center text-xs text-muted-foreground">or</div><div className="space-y-2"><Label>Video URL</Label><Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://..." /></div><Button className="w-full" onClick={upload} disabled={uploading}>{uploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />} Save intro video</Button><Button variant="outline" className="w-full" onClick={remove} disabled={!currentPath}><Trash2 className="mr-2 size-4" />Remove current video</Button></div><div className="surface-card p-5"><h2 className="text-lg font-bold">Current video</h2>{previewUrl ? <video src={previewUrl} controls className="mt-4 aspect-video w-full rounded-xl bg-black" /> : <div className="mt-4 flex aspect-video items-center justify-center rounded-xl bg-secondary text-sm text-muted-foreground">No intro video configured.</div>}<p className="mt-3 break-all text-xs text-muted-foreground">{currentPath || "No active video"}</p></div></div>;
}

function InstructorManager() {
  const qc = useQueryClient();
  const { data: instructors = [] } = useQuery({ queryKey: ["admin-instructors"], queryFn: async () => { const { data, error } = await db.from("instructors").select("*").order("created_at", { ascending: true }); if (error) throw error; return data ?? []; } });
  const empty = { name: "", title: "", bio: "", avatar_url: "", email: "", linkedin_url: "", instagram_url: "", website_url: "", active: true };
  const [form, setForm] = useState<any>(empty);
  const [editing, setEditing] = useState<string | null>(null);
  const save = async () => { if (!form.name.trim()) return toast.error("Instructor name is required."); const payload = { ...form, name: form.name.trim(), title: form.title.trim(), bio: form.bio.trim() }; const result = editing ? await db.from("instructors").update(payload).eq("id", editing) : await db.from("instructors").insert(payload); if (result.error) return toast.error(result.error.message); toast.success(editing ? "Instructor updated." : "Instructor added."); setForm(empty); setEditing(null); void qc.invalidateQueries({ queryKey: ["admin-instructors"] }); };
  const edit = (item: any) => { setEditing(item.id); setForm({ ...item }); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const remove = async (id: string) => { if (!confirm("Delete this instructor?")) return; const { error } = await db.from("instructors").delete().eq("id", id); if (error) return toast.error(error.message); void qc.invalidateQueries({ queryKey: ["admin-instructors"] }); };
  const toggle = async (item: any) => { await db.from("instructors").update({ active: !item.active }).eq("id", item.id); void qc.invalidateQueries({ queryKey: ["admin-instructors"] }); };
  return <div className="mt-5 grid gap-6 lg:grid-cols-[380px_1fr]"><div className="surface-card space-y-3 p-5"><h2 className="text-lg font-bold">{editing ? "Edit instructor" : "Add instructor"}</h2>{["name","title","email","avatar_url","linkedin_url","instagram_url","website_url"].map((field) => <div className="space-y-1.5" key={field}><Label>{field.replaceAll("_", " ")}</Label><Input value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} /></div>)}<div className="space-y-1.5"><Label>Bio</Label><Textarea rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></div><div className="flex gap-2"><Button onClick={save}><Plus className="mr-2 size-4" />{editing ? "Update" : "Add"}</Button>{editing && <Button variant="outline" onClick={() => { setEditing(null); setForm(empty); }}>Cancel</Button>}</div></div><div className="space-y-4">{instructors.length === 0 ? <div className="surface-card p-10 text-center text-muted-foreground">No instructors yet.</div> : instructors.map((item: any) => <div key={item.id} className="surface-card flex flex-wrap items-center justify-between gap-4 p-5"><div><div className="flex items-center gap-2"><p className="font-bold">{item.name}</p><Badge variant={item.active ? "default" : "secondary"}>{item.active ? "Active" : "Hidden"}</Badge></div><p className="text-sm text-muted-foreground">{item.title}</p><p className="mt-1 max-w-xl text-sm text-muted-foreground">{item.bio}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => toggle(item)}>{item.active ? "Hide" : "Show"}</Button><Button size="icon" variant="outline" onClick={() => edit(item)}><Pencil className="size-4" /></Button><Button size="icon" variant="destructive" onClick={() => remove(item.id)}><Trash2 className="size-4" /></Button></div></div>)}</div></div>;
}

function FaqManager() {
  const qc = useQueryClient();
  const { data: faqs = [] } = useQuery({ queryKey: ["admin-faqs"], queryFn: async () => { const { data, error } = await db.from("faqs").select("*").order("display_order", { ascending: true }); if (error) throw error; return data ?? []; } });
  const [question, setQuestion] = useState(""); const [answer, setAnswer] = useState(""); const [editing, setEditing] = useState<string | null>(null);
  const save = async () => { if (!question.trim() || !answer.trim()) return toast.error("Question and answer are required."); const result = editing ? await db.from("faqs").update({ question: question.trim(), answer: answer.trim() }).eq("id", editing) : await db.from("faqs").insert({ question: question.trim(), answer: answer.trim(), display_order: faqs.length }); if (result.error) return toast.error(result.error.message); setQuestion(""); setAnswer(""); setEditing(null); toast.success(editing ? "FAQ updated." : "FAQ added."); void qc.invalidateQueries({ queryKey: ["admin-faqs"] }); };
  const edit = (f: any) => { setEditing(f.id); setQuestion(f.question); setAnswer(f.answer); };
  const remove = async (id: string) => { if (!confirm("Delete this FAQ?")) return; await db.from("faqs").delete().eq("id", id); void qc.invalidateQueries({ queryKey: ["admin-faqs"] }); };
  const toggle = async (f: any) => { await db.from("faqs").update({ active: !f.active }).eq("id", f.id); void qc.invalidateQueries({ queryKey: ["admin-faqs"] }); };
  const move = async (index: number, direction: -1 | 1) => { const other = faqs[index + direction]; const current = faqs[index]; if (!other || !current) return; await Promise.all([db.from("faqs").update({ display_order: other.display_order }).eq("id", current.id), db.from("faqs").update({ display_order: current.display_order }).eq("id", other.id)]); void qc.invalidateQueries({ queryKey: ["admin-faqs"] }); };
  return <div className="mt-5 grid gap-6 lg:grid-cols-[380px_1fr]"><div className="surface-card space-y-3 p-5"><h2 className="text-lg font-bold">{editing ? "Edit FAQ" : "Add FAQ"}</h2><div className="space-y-2"><Label>Question</Label><Input value={question} onChange={(e) => setQuestion(e.target.value)} /></div><div className="space-y-2"><Label>Answer</Label><Textarea rows={6} value={answer} onChange={(e) => setAnswer(e.target.value)} /></div><div className="flex gap-2"><Button onClick={save}>{editing ? "Update FAQ" : "Add FAQ"}</Button>{editing && <Button variant="outline" onClick={() => { setEditing(null); setQuestion(""); setAnswer(""); }}>Cancel</Button>}</div></div><div className="space-y-3">{faqs.length === 0 ? <div className="surface-card p-10 text-center text-muted-foreground">No FAQs yet.</div> : faqs.map((f: any, index: number) => <div key={f.id} className="surface-card p-5"><div className="flex items-start justify-between gap-4"><div><div className="flex items-center gap-2"><p className="font-semibold">{f.question}</p><Badge variant={f.active ? "default" : "secondary"}>{f.active ? "Live" : "Hidden"}</Badge></div><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">{f.answer}</p></div><div className="flex shrink-0 gap-1"><Button size="icon" variant="ghost" disabled={index === 0} onClick={() => move(index, -1)}><ArrowUp className="size-4" /></Button><Button size="icon" variant="ghost" disabled={index === faqs.length - 1} onClick={() => move(index, 1)}><ArrowDown className="size-4" /></Button><Button size="sm" variant="outline" onClick={() => toggle(f)}>{f.active ? "Hide" : "Show"}</Button><Button size="icon" variant="outline" onClick={() => edit(f)}><Pencil className="size-4" /></Button><Button size="icon" variant="destructive" onClick={() => remove(f.id)}><Trash2 className="size-4" /></Button></div></div></div>)}</div></div>;
}
