# FRAMVIX Studio

Premium wedding photography and cinematography website with a studio workspace and private client portal.

## Applications

- Public portfolio: `/`, `/work`, `/stories`, `/films`, `/services`, `/about`, `/contact`
- Admin workspace: `/admin/login`, `/admin/dashboard`
- Client portal: `/portal/login`, `/portal/dashboard`
- Account invitation/password setup: `/auth/set-password`
- Privacy centre: `/privacy-policy`, `/cookie-policy`, `/privacy-center`, `/privacy-requests`, `/grievance-redressal`

No online payment gateway or checkout is included.

## Local development

Requirements: Node.js 22+ and npm.

```powershell
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open `http://localhost:5173`.

Production build and lint:

```powershell
npm run lint
npm run build
```

## Supabase project

Project: `framvix-production` (Mumbai, `ap-south-1`).

The application uses the public Supabase URL and publishable key through:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

The public key is designed for browser use; Row Level Security is the data boundary. Never put a Supabase service-role or secret key in a `VITE_*` variable or commit one to Git.

### Database

The live `framvix-production` database was checked on 17 December 2026 and had the first 14 repository migrations applied. This branch adds a fifteenth migration (`20261217103000_split_public_legal_settings.sql`) for the separated public Contact and legal-notice settings; that new migration has not been applied to production.

1. `0001_initial_schema`
2. `0002_rls_policies`
3. `0003_storage_buckets`
4. `0004_seed_defaults`
5. `0005_security_hardening`
6. `0006_explicit_data_api_grants`
7. `0007_private_security_helpers`
8. `0008_unverified_business_defaults`
9. `0009_auth_invitation_compatibility`
10. `0010_vault_gallery_passcode_pepper`
11. `0011_future_proof_media_favourite_guard`
12. `0012_consent_aware_public_stories`
13. `security_hardening` (`20261207175732`)
14. `private_passcode_policy` (`20261207175828`)

The live database check confirmed all 22 public application tables have RLS enabled. Do not run `supabase db push` against production as part of local testing; first validate the new migration against a local or staging database and review it separately before production rollout.

### Private media storage

- `framvix-previews`: private bucket, 25 MB per object.
- `framvix-originals`: private bucket, configured bucket cap 500 MB; the current Supabase Free plan imposes an effective 50 MB per-file upload maximum.

Do not make these buckets public. Private media URLs are created by the authenticated `sign-media-url` Edge Function after role, gallery, expiry and download-permission checks. Upload a web-ready preview (JPG, PNG, WebP, AVIF, MP4 or MOV; maximum 25 MB) and optionally select its matching high-resolution original separately (JPG, PNG, WebP, AVIF, TIFF, MP4 or MOV; maximum 50 MB on the current Free plan). The Storage quota is 1 GB on Free. Original files are matched to previews by filename without the extension. When no separate original is selected, the preview itself is archived. Oversized videos must be exported to a web-ready preview before upload. The connected organization is on Supabase Free: the effective per-file cap is 50 MB, total Storage allowance is 1 GB, and Free projects may pause after one week of inactivity. A 500 MB bucket setting does not override these plan limits.

### Edge Functions

Six private/admin functions are deployed with JWT verification:

- `invite-client`
- `toggle-client-access`
- `sign-media-url`
- `download-album`
- `set-gallery-passcode`
- `verify-gallery-passcode`

The public `public-wedding-stories` function has JWT verification disabled by design. It returns only projects explicitly marked public and media covered by an album-scoped website-publication permission, with short-lived signed preview URLs. It omits client contact details and original media paths.

The gallery passcode pepper is generated inside Postgres and stored encrypted in Supabase Vault under `framvix_gallery_passcode_pepper`. It is read only by the service-role-only `get_gallery_passcode_pepper()` RPC. Passcodes are hashed using HMAC-SHA-256, checked with a constant-time comparison, and must be 8–128 characters. Do not copy the pepper to the frontend, repository, or chat.

## Owner account

The owner account `fototakerkd@gmail.com` is confirmed, active and assigned the `ADMIN` role.

New invited users receive the `CLIENT` role by default. Public sign-ups should remain disabled in Supabase Auth; create client accounts through the Admin client's invitation action.

## Authentication URL configuration

For local development, allow:

