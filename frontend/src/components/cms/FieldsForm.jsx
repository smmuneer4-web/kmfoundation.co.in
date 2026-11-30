import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Switch } from "../ui/switch";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { VideoPicker } from "../sections/Videos";

const move = (arr, i, d) => {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
};

export const MoveRemove = ({ onUp, onDown, onRemove, testId }) => (
  <div className="flex shrink-0 gap-1">
    <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={onUp} aria-label="Move up" data-testid={`${testId}-up`}><ArrowUp className="h-4 w-4" /></Button>
    <Button type="button" size="icon" variant="ghost" className="h-8 w-8" onClick={onDown} aria-label="Move down" data-testid={`${testId}-down`}><ArrowDown className="h-4 w-4" /></Button>
    <Button type="button" size="icon" variant="ghost" className="h-8 w-8 text-km-red hover:text-km-red" onClick={onRemove} aria-label="Remove" data-testid={`${testId}-remove`}><Trash2 className="h-4 w-4" /></Button>
  </div>
);

const Preview = ({ src, video }) =>
  src ? (
    video ? <p className="mt-1 truncate text-xs text-[#888]">Video: {src}</p> : <img src={src} alt="" className="mt-2 h-16 w-auto max-w-[200px] border bg-km-soft object-contain" />
  ) : null;

const Single = ({ kind, value, onChange, testId }) => {
  if (kind === "textarea") return <Textarea rows={4} value={value || ""} onChange={(e) => onChange(e.target.value)} data-testid={testId} className="rounded-none bg-white" />;
  if (kind === "bool") return <Switch checked={!!value} onCheckedChange={onChange} data-testid={testId} />;
  const ph = kind === "image" ? "Paste image link (https://... or /km/...)" : kind === "video" ? "Paste video link (.mp4 or YouTube)" : kind === "link" ? "/page-path or https://..." : "";
  return (
    <div>
      <Input value={value || ""} placeholder={ph} onChange={(e) => onChange(e.target.value)} data-testid={testId} className="h-10 rounded-none bg-white" />
      {(kind === "image" || kind === "video") && <Preview src={value} video={kind === "video"} />}
    </div>
  );
};

const ListField = ({ field, value = [], onChange, testId }) => (
  <div className="space-y-2">
    {value.map((v, i) => (
      <div key={i} className="flex items-start gap-2">
        <div className="flex-1"><Single kind={field.of} value={v} onChange={(nv) => onChange(value.map((x, k) => (k === i ? nv : x)))} testId={`${testId}-${i}`} /></div>
        <MoveRemove testId={`${testId}-${i}`} onUp={() => onChange(move(value, i, -1))} onDown={() => onChange(move(value, i, 1))} onRemove={() => onChange(value.filter((_, k) => k !== i))} />
      </div>
    ))}
    <Button type="button" variant="outline" size="sm" className="rounded-none" onClick={() => onChange([...value, ""])} data-testid={`${testId}-add`}><Plus className="mr-1 h-4 w-4" />Add</Button>
  </div>
);

const ItemsField = ({ field, value = [], onChange, testId }) => (
  <div className="space-y-3">
    {value.map((item, i) => (
      <div key={i} className="border bg-km-soft p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="truncate text-sm font-semibold">#{i + 1} {item[field.fields[0].key] || ""}</span>
          <MoveRemove testId={`${testId}-${i}`} onUp={() => onChange(move(value, i, -1))} onDown={() => onChange(move(value, i, 1))} onRemove={() => onChange(value.filter((_, k) => k !== i))} />
        </div>
        <FieldsForm fields={field.fields} value={item} onChange={(nv) => onChange(value.map((x, k) => (k === i ? nv : x)))} testId={`${testId}-${i}`} />
      </div>
    ))}
    <Button type="button" variant="outline" size="sm" className="rounded-none" data-testid={`${testId}-add`}
      onClick={() => onChange([...value, Object.fromEntries(field.fields.map((f) => [f.key, f.kind === "bool" ? false : f.kind === "list" || f.kind === "items" ? [] : ""]))])}>
      <Plus className="mr-1 h-4 w-4" />Add item
    </Button>
  </div>
);

export function FieldsForm({ fields, value = {}, onChange, testId = "field" }) {
  const set = (k) => (v) => onChange({ ...value, [k]: v });
  return (
    <div className="space-y-4">
      {fields.map((f) => {
        const id = `${testId}-${f.key}`;
        return (
          <div key={f.key} className={f.kind === "bool" ? "flex items-center justify-between gap-4" : ""}>
            <Label className="mb-1.5 block text-[13px] font-medium text-[#444]">{f.label}</Label>
            {f.kind === "videos" ? <VideoPicker value={value[f.key]} onChange={set(f.key)} testId={id} />
              : f.kind === "list" ? <ListField field={f} value={value[f.key]} onChange={set(f.key)} testId={id} />
              : f.kind === "items" ? <ItemsField field={f} value={value[f.key]} onChange={set(f.key)} testId={id} />
              : <Single kind={f.kind} value={value[f.key]} onChange={set(f.key)} testId={id} />}
          </div>
        );
      })}
    </div>
  );
}

export { move };
