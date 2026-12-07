import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Mail, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";

const db = supabase as any;
export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [{ title: "Contact SkillUp" }, { name: "description", content: "Questions about SkillUp courses, enrolment or certificates? Send us a message." }] }),
  component: ContactPage,
});

function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [sending, setSending] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(form.email) || form.message.trim().length < 2) return toast.error("Please complete all required fields.");
    setSending(true);
    const { error } = await db.from("contact_messages").insert({ ...form, name: form.name.trim(), email: form.email.trim().toLowerCase(), subject: form.subject.trim(), message: form.message.trim() });
    setSending(false);
    if (error) return toast.error("Could not send your message. Please try again.");
    setForm({ name: "", email: "", subject: "", message: "" });
    toast.success("Thanks! Your message has been sent to SkillUp.");
  };
  return <div className="mx-auto w-full max-w-5xl px-4 py-14"><div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr]"><div><p className="text-sm font-semibold text-primary">Get in touch</p><h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">How can we help?</h1><p className="mt-3 text-muted-foreground">Questions about courses, enrolment or certificates? Send us a message and the SkillUp team can follow up.</p><div className="mt-8 space-y-4"><div className="flex gap-3"><Mail className="mt-0.5 size-5 text-primary" /><div><p className="font-semibold">Email</p><p className="text-sm text-muted-foreground">christaferazhimukham@gmail.com</p></div></div><div className="flex gap-3"><MapPin className="mt-0.5 size-5 text-primary" /><div><p className="font-semibold">Location</p><p className="text-sm text-muted-foreground">Kerala, India</p></div></div></div></div><form className="surface-card space-y-5 p-6 md:p-8" onSubmit={submit}><div className="grid gap-5 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="name">Full name</Label><Input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></div><div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div></div><div className="space-y-2"><Label htmlFor="subject">Subject</Label><Input id="subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="How can we help?" /></div><div className="space-y-2"><Label htmlFor="message">Message</Label><Textarea id="message" required rows={6} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us what you need help with..." /></div><Button type="submit" size="lg" className="w-full" disabled={sending}>{sending ? "Sending…" : <><Send className="mr-2 size-4" />Send message</>}</Button></form></div></div>;
}
