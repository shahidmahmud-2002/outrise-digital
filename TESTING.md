# Quality assurance

Verification date: November 28, 2026. The application ran as an optimized Next.js 16.4.6 production build. Browser checks used Chromium 156. Backend checks used an isolated PostgreSQL 17 database with Supabase Auth (GoTrue), PostgREST, and a minimal Storage schema for policy verification.

## Completed checks

| Area | Result |
| --- | --- |
| Build checks | Production build, ESLint, and TypeScript passed. |
| Sites release | Loaded the packaged entrypoint in an isolated Cloudflare Worker. Checked homepage HTML, linked JavaScript, CSS and fonts, public pages, the social card, admin access, lead form validation, and a missing route. |
| Public pages and SEO | Verified the home page, all nine service pages, about, services, insights, contact, booking, legal, and confirmation routes. Verified custom 404, draft exclusion, canonical metadata, sitemap, robots, and the generated social image. |
| Links and actions | Checked 46 unique internal links and anchors across 18 public pages. Exercised the desktop mega menu, audit CTA, and mobile drawer. |
| Responsive layouts | Checked 360, 390, 768, 1024, 1440, and 1920 px widths on the homepage, a core service page, contact, and booking. None of the tested pages overflowed horizontally. |
| Interactive content | Exercised platform selection, growth challenges, the desktop process selector, the mobile process accordion, the metric chart, and FAQ expansion. |
| Lead intake | Checked form errors, multi-service selection, persistence, and confirmation. Exercised server validation, the request body limit, origin checks, the honeypot field, invalid services, and concurrent retries with the same request identifier. |
| Consultation | Verified preference capture, pending request messaging, administrator approval, notes, and rescheduling. |
| Admin access and RLS | Verified signed-out redirect, authenticated member rejection, administrator sign-in and sign-out, blocked public CSV access, draft visibility, and blocked public lead reads. Verified database rate limiting, idempotent capture, and audit records. |
| Admin operations | Verified lead qualification, notes, search and filters, authenticated CSV export, confirmed deletion, homepage copy edits, service publish controls, and article publishing and unpublishing. |
| Accessibility and browser errors | axe reported zero homepage violations. The completed Chromium scenario recorded no application console errors. |

## Lighthouse mobile

The local homepage run used Lighthouse 13.6.0 and its standard mobile profile.

| Audit | Score or measurement |
| --- | --- |
| Performance | 98 |
| Accessibility | 100 |
| Best Practices | 100 |
| SEO | 100 |
| Largest Contentful Paint | 1.0 s |
| Cumulative Layout Shift | 0 |
| Total Blocking Time | 180 ms |

Lighthouse navigation runs report Total Blocking Time. Production INP and the other field Core Web Vitals require measurements from real visits after deployment.

## Production configuration checks

- Verify Supabase Storage uploads, media removal, and asset URLs against the production project. Database authorization was exercised using the local policy fixture.
- Verify administrator and prospect emails after configuring the Resend sender and recipient.
- Verify consent and matching browser and server conversion IDs in the production ad accounts once the authorized tracking identifiers and credentials are set.
- Review the privacy and terms pages, service offerings, and all six starter drafts before launch.
- Replace the temporary brand assets and portrait placeholder with the approved files.
