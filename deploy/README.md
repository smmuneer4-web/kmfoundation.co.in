# Hosting the KM Foundation website on your own VPS

This setup uses Docker. One command starts four containers:
**website** (React), **API** (FastAPI), **database** (MongoDB) and **Caddy**, which gets a free HTTPS certificate automatically.

## 1. What you need
- A VPS running Ubuntu 22.04 or 24.04, with at least 2 GB RAM, plus its public IP address.
- Your domain, e.g. `kmfoundation.co.in`.
- A free [Resend](https://resend.com) account for enquiry emails (optional, see step 4).

## 2. Point your domain at the VPS
At your domain provider, add these DNS records:

| Type | Name | Value |
|------|------|-------|
| A | `@` | your VPS IP |
| A | `www` | your VPS IP |

Wait until `ping kmfoundation.co.in` shows your VPS IP. This can take from a few minutes up to a few hours.

## 3. Install Docker and get the code
```bash
ssh root@YOUR_VPS_IP
curl -fsSL https://get.docker.com | sh
apt install -y git
git clone https://github.com/YOUR_USER/YOUR_REPO.git kmfoundation
cd kmfoundation/deploy
cp .env.example .env
nano .env
```

## 4. Fill in `deploy/.env`
| Key | What to put |
|-----|-------------|
| `DOMAIN` | your domain without `https://`, e.g. `kmfoundation.co.in` |
| `CORS_ORIGINS` | `https://yourdomain,https://www.yourdomain` |
| `JWT_SECRET` | a long random string; you can generate one with `openssl rand -hex 32` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | the login for `/admin` (choose a strong password) |
| `OWNER_EMAIL` | the inbox that receives enquiry alerts |
| `RESEND_API_KEY` | from Resend → API Keys |
| `RESEND_FROM` | a sender address on a domain you verified in Resend → Domains, e.g. `noreply@kmfoundation.co.in` |

If you leave `RESEND_API_KEY` empty, enquiries are still saved and shown at `/admin/enquiries`, but no email alert is sent.

## 5. Start the website
```bash
docker compose up -d --build
```
The first build takes about 5–10 minutes. Then open `https://yourdomain`; the HTTPS certificate is created automatically on the first visit.

## 6. Bring over your edited website content
The `backend/seed_data/content.json` file holds every page and setting you edited in the admin panel. Import it with:
```bash
docker compose exec backend python import_data.py
```
To also move enquiries, export the `enquiries` collection as JSON from Emergent (**Manage → Database**). Save it as `backend/seed_data/enquiries.json` and run the same command again. Do not commit that file to GitHub, because it contains students' personal details.

## Everyday commands (run in `deploy/`)
| Task | Command |
|------|---------|
| Update after new code | `git pull && docker compose up -d --build` |
| See logs | `docker compose logs -f backend` |
| Restart | `docker compose restart` |
| Back up the database | `docker compose exec mongo mongodump --archive > backup-$(date +%F).archive` |

## Notes
- Only ports 80 and 443 need to be open. If you use UFW: `ufw allow 80,443/tcp`.
- Your YouTube videos load straight from YouTube, so nothing extra is needed for them.
- `public/index.html` loads a few Emergent preview scripts. They are harmless, and you can remove them if you like.

## SEO on your own server
- Caddy sends every page request to the backend (`/api/seo/render`). The backend puts the page's title, description, canonical, Open Graph/X tags and JSON-LD into the HTML **before** it reaches Google. It also performs your 301/302 redirects with real status codes and returns 404 for unknown URLs.
- `https://yourdomain/sitemap.xml` and `https://yourdomain/robots.txt` are generated live from the SEO Management settings.
- After going live, open Admin → SEO Management → Global SEO Settings, check that **Website URL** is your domain, then submit the sitemap in Google Search Console.
