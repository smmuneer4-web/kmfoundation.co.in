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
