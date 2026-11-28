# Outrise Digital

A multi-page performance marketing website and a Supabase-backed administration dashboard. The public website centers on Meta, Google, and TikTok advertising, with supporting services, an interactive growth framework, an educational metric explorer, and separate inquiry and consultation forms.

## Run locally

Use Node.js 22.13 or later and npm. A local Supabase stack requires the Supabase CLI and Docker. A hosted Supabase project works for the same application.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`. The marketing pages use the bundled service content before a database is configured. Saving inquiries, requesting consultations, and signing into the dashboard require Supabase.

### Set up the database

1. Run `supabase start` in the project directory for local development. For a hosted project, run `supabase login`, `supabase link --project-ref YOUR_PROJECT_REF`, and `supabase db push`.
2. Set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`. The local anon key can serve as the publishable key, and the service-role key stays server-side.
3. Set `SITE_URL=http://localhost:3000` for local canonical and sitemap checks. Restart the app after changing environment variables.
4. Disable public sign-ups in the hosted Supabase Auth settings. The local config already disables public sign-ups. Create the intended administrator in Supabase Auth under **Users** and verify their email. Use the privileged SQL editor to assign their existing user a role.

```sql
insert into public.profiles (id, role)
select id, 'admin'
from auth.users
where lower(email) = lower('<administrator email>')
on conflict (id) do update set role = excluded.role;
```

Sign in at `/admin/login`. Provision and revoke administrators through Supabase Auth and the `profiles` table. Changing the role back to `member` removes dashboard access.

The two migrations create the tables and access policies, configure the public image bucket, and seed nine services, ten FAQs, site settings, and six draft articles. The migrations contain no test user or real contact submissions. Create subsequent editorial changes in the dashboard so deploys preserve them.

## Dashboard

- **Leads** supports search, status filters, internal notes, CSV export, and confirmed deletion. CSV exports include contact information and are available only to administrators.
- **Consultations** stores requested and scheduled times separately. The administrator can approve or reschedule a request and add internal notes. Appointment times use Bangladesh Standard Time. Coordinate approved times with the prospect. The calendar provider and event fields support a future calendar integration.
- **Services, Articles, Categories and FAQs** support editing and publication. Draft articles stay out of public routes and the sitemap.
- **Homepage, Founder, Site Settings and SEO** control public copy, brand assets, calls to action, contact channels, tracking IDs, and metadata.
- **Media** accepts validated PNG, JPEG, WebP, and AVIF files up to 5 MB. Copy a stored image’s URL into a logo, favicon, portrait, article, or social image field.

## Deploy on Vercel

