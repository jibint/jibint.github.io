# Jibin T - Portfolio & content studio

React 19, Next.js App Router conventions through Vinext, Tailwind CSS 4, Cloudflare Workers and D1/SQLite with Drizzle migrations. The portfolio and owner CMS are one application. GitHub Pages cannot execute this backend; the existing GitHub Pages site is preserved.

## Implemented

- Responsive portfolio, dark/light theme, reduced-motion support, project filters, native case-study dialogs and keyboard-operated skill tabs.
- About, professional experience, skills, UAE healthcare integrations, project concepts, freelance services and verified career highlights.
- WhatsApp (+91 97440 20285), LinkedIn, GitHub and email. Factual one-page resume under public/resume.
- Database-backed draft editing and explicit publication for profile, links, projects, screenshots, technologies, career history, skills, services, certifications, testimonials and highlights.
- Owner content studio at /admin, verified ChatGPT identity, server authorization and first-owner binding to a stable account ID.
- Contact consent, validation, body limits, honeypot, database rate limiting and idempotency. Enquiry inbox with read/archive/restore and reply by email application.
- SEO metadata, Open Graph, JSON-LD, sitemap, robots, private admin caching and security headers.

## Content

No client testimonials or certifications were supplied; these sections stay hidden until real entries are added. Project outcomes and metrics are not invented. Interface images are labelled concepts, not screenshots. Hero architecture is AI-generated, not an actual client facility. Copy comes from the owner and previous published portfolio.

The PDF resume is a generated factual summary. Replace its URL in Personal profile if using another approved resume. CMS text changes do not regenerate the PDF automatically.

## Owner access

Production ADMIN_EMAIL is configured in Sites, never in source. The first verified matching email is bound to a stable per-site user ID in D1; future authorization checks that ID. No default passwords or public administrator registration. Sites owns authentication and validates identity headers at its trusted boundary.

Loopback development sign-in is a maintained Sites starter feature. It strips spoofed identity headers and is unavailable in production. Locally only, set ADMIN_EMAIL=seedy@sites.test in ignored .dev.vars.

## Development

Node 22.13+ and npm. Run npm ci, npm run dev -- --port 5193, npm run typecheck and npm run build. Generate migrations with npm run db:generate. After building dist/server/wrangler.json, apply pending local migrations:

    node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_boring_scarlet_spider.sql

Apply later pending files in order; do not replay applied migrations. Sites applies production migrations. Schema creation never runs in request handlers.

This workspace reuses an existing dependency directory through an ignored junction. The package and lockfile support an independent npm ci installation.

## Verification

Production build and TypeScript pass. Run node scripts/smoke-local.mjs with the local server running for 25 auth, publishing, conflict, validation, contact and caching checks. Tests use loopback only and portfolio-qa@example.com test enquiries. Clean test rows using Wrangler and the predicate email='portfolio-qa@example.com'. Browser visual QA was unavailable because desktop browser automation failed to initialize; inspect the hosted review version before public launch.

## Operations

Enquiries are stored; notification emails are not sent. Respond from the inbox. Email notifications require a mail provider. Images and resume documents are managed by HTTPS URL; direct media uploads are not included. Archive is reversible and does not erase enquiries; apply an appropriate data retention policy.

The hosted application is public at https://jibin-engineering.jibreader.chatgpt.site. Owner editing still requires verified sign-in. GitHub profile links are hidden from the public application and PDF at the owner’s request. Repository visibility is managed separately in GitHub.


## GitHub Pages frontend

The shareable website is https://jibint.github.io/. Build its static React frontend using npm run build:pages. The pages-dist directory contains pre-rendered HTML, JS, CSS, images and resume only. Published content refreshes from the hosted backend; the contact form sends credential-free requests to the same backend. Only the exact GitHub Pages origin is allowed by the public API CORS policy; admin APIs remain same-origin and authenticated. The public frontend hides the admin link and all GitHub profile links. The content studio stays at the separate hosted backend /admin URL. Public GitHub Pages output excludes this source directory through Jekyll configuration.
