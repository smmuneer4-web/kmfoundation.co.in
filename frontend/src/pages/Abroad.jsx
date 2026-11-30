import { IMG, ABROAD_TEXT, ABROAD_SERVICES, CARD_TEXT } from "../data/content";
import { Reveal, Stagger, StaggerItem, ClipReveal } from "../components/motion";
import { PageHero } from "../components/common/PageHero";
import { Eyebrow, SectionTitle } from "../components/common/Eyebrow";
import { ServiceTile, Testimonial, Colleges } from "../components/common/Sections";
import { ContactSection } from "../components/common/ContactSection";

const Feature = ({ title, img, i }) => (
  <StaggerItem>
    <div data-testid={`abroad-feature-${i}`} className="group bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-xl">
      <div className="px-5 pt-5">
        <h3 className="font-inter text-[22px] font-medium transition-colors group-hover:text-km-red">{title}</h3>
        <p className="mt-2 font-inter text-[13px] text-[#777]">{CARD_TEXT}</p>
      </div>
      <div className="mt-3 overflow-hidden">
        <img src={IMG(img)} alt={title} className="w-full transition-transform duration-700 group-hover:scale-105" />
      </div>
    </div>
  </StaggerItem>
);

export default function Abroad() {
  return (
    <div data-testid="abroad-page">
      <PageHero title="Abroad Admissions" crumbs={["SERVICES/Abroad Admissions"]} image={IMG("Group-213.jpg")} />
      <section className="relative overflow-hidden bg-white py-20">
        <img src={IMG("about-one-shape-2-1-3.png")} alt="" className="km-float absolute right-0 top-4 hidden w-52 md:block" />
        <div className="mx-auto grid max-w-[1300px] items-center gap-12 px-6 lg:grid-cols-[1.3fr_1fr]">
          <Reveal>
            <SectionTitle>Abroad Admissions</SectionTitle>
            <p className="mt-6 font-inter text-[15px] leading-7 text-[#666]" data-testid="abroad-intro">{ABROAD_TEXT}</p>
          </Reveal>
          <ClipReveal className="mx-auto">
            <img src={IMG("image-8.png")} alt="Student travelling abroad" className="w-full max-w-[500px]" />
          </ClipReveal>
        </div>
        <Stagger className="mx-auto mt-16 grid max-w-5xl gap-10 px-6 md:grid-cols-2" gap={0.15}>
          <Feature title="MBBS Abroad" img="Group-236-3.png" i={0} />
          <Feature title="Study Abroad" img="Group-237-2.png" i={1} />
        </Stagger>
      </section>
      <section className="bg-km-soft py-20">
        <Stagger className="mx-auto grid max-w-[1250px] gap-8 px-6 sm:grid-cols-2 lg:grid-cols-3" gap={0.08}>
          {ABROAD_SERVICES.map(([t, img], i) => (
            <ServiceTile key={t} title={t} img={img} i={i} />
          ))}
        </Stagger>
      </section>
      <section data-testid="countries-section" className="relative overflow-hidden bg-white py-20">
        <Reveal>
          <Eyebrow>Our countries list</Eyebrow>
          <SectionTitle className="mt-6 text-center">List of Country<br />we provide</SectionTitle>
        </Reveal>
        <Reveal delay={0.15} className="mx-auto mt-10 flex max-w-3xl justify-center px-6">
          <img src={IMG("Group-238-3.png")} alt="Countries: Italy, Australia, Canada, USA, Turkey, Germany, UK" className="km-spin-in w-full max-w-[640px]" />
        </Reveal>
      </section>
      <Testimonial name="Anna Jain" />
      <ContactSection source="abroad-appointment" />
      <Colleges />
    </div>
  );
}
