# FRAMVIX Studio — Admin & Supabase Runbook

This guide describes the current admin application wiring and the required first-time Supabase setup. It does not contain project secrets.

## Current project connection

- Supabase project: `framvix-production`
- Project ref: `gmruiukdcmvuckysrnkf`
- Region: `ap-south-1`
- Current platform status at the last audit: `INACTIVE`

The project must return to `ACTIVE_HEALTHY` before the database-backed admin portal can be considered operational. While inactive, table, migration and advisor queries are unavailable; do not treat an unavailable advisor result as a clean bill of health.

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
- `/admin/settings`: persist studio/contact/gallery/privacy configuration in `site_settings`.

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
4. Upload web-ready previews in Media Studio (JPG, PNG, WebP, AVIF, MP4 or MOV; max 25 MB). Optionally select matching high-resolution originals separately using the same filename without the extension (JPG, PNG, WebP, AVIF, TIFF, MP4 or MOV; max 500 MB). The app stores these in the private `framvix-previews` and `framvix-originals` buckets respectively. When no separate original is selected, the preview is archived as the original.
5. Originals and previews are intended to remain private. Client viewing/downloads are routed through signed-media and download Edge Functions, which enforce account, gallery, permission and expiry checks.
6. Update delivery status through Deliveries after review and handover.

## Current backend inventory from repository and Supabase metadata

- Core tables include profiles, user_roles, clients, bookings, booking_events, projects, albums, media_assets, gallery_permissions, download_logs, inquiries, consent_versions, privacy_consents, cookie_registry, cookie_preferences, privacy_requests, grievance_requests, privacy_incidents, media_publication_permissions, notification_preferences, activity_logs and site_settings.
- Repository migrations enable RLS on the core public tables and define Admin/Staff/client helper policies.
- Seven Edge Functions are listed in Supabase metadata: `invite-client`, `toggle-client-access`, `set-gallery-passcode`, `verify-gallery-passcode`, `sign-media-url`, `download-album` and `public-wedding-stories`.
- Sensitive functions are configured with JWT verification; `public-wedding-stories` is intentionally public read.

## Verification still required after the project is active

- Confirm hosted migration history matches the repository migrations.
- Inspect all public tables with verbose columns/foreign keys.
- Run Supabase Security, Performance and Health checks and resolve findings.
- Verify Storage buckets and their RLS policies.
- Test admin login, client invite, password setup, gallery passcode, signed media viewing, downloads and access revocation with dedicated test users.
- Verify the contact form and email delivery.
- Confirm the actual production domain before changing canonical metadata, Auth URLs, Vercel variables or DNS.

At the last audit, Supabase reported the project as `INACTIVE`; hosted database checks timed out or were unavailable. Therefore code wiring and migration definitions have been reviewed, but live database health and end-to-end behaviour have not been certified.
