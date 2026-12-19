-- Admin/staff may record a review privately before publication permission
-- has been obtained. Anonymous/client-submitted reviews still require explicit
-- permission. Every new record remains pending and cannot self-approve.

DROP POLICY IF EXISTS studio_reviews_public_submit ON public.studio_reviews;

CREATE POLICY studio_reviews_public_submit
  ON public.studio_reviews
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    status = 'PENDING'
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
    AND (
      (auth.uid() IS NOT NULL AND public.is_admin_or_staff())
      OR publication_consent = TRUE
    )
  );

COMMENT ON POLICY studio_reviews_public_submit ON public.studio_reviews IS
  'Public/client submissions require publication consent. Admin/staff may intake private WhatsApp and other reviews pending approval; all inserts remain unapproved.';
