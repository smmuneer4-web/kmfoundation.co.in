import { useState } from "react";
import { toast } from "sonner";
import { ArrowLeft, Loader2, RotateCcw, Save, Sparkles } from "lucide-react";
import { api, formatApiError } from "../../lib/api";
import { useContent } from "../../context/ContentContext";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Switch } from "../ui/switch";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";

export const Box = ({ title, children, right }) => (
  <div className="border bg-white p-5 dark:border-white/10 dark:bg-[#1b1b1b]">
    {title && <div className="mb-4 flex items-center justify-between gap-3"><h3 className="font-semibold">{title}</h3>{right}</div>}
    {children}
  </div>
);

export const F = ({ label, hint, children }) => (
  <div>
    <Label className="mb-1.5 block text-[13px] font-medium text-[#444] dark:text-white/70">{label}</Label>
    {children}
    {hint && <div className="mt-1 text-xs">{hint}</div>}
  </div>
);

const Len = ({ n, min, max }) => {
  const cls = n === 0 ? "text-[#999]" : n < min || n > max ? "text-amber-600" : "text-green-600";
  return <span className={cls}>{n} characters · recommended about {min}–{max} (guidance only; Google may show more or less)</span>;
};

export const Serp = ({ url, title, desc, favicon }) => (
  <div className="rounded-lg border bg-white p-4 font-[arial] dark:bg-white" data-testid="serp-preview">
    <div className="flex items-center gap-2">
      <img src={favicon} alt="" className="h-7 w-7 rounded-full border bg-[#f1f3f4] object-contain p-1" />
      <div className="leading-tight"><div className="text-sm text-[#202124]">KM Foundation</div><div className="text-xs text-[#4d5156]">{url}</div></div>
    </div>
    <div className="mt-2 line-clamp-1 text-xl text-[#1a0dab]">{title || "Page title"}</div>
    <div className="mt-1 line-clamp-2 text-sm leading-5 text-[#4d5156]">{desc || "Add a meta description to control this text."}</div>
  </div>
);

const firstText = (sections = []) => {
  for (const s of sections) {
    const d = s.data || {};
    const t = d.text || d.subtitle || d.quote || (d.paragraphs || [])[0];
    if (t && t.length > 40) return t.replace(/\s+/g, " ").slice(0, 155).replace(/\s\S*$/, "") + "…";
  }
  return "";
};

