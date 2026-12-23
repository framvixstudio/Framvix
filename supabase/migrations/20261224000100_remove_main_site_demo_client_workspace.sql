-- The main FRAMVIX website no longer owns client portals or private galleries.
-- Remove only demo client-workspace records and accounts. Admin/staff identities,
-- public website CMS, portfolio media, enquiries, reviews, site settings, cookie
-- preferences and privacy/legal request records are intentionally preserved.
DO $$
DECLARE
  demo_client_ids uuid[] := ARRAY[]::uuid[];
  demo_client_user_ids uuid[] := ARRAY[]::uuid[];
  demo_project_ids uuid[] := ARRAY[]::uuid[];
  demo_album_ids uuid[] := ARRAY[]::uuid[];
BEGIN
  SELECT COALESCE(array_agg(id), ARRAY[]::uuid[])
    INTO demo_client_ids
    FROM public.clients;

  SELECT COALESCE(array_agg(p.id), ARRAY[]::uuid[])
    INTO demo_client_user_ids
    FROM public.profiles AS p
    JOIN public.user_roles AS r ON r.user_id = p.id
   WHERE r.role = 'CLIENT';

  SELECT COALESCE(array_agg(id), ARRAY[]::uuid[])
    INTO demo_project_ids
    FROM public.projects
   WHERE client_id = ANY(demo_client_ids);

  SELECT COALESCE(array_agg(id), ARRAY[]::uuid[])
    INTO demo_album_ids
    FROM public.albums
   WHERE project_id = ANY(demo_project_ids);

  -- Consent records tied to the demo client workspace are removed.
  DELETE FROM public.privacy_consents
   WHERE client_id = ANY(demo_client_ids)
      OR user_id = ANY(demo_client_user_ids);

  DELETE FROM public.download_logs
   WHERE client_id = ANY(demo_client_ids)
      OR user_id = ANY(demo_client_user_ids);

  DELETE FROM private.gallery_passcode_attempts
   WHERE album_id = ANY(demo_album_ids)
      OR user_id = ANY(demo_client_user_ids);

  DELETE FROM public.media_publication_permissions
   WHERE client_id = ANY(demo_client_ids);

  DELETE FROM public.gallery_permissions
   WHERE client_id = ANY(demo_client_ids);

  -- Project deletion cascades to its demo albums, gallery media and album permissions.
  DELETE FROM public.projects
   WHERE client_id = ANY(demo_client_ids);

  DELETE FROM public.bookings
   WHERE client_id = ANY(demo_client_ids);

  -- Includes the intentionally unlinked demo client row.
  DELETE FROM public.clients
   WHERE id = ANY(demo_client_ids);

  -- Delete only Auth identities explicitly assigned the CLIENT role.
  -- ADMIN and STAFF users are not selected by this predicate.
  DELETE FROM auth.users
   WHERE id = ANY(demo_client_user_ids);
END
$$;
