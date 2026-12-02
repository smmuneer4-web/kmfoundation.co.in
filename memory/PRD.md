# KM Foundation website clone — PRD
## Original problem
"Build a landing page: https://kmfoundation.co.in/ Cline this website including all contents and page."
## User choices
Same look as current site; copy all text exactly (incl. filler); enquiry forms saved to private admin page AND emailed to info@kmfoundation.co.in; improved scroll animations.
## Architecture
React (CRA+Tailwind+shadcn+framer-motion) / FastAPI / MongoDB. Original images downloaded to /app/frontend/public/km. Content in src/data/content.js.
Email: Emergent managed Resend (email_service.py) → OWNER_EMAIL. Admin JWT auth (auth.py), seeded from env.
## Implemented (2026-11-30)
- Pages: Home, About, Sevices, Abroad Admissions, Domestic Admission, Careers (search + location filter + Apply dialog), Blog, Contact (offices tabs), Privacy, Terms
- Top marquee bar, sticky header w/ dropdown + mobile menu, footer, WhatsApp Chat Now (+91 9747000092)
- Forms: home/abroad/domestic appointment, contact page, career applications → saved + emailed
- Admin: /admin login, /admin/enquiries list with search, status filter, status update
- Animations: blur fade-ups, staggered grids, clip reveals, parallax heroes, hero crossfade slideshow
## Backlog
- P1: Real blog article pages; replace filler text/testimonials with real content
- P1: Change admin password from default; WhatsApp number confirmation
- P2: SEO meta per page, Google Map embed, CSV export of enquiries

## Iteration 2 (2026-11-30)
- Header reduced (logo h-12, py-2)
- CMS admin panel at /admin/content: Site settings + all 10 pages; edit all text/images (paste links), add (24 section types), hide, reorder, duplicate, remove sections; Save & publish; Reset to original. Backend: GET /api/content, PUT /api/admin/content/{slug} (auth). Defaults in src/cms/defaults.js, schemas in src/cms/schemas.js, renderer registry in src/cms/registry.js
- Cinematic home hero: video (mp4/YouTube link from admin) or image slideshow with slow Ken Burns zoom, letterbox open, grain, word reveal, progress dots
- YouTube: backend GET /api/youtube/videos?channel_id= (public RSS, 15 latest, 30-min cache); channel UC_3hNVLbxSMIqCZyw1rHbCA (@kmfoundation786) set in Site settings; red band lists videos, benefits section plays selected video with responsive play button
## Backlog
- P1: File upload for images/video (currently paste links)
- P2: Draft preview before publish, content version history

## Iteration 3 (2026-11-30)
- Benefits section: background = selected YouTube video thumbnail (maxres→hq fallback); responsive play button plays video in place over the section (close X)
- Video list shows only videos ticked in Admin > Site settings > "YouTube videos to show" (empty = all latest 15); picker with thumbnails & order numbers
- Hero: sound on/off button at bottom-right of hero video (mp4 only; YouTube embeds play muted)

## Iteration 4 (2026-11-30)
- Page banners now keep a 1920x600 shape (aspect 3.2:1, min 280px tall) with no parallax/zoom crop, so a 1920x600 image shows in full on desktop; overlay lightened to 35%

## Iteration 5 (2026-11-30)
- YouTube list now shows regular videos only (no Shorts): backend scrapes channel /videos tab (ytInitialData lockupViewModel), fallback RSS minus /shorts/ links. 11 videos currently

## Iteration 6 (2026-11-30)
- Header transparent (white logo = footerLogo, white nav, soft top shade) over pages starting with hero/banner; becomes solid white sticky after scroll (slide-down). Solid on Privacy/Terms
- Hero YouTube background via IFrame API: autoplay muted, restarts 0.6s before end (endless loop, no end screen), sound toggle now works for YouTube too; hero is full screen under header

## Iteration 7 (2026-11-30)
- YouTube video cards restyled as .gallery-item (full-bleed 16:9 mqdefault thumbnail, overlaid h2 title, 1.2s hover zoom 1.06, title lift)

## Iteration 8 (2026-11-30)
- Video list = expanding gallery (.expand-gallery 550px, flex-grow 3 on hover/active, 12px radius); mobile <768 horizontal snap cards
- Thumbnails auto-crop baked black letterbox bars (canvas scan of i.ytimg.com, CORS ok) via --km-s scale + transform-origin

## Iteration 9 (2026-11-30)
- Video gallery matches user template: .gallery-item.active (first/selected open), h2 title always visible on every card (small in collapsed, larger when active/hover)

