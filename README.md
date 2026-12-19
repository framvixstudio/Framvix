# FRAMVIX Studio

FRAMVIX Studio is a responsive photography, film and storytelling website with a studio workspace and private client portal. The visual system uses a playful pastel foundation, expressive editorial layouts and one consistent Outfit type family.

## Domain architecture

- Public website: `https://framvix.in`
- Admin workspace: `https://admin.framvix.in` (the host root opens `/admin/login`)
- FRAMVIX Lens: `https://lens.framvix.in` (separate existing application; not bundled into this repo)

The main website and admin workspace use this codebase. Lens remains independently deployed.

## Applications

- Public portfolio: `/`, `/work`, `/stories`, `/films`, `/about`, `/contact`, `/reviews`
- Public client login: `/portal/login` (the only account entry advertised on public pages)
- Admin workspace: `/admin/login`, `/admin/dashboard`, `/admin/reviews`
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

The connected production project has 16 applied migrations, including the two additive review/media migrations below:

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
13. `20261207175732_security_hardening`
14. `20261207175828_private_passcode_policy`
15. `20261219190052_home_hero_media_and_reviews`
16. `20261219191854_allow_private_whatsapp_review_intake`

All existing public application tables have RLS enabled. The new migrations add RLS to `studio_reviews` and narrowly scoped public/admin review access.

### Public homepage media

- `framvix-public-site`: public bucket used only for approved homepage hero media; uploads are restricted to ADMIN accounts and the `home-hero/` path.
- Admin Settings lets an ADMIN upload a hero image or video, preview it, enable/disable it, and publish the chosen media via the public `home_hero_media` setting.
- Videos use muted, looping, inline playback; reduced-motion users receive the configured poster image instead.
- Do not place private client delivery files in this bucket. Keep the private preview/original buckets below private.

### Private media storage

- `framvix-previews`: private bucket, 25 MB per object.
- `framvix-originals`: private bucket, 500 MB per object.

Do not make these buckets public. Private media URLs are created by the authenticated `sign-media-url` Edge Function after role, gallery, expiry and download-permission checks. The uploader accepts JPG, PNG, WebP, AVIF, MP4 and MOV; each preview upload is limited to 25 MB and each original archive is limited to 500 MB. Oversized videos must be exported to a web-ready preview before upload.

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

Before production, set the Site URL to `https://framvix.in` and allow `https://framvix.in/**` plus `https://admin.framvix.in/**`. Keep the local URL in the allow-list for local testing.

The password reset and invitation redirect route is `/auth/set-password`.

## PWA

The web app manifest and icons live in `public/manifest.webmanifest` and `public/icons/`. The service worker is `public/sw.js`.

The service worker caches only public app shell/static assets. It must never cache admin/client routes, Supabase API responses, private storage objects or signed URLs.

PWA service-worker registration is production-only. Test installation on an HTTPS deployment (or localhost where supported).

## Owner configuration before public launch

Update `src/data/siteConfig.ts` with actual studio WhatsApp number, booking email and phone display.

Complete `src/data/legalConfig.ts` and the Admin Settings with the actual legal business identity, business address and designated privacy/grievance contact. Review legal policy wording with an appropriate professional before publishing it as final.

Supply authentic FRAMVIX portfolio photographs, films and client-approved publication assets. Do not publish sample/demo media as real client work.

Configure production Vercel environment variables with the same public Supabase URL and publishable key. Configure custom SMTP if higher-volume/reliable invitation and recovery email delivery is required.

## Security notes

- Keep the Supabase project on the intended Auth redirect allow-list.
- Keep public sign-up disabled for this invitation-only portal.
- Protect owner/admin accounts with a strong unique password and MFA where available.
- Supabase leaked-password protection is not enabled on the Free plan; current Supabase documentation lists that protection as available on Pro and above.
- Supabase Security/Health advisors returned no findings in the latest check; the Auth leaked-password setting remains the known warning.
- Never claim a private gallery is secure based on an unlisted URL or a client-side hidden button alone.

## Homepage reviews and social presence

- The homepage loads only reviews returned by `get_public_studio_reviews()`; only reviews with `status = APPROVED` and explicit publication consent can appear.
- The public `/reviews` page accepts client submissions. New reviews are pending by default and are not displayed until a studio ADMIN/STAFF member reviews them.
- Client contact email/phone and internal moderation notes are private. The public feed returns only public name, event type, rating, text, date and featured flag; the admin uses an authorization-checked RPC for the private record.
- Admin `/admin/reviews` manages website reviews and manually records reviews received via WhatsApp. Approval is disabled unless publication consent is recorded.
- Admin Settings stores the Instagram handle and WhatsApp number in public-approved `site_settings` entries. The public site builds Instagram and WhatsApp links from those values.
- Booking enquiry forms continue to save into the existing `inquiries` table. WhatsApp is a click-to-chat handoff, not an automated incoming-message webhook; incoming WhatsApp messages must be recorded by the studio using the review inbox when they contain review feedback.

## Current product follow-ups

- Admin projects can publish a separate public wedding story at `/stories/project/:slug`. A story appears only when the project is explicitly published and at least one curated album has a recorded website-publication permission for the linked client.
- Public story media comes from a curated album-level approval. Use a dedicated album containing only selected frames approved for website display; do not enable public permission on an entire private delivery album unless every included item is approved.
- Gallery Settings records the evidence method and a studio attestation timestamp. The timestamp records when the studio entered the permission in Admin; it is not proof that the client actually consented. Retain the signed form/email/WhatsApp evidence separately.
- Albums containing minors are excluded from public output unless guardian permission is confirmed. Individual media-level permissions, when present, override the album-level approval.
- Album ZIP export is generated as a streamed archive with a 200 MB / 200-file cap. Larger galleries should use individual downloads or a separate studio export.
- Real client accounts and media need to be supplied before end-to-end gallery delivery testing.
- Test client-vs-client isolation and file access with two real invited accounts before launch.

## Deployment

Do not deploy automatically from this repository. Review the redesign pull request, complete the remaining content/legal configuration, run local QA, then merge and deploy through Vercel intentionally.
