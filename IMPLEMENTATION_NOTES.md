# SkillUp implementation notes

This ZIP contains the requested SkillUp platform upgrades based on the uploaded source project.

## Included

- Header navigation: Home, Courses, About, Instructors, Contact.
- Desktop/mobile course search routing to `/courses?q=...`.
- Authenticated avatar dropdown with Dashboard, My Courses, Admin Panel and Logout.
- Course catalog search/category/level filtering and empty state.
- Four-column footer with newsletter subscription.
- Contact form persisted to `contact_messages`.
- Admin dashboard with tabs for Lesson Videos, Inbox, Intro Video, Instructors and FAQs.
- Private `class-videos` and `site-media` storage policies.
- Signed lesson video playback in the learning page when a video has been uploaded.
- Admin-managed intro video connected to the public home page.
- Admin instructor and FAQ CRUD.
- Home page categories, search, instructors, intro video, testimonials and FAQ sections.
- Newsletter subscribers table and RLS.
- Admin role function and role policies.

## Database migration

Run/apply:

`supabase/migrations/20261002193000_skillup_platform_upgrades.sql`

The migration is written with `IF NOT EXISTS` / conflict-safe operations for the tables introduced here. It also promotes `christaferazhimukham@gmail.com` to the admin role when that account exists.

## Important source-version note

The uploaded ZIP did not contain the `src/routes/admin.tsx`, `class_videos`, `instructors`, `faqs`, `site_settings`, or `testimonials` implementation described in the project overview. Those pieces were therefore added rather than modified in-place. The existing authentication, course catalog, dashboard, learning route, AI Explainer, and Supabase client were preserved.

## Environment variables

Use the same Supabase variables already required by the project:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

No service-role key is needed in the browser.

## Run locally

```bash
npm install
npm run dev
```

Then open the local URL shown by Vite.

## Deploy

Commit and push the project to the connected GitHub repository. Vercel should automatically create a new production deployment.