1. Import the source as a Next.js project and use `npm ci` with `npm run build`. Set the supported Node version to 22 or newer.
2. Apply the migrations to the production Supabase project. Disable public account registration and provision the first administrator.
3. Set the Supabase variables and a production HTTPS `SITE_URL` in Vercel. Configure the same domain under Supabase Auth. Redeploy after configuring the domain or changing build-time environment values.
4. Configure Resend with a verified sender and set `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, and `LEAD_NOTIFICATION_EMAIL`. A lead is committed before email dispatch. Email delivery errors are logged without discarding the submission.
5. Submit test inquiries and a consultation, review the records in the dashboard, and verify the administrator and prospect email delivery in the production configuration.

The deployment uses Vercel’s trusted client-IP header for the database-backed rate limiter. For another reverse proxy, configure `TRUST_PROXY_IP_HEADER` only to a header that the proxy overwrites. Rotate the optional `RATE_LIMIT_SECRET` independently of Supabase keys. The `rate_limit_buckets` table can be pruned using `delete from public.rate_limit_buckets where window_started < now() - interval '7 days';` in your scheduled database maintenance.

## Build the ChatGPT Sites review

Set `SITE_URL` to the review site's HTTPS origin. Run `npm ci`, `npm run build:sites`, and `npm run test:sites`. The build packages the Next.js server and its public assets into `dist/server/index.js`. Upload `.openai/hosting.json` and `dist/server` together through the Sites publishing workflow.

For an owner-only review that includes a downloadable source ZIP, commit the source first and run `npm run build:sites -- --include-source`. The download contains the files tracked at that commit. The default social card is in `public/images/brand/social-card.png`. Administrators can select a different image for the site or an individual page.

## Analytics and consent

Configure the relevant IDs under **Admin → Site Settings**. The site loads analytics and advertising tags after the visitor enables the corresponding consent category. Leave IDs blank for integrations you haven’t enabled.

| Destination | Configuration |
| --- | --- |
| Google Tag Manager | Container ID and your tag-level consent rules |
| Google Analytics 4 | Measurement ID |
| Google Ads conversions | Conversion ID and conversion label |
| Meta Pixel and Conversions API | Pixel ID, plus `META_CAPI_ACCESS_TOKEN` and a supported pinned `META_GRAPH_API_VERSION` for server events |
| TikTok Pixel and Events API | Pixel ID, plus `TIKTOK_EVENTS_API_ACCESS_TOKEN` for server events |

GTM receives events prefixed with `outrise_`. These include `page_view`, `service_view`, `cta_click`, `form_start`, `lead_submitted`, `consultation_requested`, `whatsapp_click`, `email_click`, and `phone_click` after the prefix. Keep each destination’s conversion tag in one place. When using the direct connector for a destination, avoid adding the same conversion to the GTM container. Use the same event identifier for the matching browser and server conversions. The integrations transmit no submitted name, email, phone number, or free-text response to analytics. Server advertising events require advertising consent and valid vendor browser identifiers.

## Careers

The Careers menu opens the job list at `/careers`. Each position has its own application form with a required PDF, DOC or DOCX CV (up to 3 MB). CV files are stored in the private R2 BUCKET binding on Sites and the private hiring-cvs bucket on Supabase deployments. Reviewers download files from the authenticated application dashboard. Review submissions at `/admin/applications`. The hosted Site stores applications in its D1 binding and accepts the Site owner’s ChatGPT sign-in, matched to the server-side `HIRING_OWNER_EMAIL` setting. Administrators with an existing Supabase admin session can also review applications. On standalone Next.js deployments, apply the Supabase migrations and configure the existing Supabase credentials to store and review applications.

## Assets and launch checklist

The site uses the supplied Outrise symbol for its branding.

| Asset requested | Current treatment |
| --- | --- |
| `ChatGPT Image Sep 22, 2026, 12_50_27 AM.png` | Pending as an internal art-direction reference. The banner is never shown on the site. |
| `polotno (7).png` | Founder portrait on the home and About pages, served as `public/images/founder/shahid-mahmud.webp`. |
| `outrise-digital.png` | Outrise symbol with the site wordmark in `public/images/brand/outrise-wordmark.png`. |
| `polotno.png` | Transparent Outrise symbol in `public/icons/outrise-mark.png`. |

- [ ] Set the verified production domain, email, phone, WhatsApp number, and social channels. Unset public contact channels remain hidden.
- [ ] Apply the production migrations, configure Supabase, and provision an administrator.
- [ ] Configure and verify the Resend sender and recipients.
- [ ] Set each approved analytics ID and secret. Verify consent and conversion deduplication in each vendor dashboard.
- [ ] Review the starter drafts, service offerings, privacy policy, terms, and metadata before publishing the site.
- [ ] Verify production Storage uploads, email delivery, consent, and the live contact and booking flows. Check field Core Web Vitals after the site has traffic.

## Reference review

| Social Geek’s public page structure | How Outrise uses the idea |
| --- | --- |
| The homepage opens with its audience and outcome, then places a diagnosis CTA near the top. | The hero names the three channels and gives visitors a choice between an audit and service exploration. |
| The primary navigation puts services, editorial content, and contact within reach. | The sticky navigation groups core marketing and supporting growth solutions, with a compact drawer on small screens. |
| The services and process sections progress from a business problem to an offer, then describe five steps and their deliverables. | The homepage pairs each growth challenge with a diagnostic approach. Its five-step process changes the explanation and deliverable on selection. |
| The reference uses step panels, varied scroll sections, and CTA repetition near decision points. | Outrise uses a channel-to-funnel diagram, an editorial section sequence, a mobile process accordion, and audit or consultation actions near each decision. |
| The contact page offers distinct paths for booking and sending a message. | Outrise has one form for inquiries and another for consultation requests. Preferred times stay pending until an administrator acts. |

Sources [Social Geek homepage](https://socialgeekbd.com/), [Services](https://socialgeekbd.com/services), and [Contact](https://socialgeekbd.com/contact).

## Verification commands

```bash
npm run lint
npm run typecheck
npm run build
psql "$SUPABASE_DB_URL" -v ON_ERROR_STOP=1 -f supabase/tests/authorization.sql
```

Run the SQL checks on a disposable local database with the migrations applied. The test transaction rolls back its fixtures. See [TESTING.md](TESTING.md) for the completed checks and provider-dependent items.
