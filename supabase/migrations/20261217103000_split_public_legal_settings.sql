-- Split customer-facing contact details from the public legal notice settings.
-- The legal identity and grievance contact are intentionally public when populated,
-- because the Privacy Policy and Grievance Redressal pages display them.
-- Private operational controls remain in is_public = FALSE rows.

INSERT INTO public.site_settings (key, category, value_json, is_public, updated_by)
SELECT
  'legal_contact_config',
  'LEGAL',
  jsonb_build_object(
    'grievanceContactName', COALESCE(value_json ->> 'grievanceContactName', ''),
    'grievanceEmail', COALESCE(value_json ->> 'grievanceEmail', ''),
    'legalBusinessName', COALESCE(value_json ->> 'legalBusinessName', ''),
    'legalAddress', COALESCE(value_json ->> 'legalAddress', ''),
    'privacyPolicyVersion', COALESCE((SELECT value_json ->> 'privacyPolicyVersion' FROM public.site_settings WHERE key = 'retention_policy'), '2026.1')
  ),
  TRUE,
  updated_by
FROM public.site_settings
WHERE key = 'contact_config'
ON CONFLICT (key) DO NOTHING;

-- Keep only the fields required by the public Contact page in its public row.
UPDATE public.site_settings
SET
  value_json = jsonb_build_object(
    'whatsappNumber', COALESCE(value_json ->> 'whatsappNumber', ''),
    'phoneDisplay', COALESCE(value_json ->> 'phoneDisplay', ''),
    'email', COALESCE(value_json ->> 'email', '')
  ),
  is_public = TRUE,
  updated_at = NOW()
WHERE key = 'contact_config';

-- Legal identity and grievance contact are shown on legal pages, not the booking
-- contact widget. Admin Settings manages these as a separate public notice record.
UPDATE public.site_settings
SET
  category = 'LEGAL',
  is_public = TRUE,
  updated_at = NOW()
WHERE key = 'legal_contact_config';
