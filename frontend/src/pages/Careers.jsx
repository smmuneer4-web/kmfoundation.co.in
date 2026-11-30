import { useMemo, useState } from "react";
import { MapPin, Search, ArrowUpRight } from "lucide-react";
import { IMG, JOBS } from "../data/content";
import { Reveal, Stagger, StaggerItem } from "../components/motion";
import { PageHero } from "../components/common/PageHero";
import { EnquiryForm } from "../components/common/EnquiryForm";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../components/ui/dialog";

const LOCATIONS = ["All", ...new Set(JOBS.map((j) => j.location))];

const JobCard = ({ job, i, onApply }) => (
  <StaggerItem>
    <button onClick={() => onApply(job)} data-testid={`job-card-${i}`} className="group block w-full text-left">
      <div className="overflow-hidden bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-[transform,box-shadow] duration-500 group-hover:-translate-y-2 group-hover:shadow-xl">
        <img src={IMG(job.img)} alt={`${job.title} - ${job.location}`} className="w-full transition-transform duration-700 group-hover:scale-[1.03]" />
      </div>
      <span className="sr-only">Apply for {job.title}</span>
    </button>
  </StaggerItem>
);

export default function Careers() {
  const [q, setQ] = useState("");
  const [loc, setLoc] = useState("All");
  const [job, setJob] = useState(null);
  const list = useMemo(
    () => JOBS.filter((j) => (loc === "All" || j.location === loc) && j.title.toLowerCase().includes(q.toLowerCase())),
    [q, loc]
  );
  return (
    <div data-testid="careers-page">
      <PageHero title="Careers" crumbs={["Careers"]} image={IMG("Group-220.jpg")} />
      <section className="bg-km-soft py-20">
        <Reveal>
          <h2 className="text-center font-inter text-3xl font-semibold uppercase leading-tight sm:text-4xl">
            FIND YOUR CAREER @<br /><span className="text-km-red">KM FOUNDATION</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1} className="mx-auto mt-10 flex max-w-3xl flex-col gap-4 px-6 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#999]" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" data-testid="careers-search" className="h-12 rounded-none border-[#ddd] bg-white pl-11 focus-visible:ring-km-red" />
          </div>
          <Select value={loc} onValueChange={setLoc}>
            <SelectTrigger data-testid="careers-location" className="h-12 w-full rounded-none border-[#ddd] bg-white sm:w-56">
              <MapPin className="mr-2 h-4 w-4 text-km-red" />
              <SelectValue placeholder="Location" />
            </SelectTrigger>
            <SelectContent>
              {LOCATIONS.map((l) => (
                <SelectItem key={l} value={l} data-testid={`careers-location-${l.toLowerCase()}`}>{l === "All" ? "Location: All" : l}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Reveal>
        <Stagger key={`${q}-${loc}`} className="mx-auto mt-14 grid max-w-6xl gap-8 px-6 sm:grid-cols-2 lg:grid-cols-3" gap={0.08}>
          {list.map((j, i) => (
            <JobCard key={j.title} job={j} i={i} onApply={setJob} />
          ))}
        </Stagger>
        {list.length === 0 && <p className="mt-10 text-center font-inter text-[#777]" data-testid="careers-empty">No openings match your search.</p>}
      </section>
      <Dialog open={!!job} onOpenChange={(o) => !o && setJob(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-none sm:max-w-lg" data-testid="apply-dialog">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-inter text-xl">
              Apply Now <ArrowUpRight className="h-5 w-5 text-km-red" />
            </DialogTitle>
            <DialogDescription className="font-inter">
              {job?.title} · {job?.location}
            </DialogDescription>
          </DialogHeader>
          {job && <EnquiryForm source="careers" defaultSubject={`Job application: ${job.title} (${job.location})`} testId="apply-form" onDone={() => setJob(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
