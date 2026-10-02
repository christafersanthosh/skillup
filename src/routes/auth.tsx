import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/lib/auth";

type AuthSearch = { mode: "login" | "register"; redirect?: string | undefined };

export const Route = createFileRoute("/auth")({
  validateSearch: (search: Record<string, unknown>): AuthSearch => ({
    mode: search['mode'] === "register" ? "register" : "login",
    redirect: typeof search['redirect'] === "string" && search['redirect'].startsWith("/")
      ? search['redirect']
      : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Login or register — SkillUp" },
      {
        name: "description",
        content: "Create your free SkillUp student account or log in to continue learning.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const { mode, redirect } = Route.useSearch();
  const navigate = useNavigate();
  const { session } = useAuth();
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    mobile: "",
    password: "",
    confirm: "",
    college: "",
    degree: "",
    graduation_year: "",
    job_role: "",
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    if (session) {
      navigate({ to: redirect ?? "/dashboard", replace: true });
    }
  }, [session, redirect, navigate]);

  const isRegister = mode === "register";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (isRegister) {
      if (form.password !== form.confirm) {
        setLoading(false);
        toast.error("Passwords do not match.");
        return;
      }
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            full_name: form.full_name,
            mobile: form.mobile,
            college: form.college,
            degree: form.degree,
            graduation_year: form.graduation_year,
            job_role: form.job_role,
          },
        },
      });
      setLoading(false);
      if (error) {
        toast.error(error.message);
        return;
      }
      if (!data.session) {
        setEmailSent(true);
        return;
      }
      navigate({ to: redirect ?? "/dashboard", replace: true });
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: form.email,
      password: form.password,
    });
    setLoading(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    navigate({ to: redirect ?? "/dashboard", replace: true });
  };

  const handleGoogle = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) {
      toast.error("Google sign-in failed. Please try again.");
      return;
    }
    if (result.redirected) return;
    navigate({ to: redirect ?? "/dashboard", replace: true });
  };

  if (emailSent) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="mt-3 text-muted-foreground">
          We sent a confirmation link to <strong>{form.email}</strong>. Click it to activate your
          account, then log in.
        </p>
        <Button asChild className="mt-6">
          <Link to="/auth" search={{ mode: "login", redirect }}>
            Go to login
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-14">
      <h1 className="text-3xl font-extrabold">
        {isRegister ? "Create your student account" : "Welcome back"}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {isRegister
          ? "It takes a minute. Then your courses live in your dashboard."
          : "Log in to continue learning."}
      </p>

      <form className="surface-card mt-8 space-y-4 p-6" onSubmit={handleSubmit}>
        {isRegister && (
          <div className="space-y-2">
            <Label htmlFor="full_name">Full name</Label>
            <Input id="full_name" required value={form.full_name} onChange={set("full_name")} />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={form.email} onChange={set("email")} />
        </div>

        {isRegister && (
          <div className="space-y-2">
            <Label htmlFor="mobile">Mobile number</Label>
            <Input id="mobile" required value={form.mobile} onChange={set("mobile")} />
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={set("password")}
          />
        </div>

        {isRegister && (
          <>
            <div className="space-y-2">
              <Label htmlFor="confirm">Confirm password</Label>
              <Input
                id="confirm"
                type="password"
                required
                minLength={6}
                value={form.confirm}
                onChange={set("confirm")}
              />
            </div>

            <details className="rounded-lg bg-secondary p-4">
              <summary className="cursor-pointer text-sm font-medium">
                Optional details (college, degree, job role)
              </summary>
              <div className="mt-4 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="college">College</Label>
                  <Input id="college" value={form.college} onChange={set("college")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="degree">Degree</Label>
                  <Input id="degree" value={form.degree} onChange={set("degree")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="graduation_year">Graduation year</Label>
                  <Input
                    id="graduation_year"
                    value={form.graduation_year}
                    onChange={set("graduation_year")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="job_role">Current job role</Label>
                  <Input id="job_role" value={form.job_role} onChange={set("job_role")} />
                </div>
              </div>
            </details>
          </>
        )}

        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading && <Loader2 className="size-4 animate-spin" />}
          {isRegister ? "Create account" : "Log in"}
        </Button>

        <div className="relative py-2 text-center text-xs text-muted-foreground">
          <span className="bg-card px-2">or</span>
        </div>

        <Button type="button" variant="outline" size="lg" className="w-full" onClick={handleGoogle}>
          Continue with Google
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-muted-foreground">
        {isRegister ? "Already have an account?" : "New to SkillUp?"}{" "}
        <Link
          to="/auth"
          search={{ mode: isRegister ? "login" : "register", redirect }}
          className="font-semibold text-primary hover:underline"
        >
          {isRegister ? "Log in" : "Create one"}
        </Link>
      </p>
    </div>
  );
}
