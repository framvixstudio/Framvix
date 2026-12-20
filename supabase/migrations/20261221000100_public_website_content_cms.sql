-- Give the admin CMS its own public-media prefix without exposing private client-gallery buckets.
-- The website bucket is already public for downloads; writes stay admin-only.

DROP POLICY IF EXISTS framvix_public_site_portfolio_admin_insert ON storage.objects;
CREATE POLICY framvix_public_site_portfolio_admin_insert
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'portfolio/%'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS framvix_public_site_portfolio_admin_select ON storage.objects;
CREATE POLICY framvix_public_site_portfolio_admin_select
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'portfolio/%'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS framvix_public_site_portfolio_admin_update ON storage.objects;
CREATE POLICY framvix_public_site_portfolio_admin_update
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'portfolio/%'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'portfolio/%'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS framvix_public_site_portfolio_admin_delete ON storage.objects;
CREATE POLICY framvix_public_site_portfolio_admin_delete
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'framvix-public-site'
    AND name LIKE 'portfolio/%'
    AND public.is_admin()
  );

-- Keep inquiry and booking screens fresh after a successful public form submission or admin action.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'inquiries'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.inquiries;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'bookings'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
    END IF;
  END IF;
END
$$;