- Site URL: `http://localhost:5173`
- Redirect URL: `http://localhost:5173/**`

Production Site URL: `https://framvix.in`. Allowed Redirect URLs must include `https://framvix.in/**` and `https://framvix.in/auth/set-password`. Keep `http://localhost:5173/**` and `http://localhost:5173/auth/set-password` for local testing.

The password reset and invitation redirect route is `/auth/set-password`.

## PWA

The web app manifest and icons live in `public/manifest.webmanifest` and `public/icons/`. The service worker is `public/sw.js`.

The service worker caches only public app shell/static assets. It must never cache admin/client routes, Supabase API responses, private storage objects or signed URLs.

PWA service-worker registration is production-only. Test installation on an HTTPS deployment (or localhost where supported).

## Owner configuration before public launch

Set the studio WhatsApp number, public phone display and booking email in Admin → Settings → Brand & Contact. These are stored in the public `contact_config` row and read by the Contact page. Registered legal name, business address and grievance contact are kept in a separate public `legal_contact_config` row and displayed on the Privacy Policy and Grievance pages. Only enter details that the studio is ready to publish. Public Contact form submissions are stored in the Admin → Bookings → Inquiries tab; they do not automatically send a booking-notification email. Configure an email/webhook notification workflow separately if alerts are required.

Complete `src/data/legalConfig.ts` and the Admin Settings with the actual legal business identity, business address and designated privacy/grievance contact. Review legal policy wording with an appropriate professional before publishing it as final.

Supply authentic FRAMVIX portfolio photographs, films and client-approved publication assets. Do not publish sample/demo media as real client work.

Configure production Vercel environment variables with the same public Supabase URL and publishable key. Configure custom SMTP if higher-volume/reliable invitation and recovery email delivery is required.

## Security notes

- Keep the Supabase project on the intended Auth redirect allow-list.
- Keep public sign-up disabled for this invitation-only portal.
- Protect owner/admin accounts with a strong unique password and MFA where available.
- Supabase leaked-password protection is not enabled on the Free plan; current Supabase documentation lists that protection as available on Pro and above.
- The live Supabase advisory check on 17 December 2026 reports leaked-password protection disabled (security warning). Enable it in Auth settings if the current plan supports it; see [Supabase password security](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). Unused-index findings are informational and should be re-evaluated after real traffic.
- Never claim a private gallery is secure based on an unlisted URL or a client-side hidden button alone.

## Current product follow-ups

- Admin projects can publish a separate public wedding story at `/stories/project/:slug`. A story appears only when the project is explicitly published and at least one curated album has a recorded website-publication permission for the linked client.
- Public story media comes from a curated album-level approval. Use a dedicated album containing only selected frames approved for website display; do not enable public permission on an entire private delivery album unless every included item is approved.
- Client Portal preferences create append-only entries in `privacy_consents`; they are requests/choices, not automatic publication authorization. Only Admin/Staff can activate records in `media_publication_permissions` after reviewing retained evidence.
- Gallery Settings records the evidence method and a studio attestation timestamp. The timestamp records when the studio entered the permission in Admin; it is not proof that the client actually consented. Retain the signed form/email/WhatsApp evidence separately.
- Albums containing minors are excluded from public output unless guardian permission is confirmed. Individual media-level permissions, when present, override the album-level approval.
- Album ZIP export is generated as a streamed archive with a 200 MB / 200-file cap. Larger galleries should use individual downloads or a separate studio export.
- Real client accounts and media need to be supplied before end-to-end gallery delivery testing.
- Test client-vs-client isolation and file access with two real invited accounts before launch.

## Admin and Supabase runbook

See [`docs/ADMIN-SUPABASE-RUNBOOK.md`](docs/ADMIN-SUPABASE-RUNBOOK.md) for the owner bootstrap procedure, Supabase Auth redirects, client invitation workflow, gallery controls and production environment setup.

The live project was restored and verified as `ACTIVE_HEALTHY` on 17 December 2026. Seven Edge Functions were listed as `ACTIVE`, and both media buckets were confirmed private. Production data exists; do not reset the project or replay migrations against production without a separate backup and migration review.

## Deployment

Do not deploy automatically from this repository. Review the redesign pull request, complete the remaining content/legal configuration, run local QA, then merge and deploy through Vercel intentionally.
