-- SkillUp platform upgrades: roles, inbox, newsletter, site media, instructors, FAQs, lesson videos.

DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin', 'user');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'user',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;
REVOKE ALL ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;

DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles" ON public.user_roles
FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;
CREATE POLICY "Admins manage roles" ON public.user_roles
FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Make the existing account an admin when the migration is applied, if it exists.
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role FROM auth.users
WHERE lower(email) = lower('christaferazhimukham@gmail.com')
ON CONFLICT (user_id, role) DO NOTHING;

-- Automatically create a normal role for new users; the known admin account is promoted automatically.
CREATE OR REPLACE FUNCTION public.assign_default_role()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, CASE WHEN lower(COALESCE(NEW.email, '')) = lower('christaferazhimukham@gmail.com') THEN 'admin'::public.app_role ELSE 'user'::public.app_role END)
  ON CONFLICT (user_id, role) DO NOTHING;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS on_auth_user_role_created ON auth.users;
CREATE TRIGGER on_auth_user_role_created
AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.assign_default_role();

-- Contact inbox.
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','read','replied','archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.contact_messages TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
DROP POLICY IF EXISTS "Anyone can submit contact messages" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact messages" ON public.contact_messages
FOR INSERT TO anon, authenticated WITH CHECK (length(trim(name)) BETWEEN 1 AND 120 AND length(trim(email)) BETWEEN 3 AND 320 AND length(trim(message)) BETWEEN 1 AND 5000);
DROP POLICY IF EXISTS "Admins can read contact messages" ON public.contact_messages;
CREATE POLICY "Admins can read contact messages" ON public.contact_messages
FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can update contact messages" ON public.contact_messages;
CREATE POLICY "Admins can update contact messages" ON public.contact_messages
FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can delete contact messages" ON public.contact_messages;
CREATE POLICY "Admins can delete contact messages" ON public.contact_messages
FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Newsletter subscriptions.
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE CHECK (length(trim(email)) BETWEEN 3 AND 320),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
GRANT INSERT ON public.newsletter_subscribers TO anon, authenticated;
GRANT SELECT, UPDATE, DELETE ON public.newsletter_subscribers TO authenticated;
GRANT ALL ON public.newsletter_subscribers TO service_role;
DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to newsletter" ON public.newsletter_subscribers
FOR INSERT TO anon, authenticated WITH CHECK (length(trim(email)) BETWEEN 3 AND 320);
DROP POLICY IF EXISTS "Admins can manage newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Admins can manage newsletter" ON public.newsletter_subscribers
FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Site settings.
CREATE TABLE IF NOT EXISTS public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;
DROP POLICY IF EXISTS "Anyone can read site settings" ON public.site_settings;
CREATE POLICY "Anyone can read site settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage site settings" ON public.site_settings;
CREATE POLICY "Admins manage site settings" ON public.site_settings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Public instructor directory.
CREATE TABLE IF NOT EXISTS public.instructors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  bio TEXT NOT NULL DEFAULT '',
  avatar_url TEXT,
  email TEXT,
  linkedin_url TEXT,
  instagram_url TEXT,
  website_url TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.instructors ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.instructors TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.instructors TO authenticated;
GRANT ALL ON public.instructors TO service_role;
DROP POLICY IF EXISTS "Anyone can view active instructors" ON public.instructors;
CREATE POLICY "Anyone can view active instructors" ON public.instructors FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins manage instructors" ON public.instructors;
CREATE POLICY "Admins manage instructors" ON public.instructors FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Public FAQs.
CREATE TABLE IF NOT EXISTS public.faqs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  display_order INTEGER NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.faqs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.faqs TO authenticated;
GRANT ALL ON public.faqs TO service_role;
DROP POLICY IF EXISTS "Anyone can view active FAQs" ON public.faqs;
CREATE POLICY "Anyone can view active FAQs" ON public.faqs FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins manage FAQs" ON public.faqs;
CREATE POLICY "Admins manage FAQs" ON public.faqs FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Lesson video metadata.
CREATE TABLE IF NOT EXISTS public.class_videos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_slug TEXT NOT NULL,
  lesson_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  storage_path TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.class_videos ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.class_videos TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.class_videos TO authenticated;
GRANT ALL ON public.class_videos TO service_role;
DROP POLICY IF EXISTS "Authenticated users can view lesson videos" ON public.class_videos;
CREATE POLICY "Authenticated users can view lesson videos" ON public.class_videos FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Admins manage lesson videos" ON public.class_videos;
CREATE POLICY "Admins manage lesson videos" ON public.class_videos FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Private storage buckets used by the admin media tools.
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('site-media', 'site-media', false, 524288000)
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 524288000;
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('class-videos', 'class-videos', false, 2147483648)
ON CONFLICT (id) DO UPDATE SET public = false, file_size_limit = 2147483648;

DROP POLICY IF EXISTS "Admins can upload site media" ON storage.objects;
CREATE POLICY "Admins can upload site media" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Authenticated can read site media" ON storage.objects;
CREATE POLICY "Authenticated can read site media" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'site-media');
DROP POLICY IF EXISTS "Admins can update site media" ON storage.objects;
CREATE POLICY "Admins can update site media" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'))
WITH CHECK (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can delete site media" ON storage.objects;
CREATE POLICY "Admins can delete site media" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'site-media' AND public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can upload class videos" ON storage.objects;
CREATE POLICY "Admins can upload class videos" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'class-videos' AND public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Authenticated can read class videos" ON storage.objects;
CREATE POLICY "Authenticated can read class videos" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'class-videos');
DROP POLICY IF EXISTS "Admins can update class videos" ON storage.objects;
CREATE POLICY "Admins can update class videos" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'class-videos' AND public.has_role(auth.uid(), 'admin'))
WITH CHECK (bucket_id = 'class-videos' AND public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins can delete class videos" ON storage.objects;
CREATE POLICY "Admins can delete class videos" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'class-videos' AND public.has_role(auth.uid(), 'admin'));

INSERT INTO public.site_settings (key, value)
VALUES ('contact_email', 'christaferazhimukham@gmail.com'), ('contact_location', 'Kerala, India')
ON CONFLICT (key) DO NOTHING;

-- Helpful indexes.
CREATE INDEX IF NOT EXISTS contact_messages_status_created_idx ON public.contact_messages(status, created_at DESC);
CREATE INDEX IF NOT EXISTS class_videos_course_lesson_idx ON public.class_videos(course_slug, lesson_id);
CREATE INDEX IF NOT EXISTS faqs_order_idx ON public.faqs(display_order);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name TEXT NOT NULL,
  course_name TEXT NOT NULL DEFAULT '',
  review TEXT NOT NULL,
  rating INTEGER NOT NULL DEFAULT 5 CHECK (rating BETWEEN 1 AND 5),
  avatar_url TEXT,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
GRANT SELECT ON public.testimonials TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.testimonials TO authenticated;
GRANT ALL ON public.testimonials TO service_role;
DROP POLICY IF EXISTS "Anyone can view active testimonials" ON public.testimonials;
CREATE POLICY "Anyone can view active testimonials" ON public.testimonials FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins manage testimonials" ON public.testimonials;
CREATE POLICY "Admins manage testimonials" ON public.testimonials FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- The home page is public, so allow only intro/ objects to be signed by anonymous visitors.
DROP POLICY IF EXISTS "Public can read intro media" ON storage.objects;
CREATE POLICY "Public can read intro media" ON storage.objects FOR SELECT TO anon
USING (bucket_id = 'site-media' AND name LIKE 'intro/%');
