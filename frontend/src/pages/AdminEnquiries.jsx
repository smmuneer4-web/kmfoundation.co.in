import { useEffect, useMemo, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { toast } from "sonner";
import { LogOut, Mail, Phone, RefreshCw, Search, Inbox } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api, formatApiError } from "../lib/api";
import { IMG_LOGO } from "./adminShared";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";

const STATUS = ["new", "contacted", "closed"];
const STATUS_CLS = { new: "bg-km-red text-white", contacted: "bg-amber-100 text-amber-800", closed: "bg-gray-200 text-gray-700" };

const EnquiryCard = ({ e, onStatus }) => (
  <div data-testid={`enquiry-${e.id}`} className="border bg-white p-6 transition-shadow duration-300 hover:shadow-lg">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h3 className="text-lg font-semibold">{e.name}</h3>
        <p className="text-xs text-[#888]">{new Date(e.created_at).toLocaleString()} · {e.source}</p>
      </div>
      <div className="flex items-center gap-2">
        <Badge className={`rounded-none capitalize ${STATUS_CLS[e.status]}`}>{e.status}</Badge>
        <Select value={e.status} onValueChange={(v) => onStatus(e.id, v)}>
          <SelectTrigger className="h-8 w-32 rounded-none" data-testid={`enquiry-status-${e.id}`}><SelectValue /></SelectTrigger>
          <SelectContent>
            {STATUS.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
    </div>
    <div className="mt-4 flex flex-wrap gap-5 text-sm">
      <a href={`mailto:${e.email}`} className="flex items-center gap-1.5 text-[#333] hover:text-km-red"><Mail className="h-4 w-4 text-km-red" />{e.email}</a>
      <a href={`tel:${e.phone}`} className="flex items-center gap-1.5 text-[#333] hover:text-km-red"><Phone className="h-4 w-4 text-km-red" />{e.phone}</a>
      <span className="text-xs text-[#999]">Email alert: {e.email_status}</span>
    </div>
    {e.subject && <p className="mt-4 text-sm font-semibold">{e.subject}</p>}
    {e.message && <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[#555]">{e.message}</p>}
  </div>
);

export default function AdminEnquiries() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/admin/enquiries");
      setItems(data);
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { if (user) load(); }, [user]);

  const onStatus = async (id, status) => {
    try {
      const { data } = await api.patch(`/admin/enquiries/${id}`, { status });
      setItems((list) => list.map((x) => (x.id === id ? data : x)));
      toast.success(`Marked as ${status}`);
    } catch (err) {
      toast.error(formatApiError(err));
    }
  };

  const shown = useMemo(() => items.filter((e) =>
    (filter === "all" || e.status === filter) &&
    `${e.name} ${e.email} ${e.phone} ${e.subject} ${e.message}`.toLowerCase().includes(q.toLowerCase())), [items, q, filter]);

  if (user === null) return <div className="p-10 font-inter">Loading…</div>;
  if (user === false) return <Navigate to="/admin" replace />;

  return (
    <div className="min-h-screen bg-km-soft font-inter" data-testid="admin-enquiries-page">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4">
        <Link to="/"><img src={IMG_LOGO} alt="KM Foundation" className="h-11 w-auto" /></Link>
        <div className="flex items-center gap-4">
          <span className="hidden text-sm text-[#666] sm:inline">{user.email}</span>
          <Button variant="outline" onClick={logout} className="rounded-none" data-testid="admin-logout"><LogOut className="mr-2 h-4 w-4" />Logout</Button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Enquiries</h1>
            <p className="mt-1 text-sm text-[#777]" data-testid="enquiry-count">{items.length} total · {items.filter((i) => i.status === "new").length} new</p>
          </div>
          <Button variant="outline" onClick={load} className="rounded-none" data-testid="enquiries-refresh"><RefreshCw className="mr-2 h-4 w-4" />Refresh</Button>
        </div>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, phone…" className="h-11 rounded-none bg-white pl-10" data-testid="enquiries-search" />
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="h-11 w-full rounded-none bg-white sm:w-44" data-testid="enquiries-filter"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {STATUS.map((s) => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="mt-8 space-y-4">
          {loading && <p className="text-[#777]">Loading enquiries…</p>}
          {!loading && shown.length === 0 && (
            <div className="flex flex-col items-center border bg-white py-16 text-[#777]" data-testid="enquiries-empty">
              <Inbox className="h-10 w-10 text-km-red" /><p className="mt-3">No enquiries yet.</p>
            </div>
          )}
          {shown.map((e) => <EnquiryCard key={e.id} e={e} onStatus={onStatus} />)}
        </div>
      </main>
    </div>
  );
}
