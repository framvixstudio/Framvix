-- FRAMVIX Studio — grant only the filter columns required by the public review feed.
-- get_public_studio_reviews() is SECURITY INVOKER and filters on these columns.
-- RLS still exposes only APPROVED reviews with explicit publication consent.
-- Private contact and moderation columns remain inaccessible to anon.
GRANT SELECT (status, publication_consent)
  ON TABLE public.studio_reviews
  TO anon, authenticated;
