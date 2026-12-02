"""SEO management: global settings, per-page metadata, redirects, 404 log, image alt text,
sitemap/robots, JSON-LD generation, audit and server-side meta rendering."""
import os
import re
import json
import logging
from html import escape
from datetime import datetime, timezone
from typing import Optional, Literal
from urllib.parse import urlparse

import httpx
from bson import ObjectId
from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import HTMLResponse, RedirectResponse
from pydantic import BaseModel, Field, field_validator

logger = logging.getLogger(__name__)
now = lambda: datetime.now(timezone.utc).isoformat()  # noqa: E731

SEO_ROUTES = [
    ("home", "Home", "/"), ("about", "About us", "/about-us"), ("services", "Services", "/sevices"),
    ("abroad", "Abroad Admissions", "/abroad-admissions"), ("domestic", "Domestic Admission", "/domestic-admission"),
    ("careers", "Careers", "/careers"), ("blog", "Blog", "/blog-page"), ("contact", "Contact Us", "/contact-us"),
    ("privacy", "Privacy Policy", "/privacy"), ("terms", "Terms of use", "/terms-of-use"),
    ("mbbs", "MBBS Abroad", "/mbbs-abroad"), ("studyabroad", "Study Abroad", "/study-abroad"),
]
COURSE_KEYS = {"mbbs", "studyabroad"}
PRIVATE_PREFIXES = ["/admin", "/api"]
PAGE_DEFAULTS = {
    "seo_title": "", "meta_description": "", "focus_keyword": "", "secondary_keywords": "", "canonical": "",
    "index": True, "follow": True, "noarchive": False, "custom_robots": "", "author": "KM Foundation",
    "og_title": "", "og_description": "", "og_image": "", "og_type": "website",
    "twitter_card": "summary_large_image", "twitter_title": "", "twitter_description": "", "twitter_image": "",
    "custom_meta": [], "json_ld": "", "auto_schema": True, "breadcrumb": True, "changefreq": "monthly", "priority": 0.7,
}
GLOBAL_DEFAULTS = {
    "site_name": "KM Foundation", "site_url": "https://kmfoundation.co.in",
    "default_title": "KM Foundation | Educational Services LLP",
    "default_description": "KM Foundation Educational Services LLP – complete assistance in finding top-rated universities and career-promising courses in India and abroad.",
    "title_separator": " | ", "default_og_image": "/km/Group-2088.png", "logo": "/km/KM-Logo-1024x246.png",
    "favicon": "https://customer-assets-jt897jd0.emergentagent.net/job_kmf-clone--69lhpnmj/artifacts/c7e2dfab787dd1e4_KM%20App%20Icon.png",
    "default_index": True, "default_follow": True, "trailing_slash": False,
    "twitter_card": "summary_large_image", "twitter_site": "",
    "org_type": "EducationalOrganization", "org_name": "KM Foundation Educational Services LLP",
    "org_email": "info@kmfoundation.co.in", "org_phone": "+91 9747000092", "org_founding_year": "2010",
    "org_street": "No. 692, 5th Floor, KAY AAR IVY Building, 6th A Cross Rd, Koramangala 3rd Block",
    "org_locality": "Bengaluru", "org_region": "Karnataka", "org_postal": "560034", "org_country": "IN",
    "org_same_as": ["https://www.facebook.com/kmfoundationeducation", "https://instagram.com/kmfoundationofficial",
                    "https://www.linkedin.com/company/km-educational-services-llp", "https://www.youtube.com/@kmfoundation786"],
    "google_verification": "", "ga4_id": "", "gtm_id": "",
    "robots_extra": "", "robots_disallow": ["/admin"], "sitemap_generated_at": "",
}


def _clean_path(p: str) -> str:
    p = "/" + (p or "").strip().lstrip("/")
    p = p.split("?")[0].split("#")[0]
    return p if p == "/" else p.rstrip("/")


