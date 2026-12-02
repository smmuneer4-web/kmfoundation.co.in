import { useCallback, useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { Moon, Sun, Search, Play, Loader2, Trash2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useContent } from "../context/ContentContext";
import { api, formatApiError } from "../lib/api";
import { PAGE_LIST } from "../cms/schemas";
import { AdminShell } from "../components/cms/AdminShell";
import PageEditor, { Box, F, Serp } from "../components/seo/PageEditor";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Switch } from "../components/ui/switch";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";

const MODULES = [
  ["overview", "SEO Overview"], ["pages", "Page SEO Manager"], ["global", "Global SEO Settings"], ["social", "Social Media SEO"],
  ["schema", "Schema Markup Manager"], ["sitemap", "XML Sitemap Manager"], ["robots", "Robots.txt Manager"],
  ["redirects", "URL Redirect Manager"], ["404", "404 Monitor"], ["images", "Image SEO"], ["audit", "SEO Audit"],
  ["integrations", "Search Console & Analytics"], ["logs", "Activity Log"],
];
const API_BASE = process.env.REACT_APP_BACKEND_URL;
const SEV = { critical: "bg-red-100 text-red-700", warning: "bg-amber-100 text-amber-800", good: "bg-green-100 text-green-700" };

const Stat = ({ label, value, tone = "" }) => (
  <div className="border bg-white p-5 dark:border-white/10 dark:bg-[#1b1b1b]" data-testid={`seo-stat-${label.toLowerCase().replace(/\W+/g, "-")}`}>
    <p className="text-xs uppercase tracking-wide text-[#888]">{label}</p>
    <p className={`mt-2 text-3xl font-bold ${tone}`}>{value}</p>
  </div>
);

const collectImages = (getPage) => {
  const out = new Map();
  const walk = (v, page) => {
    if (typeof v === "string" && /\.(png|jpe?g|webp|gif|svg)(\?|$)/i.test(v)) out.set(v, out.get(v) || page);
    else if (Array.isArray(v)) v.forEach((x) => walk(x, page));
    else if (v && typeof v === "object") Object.values(v).forEach((x) => walk(x, page));
  };
  PAGE_LIST.forEach(([slug, label]) => getPage(slug).filter((s) => s.visible !== false).forEach((s) => walk(s.data, label)));
  return [...out.entries()];
};

