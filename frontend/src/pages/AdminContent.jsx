import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import { ChevronDown, Copy, ExternalLink, Eye, EyeOff, Loader2, Plus, RotateCcw, Save, Settings } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useContent } from "../context/ContentContext";
import { api, formatApiError } from "../lib/api";
import { SECTION_SCHEMAS, SETTINGS_FIELDS, PAGE_LIST, newId } from "../cms/schemas";
import { DEFAULT_PAGES, DEFAULT_SETTINGS } from "../cms/defaults";
import { AdminShell } from "../components/cms/AdminShell";
import { FieldsForm, MoveRemove, move } from "../components/cms/FieldsForm";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../components/ui/alert-dialog";

const clone = (x) => JSON.parse(JSON.stringify(x));

const SectionCard = ({ s, i, onChange, onMove, onRemove, onDuplicate }) => {
  const [open, setOpen] = useState(false);
  const schema = SECTION_SCHEMAS[s.type];
  if (!schema) return null;
  const preview = s.data?.title || s.data?.eyebrow || s.data?.quote || "";
  return (
    <div className={`border bg-white transition-shadow ${open ? "shadow-lg" : ""} ${s.visible === false ? "opacity-60" : ""}`} data-testid={`cms-section-${i}`}>
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <button onClick={() => setOpen((o) => !o)} className="flex min-w-0 flex-1 items-center gap-3 text-left" data-testid={`cms-section-${i}-toggle`}>
          <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
          <span className="min-w-0">
            <span className="block text-sm font-semibold">{i + 1}. {schema.label}</span>
            <span className="block truncate text-xs text-[#888]">{String(preview).slice(0, 90)}</span>
          </span>
        </button>
        <label className="flex items-center gap-2 text-xs text-[#666]">
          {s.visible === false ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4 text-km-red" />}
          <Switch checked={s.visible !== false} onCheckedChange={(v) => onChange({ ...s, visible: v })} data-testid={`cms-section-${i}-visible`} />
        </label>
        <Button size="icon" variant="ghost" className="h-8 w-8" onClick={onDuplicate} aria-label="Duplicate" data-testid={`cms-section-${i}-duplicate`}><Copy className="h-4 w-4" /></Button>
        <MoveRemove testId={`cms-section-${i}`} onUp={() => onMove(-1)} onDown={() => onMove(1)} onRemove={onRemove} />
      </div>
      {open && (
        <div className="border-t px-5 py-5">
          <FieldsForm fields={schema.fields} value={s.data} onChange={(d) => onChange({ ...s, data: d })} testId={`cms-s${i}`} />
        </div>
      )}
    </div>
  );
};

const PageEditor = ({ sections, setSections }) => {
  const [addType, setAddType] = useState("richText");
  const update = (i, v) => setSections(sections.map((x, k) => (k === i ? v : x)));
  return (
    <div className="space-y-3">
      {sections.map((s, i) => (
        <SectionCard key={s.id} s={s} i={i}
          onChange={(v) => update(i, v)}
          onMove={(d) => setSections(move(sections, i, d))}
          onRemove={() => window.confirm("Remove this section from the page?") && setSections(sections.filter((_, k) => k !== i))}
          onDuplicate={() => setSections([...sections.slice(0, i + 1), { ...clone(s), id: newId() }, ...sections.slice(i + 1)])}
        />
      ))}
      <div className="flex flex-col gap-3 border border-dashed bg-white p-4 sm:flex-row sm:items-center">
        <span className="text-sm font-medium">Add a new section:</span>
        <Select value={addType} onValueChange={setAddType}>
          <SelectTrigger className="h-10 rounded-none sm:w-80" data-testid="cms-add-type"><SelectValue /></SelectTrigger>
          <SelectContent className="max-h-80">
            {Object.entries(SECTION_SCHEMAS).map(([k, v]) => <SelectItem key={k} value={k}>{v.label}</SelectItem>)}
          </SelectContent>
        </Select>
        <Button className="rounded-none bg-km-red hover:bg-km-redDark" data-testid="cms-add-section"
          onClick={() => { setSections([...sections, { id: newId(), type: addType, visible: true, data: clone(SECTION_SCHEMAS[addType].defaults) }]); toast.success("Section added at the bottom"); }}>
          <Plus className="mr-1 h-4 w-4" />Add section
        </Button>
      </div>
    </div>
  );
};

export default function AdminContent() {
  const { user } = useAuth();
  const { ready, stored, refresh } = useContent();
  const [slug, setSlug] = useState("home");
  const [draft, setDraft] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const isSettings = slug === "settings";

  useEffect(() => {
    if (!ready) return;
    setDraft(clone(isSettings ? { ...DEFAULT_SETTINGS, ...(stored.settings || {}) } : stored[slug] || DEFAULT_PAGES[slug]));
    setDirty(false);
  }, [slug, ready, stored, isSettings]);

  if (user === null) return <div className="p-10 font-inter">Loading…</div>;
  if (user === false) return <Navigate to="/admin" replace />;

  const change = (v) => { setDraft(v); setDirty(true); };
  const choose = (s) => { if (!dirty || window.confirm("You have unsaved changes. Leave without saving?")) setSlug(s); };
  const save = async (data = draft) => {
    setSaving(true);
    try {
      await api.put(`/admin/content/${slug}`, { data });
      await refresh();
      setDirty(false);
      toast.success("Saved — the live website is updated");
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setSaving(false);
    }
  };
  const reset = () => save(clone(isSettings ? DEFAULT_SETTINGS : DEFAULT_PAGES[slug]));
  const page = PAGE_LIST.find((p) => p[0] === slug);

  return (
    <AdminShell testId="admin-content-page">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[240px_1fr]">
        <aside className="h-fit border bg-white lg:sticky lg:top-20">
          <button onClick={() => choose("settings")} data-testid="cms-page-settings" className={`flex w-full items-center gap-2 border-b px-4 py-3 text-left text-sm font-semibold transition-colors ${isSettings ? "bg-km-red text-white" : "hover:bg-km-soft"}`}>
            <Settings className="h-4 w-4" />Site settings
          </button>
          <a href="/admin/seo" data-testid="cms-seo-link" className="flex w-full items-center gap-2 border-b px-4 py-3 text-left text-sm font-semibold text-km-red hover:bg-km-soft">SEO Management →</a>
          {PAGE_LIST.map(([s, label]) => (
            <button key={s} onClick={() => choose(s)} data-testid={`cms-page-${s}`} className={`block w-full px-4 py-2.5 text-left text-sm transition-colors ${slug === s ? "bg-km-red text-white" : "hover:bg-km-soft"}`}>{label}</button>
          ))}
        </aside>
        <main>
          <div className="sticky top-[61px] z-20 mb-5 flex flex-wrap items-center justify-between gap-3 border bg-white px-5 py-4">
            <div>
              <h1 className="text-xl font-bold" data-testid="cms-title">{isSettings ? "Site settings" : page?.[1]}</h1>
              <p className="text-xs text-[#888]">{dirty ? "Unsaved changes" : "All changes saved"}{!isSettings && " · open a section to edit · switch to hide · arrows to reorder"}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {page && <a href={page[2]} target="_blank" rel="noreferrer" className="flex h-10 items-center gap-1 border px-3 text-sm hover:text-km-red" data-testid="cms-preview">Preview <ExternalLink className="h-3.5 w-3.5" /></a>}
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="outline" className="rounded-none" data-testid="cms-reset"><RotateCcw className="mr-1 h-4 w-4" />Reset to original</Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Reset this page?</AlertDialogTitle>
                    <AlertDialogDescription>This replaces all your edits on this page with the original website content and saves it.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={reset} className="bg-km-red hover:bg-km-redDark" data-testid="cms-reset-confirm">Reset</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <Button onClick={() => save()} disabled={saving || !dirty} className="rounded-none bg-km-red hover:bg-km-redDark" data-testid="cms-save">
                {saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}Save & publish
              </Button>
            </div>
          </div>
          {!draft ? <p>Loading…</p> : isSettings ? (
            <div className="border bg-white p-6"><FieldsForm fields={SETTINGS_FIELDS} value={draft} onChange={change} testId="cms-settings" /></div>
          ) : (
            <PageEditor sections={draft} setSections={change} />
          )}
        </main>
      </div>
    </AdminShell>
  );
}
