import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MapPin, Mail, Phone, Search, ArrowUpRight, Headphones } from "lucide-react";
import { Reveal, Stagger, StaggerItem, ClipReveal } from "../motion";
import { Eyebrow, SectionTitle } from "../common/Eyebrow";
import { EnquiryForm } from "../common/EnquiryForm";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";

const telHref = (p) => `tel:${p.replace(/[^\d+]/g, "")}`;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const StatesS = ({ data }) => {
  const states = data.states || [];
  const [active, setActive] = useState(Math.max(states.length - 1, 0));
  const cur = states[active];
  return (
    <section data-testid="states-section" className="relative overflow-hidden bg-white py-20">
      <img src="/km/d780c2fb8018de4c33895054c2b7d4fb.png" alt="" className="absolute left-4 top-10 hidden h-72 md:block" />
      <Reveal>
        {data.eyebrow && <Eyebrow>{data.eyebrow}</Eyebrow>}
        <SectionTitle className="mt-6 whitespace-pre-line text-center">{data.title}</SectionTitle>
      </Reveal>
      <div className="mx-auto mt-12 grid max-w-4xl items-center gap-10 px-6 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-5">
          {states.map((s, i) => (
            <button key={i} onClick={() => setActive(i)} data-testid={`state-${slug(s.name)}`} className={`flex h-28 items-center justify-center border-2 bg-white transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 ${active === i ? "border-km-red shadow-xl" : "border-transparent shadow-md"}`}>
              {s.image ? <img src={s.image} alt={s.name} className="h-16 w-auto" /> : <span className="font-inter font-semibold">{s.name}</span>}
            </button>
          ))}
        </div>
        {cur && (
          <div className="relative min-h-[180px] bg-km-soft p-10">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.35 }}>
                <h3 className="font-inter text-3xl font-semibold text-[#111]" data-testid="state-active-name">{cur.name}</h3>
                <p className="mt-3 font-inter text-[15px] leading-7 text-[#777]">{data.text}</p>
                <img src="/km/Group-240.png" alt="" className="mt-5 h-11 w-11" />
              </motion.div>
            </AnimatePresence>
          </div>
        )}
      </div>
    </section>
  );
};