function GlobalForm({ g, setG, keys, onSave, saving }) {
  const LABELS = {
    site_name: "Website name", site_url: "Website URL", default_title: "Default SEO title (home)", title_separator: "Title separator",
    default_description: "Default meta description", default_og_image: "Default social sharing image", logo: "Website logo", favicon: "Favicon",
    default_index: "Allow indexing site-wide", default_follow: "Follow links site-wide", trailing_slash: "Canonical URLs end with /",
    twitter_card: "Default X card", twitter_site: "X / Twitter handle (@...)", org_type: "Organization schema type", org_name: "Legal name",
    org_email: "Email", org_phone: "Phone", org_founding_year: "Founded", org_street: "Street address", org_locality: "City", org_region: "State",
    org_postal: "PIN code", org_country: "Country code", org_same_as: "Social profile links (one per line)",
    google_verification: "Google site verification code (content value only)", ga4_id: "Google Analytics 4 measurement ID", gtm_id: "Google Tag Manager container ID",
  };
  return (
    <Box title="Settings" right={<Button onClick={onSave} disabled={saving} className="rounded-none bg-km-red hover:bg-km-redDark" data-testid="seo-global-save">{saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : null}Save</Button>}>
      <div className="grid gap-4 md:grid-cols-2">
        {keys.map((k) => {
          const v = g[k];
          if (typeof v === "boolean") return <div key={k} className="flex items-center justify-between border p-3"><span className="text-sm">{LABELS[k]}</span><Switch checked={v} onCheckedChange={(x) => setG({ ...g, [k]: x })} data-testid={`seo-g-${k}`} /></div>;
          if (Array.isArray(v)) return <F key={k} label={LABELS[k]}><Textarea rows={4} value={v.join("\n")} onChange={(e) => setG({ ...g, [k]: e.target.value.split("\n") })} className="rounded-none" /></F>;
          if (k === "org_type" || k === "twitter_card")
            return (
              <F key={k} label={LABELS[k]}>
                <Select value={v} onValueChange={(x) => setG({ ...g, [k]: x })}><SelectTrigger className="rounded-none"><SelectValue /></SelectTrigger>
                  <SelectContent>{(k === "org_type" ? ["EducationalOrganization", "Organization", "LocalBusiness"] : ["summary_large_image", "summary"]).map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select>
              </F>
            );
          return <F key={k} label={LABELS[k]}>{k === "default_description" ? <Textarea rows={3} value={v} onChange={(e) => setG({ ...g, [k]: e.target.value })} className="rounded-none" /> : <Input value={v} onChange={(e) => setG({ ...g, [k]: e.target.value })} className="rounded-none" data-testid={`seo-g-${k}`} />}</F>;
        })}
      </div>
    </Box>
  );
}

export default function AdminSeo() {
  const { user } = useAuth();
  const { getPage } = useContent();
  const [mod, setMod] = useState("overview");
  const [dark, setDark] = useState(() => localStorage.getItem("km_seo_dark") === "1");
  const [g, setG] = useState(null);
  const [pages, setPages] = useState([]);
  const [redirects, setRedirects] = useState([]);
  const [nf, setNf] = useState([]);
  const [imgs, setImgs] = useState({});
  const [audit, setAudit] = useState({});
  const [logs, setLogs] = useState([]);
  const [edit, setEdit] = useState(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const [rd, setRd] = useState({ source: "", destination: "", code: 301, enabled: true, note: "" });
  const [preview, setPreview] = useState({});

  const load = useCallback(async () => {
    const [a, b, c, d, e, f, h] = await Promise.all(["global", "pages", "redirects", "404s", "images", "audit", "logs"].map((x) => api.get(`/seo/admin/${x}`).then((r) => r.data)));
    setG(a); setPages(b); setRedirects(c); setNf(d); setImgs(e); setAudit(f); setLogs(h);
  }, []);
  useEffect(() => { if (user) load().catch((err) => toast.error(formatApiError(err))); }, [user, load]);
  useEffect(() => { localStorage.setItem("km_seo_dark", dark ? "1" : "0"); }, [dark]);
  useEffect(() => {
    if (mod === "sitemap" || mod === "robots") {
      ["sitemap.xml", "robots.txt"].forEach((f) => fetch(`${API_BASE}/api/seo/${f}`).then((r) => r.text()).then((t) => setPreview((p) => ({ ...p, [f]: t }))));
    }
  }, [mod, g]);

  const images = useMemo(() => collectImages(getPage), [getPage]);
  const stats = useMemo(() => {
    const titles = {};
    pages.forEach((p) => { const t = p.seo_title || p.name; titles[t] = (titles[t] || 0) + 1; });
    return {
      total: pages.length, done: pages.filter((p) => p.seo_title && p.meta_description).length,
      missing: pages.filter((p) => !p.seo_title || !p.meta_description).length, noindex: pages.filter((p) => !p.index).length,
      dupes: pages.filter((p) => titles[p.seo_title || p.name] > 1).length, nodesc: pages.filter((p) => !p.meta_description).length,
      badjson: pages.filter((p) => { try { if (p.json_ld) JSON.parse(p.json_ld); return false; } catch { return true; } }).length,
    };
  }, [pages]);

  if (user === null) return <div className="p-10 font-inter">Loading…</div>;
  if (user === false) return <Navigate to="/admin" replace />;

  const saveGlobal = async () => {
    setBusy(true);
    try { setG((await api.put("/seo/admin/global", g)).data); toast.success("Global SEO saved"); load(); } catch (err) { toast.error(formatApiError(err)); } finally { setBusy(false); }
  };
  const runAudit = async () => {
    setBusy(true);
    try { setAudit((await api.post("/seo/admin/audit", { images: images.map(([u]) => u) })).data); toast.success("Audit complete"); } catch (err) { toast.error(formatApiError(err)); } finally { setBusy(false); }
  };
  const addRedirect = async () => {
    try { await api.post("/seo/admin/redirects", rd); toast.success("Redirect added"); setRd({ source: "", destination: "", code: 301, enabled: true, note: "" }); load(); } catch (err) { toast.error(formatApiError(err)); }
  };
  const toggleRedirect = async (x) => {
    try { await api.put(`/seo/admin/redirects/${x.id}`, { ...x, enabled: !x.enabled }); load(); } catch (err) { toast.error(formatApiError(err)); }
  };
  const delRedirect = async (x) => {
    if (!window.confirm(`Delete redirect ${x.source}?`)) return;
    await api.delete(`/seo/admin/redirects/${x.id}`); toast.success("Redirect deleted"); load();
  };
  const saveImg = async (url, patch) => {
    try { const { data } = await api.put("/seo/admin/images", { ...(imgs[url] || {}), url, ...patch }); setImgs((m) => ({ ...m, [url]: data })); toast.success("Image SEO saved"); } catch (err) { toast.error(formatApiError(err)); }
  };

  const shown = pages.filter((p) => `${p.name} ${p.path} ${p.seo_title}`.toLowerCase().includes(q.toLowerCase()) &&
    (filter === "all" || (filter === "missing" && (!p.seo_title || !p.meta_description)) || (filter === "noindex" && !p.index) || (filter === "done" && p.seo_title && p.meta_description)));

  const body = () => {
    if (!g) return <p>Loading…</p>;
    if (mod === "pages" && edit) return <PageEditor page={edit} global={g} onBack={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />;
    switch (mod) {
      case "overview":
        return (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Stat label="Internal SEO health score" value={audit.score != null ? `${audit.score}/100` : "Run audit"} tone="text-km-red" />
              <Stat label="Total pages" value={stats.total} /><Stat label="SEO completed" value={stats.done} tone="text-green-600" /><Stat label="Missing SEO metadata" value={stats.missing} tone="text-amber-600" />
              <Stat label="Indexing disabled" value={stats.noindex} /><Stat label="Duplicate titles" value={stats.dupes} /><Stat label="Missing descriptions" value={stats.nodesc} />
              <Stat label="Invalid custom JSON-LD" value={stats.badjson} tone={stats.badjson ? "text-km-red" : "text-green-600"} />
            </div>
            <Box title="Technical status">
              <ul className="space-y-2 text-sm">
                <li>Sitemap: generated {g.sitemap_generated_at ? new Date(g.sitemap_generated_at).toLocaleString() : "on request"} · <a className="text-km-red underline" href={`${API_BASE}/api/seo/sitemap.xml`} target="_blank" rel="noreferrer">view</a></li>
                <li>Robots.txt: active, admin & API blocked · <a className="text-km-red underline" href={`${API_BASE}/api/seo/robots.txt`} target="_blank" rel="noreferrer">view</a></li>
                <li>Last audit: {audit.run_at ? `${new Date(audit.run_at).toLocaleString()} — ${audit.critical} critical, ${audit.warnings} warnings` : "not run yet"}</li>
                <li>Google verification: {g.google_verification ? "set" : "not set"} · GA4: {g.ga4_id || "not set"} · GTM: {g.gtm_id || "not set"}</li>
              </ul>
              <p className="mt-4 text-xs text-[#888]">The health score is an internal checklist of technical settings on this website. It is not a Google ranking, traffic or performance metric.</p>
            </Box>
          </div>
        );
      case "pages":
        return (
          <Box title="Pages">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages" className="rounded-none pl-9" data-testid="seo-pages-search" /></div>
              <Select value={filter} onValueChange={setFilter}><SelectTrigger className="rounded-none sm:w-48" data-testid="seo-pages-filter"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="all">All pages</SelectItem><SelectItem value="missing">Missing SEO</SelectItem><SelectItem value="done">SEO complete</SelectItem><SelectItem value="noindex">Noindex</SelectItem></SelectContent></Select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm" data-testid="seo-pages-table">
                <thead className="border-b text-xs uppercase text-[#888]"><tr><th className="py-2">Page</th><th>URL</th><th>SEO title</th><th>Description</th><th>Indexing</th><th>Status</th><th>Updated</th><th /></tr></thead>
                <tbody>
                  {shown.map((p) => (
                    <tr key={p.key} className="border-b last:border-0" data-testid={`seo-row-${p.key}`}>
                      <td className="py-3 font-medium">{p.name}</td><td className="text-[#666]">{p.path}</td>
                      <td className="max-w-[220px] truncate">{p.seo_title || <span className="text-[#aaa]">auto</span>}</td>
                      <td>{p.meta_description ? <Badge className="rounded-none bg-green-100 text-green-700">Set</Badge> : <Badge className="rounded-none bg-amber-100 text-amber-800">Missing</Badge>}</td>
                      <td>{p.index ? "Index" : <span className="text-km-red">Noindex</span>}</td>
                      <td>{p.seo_title && p.meta_description ? "Complete" : p.configured ? "Partial" : "Default"}</td>
                      <td className="text-xs text-[#888]">{p.updated_at ? new Date(p.updated_at).toLocaleDateString() : "—"}</td>
                      <td><Button size="sm" variant="outline" className="rounded-none" onClick={() => setEdit(p)} data-testid={`seo-edit-${p.key}`}>Edit</Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Box>
        );
      case "global":
        return <GlobalForm g={g} setG={setG} onSave={saveGlobal} saving={busy} keys={["site_name", "site_url", "default_title", "title_separator", "default_description", "logo", "favicon", "default_index", "default_follow", "trailing_slash"]} />;
      case "social":
        return <div className="space-y-5"><GlobalForm g={g} setG={setG} onSave={saveGlobal} saving={busy} keys={["default_og_image", "twitter_card", "twitter_site"]} /><Box title="Preview of the home page link"><Serp url={g.site_url} title={g.default_title} desc={g.default_description} favicon={g.favicon} /><img src={g.default_og_image} alt="" className="mt-4 aspect-[1200/630] w-full max-w-md border object-cover" /></Box></div>;
      case "schema":
        return <div className="space-y-5"><GlobalForm g={g} setG={setG} onSave={saveGlobal} saving={busy} keys={["org_type", "org_name", "org_email", "org_phone", "org_founding_year", "org_street", "org_locality", "org_region", "org_postal", "org_country", "org_same_as"]} /><Box title="Generated schema per page">
          <p className="mb-3 text-sm text-[#666]">Automatic: Organization + WebSite (home), WebPage and BreadcrumbList (all pages), FAQPage (pages with an FAQ section), Course (MBBS Abroad, Study Abroad) and BlogPosting (every blog article). Add anything extra in each page's custom JSON-LD.</p>
          <Select onValueChange={async (p) => { const { data } = await api.get("/seo/admin/preview-head", { params: { path: p } }); setPreview((x) => ({ ...x, schema: JSON.stringify(data.schema, null, 2) })); }}>
            <SelectTrigger className="rounded-none sm:w-72" data-testid="seo-schema-page"><SelectValue placeholder="Choose a page to preview" /></SelectTrigger><SelectContent>{pages.map((p) => <SelectItem key={p.path} value={p.path}>{p.name}</SelectItem>)}</SelectContent></Select>
          {preview.schema && <pre className="mt-3 max-h-96 overflow-auto bg-[#111] p-4 text-xs text-green-300" data-testid="seo-schema-preview">{preview.schema}</pre>}
        </Box></div>;
      case "sitemap":
        return <Box title="XML Sitemap" right={<Button className="rounded-none bg-km-red" onClick={async () => { await api.post("/seo/admin/sitemap/regenerate"); toast.success("Sitemap regenerated"); load(); }} data-testid="seo-sitemap-regen">Regenerate</Button>}>
          <p className="text-sm text-[#666]">Includes only indexable public pages; admin, login and noindex pages are excluded. Updates automatically after every SEO save. Last generated: {g.sitemap_generated_at ? new Date(g.sitemap_generated_at).toLocaleString() : "—"}</p>
          <pre className="mt-3 max-h-96 overflow-auto bg-[#111] p-4 text-xs text-green-300" data-testid="seo-sitemap-preview">{preview["sitemap.xml"]}</pre></Box>;
      case "robots":
        return <Box title="Robots.txt" right={<Button className="rounded-none bg-km-red" onClick={saveGlobal} data-testid="seo-robots-save">Save</Button>}>
          <div className="grid gap-4 md:grid-cols-2">
            <F label="Extra blocked paths (one per line; /admin and /api are always blocked, '/' is not allowed)"><Textarea rows={5} value={g.robots_disallow.join("\n")} onChange={(e) => setG({ ...g, robots_disallow: e.target.value.split("\n") })} className="rounded-none" data-testid="seo-robots-disallow" /></F>
            <F label="Extra directives (e.g. Crawl-delay: 5)"><Textarea rows={5} value={g.robots_extra} onChange={(e) => setG({ ...g, robots_extra: e.target.value })} className="rounded-none" /></F>
          </div>
          <pre className="mt-4 bg-[#111] p-4 text-xs text-green-300" data-testid="seo-robots-preview">{preview["robots.txt"]}</pre></Box>;
      case "redirects":
        return <div className="space-y-5"><Box title="Add redirect">
          <div className="grid gap-3 md:grid-cols-[1fr_1fr_110px_auto]">
            <Input placeholder="/old-page" value={rd.source} onChange={(e) => setRd({ ...rd, source: e.target.value })} className="rounded-none" data-testid="seo-rd-source" />
            <Input placeholder="/new-page or https://..." value={rd.destination} onChange={(e) => setRd({ ...rd, destination: e.target.value })} className="rounded-none" data-testid="seo-rd-dest" />
            <Select value={String(rd.code)} onValueChange={(v) => setRd({ ...rd, code: Number(v) })}><SelectTrigger className="rounded-none"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="301">301 permanent</SelectItem><SelectItem value="302">302 temporary</SelectItem></SelectContent></Select>
            <Button className="rounded-none bg-km-red" onClick={addRedirect} data-testid="seo-rd-add">Add</Button>
          </div></Box>
          <Box title={`Redirects (${redirects.length})`}>{redirects.length === 0 ? <p className="text-sm text-[#888]">No redirects yet.</p> : redirects.map((x) => (
            <div key={x.id} className="flex flex-wrap items-center gap-3 border-b py-3 text-sm last:border-0" data-testid={`seo-rd-${x.id}`}>
              <span className="font-mono">{x.source}</span>→<span className="font-mono">{x.destination}</span><Badge className="rounded-none">{x.code}</Badge>
              <span className="ml-auto text-xs text-[#888]">{new Date(x.updated_at).toLocaleDateString()}</span>
              <Switch checked={x.enabled} onCheckedChange={() => toggleRedirect(x)} /><Button size="icon" variant="ghost" onClick={() => delRedirect(x)}><Trash2 className="h-4 w-4 text-km-red" /></Button>
            </div>))}</Box></div>;
      case "404":
        return <Box title="Broken URLs visitors hit (404)">{nf.length === 0 ? <p className="text-sm text-[#888]">No broken URLs recorded yet.</p> : nf.map((x) => (
          <div key={x.path} className="flex flex-wrap items-center gap-3 border-b py-3 text-sm last:border-0"><span className="font-mono">{x.path}</span><span className="text-[#888]">{x.hits} hits · last {new Date(x.last_seen).toLocaleString()}</span>
            <Button size="sm" variant="outline" className="ml-auto rounded-none" onClick={() => { setRd({ ...rd, source: x.path }); setMod("redirects"); }}>Create redirect</Button></div>))}
          <p className="mt-3 text-xs text-[#888]">Broken links inside your page content are reported in SEO Audit.</p></Box>;
      case "images":
        return <Box title={`Images on public pages (${images.length}) — ${images.filter(([u]) => !imgs[u]?.alt).length} without custom alt text`}>
          <div className="space-y-3">{images.map(([u, page]) => (
            <div key={u} className="grid items-center gap-3 border-b pb-3 md:grid-cols-[80px_1fr_1fr_1fr]">
              <img src={u} alt="" className="h-14 w-20 border bg-km-soft object-contain" />
              <div className="min-w-0 text-xs"><p className="truncate font-mono">{u.split("/").pop()}</p><p className="text-[#888]">{page} · {imgs[u]?.alt ? <span className="text-green-600">alt set</span> : <span className="text-amber-600">missing alt</span>}</p></div>
              <Input defaultValue={imgs[u]?.alt || ""} placeholder="Alt text" onBlur={(e) => e.target.value !== (imgs[u]?.alt || "") && saveImg(u, { alt: e.target.value })} className="rounded-none" />
              <Input defaultValue={imgs[u]?.title || ""} placeholder="Image title" onBlur={(e) => e.target.value !== (imgs[u]?.title || "") && saveImg(u, { title: e.target.value })} className="rounded-none" />
            </div>))}</div></Box>;
      case "audit":
        return <Box title={audit.run_at ? `Score ${audit.score}/100 · ${audit.critical} critical · ${audit.warnings} warnings` : "SEO Audit"} right={<Button className="rounded-none bg-km-red" onClick={runAudit} disabled={busy} data-testid="seo-run-audit">{busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Play className="mr-1 h-4 w-4" />}Run audit</Button>}>
          {!audit.issues ? <p className="text-sm text-[#888]">Run the audit to check every page.</p> : audit.issues.length === 0 ? <Badge className={SEV.good}>Good — no issues found</Badge> :
            <div className="space-y-2" data-testid="seo-audit-issues">{audit.issues.map((i, k) => (
              <div key={k} className="flex flex-wrap items-start gap-3 border-b pb-2 text-sm"><Badge className={`rounded-none capitalize ${SEV[i.severity]}`}>{i.severity}</Badge><span className="font-medium">{i.check}</span><span className="text-[#888]">{i.page}</span><span className="basis-full text-[#555] dark:text-white/70">{i.message} — <em>{i.fix}</em></span></div>))}</div>}
          <p className="mt-4 text-xs text-[#888]">Internal technical audit only; it does not measure Google rankings.</p></Box>;
      case "integrations":
        return <div className="space-y-5"><GlobalForm g={g} setG={setG} onSave={saveGlobal} saving={busy} keys={["google_verification", "ga4_id", "gtm_id"]} />
          <Box title="Setup steps"><ol className="list-decimal space-y-2 pl-5 text-sm text-[#555] dark:text-white/70">
            <li>Search Console → Add property → URL prefix <b>{g.site_url}</b> → HTML tag method → paste only the <i>content</i> value above → Save → Verify.</li>
            <li>After verification: Sitemaps → submit <b>{g.site_url.replace(/\/$/, "")}/sitemap.xml</b>.</li>
            <li>Analytics → Admin → Data streams → copy the Measurement ID (G-…). Tag Manager → container ID (GTM-…). Only IDs are stored; no passwords or secrets.</li>
            <li>Use URL Inspection and the Rich Results Test to check individual pages.</li></ol>
            <p className="mt-3 text-sm">Status: verification {g.google_verification ? "✔ set" : "✖ not set"} · GA4 {g.ga4_id ? "✔ active" : "✖ off"} · GTM {g.gtm_id ? "✔ active" : "✖ off"}</p></Box></div>;
      case "logs":
        return <Box title="Recent SEO changes">{logs.map((l) => <div key={l.id} className="border-b py-2 text-sm"><span className="text-[#888]">{new Date(l.at).toLocaleString()}</span> · {l.by} · <b>{l.action}</b> {Array.isArray(l.detail) ? l.detail.join(", ") : l.detail}</div>)}</Box>;
      default:
        return null;
    }
  };

  return (
    <AdminShell testId="admin-seo-page">
      <div className={dark ? "dark" : ""}>
        <div className="min-h-[calc(100vh-61px)] bg-km-soft dark:bg-[#111] dark:text-white">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[240px_1fr]">
            <aside className="h-fit border bg-white dark:border-white/10 dark:bg-[#1b1b1b] lg:sticky lg:top-20">
              <div className="flex items-center justify-between border-b px-4 py-3 dark:border-white/10"><span className="text-sm font-bold">SEO Management</span>
                <button onClick={() => setDark((x) => !x)} aria-label="Toggle theme" data-testid="seo-theme-toggle">{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button></div>
              {MODULES.map(([k, l]) => (
                <button key={k} onClick={() => { setMod(k); setEdit(null); }} data-testid={`seo-nav-${k}`} className={`block w-full px-4 py-2.5 text-left text-sm transition-colors ${mod === k ? "bg-km-red text-white" : "hover:bg-km-soft dark:hover:bg-white/5"}`}>{l}</button>
              ))}
            </aside>
            <main className="min-w-0"><h1 className="mb-5 text-2xl font-bold" data-testid="seo-module-title">{MODULES.find((m) => m[0] === mod)[1]}</h1>{body()}</main>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