class PageSeoIn(BaseModel):
    seo_title: str = Field("", max_length=200)
    meta_description: str = Field("", max_length=500)
    focus_keyword: str = Field("", max_length=120)
    secondary_keywords: str = Field("", max_length=500)
    canonical: str = Field("", max_length=500)
    index: bool = True
    follow: bool = True
    noarchive: bool = False
    custom_robots: str = Field("", max_length=200)
    author: str = Field("", max_length=120)
    og_title: str = Field("", max_length=200)
    og_description: str = Field("", max_length=500)
    og_image: str = Field("", max_length=500)
    og_type: Literal["website", "article", "profile"] = "website"
    twitter_card: Literal["summary", "summary_large_image"] = "summary_large_image"
    twitter_title: str = Field("", max_length=200)
    twitter_description: str = Field("", max_length=500)
    twitter_image: str = Field("", max_length=500)
    custom_meta: list[dict] = Field(default_factory=list, max_length=20)
    json_ld: str = Field("", max_length=20000)
    auto_schema: bool = True
    breadcrumb: bool = True
    changefreq: Literal["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"] = "monthly"
    priority: float = Field(0.7, ge=0, le=1)

    @field_validator("json_ld")
    @classmethod
    def _valid_json(cls, v):
        if v.strip():
            try:
                data = json.loads(v)
            except json.JSONDecodeError as e:
                raise ValueError(f"JSON-LD is not valid JSON: {e.msg} (line {e.lineno})")
            items = data if isinstance(data, list) else [data]
            for it in items:
                if not isinstance(it, dict) or "@type" not in it:
                    raise ValueError("Each JSON-LD item needs an @type")
        return v

    @field_validator("custom_meta")
    @classmethod
    def _valid_meta(cls, v):
        for m in v:
            if not str(m.get("name", "")).strip() or not re.fullmatch(r"[\w:.\-]+", str(m.get("name"))):
                raise ValueError("Custom meta tags need a simple name (letters, numbers, : . -)")
        return v


class RedirectIn(BaseModel):
    source: str = Field(min_length=1, max_length=300)
    destination: str = Field(min_length=1, max_length=500)
    code: Literal[301, 302] = 301
    enabled: bool = True
    note: str = Field("", max_length=200)


