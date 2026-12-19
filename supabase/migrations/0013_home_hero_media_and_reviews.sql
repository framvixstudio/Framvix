-- FRAMVIX Studio — 0013 Home Hero Media & Moderated Studio Reviews
-- Public media is intentionally limited to website hero assets.
-- Client contact details on reviews are never exposed to public readers.

-- ---------------------------------------------------------------------------
-- Public website media bucket (only approved hero image/video assets)
-- ---------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'framvix-public-site',
  'framvix-public-site',
  TRUE,
  157286400,
  ARRAY['image/jpeg','image/png','image/webp','image/avif','video/mp4','video/webm','video/quicktime']
)
ON CONFLICT (id) DO UPDATE
SET public = TRUE,
    file_size_limit = 157286400,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- The bucket is public, so media is served by public object URL. Deliberately
-- do not add an object-listing SELECT policy for anonymous visitors.
DROP POLICY IF EXISTS framvix_public_site_media_admin_insert ON storage.objects;
CREATE POLICY framvix_public_site_media_admin_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'home-hero/%'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS framvix_public_site_media_admin_update ON storage.objects;
CREATE POLICY framvix_public_site_media_admin_update
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'home-hero/%'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'home-hero/%'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS framvix_public_site_media_admin_delete ON storage.objects;
CREATE POLICY framvix_public_site_media_admin_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'home-hero/%'
    AND public.is_admin()
  );

-- ---------------------------------------------------------------------------
-- Moderated studio reviews
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.studio_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_name TEXT NOT NULL,
  public_name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT NOT NULL,
  contact_email TEXT,
  contact_phone TEXT,
  publication_consent BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING','APPROVED','REJECTED','ARCHIVED')),
  source TEXT NOT NULL DEFAULT 'WEBSITE'
    CHECK (source IN ('WEBSITE','WHATSAPP','EMAIL','SOCIAL','IN_PERSON','OTHER')),
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  internal_notes TEXT,
  approved_at TIMESTAMPTZ,
  approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT studio_reviews_client_name_length
    CHECK (char_length(trim(client_name)) BETWEEN 2 AND 120),
  CONSTRAINT studio_reviews_public_name_length
    CHECK (char_length(trim(public_name)) BETWEEN 2 AND 80),
  CONSTRAINT studio_reviews_event_type_length
    CHECK (char_length(trim(event_type)) BETWEEN 2 AND 100),
  CONSTRAINT studio_reviews_text_length
    CHECK (char_length(trim(review_text)) BETWEEN 20 AND 1800),
  CONSTRAINT studio_reviews_contact_email_length
    CHECK (contact_email IS NULL OR char_length(trim(contact_email)) BETWEEN 5 AND 254),
  CONSTRAINT studio_reviews_contact_phone_length
    CHECK (contact_phone IS NULL OR char_length(trim(contact_phone)) BETWEEN 7 AND 25),
  CONSTRAINT studio_reviews_approval_consent
    CHECK (status <> 'APPROVED' OR publication_consent = TRUE)
);

CREATE INDEX IF NOT EXISTS idx_studio_reviews_public
  ON public.studio_reviews(status, publication_consent, is_featured DESC, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_studio_reviews_created
  ON public.studio_reviews(created_at DESC);

DROP TRIGGER IF EXISTS trg_studio_reviews_updated_at ON public.studio_reviews;
CREATE TRIGGER trg_studio_reviews_updated_at
  BEFORE UPDATE ON public.studio_reviews
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.studio_reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS studio_reviews_admin_manage ON public.studio_reviews;
CREATE POLICY studio_reviews_admin_manage
  ON public.studio_reviews
  FOR ALL
  TO authenticated
  USING (public.is_admin_or_staff())
  WITH CHECK (public.is_admin_or_staff());

DROP POLICY IF EXISTS studio_reviews_public_read ON public.studio_reviews;
CREATE POLICY studio_reviews_public_read
  ON public.studio_reviews
  FOR SELECT
  TO anon, authenticated
  USING (status = 'APPROVED' AND publication_consent = TRUE);

DROP POLICY IF EXISTS studio_reviews_public_submit ON public.studio_reviews;
CREATE POLICY studio_reviews_public_submit
  ON public.studio_reviews
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'PENDING'
    AND publication_consent = TRUE
    AND is_featured = FALSE
    AND approved_at IS NULL
    AND approved_by IS NULL
    AND internal_notes IS NULL
    AND char_length(trim(client_name)) BETWEEN 2 AND 120
    AND char_length(trim(public_name)) BETWEEN 2 AND 80
    AND char_length(trim(event_type)) BETWEEN 2 AND 100
    AND rating BETWEEN 1 AND 5
    AND char_length(trim(review_text)) BETWEEN 20 AND 1800
    AND (contact_email IS NULL OR char_length(trim(contact_email)) BETWEEN 5 AND 254)
    AND (contact_phone IS NULL OR char_length(trim(contact_phone)) BETWEEN 7 AND 25)
  );

