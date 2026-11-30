import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IMG, DOMESTIC_TEXT, DOMESTIC_SERVICES, STATES, STATE_TEXT } from "../data/content";
import { Reveal, Stagger, ClipReveal } from "../components/motion";
import { PageHero } from "../components/common/PageHero";
import { Eyebrow, SectionTitle } from "../components/common/Eyebrow";
import { ServiceTile, Testimonial, Colleges } from "../components/common/Sections";
import { ContactSection } from "../components/common/ContactSection";

const States = () => {
  const [active, setActive] = useState(STATES.length - 1);
  return (
    <section data-testid="states-section" className="relative overflow-hidden bg-white py-20">
      <img src={IMG("d780c2fb8018de4c33895054c2b7d4fb.png")} alt="" className="absolute left-4 top-10 hidden h-72 md:block" />
      <Reveal>
        <Eyebrow>OUR STATES LIST</Eyebrow>
        <SectionTitle className="mt-6 text-center">States where we<br />provide services</SectionTitle>
      </Reveal>
      <div className="mx-auto mt-12 grid max-w-4xl items-center gap-10 px-6 md:grid-cols-2">
        <div className="grid grid-cols-2 gap-5">
          {STATES.map((s, i) => (
            <button
              key={s.name}
              onClick={() => setActive(i)}
              data-testid={`state-${s.name.toLowerCase().replace(/\s+/g, "-")}`}
              className={`flex h-28 items-center justify-center border-2 bg-white transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 ${active === i ? "border-km-red shadow-xl" : "border-transparent shadow-md"}`}
            >
              <img src={IMG(s.img)} alt={s.name} className="h-16 w-auto" />
            </button>
          ))}
        </div>
        <div className="relative min-h-[180px] bg-km-soft p-10">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.35 }}>
              <h3 className="font-inter text-3xl font-semibold text-[#111]" data-testid="state-active-name">{STATES[active].name}</h3>
              <p className="mt-3 font-inter text-[15px] leading-7 text-[#777]">{STATE_TEXT}</p>
              <img src={IMG("Group-240.png")} alt="" className="mt-5 h-11 w-11" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default function Domestic() {
  return (
    <div data-testid="domestic-page">
      <PageHero title="Domestic Admissions" crumbs={["SERVICES / Domestic Admissions"]} image={IMG("Group-218-1.jpg")} />
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-[1300px] items-center gap-12 px-6 lg:grid-cols-[1.3fr_1fr]">
          <Reveal>
            <SectionTitle>Domestic Admissions</SectionTitle>
            <p className="mt-6 font-inter text-[15px] leading-7 text-[#666]" data-testid="domestic-intro">{DOMESTIC_TEXT}</p>
          </Reveal>
          <ClipReveal>
            <img src={IMG("education-high-school-teaching-university-people-concept-group-international-students-teacher-lecture-hall-3.png")} alt="Students in lecture hall" className="w-full" />
          </ClipReveal>
        </div>
      </section>
      <section className="bg-km-soft py-20">
        <Stagger className="mx-auto grid max-w-[1250px] gap-8 px-6 sm:grid-cols-2 lg:grid-cols-3" gap={0.07}>
          {DOMESTIC_SERVICES.map(([t, img], i) => (
            <ServiceTile key={t + i} title={t} img={img} i={i} />
          ))}
        </Stagger>
      </section>
      <States />
      <Testimonial />
      <ContactSection source="domestic-appointment" />
      <Colleges />
    </div>
  );
}
