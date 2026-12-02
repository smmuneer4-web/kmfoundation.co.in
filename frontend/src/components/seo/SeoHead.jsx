import { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { api } from "../../lib/api";

const setTag = (sel, create, attrs) => {
  let el = document.head.querySelector(sel);
  if (!el) {
    el = create();
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
  el.setAttribute("data-seo", "1");
};
const meta = (key, attr, content) =>
  content ? setTag(`meta[${attr}="${key}"]`, () => document.createElement("meta"), { [attr]: key, content }) : null;

let analyticsLoaded = false;
const loadAnalytics = (ga4, gtm) => {
  if (analyticsLoaded || (!ga4 && !gtm)) return;
  analyticsLoaded = true;
  if (gtm) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`;
    document.head.appendChild(s);
  }
  if (ga4) {
    const s = document.createElement("script");
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments); // eslint-disable-line prefer-rest-params
    };
    window.gtag("js", new Date());
    window.gtag("config", ga4);
  }
};

/** Applies admin-managed SEO (title, meta, canonical, OG/Twitter, JSON-LD, redirects, alt text) to every public page. */
export const SeoHead = () => {
  const { pathname } = useLocation();
  const nav = useNavigate();
  const [alts, setAlts] = useState({});

  useEffect(() => {
    api.get("/seo/public/images").then((r) => setAlts(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    api.get("/seo/public", { params: { path: pathname } }).then(({ data }) => {
      if (!alive) return;
      const clean = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
      const rd = data.redirects.find((x) => x.source === clean);
      if (rd) {
        if (/^https?:/.test(rd.destination)) window.location.replace(rd.destination);
        else nav(rd.destination, { replace: true });
        return;
      }
      loadAnalytics(data.ga4_id, data.gtm_id);
      if (data.favicon) setTag('link[rel="icon"]', () => document.createElement("link"), { rel: "icon", href: data.favicon });
      meta("google-site-verification", "name", data.google_verification);
      document.querySelectorAll('[data-seo-page="1"]').forEach((el) => el.remove());
      const m = data.meta;
      if (!m) return;
      document.title = m.title;
      meta("description", "name", m.description);
      meta("robots", "name", m.robots);
      meta("keywords", "name", m.keywords);
      meta("author", "name", m.author);
      setTag('link[rel="canonical"]', () => document.createElement("link"), { rel: "canonical", href: m.canonical });
      Object.entries(m.og).forEach(([k, v]) => meta(k, "property", v));
      Object.entries(m.twitter).forEach(([k, v]) => meta(k, "name", v));
      (m.custom_meta || []).forEach((c) => {
        const el = document.createElement("meta");
        el.setAttribute("name", c.name);
        el.setAttribute("content", c.content || "");
        el.setAttribute("data-seo-page", "1");
        document.head.appendChild(el);
      });
      const ld = document.createElement("script");
      ld.type = "application/ld+json";
      ld.setAttribute("data-seo-page", "1");
      ld.textContent = JSON.stringify(m.schema);
      document.head.appendChild(ld);
    }).catch(() => {});
    return () => {
      alive = false;
    };
  }, [pathname, nav]);

  useEffect(() => {
    if (!Object.keys(alts).length) return undefined;
    const apply = () =>
      document.querySelectorAll("main img").forEach((img) => {
        const cfg = alts[img.getAttribute("src")];
        if (cfg?.alt && img.alt !== cfg.alt) img.alt = cfg.alt;
        if (cfg?.title && img.title !== cfg.title) img.title = cfg.title;
      });
    apply();
    const ob = new MutationObserver(apply);
    ob.observe(document.body, { childList: true, subtree: true });
    return () => ob.disconnect();
  }, [alts, pathname]);

  return null;
};

export default function NotFound() {
  const { pathname } = useLocation();
  useEffect(() => {
    api.post("/seo/404", { path: pathname, referrer: document.referrer }).catch(() => {});
    document.title = "Page not found | KM Foundation";
    meta("robots", "name", "noindex, follow");
  }, [pathname]);
  return (
    <section data-testid="not-found-page" className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-6 pt-32 text-center font-inter">
      <p className="text-7xl font-bold text-km-red">404</p>
      <h1 className="mt-4 text-3xl font-semibold text-[#111]">Page not found</h1>
      <p className="mt-3 text-[#666]">The page you are looking for doesn’t exist or has moved.</p>
      <Link to="/" data-testid="not-found-home" className="mt-8 bg-km-red px-7 py-3 text-sm font-semibold text-white hover:bg-km-redDark">Back to Home</Link>
    </section>
  );
}
