# FRAMVIX Studio — Admin & Supabase Runbook

This guide describes the current admin application wiring and the required first-time Supabase setup. It does not contain project secrets.

## Current project connection

- Supabase project: `framvix-production`
- Project ref: `gmruiukdcmvuckysrnkf`
- Region: `ap-south-1`
- Current platform status: `ACTIVE_HEALTHY` (verified 17 December 2026)
- Live migrations: the first 14 repository migrations were applied as of 17 December 2026. Branch migration `20261217103000_split_public_legal_settings.sql` is new and remains pending production rollout.
- Public tables: 22 of 22 have Row Level Security enabled.
- Edge Functions: all seven expected functions are listed as `ACTIVE`.
- Storage: `framvix-previews` (25 MB) and `framvix-originals` (configured bucket cap 500 MB) are both private. The organization is on Supabase Free, so the effective per-file upload cap is 50 MB and total Storage allowance is 1 GB.

The project was restored after being inactive. Supabase Free projects may pause after one week of inactivity, so this can recur during quiet periods. `ACTIVE_HEALTHY` confirms platform availability, not end-to-end login, invitation, upload or mobile-browser certification.

## Local and Vercel environment

Set these values in local `.env.local` and in Vercel Project Settings → Environment Variables (Production, Preview and Development as appropriate):

- `VITE_SUPABASE_URL`: the project API URL.
- `VITE_SUPABASE_ANON_KEY`: the project's publishable key (the current example uses the `sb_publishable_...` format).
- `VITE_APP_URL`: `https://framvix.in` (the canonical public website URL).

The frontend publishable key is designed for browser use and must be paired with the database's RLS policies. Never put a Supabase secret key or `service_role` key in a `VITE_*` variable, frontend source file, or public repository.

## Supabase Auth setup

1. Restore/resume the `framvix-production` project and verify status becomes `ACTIVE_HEALTHY`.
2. In Authentication → URL Configuration, set the Site URL to `https://framvix.in`.
3. Add these Allowed Redirect URLs: `https://framvix.in/**`, `https://framvix.in/auth/set-password`, `http://localhost:5173/**`, and `http://localhost:5173/auth/set-password`.
4. Disable public signups when operating invitation-only. The repository migration comment explicitly expects public signup to be disabled.
5. Keep email delivery configured and test an invitation/reset email before onboarding clients.

### First administrator bootstrap

The database trigger `public.handle_new_auth_user()` creates a profile and always assigns the default `CLIENT` role. This prevents users from self-promoting through editable Auth metadata.

1. In Supabase Dashboard → Authentication → Users, invite the owner's real email address.
2. After the user is created, open SQL Editor using the trusted project-owner account.
3. Replace the placeholder below with that exact owner email and run the statement once:

```sql
UPDATE public.user_roles AS ur
SET role = 'ADMIN'
FROM auth.users AS u
WHERE ur.user_id = u.id
  AND lower(u.email) = lower('OWNER_EMAIL@example.com');
```

4. Confirm exactly one row was updated. If zero rows changed, stop and inspect the Auth user/profile/role records rather than creating a duplicate.
5. Sign in at `/admin/login`. The account must have `profiles.account_status = 'ACTIVE'` and `user_roles.role = 'ADMIN'`.

A live, privacy-preserving role-count check on 17 December 2026 found one active Admin role. Do not rerun the bootstrap UPDATE unless the currently assigned Admin is confirmed to be the wrong owner account.

Never expose service-role credentials or promote an account from client-side code.

## Admin route map

- `/admin/login`: Admin and Staff sign-in.
- `/admin/dashboard`: booking, inquiry, client, gallery and recent activity overview.
- `/admin/bookings`: manage bookings and convert inquiries.
- `/admin/calendar`: event schedule.
- `/admin/clients`: create/update client records, send portal invitations and manage access.
- `/admin/projects`: create and manage wedding projects and public story metadata.
- `/admin/galleries`: create albums, assign projects/clients, configure permissions, expiry, passcode and publication consent.
- `/admin/media`: upload and curate media.
- `/admin/deliveries`: update gallery delivery state and inspect download logs.
- `/admin/privacy`, `/admin/consents`, `/admin/data-requests`: privacy incidents, consent records, data requests and grievances.
- `/admin/settings`: persist studio/contact/legal/gallery/privacy configuration in `site_settings`. Booking WhatsApp/email/phone display use public `contact_config`; registered legal name/address and grievance contact use the separate public `legal_contact_config` consumed by Privacy Policy and Grievance pages. Operational gallery and retention settings remain private. The public inquiry form creates rows in `inquiries` for Admin → Bookings → Inquiries.

