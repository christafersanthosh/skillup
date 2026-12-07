import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Facebook, GraduationCap, Instagram, Linkedin, Mail, Send, Youtube } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subscribe = async (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubmitting(true);
    const { error } = await (supabase as any).from("newsletter_subscribers").insert({ email: value });
    setSubmitting(false);
    if (error && !String(error.message).toLowerCase().includes("duplicate")) {
      toast.error("Could not subscribe right now. Please try again.");
      return;
    }
    setEmail("");
    toast.success("You're subscribed to SkillUp updates!");
  };

  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="gradient-primary flex size-9 items-center justify-center rounded-xl">
              <GraduationCap className="size-5 text-primary-foreground" />
            </span>
            <span className="font-display text-lg font-extrabold">SkillUp</span>
          </div>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">Learn. Build. Grow.</p>
          <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
            Practical, affordable online learning designed to help students and professionals build useful skills.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Explore</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li><Link to="/courses" className="hover:text-foreground">Courses</Link></li>
            <li><Link to="/courses" className="hover:text-foreground">Popular Courses</Link></li>
            <li><Link to="/courses" className="hover:text-foreground">Categories</Link></li>
            <li><Link to="/instructors" className="hover:text-foreground">Instructors</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Company</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground">About</Link></li>
            <li><Link to="/contact" className="hover:text-foreground">Contact</Link></li>
            <li><Link to="/" hash="faq" className="hover:text-foreground">FAQ</Link></li>
            <li><span>Privacy Policy</span></li>
            <li><span>Terms &amp; Conditions</span></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Connect &amp; newsletter</h3>
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            <p className="flex items-center gap-2"><Mail className="size-4" /> christaferazhimukham@gmail.com</p>
            <p>Kerala, India</p>
          </div>
          <div className="mt-4 flex gap-2">
            <a aria-label="LinkedIn" href="https://www.linkedin.com/" target="_blank" rel="noreferrer" className="rounded-lg border p-2 hover:bg-background"><Linkedin className="size-4" /></a>
            <a aria-label="Instagram" href="https://www.instagram.com/" target="_blank" rel="noreferrer" className="rounded-lg border p-2 hover:bg-background"><Instagram className="size-4" /></a>
            <a aria-label="YouTube" href="https://www.youtube.com/" target="_blank" rel="noreferrer" className="rounded-lg border p-2 hover:bg-background"><Youtube className="size-4" /></a>
            <a aria-label="Facebook" href="https://www.facebook.com/" target="_blank" rel="noreferrer" className="rounded-lg border p-2 hover:bg-background"><Facebook className="size-4" /></a>
          </div>
          <form onSubmit={subscribe} className="mt-5 space-y-2">
            <p className="text-xs font-medium">Get new course updates</p>
            <div className="flex gap-2">
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" aria-label="Newsletter email" />
              <Button type="submit" size="icon" disabled={submitting} aria-label="Subscribe"><Send className="size-4" /></Button>
            </div>
          </form>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">© {new Date().getFullYear()} SkillUp. Learn. Build. Grow.</div>
    </footer>
  );
}
