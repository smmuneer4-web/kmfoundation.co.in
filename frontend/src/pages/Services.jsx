import { CheckCircle2 } from "lucide-react";
import { IMG, POST_ARRIVAL } from "../data/content";
import { Reveal, Stagger, StaggerItem, ClipReveal } from "../components/motion";
import { PageHero } from "../components/common/PageHero";
import { Eyebrow, SectionTitle } from "../components/common/Eyebrow";
import { TopServices, StatsBand, Testimonial } from "../components/common/Sections";

export default function Services() {
  return (
    <div data-testid="services-page">
      <PageHero title="Services" crumbs={["SERVICES"]} image={IMG("WhatsApp-Image-2025-03-08-at-4.31.11-PM.jpeg")} />
      <TopServices
        abroadImg="yeah-full-length-view-travel-couple-rejoicing-while-holding-their-passport-tickets-standing-airport-hall-before-their-journey-stock-photo-1.png"
        domesticImg="Group-213.png"
        tab
      />
      <section data-testid="services-affiliated" className="bg-white py-16">
        <Reveal>
          <h3 className="text-center font-inter text-2xl uppercase">AFFLIATED COLLEGES</h3>
        </Reveal>
        <ClipReveal from="left" className="mx-auto mt-10 max-w-5xl px-6">
          <img src={IMG("Frame-5-1024x54.jpg")} alt="Affiliated colleges" className="w-full" />
        </ClipReveal>
      </section>
      <StatsBand />
      <section data-testid="post-arrival" className="bg-km-soft py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1fr_1.5fr]">
          <Reveal>
            <Eyebrow align="left">OUR SUPPORT</Eyebrow>
            <SectionTitle className="mt-6">Post-Arrival Services</SectionTitle>
            <ClipReveal className="mt-10 w-fit">
              <img src={IMG("WhatsApp-Image-2025-03-05-at-4.59.27-PM.jpeg")} alt="" className="h-40 w-auto" />
            </ClipReveal>
          </Reveal>
          <Stagger className="grid gap-4 sm:grid-cols-2" gap={0.08}>
            {POST_ARRIVAL.map((s, i) => (
              <StaggerItem key={s}>
                <div data-testid={`post-arrival-${i}`} className="group flex items-center gap-4 bg-white px-6 py-5 shadow-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg">
                  <CheckCircle2 className="h-6 w-6 shrink-0 text-km-red transition-transform duration-300 group-hover:scale-110" />
                  <span className="font-inter text-[16px] font-medium text-[#222]">{s}</span>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>
      <Testimonial />
    </div>
  );
}