## Client onboarding workflow

1. Create a client record under Clients using the client's correct email address.
2. Create a booking and/or project, linking the correct client.
3. Use the client record's Invite action. The Edge Function checks that the caller is active Admin/Staff, verifies the email matches the client record and links the invited Auth user.
4. The Auth trigger assigns the new client the `CLIENT` role. The client then sets a password and signs in at `/portal/login`.
5. Only an Admin can revoke or restore client access using the access-management Edge Function.

## Gallery and media workflow

1. Create a project and then create an album from Galleries.
2. Set expiry, publish state, passcode and individual/album/original download permissions deliberately.
3. Record publication permission separately before making identifiable client media public. Confirm guardian permission if minors appear.
4. Upload web-ready previews in Media Studio (JPG, PNG, WebP, AVIF, MP4 or MOV; max 25 MB). Optionally select matching high-resolution originals separately using the same filename without the extension (JPG, PNG, WebP, AVIF, TIFF, MP4 or MOV; max 50 MB on the current Free plan). The app stores these in the private `framvix-previews` and `framvix-originals` buckets respectively. When no separate original is selected, the preview is archived as the original.
5. Originals and previews are intended to remain private. Client viewing/downloads are routed through signed-media and download Edge Functions, which enforce account, gallery, permission and expiry checks.
6. Update delivery status through Deliveries after review and handover.

## Current backend inventory from repository and Supabase metadata

- Core tables include profiles, user_roles, clients, bookings, booking_events, projects, albums, media_assets, gallery_permissions, download_logs, inquiries, consent_versions, privacy_consents, cookie_registry, cookie_preferences, privacy_requests, grievance_requests, privacy_incidents, media_publication_permissions, notification_preferences, activity_logs and site_settings.
- Repository migrations enable RLS on the core public tables and define Admin/Staff/client helper policies.
- Seven Edge Functions are listed in Supabase metadata: `invite-client`, `toggle-client-access`, `set-gallery-passcode`, `verify-gallery-passcode`, `sign-media-url`, `download-album` and `public-wedding-stories`.
- Sensitive functions are configured with JWT verification; `public-wedding-stories` is intentionally public read.

## Verified backend checks and remaining launch QA

The following live checks completed on 17 December 2026:

- Hosted migration history matches the 14 historical migrations that existed before the current branch added `20261217103000_split_public_legal_settings.sql`. The new migration is intentionally not yet applied to production.
- All 22 public application tables have RLS enabled.
- Both gallery buckets are private and have the expected 25 MB / 500 MB object limits.
- All seven expected Edge Functions are `ACTIVE`; only `public-wedding-stories` has JWT verification disabled, as intended for approved public stories.
- One active Admin role is present.
- Supabase's latest advisory reports leaked-password protection disabled (security warning). This setting is available on Pro and above; see https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection. The audit also reports unused-index notices as informational findings.

Before launch, still complete:

- Sign in to Admin and test a client invitation/password setup using a dedicated mailbox.
- Test a real client account against another client's gallery to confirm isolation; test passcode, signed viewing, original downloads, ZIP export and access revocation.
- Confirm public signup is disabled and the production Auth Site URL / redirect allow-list is set to `https://framvix.in`.
- Test `20261217103000_split_public_legal_settings.sql` against local/staging data first. It separates the booking contact record from the legal notice record. Do not run `supabase db push` against production until the migration and app flow have been reviewed and explicitly approved.
- Confirm Vercel production environment variables, custom-domain DNS and HTTPS for `framvix.in`.
- Verify the public contact form reaches the Admin Inquiries tab and configure real booking email / WhatsApp details plus SMTP if email delivery is required.
- Replace visual-study imagery with authentic, client-approved FRAMVIX photographs and films.
- Complete visual QA at desktop, tablet and narrow mobile widths, including reduced-motion and WebGL fallback behaviour.

Live infrastructure and database metadata are healthy, but the public site deployment, Admin login, client-side gallery flows and real-device visual behaviour have not been certified from this environment.
