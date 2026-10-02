import { Link } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="gradient-primary flex size-8 items-center justify-center rounded-lg">
              <GraduationCap className="size-4 text-primary-foreground" />
            </span>
            <span className="font-display text-base font-extrabold">SkillUp</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Learn Skills. Build Projects. Get Job-Ready.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Learn</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/courses" className="hover:text-foreground">
                All courses
              </Link>
            </li>
            <li>
              <Link
                to="/course/$slug"
                params={{ slug: "job-ready-data-skills" }}
                className="hover:text-foreground"
              >
                Job-Ready Data Skills
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-foreground">
                My dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Company</h3>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/about" className="hover:text-foreground">
                About SkillUp
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-foreground">
                Contact
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold">Get in touch</h3>
          <p className="mt-3 text-sm text-muted-foreground">
            Questions about a course? Write to us and we&apos;ll reply within one working day.
          </p>
        </div>
      </div>
      <div className="border-t border-border py-5 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} SkillUp. Affordable skills for a better career.
      </div>
    </footer>
  );
}