export default function PageEditor({ page, global, onBack, onSaved }) {
  const { getPage } = useContent();
  const [d, setD] = useState(page);
  const [saving, setSaving] = useState(false);
  const set = (k) => (v) => setD((x) => ({ ...x, [k]: v?.target ? v.target.value : v }));
  const site = global.site_url.replace(/\/$/, "");
  const title = d.seo_title || (page.path === "/" ? global.default_title : `${page.name}${global.title_separator}${global.site_name}`);
  const desc = d.meta_description || global.default_description;
  let jsonErr = "";
  if (d.json_ld.trim()) {
    try {
      const j = JSON.parse(d.json_ld);
      if ([].concat(j).some((x) => !x || !x["@type"])) jsonErr = "Each item needs an @type";
    } catch (e) {
      jsonErr = e.message;
    }
  }

  const save = async () => {
    setSaving(true);
    try {
      const { key, name, path, configured, updated_at, ...body } = d; // eslint-disable-line no-unused-vars
      const { data } = await api.put(`/seo/admin/pages/${page.key}`, body);
      toast.success("SEO saved — live on the website now");
      onSaved(data);
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setSaving(false);
    }
  };
  const reset = async () => {
    if (!window.confirm("Reset this page's SEO to automatic defaults?")) return;
    await api.delete(`/seo/admin/pages/${page.key}`);
    toast.success("Page SEO reset to defaults");
    onSaved(null);
  };
  const txt = (k, ph) => <Input value={d[k]} placeholder={ph} onChange={set(k)} data-testid={`seo-${k}`} className="rounded-none dark:bg-[#111]" />;

  return (
    <div className="space-y-5" data-testid="seo-page-editor">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button onClick={onBack} className="flex items-center gap-1 text-sm hover:text-km-red" data-testid="seo-editor-back"><ArrowLeft className="h-4 w-4" />All pages</button>
        <div className="flex gap-2">
          <a href={page.path} target="_blank" rel="noreferrer" className="flex h-10 items-center border px-3 text-sm hover:text-km-red">Preview page</a>
          <Button variant="outline" className="rounded-none" onClick={reset} data-testid="seo-reset"><RotateCcw className="mr-1 h-4 w-4" />Reset</Button>
          <Button className="rounded-none bg-km-red hover:bg-km-redDark" onClick={save} disabled={saving || !!jsonErr} data-testid="seo-save">
            {saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}Save
          </Button>
        </div>
      </div>
      <h2 className="text-2xl font-bold">{page.name} <span className="text-base font-normal text-[#888]">{page.path}</span></h2>
      <Box title="Google search preview"><Serp url={`${site}${page.path === "/" ? "" : page.path}`} title={title} desc={desc} favicon={global.favicon} /></Box>
      <div className="grid gap-5 xl:grid-cols-2">
        <Box title="Basic SEO">
          <div className="space-y-4">
            <F label="SEO title" hint={<Len n={d.seo_title.length} min={30} max={60} />}>
              <div className="flex gap-2">{txt("seo_title", title)}
                <Button type="button" variant="outline" className="rounded-none" onClick={() => set("seo_title")(`${page.name}${global.title_separator}${global.site_name}`)} data-testid="seo-suggest-title"><Sparkles className="h-4 w-4" /></Button></div>
            </F>
            <F label="Meta description" hint={<Len n={d.meta_description.length} min={120} max={160} />}>
              <Textarea rows={3} value={d.meta_description} onChange={set("meta_description")} data-testid="seo-meta_description" className="rounded-none dark:bg-[#111]" />
              <button type="button" onClick={() => set("meta_description")(firstText(getPage(page.key)) || `${page.name} – ${global.default_description}`.slice(0, 160))} className="mt-1 text-xs text-km-red underline" data-testid="seo-suggest-desc">Suggest from page content</button>
            </F>
            <F label="Focus keyword">{txt("focus_keyword", "e.g. MBBS abroad admission")}</F>
            <F label="Secondary keywords (internal notes, not published)">{txt("secondary_keywords", "comma separated")}</F>
            <F label="Canonical URL" hint={<span className="text-[#888]">Leave empty for automatic: {site}{page.path === "/" ? "/" : page.path}</span>}>{txt("canonical", "")}</F>
            <F label="Author">{txt("author", "")}</F>
          </div>
        </Box>
        <Box title="Robots">
          <div className="space-y-4">
            {[["index", "Index (show in search results)"], ["follow", "Follow links"], ["noarchive", "No archive (no cached copy)"]].map(([k, l]) => (
              <div key={k} className="flex items-center justify-between"><span className="text-sm">{l}</span><Switch checked={d[k]} onCheckedChange={set(k)} data-testid={`seo-${k}`} /></div>
            ))}
            <F label="Custom robots directives">{txt("custom_robots", "e.g. max-image-preview:large")}</F>
            <div className="grid grid-cols-2 gap-3">
              <F label="Sitemap change frequency">
                <Select value={d.changefreq} onValueChange={set("changefreq")}><SelectTrigger className="rounded-none"><SelectValue /></SelectTrigger>
                  <SelectContent>{["daily", "weekly", "monthly", "yearly"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select>
              </F>
              <F label="Sitemap priority (0–1)"><Input type="number" step="0.1" min="0" max="1" value={d.priority} onChange={(e) => set("priority")(Number(e.target.value))} className="rounded-none" /></F>
            </div>
          </div>
        </Box>
        <Box title="Social media (Open Graph & X)">
          <div className="space-y-4">
            <F label="OG title">{txt("og_title", title)}</F>
            <F label="OG description"><Textarea rows={2} value={d.og_description} onChange={set("og_description")} className="rounded-none dark:bg-[#111]" /></F>
            <F label="OG image link" hint={(d.og_image || global.default_og_image) && <img src={d.og_image || global.default_og_image} alt="" className="mt-1 h-20 border object-cover" />}>{txt("og_image", global.default_og_image)}</F>
            <div className="grid grid-cols-2 gap-3">
              <F label="OG type"><Select value={d.og_type} onValueChange={set("og_type")}><SelectTrigger className="rounded-none"><SelectValue /></SelectTrigger><SelectContent>{["website", "article", "profile"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent></Select></F>
              <F label="X card"><Select value={d.twitter_card} onValueChange={set("twitter_card")}><SelectTrigger className="rounded-none"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="summary_large_image">Large image</SelectItem><SelectItem value="summary">Summary</SelectItem></SelectContent></Select></F>
            </div>
            <F label="X title">{txt("twitter_title", "Same as OG title")}</F>
            <F label="X description">{txt("twitter_description", "Same as OG description")}</F>
            <F label="X image link">{txt("twitter_image", "Same as OG image")}</F>
          </div>
        </Box>
        <Box title="Advanced">
          <div className="space-y-4">
            {[["auto_schema", "Automatic structured data (WebPage, Organization, FAQ when present)"], ["breadcrumb", "Breadcrumb schema"]].map(([k, l]) => (
              <div key={k} className="flex items-center justify-between gap-3"><span className="text-sm">{l}</span><Switch checked={d[k]} onCheckedChange={set(k)} data-testid={`seo-${k}`} /></div>
            ))}
            <F label="Custom JSON-LD (e.g. Course, Article)" hint={jsonErr ? <span className="text-km-red" data-testid="seo-json-error">Invalid: {jsonErr}</span> : d.json_ld.trim() && <span className="text-green-600">Valid JSON-LD</span>}>
              <Textarea rows={7} value={d.json_ld} onChange={set("json_ld")} placeholder='{"@type":"Course","name":"MBBS Abroad","provider":{"@type":"Organization","name":"KM Foundation"}}' className="rounded-none font-mono text-xs dark:bg-[#111]" data-testid="seo-json_ld" />
            </F>
            <F label="Custom meta tags">
              {d.custom_meta.map((m, i) => (
                <div key={i} className="mb-2 flex gap-2">
                  <Input value={m.name} placeholder="name" onChange={(e) => set("custom_meta")(d.custom_meta.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)))} className="rounded-none" />
                  <Input value={m.content} placeholder="content" onChange={(e) => set("custom_meta")(d.custom_meta.map((x, k) => (k === i ? { ...x, content: e.target.value } : x)))} className="rounded-none" />
                  <Button variant="ghost" onClick={() => set("custom_meta")(d.custom_meta.filter((_, k) => k !== i))}>×</Button>
                </div>
              ))}
              <Button variant="outline" size="sm" className="rounded-none" onClick={() => set("custom_meta")([...d.custom_meta, { name: "", content: "" }])} data-testid="seo-add-meta">Add meta tag</Button>
            </F>
          </div>
        </Box>
      </div>
    </div>
  );
}