def build_router(db, get_current_user) -> APIRouter:
    r = APIRouter(prefix="/api/seo")

    async def log(user, action, detail):
        await db.seo_logs.insert_one({"at": now(), "by": user["email"] if user else "system", "action": action, "detail": detail})

    async def get_global():
        doc = await db.seo_settings.find_one({"_id": "global"}) or {}
        doc.pop("_id", None)
        return {**GLOBAL_DEFAULTS, **doc}

    async def articles():
        """Blog articles = posts (with a slug) in the Blog page's news-card sections."""
        sections = (await content_of("blog")) or []
        out, seen = [], set()
        for sec in sections:
            if sec.get("type") != "blogGrid" or not sec.get("visible", True):
                continue
            for post in sec.get("data", {}).get("posts", []):
                slug = re.sub(r"[^a-z0-9-]", "", str(post.get("slug", "")).lower())
                if slug and slug not in seen:
                    seen.add(slug)
                    out.append((f"post-{slug}", post.get("title") or slug, f"/blog/{slug}", post))
        return out

    async def all_routes():
        return [(k, n, p, None) for k, n, p in SEO_ROUTES] + await articles()

    async def all_paths():
        return {x[2] for x in await all_routes()}

    async def get_pages():
        stored = {d["path"]: d async for d in db.seo_pages.find({}, {"_id": 0})}
        out = []
        for key, name, path, post in await all_routes():
            kind = "article" if post is not None else "course" if key in COURSE_KEYS else "page"
            base = {**PAGE_DEFAULTS, **({"og_type": "article", "changefreq": "yearly", "priority": 0.6} if post is not None else {})}
            d = {**base, **stored.get(path, {})}
            out.append({**d, "key": key, "name": name, "path": path, "kind": kind, "post": post, "configured": path in stored,
                        "updated_at": stored.get(path, {}).get("updated_at", "")})
        return out

    async def touch_sitemap():
        await db.seo_settings.update_one({"_id": "global"}, {"$set": {"sitemap_generated_at": now()}}, upsert=True)

    def site(g):
        return g["site_url"].rstrip("/")

    def canonical_of(g, p):
        if p.get("canonical"):
            c = p["canonical"]
            return c if c.startswith("http") else site(g) + _clean_path(c)
        path = p["path"]
        return site(g) + (path if path == "/" or not g.get("trailing_slash") else path + "/")

    def abs_url(g, u):
        return u if not u or u.startswith("http") else site(g) + "/" + u.lstrip("/")

    def title_of(g, p):
        return p["seo_title"] or (g["default_title"] if p["path"] == "/" else f"{p['name']}{g['title_separator']}{g['site_name']}")

    def robots_of(g, p):
        parts = ["index" if p["index"] and g["default_index"] else "noindex",
                 "follow" if p["follow"] and g["default_follow"] else "nofollow"]
        if p.get("noarchive"):
            parts.append("noarchive")
        if p.get("custom_robots"):
            parts.append(p["custom_robots"])
        return ", ".join(parts)

    async def content_of(key):
        d = await db.content.find_one({"slug": key}, {"_id": 0, "data": 1})
        return (d or {}).get("data")

    def org_schema(g):
        org = {"@type": g["org_type"] or "Organization", "@id": site(g) + "/#organization", "name": g["org_name"],
               "url": site(g) + "/", "logo": abs_url(g, g["logo"])}
        if g.get("org_email"):
            org["email"] = g["org_email"]
        if g.get("org_phone"):
            org["telephone"] = g["org_phone"]
        if g.get("org_founding_year"):
            org["foundingDate"] = g["org_founding_year"]
        if g.get("org_street") and g.get("org_locality"):
            org["address"] = {"@type": "PostalAddress", "streetAddress": g["org_street"], "addressLocality": g["org_locality"],
                              "addressRegion": g["org_region"], "postalCode": g["org_postal"], "addressCountry": g["org_country"]}
        if g.get("org_same_as"):
            org["sameAs"] = [s for s in g["org_same_as"] if s]
        return org

    async def schema_of(g, p):
        graph = []
        if p["auto_schema"]:
            if p["path"] == "/":
                graph += [org_schema(g), {"@type": "WebSite", "@id": site(g) + "/#website", "url": site(g) + "/", "name": g["site_name"],
                                          "publisher": {"@id": site(g) + "/#organization"}}]
            graph.append({"@type": "WebPage", "@id": canonical_of(g, p) + "#webpage", "url": canonical_of(g, p), "name": title_of(g, p),
                          "description": p["meta_description"] or g["default_description"],
                          "isPartOf": {"@id": site(g) + "/#website"}})
            if p["breadcrumb"] and p["path"] != "/":
                trail = [("Home", site(g) + "/")]
                if p["kind"] == "article":
                    trail.append(("Blog", site(g) + "/blog-page"))
                elif p["kind"] == "course":
                    trail.append(("Abroad Admissions", site(g) + "/abroad-admissions"))
                trail.append((p["name"], canonical_of(g, p)))
                graph.append({"@type": "BreadcrumbList", "itemListElement": [
                    {"@type": "ListItem", "position": i + 1, "name": n, "item": u} for i, (n, u) in enumerate(trail)]})
            desc = p["meta_description"] or g["default_description"]
            provider = {"@type": g["org_type"] or "Organization", "@id": site(g) + "/#organization", "name": g["org_name"], "url": site(g) + "/"}
            if p["kind"] == "course":
                graph.append({"@type": "Course", "@id": canonical_of(g, p) + "#course", "name": p["name"], "description": desc,
                              "url": canonical_of(g, p), "provider": provider, "inLanguage": "en"})
            if p["kind"] == "article":
                post = p["post"] or {}
                art = {"@type": "BlogPosting", "@id": canonical_of(g, p) + "#article", "headline": p["name"][:110], "description": desc,
                       "url": canonical_of(g, p), "mainEntityOfPage": canonical_of(g, p), "publisher": {**provider, "logo": abs_url(g, g["logo"])}}
                if post.get("image"):
                    art["image"] = abs_url(g, post["image"])
                if post.get("author"):
                    art["author"] = {"@type": "Person", "name": post["author"]}
                if re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(post.get("date", ""))):
                    art["datePublished"] = post["date"]
                graph.append(art)
            for sec in (await content_of(p["key"])) or []:
                if sec.get("type") == "faq" and sec.get("visible", True):
                    items = [i for i in sec.get("data", {}).get("items", []) if i.get("q") and i.get("a")]
                    if items:
                        graph.append({"@type": "FAQPage", "mainEntity": [
                            {"@type": "Question", "name": i["q"], "acceptedAnswer": {"@type": "Answer", "text": i["a"]}} for i in items]})
        if p.get("json_ld", "").strip():
            custom = json.loads(p["json_ld"])
            graph += custom if isinstance(custom, list) else [custom]
        for it in graph:
            it.pop("@context", None)
        return {"@context": "https://schema.org", "@graph": graph}

    async def head_for(path: str):
        g = await get_global()
        pages = {p["path"]: p for p in await get_pages()}
        p = pages.get(_clean_path(path))
        if not p:
            return g, None, None
        img = abs_url(g, p["og_image"] or (p["post"] or {}).get("image") or g["default_og_image"])
        title, desc = title_of(g, p), p["meta_description"] or g["default_description"]
        meta = {
            "title": title, "description": desc, "canonical": canonical_of(g, p), "robots": robots_of(g, p),
            "keywords": p.get("focus_keyword", ""), "author": p.get("author", ""),
            "og": {"og:title": p["og_title"] or title, "og:description": p["og_description"] or desc, "og:image": img,
                   "og:type": p["og_type"], "og:url": canonical_of(g, p), "og:site_name": g["site_name"]},
            "twitter": {"twitter:card": p["twitter_card"] or g["twitter_card"], "twitter:title": p["twitter_title"] or p["og_title"] or title,
                        "twitter:description": p["twitter_description"] or p["og_description"] or desc,
                        "twitter:image": abs_url(g, p["twitter_image"]) or img, **({"twitter:site": g["twitter_site"]} if g.get("twitter_site") else {})},
            "custom_meta": p.get("custom_meta", []), "schema": await schema_of(g, p),
        }
        return g, p, meta

    # ---------- public ----------
    @r.get("/public")
    async def public(path: str = "/"):
        g, p, meta = await head_for(path)
        redirects = [x async for x in db.seo_redirects.find({"enabled": True}, {"_id": 0, "source": 1, "destination": 1, "code": 1})]
        return {"meta": meta, "known": p is not None, "redirects": redirects, "favicon": g["favicon"],
                "google_verification": g["google_verification"], "ga4_id": g["ga4_id"], "gtm_id": g["gtm_id"]}

    @r.get("/sitemap.xml")
    async def sitemap():
        g = await get_global()
        rows = []
        for p in await get_pages():
            if not (p["index"] and g["default_index"]) or p["canonical"] and canonical_of(g, p) != site(g) + p["path"]:
                continue
            last = (p.get("updated_at") or g.get("sitemap_generated_at") or now())[:10]
            rows.append(f"<url><loc>{escape(canonical_of(g, p))}</loc><lastmod>{last}</lastmod>"
                        f"<changefreq>{p['changefreq']}</changefreq><priority>{p['priority']:.1f}</priority></url>")
        xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(rows) + "</urlset>"
        return Response(xml, media_type="application/xml")

    @r.get("/robots.txt")
    async def robots():
        g = await get_global()
        lines = ["User-agent: *"]
        dis = sorted({*PRIVATE_PREFIXES, *[d for d in g["robots_disallow"] if d.strip() and d.strip() != "/"]})
        lines += [f"Disallow: {d}" for d in dis] + ["Allow: /"]
        extra = [ln for ln in (g.get("robots_extra") or "").splitlines() if ln.strip() and ln.strip().lower().replace(" ", "") != "disallow:/"]
        lines += extra + ["", f"Sitemap: {site(g)}/sitemap.xml"]
        return Response("\n".join(lines) + "\n", media_type="text/plain")

    @r.post("/404")
    async def log_404(body: dict, request: Request):
        path = _clean_path(str(body.get("path", "")))[:300]
        if path in await all_paths() or any(path.startswith(x) for x in PRIVATE_PREFIXES):
            return {"ok": True}
        await db.seo_404.update_one({"path": path}, {"$inc": {"hits": 1}, "$set": {"last_seen": now(), "referrer": str(body.get("referrer", ""))[:300]},
                                                   "$setOnInsert": {"first_seen": now()}}, upsert=True)
        return {"ok": True}

    @r.get("/render", response_class=HTMLResponse)
    async def render(path: str = "/"):
        """Server-rendered head for self-hosting: proxy HTML page requests here (see deploy/Caddyfile)."""
        cp = _clean_path(path)
        rd = await db.seo_redirects.find_one({"source": cp, "enabled": True})
        if rd:
            return RedirectResponse(rd["destination"], status_code=rd["code"])
        origin = os.environ.get("FRONTEND_ORIGIN")
        if not origin:
            raise HTTPException(status_code=501, detail="FRONTEND_ORIGIN not configured")
        async with httpx.AsyncClient(timeout=10) as http:
            html = (await http.get(origin.rstrip("/") + "/index.html")).text
        g, p, meta = await head_for(cp)
        if not meta:
            return HTMLResponse(html.replace("</head>", '<meta name="robots" content="noindex"></head>'), status_code=404)
        tags = [f'<meta name="description" content="{escape(meta["description"])}">',
                f'<link rel="canonical" href="{escape(meta["canonical"])}">', f'<meta name="robots" content="{meta["robots"]}">']
        tags += [f'<meta property="{k}" content="{escape(v)}">' for k, v in meta["og"].items()]
        tags += [f'<meta name="{k}" content="{escape(v)}">' for k, v in meta["twitter"].items()]
        tags += [f'<meta name="{escape(m["name"])}" content="{escape(str(m.get("content", "")))}">' for m in meta["custom_meta"]]
        if g["google_verification"]:
            tags.append(f'<meta name="google-site-verification" content="{escape(g["google_verification"])}">')
        tags.append('<script type="application/ld+json">' + json.dumps(meta["schema"]).replace("</", "<\\/") + "</script>")
        html = re.sub(r"<title>.*?</title>", f"<title>{escape(meta['title'])}</title>", html, count=1, flags=re.S)
        html = re.sub(r'<meta name="description"[^>]*>', "", html, count=1)
        return HTMLResponse(html.replace("</head>", "\n".join(tags) + "</head>", 1))

    # ---------- admin ----------
    admin = Depends(get_current_user)

    @r.get("/admin/global")
    async def admin_global(user=admin):
        return await get_global()

    @r.put("/admin/global")
    async def save_global(body: dict, user=admin):
        data = {k: v for k, v in body.items() if k in GLOBAL_DEFAULTS and k != "sitemap_generated_at"}
        url = data.get("site_url", GLOBAL_DEFAULTS["site_url"])
        if urlparse(url).scheme not in ("http", "https") or not urlparse(url).netloc:
            raise HTTPException(422, "Website URL must start with https://")
        for k in ("ga4_id", "gtm_id"):
            pat = r"G-[A-Z0-9]{4,12}" if k == "ga4_id" else r"GTM-[A-Z0-9]{4,10}"
            if data.get(k) and not re.fullmatch(pat, data[k].strip()):
                raise HTTPException(422, f"{'GA4 ID must look like G-XXXXXXX' if k == 'ga4_id' else 'GTM ID must look like GTM-XXXXXX'}")
        if "/" in [d.strip() for d in data.get("robots_disallow", [])]:
            raise HTTPException(422, "Blocking '/' would hide the whole website from Google – use page noindex instead")
        await db.seo_settings.update_one({"_id": "global"}, {"$set": {**data, "updated_at": now()}}, upsert=True)
        await touch_sitemap()
        await log(user, "global.update", list(data.keys()))
        return await get_global()

    @r.get("/admin/pages")
    async def admin_pages(user=admin):
        return await get_pages()

    @r.put("/admin/pages/{key}")
    async def save_page(key: str, body: PageSeoIn, user=admin):
        route = next((x for x in await all_routes() if x[0] == key), None)
        if not route:
            raise HTTPException(404, "Unknown page")
        if body.canonical and not (body.canonical.startswith("https://") or body.canonical.startswith("/")):
            raise HTTPException(422, "Canonical URL must start with https:// or /")
        await db.seo_pages.update_one({"path": route[2]}, {"$set": {**body.model_dump(), "path": route[2], "updated_at": now(), "updated_by": user["email"]}}, upsert=True)
        await touch_sitemap()
        await log(user, "page.update", route[2])
        return next(p for p in await get_pages() if p["key"] == key)

    @r.delete("/admin/pages/{key}")
    async def reset_page(key: str, user=admin):
        route = next((x for x in await all_routes() if x[0] == key), None)
        if not route:
            raise HTTPException(404, "Unknown page")
        await db.seo_pages.delete_one({"path": route[2]})
        await touch_sitemap()
        await log(user, "page.reset", route[2])
        return {"ok": True}

    @r.get("/admin/preview-head")
    async def preview_head(path: str = "/", user=admin):
        _, _, meta = await head_for(path)
        return meta

    async def check_redirect(src, dst, ignore_id=None):
        if src == "/" or any(src.startswith(x) for x in PRIVATE_PREFIXES):
            raise HTTPException(422, "This source URL cannot be redirected")
        if src == _clean_path(dst):
            raise HTTPException(422, "Source and destination are the same")
        if not (dst.startswith("/") or dst.startswith("https://") or dst.startswith("http://")):
            raise HTTPException(422, "Destination must start with / or https://")
        q = {"enabled": True} if ignore_id is None else {"enabled": True, "_id": {"$ne": ObjectId(ignore_id)}}
        rules = {x["source"]: x["destination"] async for x in db.seo_redirects.find(q)}
        if src in rules:
            raise HTTPException(422, "A redirect for this source already exists")
        rules[src], seen, cur = dst, {src}, _clean_path(dst)
        while cur in rules:
            if cur in seen:
                raise HTTPException(422, f"This would create a redirect loop via {cur}")
            seen.add(cur)
            cur = _clean_path(rules[cur])

    def ser(x):
        x["id"] = str(x.pop("_id"))
        return x

    @r.get("/admin/redirects")
    async def list_redirects(user=admin):
        return [ser(x) async for x in db.seo_redirects.find({}).sort("created_at", -1)]

    @r.post("/admin/redirects", status_code=201)
    async def add_redirect(body: RedirectIn, user=admin):
        src = _clean_path(body.source)
        if body.enabled:
            await check_redirect(src, body.destination)
        doc = {**body.model_dump(), "source": src, "created_at": now(), "updated_at": now(), "hits": 0}
        res = await db.seo_redirects.insert_one(doc)
        await log(user, "redirect.create", f"{src} -> {body.destination} ({body.code})")
        await db.seo_404.delete_one({"path": src})
        return ser({**doc, "_id": res.inserted_id})

    @r.put("/admin/redirects/{rid}")
    async def edit_redirect(rid: str, body: RedirectIn, user=admin):
        if not ObjectId.is_valid(rid):
            raise HTTPException(404, "Redirect not found")
        src = _clean_path(body.source)
        if body.enabled:
            await check_redirect(src, body.destination, rid)
        doc = await db.seo_redirects.find_one_and_update({"_id": ObjectId(rid)}, {"$set": {**body.model_dump(), "source": src, "updated_at": now()}}, return_document=True)
        if not doc:
            raise HTTPException(404, "Redirect not found")
        await log(user, "redirect.update", f"{src} -> {body.destination} ({body.code}, {'on' if body.enabled else 'off'})")
        return ser(doc)

    @r.delete("/admin/redirects/{rid}")
    async def delete_redirect(rid: str, user=admin):
        if not ObjectId.is_valid(rid):
            raise HTTPException(404, "Redirect not found")
        doc = await db.seo_redirects.find_one_and_delete({"_id": ObjectId(rid)})
        if not doc:
            raise HTTPException(404, "Redirect not found")
        await log(user, "redirect.delete", f"{doc['source']} -> {doc['destination']}")
        return {"ok": True}

    @r.get("/admin/404s")
    async def list_404(user=admin):
        return [x async for x in db.seo_404.find({}, {"_id": 0}).sort("hits", -1).limit(200)]

    @r.get("/admin/logs")
    async def list_logs(user=admin):
        return [ser(x) async for x in db.seo_logs.find({}).sort("at", -1).limit(100)]

    @r.get("/admin/images")
    async def list_images(user=admin):
        return {x["url"]: x async for x in db.seo_images.find({}, {"_id": 0})}

    @r.put("/admin/images")
    async def save_image(body: dict, user=admin):
        url = str(body.get("url", "")).strip()
        if not url:
            raise HTTPException(422, "Image URL required")
        doc = {"url": url, "alt": str(body.get("alt", ""))[:250], "title": str(body.get("title", ""))[:200],
               "description": str(body.get("description", ""))[:500], "updated_at": now()}
        await db.seo_images.update_one({"url": url}, {"$set": doc}, upsert=True)
        await log(user, "image.update", url)
        return doc

    @r.get("/public/images")
    async def public_images():
        return {x["url"]: {"alt": x.get("alt", ""), "title": x.get("title", "")} async for x in db.seo_images.find({}, {"_id": 0})}

    @r.post("/admin/sitemap/regenerate")
    async def regen(user=admin):
        await touch_sitemap()
        await log(user, "sitemap.regenerate", "")
        return {"generated_at": (await get_global())["sitemap_generated_at"]}

    @r.post("/admin/audit")
    async def audit(body: dict, user=admin):
        """body.images = list of image URLs found on public pages (sent by the admin UI from page content)."""
        g, pages = await get_global(), await get_pages()
        imgs = await list_images(user)
        redirects = {x["source"]: x["destination"] async for x in db.seo_redirects.find({"enabled": True})}
        issues = []
        add = lambda sev, page, check, msg, fix: issues.append({"severity": sev, "page": page, "check": check, "message": msg, "fix": fix})  # noqa: E731
        titles, descs = {}, {}
        known = await all_paths()
        for p in pages:
            t, d = title_of(g, p), p["meta_description"]
            titles.setdefault(t, []).append(p["path"])
            if d:
                descs.setdefault(d, []).append(p["path"])
            if not p["seo_title"]:
                add("warning", p["path"], "SEO title", "Using an auto-generated title", "Write a custom SEO title with the focus keyword")
            elif not 30 <= len(p["seo_title"]) <= 65:
                add("warning", p["path"], "SEO title", f"Title is {len(p['seo_title'])} characters", "Aim for roughly 30–60 characters")
            if not d:
                add("critical", p["path"], "Meta description", "Missing meta description (global default used)", "Write a unique 120–160 character description")
            elif not 70 <= len(d) <= 170:
                add("warning", p["path"], "Meta description", f"Description is {len(d)} characters", "Aim for roughly 120–160 characters")
            if not (p["og_title"] or p["seo_title"]) or not (p["og_image"] or g["default_og_image"]):
                add("warning", p["path"], "Open Graph", "Social sharing title or image not set", "Set OG title and image in Social SEO")
            if not p["index"]:
                sev = "critical" if p["path"] in ("/", "/contact-us", "/abroad-admissions", "/domestic-admission") else "warning"
                add(sev, p["path"], "Robots", "Page is set to noindex", "Turn indexing on if this page should appear in Google")
            if p["canonical"] and not p["canonical"].startswith(("https://", "/")):
                add("critical", p["path"], "Canonical", "Canonical URL is invalid", "Use a full https:// URL or a /path")
            if p["path"] in redirects:
                add("critical", p["path"], "Redirect", "A redirect hides this live page", "Disable the redirect or the page")
            sections = [s for s in ((await content_of(p["key"])) or []) if s.get("visible", True)]
            h1 = sum(1 for s in sections if s.get("type") in ("hero", "pageHero", "legal"))
            if sections and h1 == 0:
                add("critical", p["path"], "H1 heading", "No H1 heading on this page", "Add a Page banner or Hero section")
            elif h1 > 1:
                add("warning", p["path"], "H1 heading", f"{h1} H1 headings", "Keep one banner/hero per page")
            for sec in sections:
                for link in re.findall(r'"(?:link|buttonLink)":\s*"(/[^"#?]*)', json.dumps(sec.get("data", {}))):
                    lp = _clean_path(link)
                    if lp not in known and lp not in redirects and not lp.startswith("/km/"):
                        add("critical", p["path"], "Broken link", f"Links to {lp}, which does not exist", "Fix the link in Website content or add a redirect")
            if p["auto_schema"] is False and not p["json_ld"]:
                add("warning", p["path"], "Structured data", "No structured data", "Enable automatic schema")
        for t, paths in titles.items():
            if len(paths) > 1:
                add("critical", ", ".join(paths), "Duplicate title", f'"{t}" is used on {len(paths)} pages', "Give each page a unique title")
        for d, paths in descs.items():
            if len(paths) > 1:
                add("warning", ", ".join(paths), "Duplicate description", "Same description on several pages", "Write a unique description per page")
        missing_alt = [u for u in set(body.get("images", [])) if not imgs.get(u, {}).get("alt")]
        if missing_alt:
            add("warning", "site-wide", "Image alt text", f"{len(missing_alt)} images have no custom alt text", "Add alt text in Image SEO")
        for src in redirects:
            nxt = _clean_path(redirects[src])
            if nxt in redirects:
                add("warning", src, "Redirect chain", f"{src} → {nxt} → {redirects[nxt]}", "Point the first redirect straight to the final URL")
        if not g["google_verification"]:
            add("warning", "site-wide", "Search Console", "Google verification code not set", "Add it in Integrations")
        checks = len(pages) * 8 + 4
        crit, warn = sum(i["severity"] == "critical" for i in issues), sum(i["severity"] == "warning" for i in issues)
        score = max(0, round(100 * (checks - crit * 2 - warn) / checks))
        report = {"_id": "latest", "run_at": now(), "score": score, "critical": crit, "warnings": warn, "checks": checks, "issues": issues}
        await db.seo_audit.replace_one({"_id": "latest"}, report, upsert=True)
        await log(user, "audit.run", f"score {score}")
        report.pop("_id")
        return report

    @r.get("/admin/audit")
    async def last_audit(user=admin):
        d = await db.seo_audit.find_one({"_id": "latest"})
        if d:
            d.pop("_id")
        return d or {}

    return r