## Iteration 10 (2026-11-30)
- YouTube section redesigned to user reference (Hyundai-style): dark section, white framed panel, 4 equal tall video panels per page with small top-left labels, clip-up reveal, red active bar; bottom split white (title) / grey (current title, Play video, prev/next pager 01/02). Mobile: swipe panels

- Playlist panels: flex-grow 0.9s cubic-bezier(0.19,1,0.22,1) transition, hovered panel grows to 2x (desktop)

- Pagination removed; all selected videos fill the playlist panel end to end (equal flex-1, hover grows)

- Playlist bottom bars (title + current/play) removed; playlist fills its section: container mx-auto max-w-1500 min-h-640, panels 640px tall, no padding

## Iteration 11 (2026-11-30) VPS self-hosting kit
- deploy/: docker-compose (mongo, backend, frontend nginx, caddy auto-HTTPS), Caddyfile, .env.example, README.md guide
- backend/Dockerfile, frontend/Dockerfile + nginx.conf (SPA fallback); prod build verified (yarn build ok)
- email_service: optional RESEND_API_KEY + RESEND_FROM sends via own Resend account; else Emergent proxy (verified still sending)
- backend/import_data.py + seed_data/content.json (current CMS content export)

## Iteration 12 (2026-12-02) SEO Management System
- Backend seo.py (router /api/seo): collections seo_settings(global), seo_pages, seo_redirects, seo_404, seo_images, seo_audit, seo_logs
- Public: /api/seo/public?path (meta+schema+redirects+GA/GTM ids), /api/seo/sitemap.xml, /api/seo/robots.txt (admin/api always blocked, '/' block refused), /api/seo/render?path (server-side head injection + 301/302 + 404; used by deploy/Caddyfile; needs FRONTEND_ORIGIN), POST /api/seo/404, /api/seo/public/images
- Admin (JWT): global GET/PUT (validates URL, GA4 G-, GTM GTM-), pages GET/PUT/DELETE(reset), redirects CRUD w/ loop+dup+self validation, 404 list, images alt/title, sitemap regenerate, audit (titles, dupes, desc, H1, canonical, robots, broken internal links, alt, schema, redirect chains, OG, verification) with score, preview-head, activity logs
- JSON-LD auto: Organization/EducationalOrganization (real address/phone/email/socials), WebSite, WebPage, BreadcrumbList, FAQPage only if FAQ section; custom JSON-LD validated
- Frontend: SeoHead in Layout (title/meta/canonical/OG/X/JSON-LD/favicon/verification/GA4/GTM, client redirects, alt text applier), NotFound page (logs 404), /admin/seo with 13 modules, live SERP preview, dark mode toggle; nav "SEO Management" in AdminShell + Website content sidebar
- Preview/Emergent hosting: tags applied client-side (Google renders JS); true server-rendered head only via VPS Caddy route. /sitemap.xml at root only on VPS (Emergent: /api/seo/sitemap.xml)
- Resend: already integrated (Emergent managed); verified enquiry alert email_status=sent

## Iteration 13 (2026-12-02) SEO copy, course pages, blog articles
- SEO titles + meta descriptions written for all pages (home, services, abroad, domestic, careers, blog, privacy, terms, 2 course pages, 9 articles); audit 99/100, 0 critical (only Google verification warning)
- New CMS pages mbbs (/mbbs-abroad) & studyabroad (/study-abroad) (CONTENT_SLUGS, PAGE_LIST, routes); Abroad cards link to them; auto Course schema + breadcrumb Home > Abroad Admissions > page
- Blog articles: posts in Blog page blogGrid with `slug` become /blog/<slug> (pages/Article.jsx; fields slug/date/excerpt/body editable in Website content); seo.py articles()/all_routes() make them dynamic SEO pages (key post-<slug>), sitemap entries, BlogPosting schema (headline, image, author, datePublished if YYYY-MM-DD, publisher); home news cards link to articles
- Article bodies use the original site filler text; 8 posts share the original sample title (SEO titles made unique "Article 1..8")
- Tested: testing agent iteration_1 100% backend/frontend

## Iteration 14 (2026-12-02) Course enquiry tag + article share
- EnquiryForm sends `page` (pathname); backend stores page + derives `course` (/mbbs-abroad → MBBS Abroad, /study-abroad → Study Abroad); shown in alert email (Course, Page rows)
- Admin Enquiries: course badge, "from /page" line, course filter (All / MBBS Abroad / Study Abroad / Other pages), search includes page
- Article page: WhatsApp + Facebook share buttons (article-share-whatsapp / -facebook)
- Self-tested: curl (course saved, email sent), screenshots admin 1440 + article 390


## Backlog
- P1: real article text/dates & unique blog titles (user content); Google verification code / GA4 / GTM IDs
- P2: split seo.py into modules; cache content_of per request

