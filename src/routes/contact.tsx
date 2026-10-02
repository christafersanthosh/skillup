import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact SkillUp" },
      {
        name: "description",
        content: "Questions about a SkillUp course, enrolment or certificate? Send us a message.",
      },
      { property: "og:title", content: "Contact SkillUp" },
      {
        property: "og:description",
        content: "Get in touch with the SkillUp team about courses and enrolment.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Contact us</h1>
      <p className="mt-3 text-muted-foreground">
        Tell us what you want to learn and we&apos;ll point you to the right course.
      </p>

      <form
        className="surface-card mt-8 space-y-5 p-8"
        onSubmit={(e) => {
          e.preventDefault();
          setSent(true);
          toast.success("Thanks! We'll get back to you soon.");
        }}
      >
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" required placeholder="Your name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required placeholder="you@example.com" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="message">Message</Label>
          <Textarea id="message" required rows={5} placeholder="How can we help?" />
        </div>
        <Button type="submit" size="lg" className="w-full">
          Send message
        </Button>
        {sent && (
          <p className="text-center text-sm text-muted-foreground">
            Message noted. We&apos;ll reply to the email you shared.
          </p>
        )}
      </form>
    </div>
  );
}