export const JobsS = ({ data }) => {
  const jobs = data.jobs || [];
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("All");
  const [job, setJob] = useState(null);
  const locations = ["All", ...new Set(jobs.map((j) => j.location).filter(Boolean))];
  const list = jobs.filter((j) => (loc === "All" || j.location === loc) && (j.title || "").toLowerCase().includes(q.toLowerCase()));
  return (
    <section className="bg-km-soft py-20">
      <Reveal>
        <h2 className="text-center font-inter text-3xl font-semibold uppercase leading-tight sm:text-4xl">
          {data.title}<br /><span className="text-km-red">{data.highlight}</span>
        </h2>
      </Reveal>
      <Reveal delay={0.1} className="mx-auto mt-10 flex max-w-3xl flex-col gap-4 px-6 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" data-testid="careers-search" className="h-12 rounded-none border-[#ddd] bg-white pl-11 focus-visible:ring-km-red" />
        </div>
        <Select value={loc} onValueChange={setLoc}>
          <SelectTrigger data-testid="careers-location" className="h-12 w-full rounded-none border-[#ddd] bg-white sm:w-56">
            <MapPin className="mr-2 h-4 w-4 text-km-red" /><SelectValue />
          </SelectTrigger>
          <SelectContent>
            {locations.map((l) => <SelectItem key={l} value={l} data-testid={`careers-location-${slug(l)}`}>{l === "All" ? "Location: All" : l}</SelectItem>)}
          </SelectContent>
        </Select>
      </Reveal>
      <Stagger key={`${q}-${loc}`} className="mx-auto mt-14 grid max-w-6xl gap-8 px-6 sm:grid-cols-2 lg:grid-cols-3" gap={0.08}>
        {list.map((j, i) => (
          <StaggerItem key={j.title + i}>
            <button onClick={() => setJob(j)} data-testid={`job-card-${i}`} className="group block w-full text-left">
              {j.image ? (
                <div className="overflow-hidden bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-[transform,box-shadow] duration-500 group-hover:-translate-y-2 group-hover:shadow-xl">
                  <img src={j.image} alt={`${j.title} - ${j.location}`} className="w-full transition-transform duration-700 group-hover:scale-[1.03]" />
                </div>
              ) : (
                <div className="bg-white p-8 shadow-md transition-transform duration-500 group-hover:-translate-y-2">
                  <h3 className="font-inter text-xl">{j.title}</h3>
                  <p className="mt-2 flex items-center gap-1 text-sm text-[#777]"><MapPin className="h-4 w-4 text-km-red" />{j.location}</p>
                  <span className="mt-6 inline-flex items-center gap-2 bg-km-red px-5 py-2.5 text-sm text-white">Apply Now <ArrowUpRight className="h-4 w-4" /></span>
                </div>
              )}
            </button>
          </StaggerItem>
        ))}
      </Stagger>
      {list.length === 0 && <p className="mt-10 text-center font-inter text-[#777]" data-testid="careers-empty">No openings match your search.</p>}
      <Dialog open={!!job} onOpenChange={(o) => !o && setJob(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none sm:max-w-lg" data-testid="apply-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-inter text-xl">Apply Now <ArrowUpRight className="h-5 w-5 text-km-red" /></DialogTitle>
            <DialogDescription className="font-inter">{job?.title} · {job?.location}</DialogDescription>
          </DialogHeader>
          {job && <EnquiryForm source="careers" defaultSubject={`Job application: ${job.title} (${job.location})`} testId="apply-form" onDone={() => setJob(null)} />}
        </DialogContent>
      </Dialog>
    </section>
  );
};

const Row = ({ icon: Icon, children }) => (
  <li className="flex gap-3 font-inter text-[15px] leading-6 text-[#555]">
    <Icon className="mt-1 h-4 w-4 shrink-0 text-km-red" fill="currentColor" strokeWidth={1} />
    <span>{children}</span>
  </li>
);

export const ContactBlockS = ({ data, slugName }) => (
  <section data-testid="contact-section" className="bg-km-soft py-20 lg:py-24">
    <div className="mx-auto grid max-w-[1400px] gap-14 px-6 lg:grid-cols-2 lg:px-10">
      <div>
        <Reveal>
          {data.eyebrow && <Eyebrow align="left">{data.eyebrow}</Eyebrow>}
          <h2 className="mt-8 font-inter text-3xl font-semibold text-[#231f20] sm:text-4xl lg:text-[44px]">{data.title}</h2>
          {data.tag && <span className="mt-6 inline-block bg-km-red px-12 py-2 font-inter text-sm font-semibold text-white">{data.tag}</span>}
          {data.text && <p className="mt-6 max-w-md font-inter text-[15px] leading-7 text-[#777]">{data.text}</p>}
        </Reveal>
        <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-start">
          {data.image && <ClipReveal className="shrink-0"><img src={data.image} alt="Office" className="h-44 w-44 rounded-full object-cover grayscale" /></ClipReveal>}
          <Reveal delay={0.15}>
            <ul className="space-y-4 pt-4">
              {data.address && <Row icon={MapPin}>{data.address}</Row>}
              {data.email && <Row icon={Mail}><a href={`mailto:${data.email}`} data-testid="contact-email-link" className="hover:text-km-red">{data.email}</a></Row>}
              {(data.phones || []).map((p, i) => (
                <Row key={i} icon={Phone}><a href={telHref(p)} data-testid={`contact-phone-${i + 1}`} className="hover:text-km-red">{p}</a></Row>
              ))}
            </ul>
            {data.branches && <p className="mt-5 font-inter text-[15px] text-[#555]"><strong className="text-[#111]">Branches:</strong><br />{data.branches}</p>}
          </Reveal>
        </div>
      </div>
      <Reveal delay={0.1} className="bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
        <div className="relative bg-km-red px-10 py-8 lg:ml-20">
          <h3 className="font-inter text-xl font-semibold text-white">{data.formTitle || "Request a Appointment"}</h3>
          <span className="absolute -bottom-3 left-14 h-0 w-0 border-x-[12px] border-t-[12px] border-x-transparent border-t-km-red" />
        </div>
        <div className="px-6 py-10 sm:px-10 lg:pl-24">
          <EnquiryForm source={`${slugName}-appointment`} testId="appointment-form" />
        </div>
      </Reveal>
    </div>
  </section>
);

export const ContactInfoS = ({ data }) => (
  <section className="bg-white py-20">
    <div className="mx-auto grid max-w-6xl gap-14 px-6 lg:grid-cols-2">
      <Reveal>
        {data.eyebrow && <Eyebrow align="left">{data.eyebrow}</Eyebrow>}
        <SectionTitle className="mt-6 whitespace-pre-line">{data.title}</SectionTitle>
        <div className="mt-10 space-y-5">
          {(data.enquiries || []).map((e, i) => (
            <a key={i} href={e.link || telHref(e.value || "")} data-testid={`contact-enquiry-${i}`} className="group flex items-center gap-5 border-l-4 border-km-red bg-km-soft px-6 py-5 transition-[transform,box-shadow] duration-300 hover:translate-x-1 hover:shadow-md">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-km-red text-white transition-transform duration-300 group-hover:rotate-12"><Phone className="h-5 w-5" /></span>
              <span className="font-inter">
                <span className="block text-sm text-[#777]">{e.label}</span>
                <span className="block text-lg font-semibold text-[#111]">{e.value}</span>
              </span>
            </a>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.15} className="bg-km-soft p-8 sm:p-10">
        <EnquiryForm source="contact-page" testId="contact-form" />
      </Reveal>
    </div>
  </section>
);

const OfficeDetails = ({ d }) => (
  <div className={`grid gap-10 ${d.image ? "md:grid-cols-[1fr_1.2fr]" : ""}`}>
    {d.image && <ClipReveal><img src={d.image} alt="Office" className="w-full object-cover" /></ClipReveal>}
    <div>
      {d.text && <p className="font-inter text-[15px] leading-7 text-[#777]">{d.text}</p>}
      <ul className="mt-6 space-y-4 font-inter text-[15px] text-[#444]">
        {d.address && <li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-km-red" />{d.address}</li>}
        {d.email && <li className="flex gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-km-red" /><a href={`mailto:${d.email}`} className="hover:text-km-red">{d.email}</a></li>}
        {d.supportEmail && <li className="flex gap-3"><Headphones className="mt-0.5 h-5 w-5 shrink-0 text-km-red" />Customer Support : <a href={`mailto:${d.supportEmail}`} className="hover:text-km-red">{d.supportEmail}</a></li>}
        {d.phone && <li className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-km-red" /><a href={telHref(d.phone)} className="hover:text-km-red">{d.phone}</a></li>}
      </ul>
      {(d.hours || []).length > 0 && (
        <div className="mt-6 divide-y border bg-white">
          {d.hours.map((h, i) => (
            <div key={i} className="flex justify-between px-5 py-3 font-inter text-[15px]"><span className="font-medium text-[#111]">{h.day}</span><span className="text-[#666]">{h.time}</span></div>
          ))}
        </div>
      )}
    </div>
  </div>
);

export const OfficesS = ({ data }) => {
  const offices = data.offices || [];
  if (!offices.length) return null;
  return (
    <section data-testid="offices-section" className="bg-km-soft py-20">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal>
          {data.eyebrow && <Eyebrow>{data.eyebrow}</Eyebrow>}
          <SectionTitle className="mt-6 text-center">{data.title}</SectionTitle>
        </Reveal>
        <Reveal delay={0.1}>
          <Tabs defaultValue={offices[0]} className="mt-12">
            <TabsList className="mx-auto mb-10 flex h-auto w-fit flex-wrap justify-center gap-2 rounded-none bg-transparent p-0">
              {offices.map((o) => (
                <TabsTrigger key={o} value={o} data-testid={`office-tab-${slug(o)}`} className="rounded-none border bg-white px-7 py-3 font-inter text-[15px] transition-colors data-[state=active]:border-km-red data-[state=active]:bg-km-red data-[state=active]:text-white">{o}</TabsTrigger>
              ))}
            </TabsList>
            {offices.map((o) => <TabsContent key={o} value={o} className="km-fade-in"><OfficeDetails d={data} /></TabsContent>)}
          </Tabs>
        </Reveal>
      </div>
    </section>
  );
};

export const LegalS = ({ data }) => (
  <div data-testid="legal-section" className="bg-white py-20">
    <div className="mx-auto max-w-4xl px-6">
      <Reveal>
        <h1 className="font-inter text-4xl font-bold text-[#111] sm:text-5xl">{data.title}</h1>
        <span className="mt-4 block h-1 w-20 bg-km-red" />
      </Reveal>
      <Reveal delay={0.1} className="mt-10 space-y-4">
        {(data.paragraphs || []).map((p, i) => <p key={i} className="whitespace-pre-line font-inter text-[15px] leading-7 text-[#555]">{p}</p>)}
      </Reveal>
      {(data.sections || []).map((s, i) => (
        <Reveal key={i} className="mt-10">
          <h2 className="font-inter text-xl font-semibold text-[#111]">{s.title}</h2>
          <p className="mt-3 whitespace-pre-line font-inter text-[15px] leading-7 text-[#555]">{s.body}</p>
        </Reveal>
      ))}
    </div>
  </div>
);