-- Least-privilege browser access. Visitors can insert only submission fields
-- and read only the public columns of approved, consented reviews.
REVOKE ALL ON TABLE public.studio_reviews FROM PUBLIC, anon, authenticated;

GRANT INSERT (
  client_name,
  public_name,
  event_type,
  rating,
  review_text,
  contact_email,
  contact_phone,
  publication_consent
) ON TABLE public.studio_reviews TO anon;

-- Authenticated clients may submit reviews too. Admin/staff inserts can also
-- record the source as WHATSAPP; RLS still blocks client moderation fields.
GRANT INSERT ON TABLE public.studio_reviews TO authenticated;

GRANT SELECT (
  id,
  public_name,
  event_type,
  rating,
  review_text,
  created_at,
  is_featured
) ON TABLE public.studio_reviews TO anon, authenticated;

GRANT UPDATE (
  public_name,
  event_type,
  rating,
  review_text,
  publication_consent,
  status,
  source,
  is_featured,
  internal_notes,
  approved_at,
  approved_by
) ON TABLE public.studio_reviews TO authenticated;
GRANT DELETE ON TABLE public.studio_reviews TO authenticated;

-- Public feed runs with the caller's column grants and RLS policy.
CREATE OR REPLACE FUNCTION public.get_public_studio_reviews()
RETURNS TABLE (
  id UUID,
  public_name TEXT,
  event_type TEXT,
  rating SMALLINT,
  review_text TEXT,
  created_at TIMESTAMPTZ,
  is_featured BOOLEAN
)
LANGUAGE SQL
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$
  SELECT
    reviews.id,
    reviews.public_name,
    reviews.event_type,
    reviews.rating,
    reviews.review_text,
    reviews.created_at,
    reviews.is_featured
  FROM public.studio_reviews AS reviews
  WHERE reviews.status = 'APPROVED'
    AND reviews.publication_consent = TRUE
  ORDER BY reviews.is_featured DESC, reviews.created_at DESC
  LIMIT 60;
$$;

REVOKE ALL ON FUNCTION public.get_public_studio_reviews() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_studio_reviews() TO anon, authenticated;

-- Full review records, including contact details, are returned only after an
-- explicit active ADMIN/STAFF role check inside this narrowly scoped RPC.
CREATE OR REPLACE FUNCTION public.get_admin_studio_reviews()
RETURNS SETOF public.studio_reviews
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin_or_staff() THEN
    RAISE EXCEPTION 'Not authorized to view studio review records'
      USING ERRCODE = '42501';
  END IF;

  RETURN QUERY
    SELECT reviews.*
    FROM public.studio_reviews AS reviews
    ORDER BY reviews.created_at DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.get_admin_studio_reviews() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_admin_studio_reviews() TO authenticated;

COMMENT ON TABLE public.studio_reviews IS
  'Client-submitted reviews. Public display is admin-moderated and requires explicit publication consent. Contact details remain private.';
COMMENT ON COLUMN public.studio_reviews.contact_phone IS
  'Private follow-up contact number. Never included in public review responses.';
COMMENT ON COLUMN public.studio_reviews.internal_notes IS
  'Private studio-only moderation notes; never included in public review responses.';
