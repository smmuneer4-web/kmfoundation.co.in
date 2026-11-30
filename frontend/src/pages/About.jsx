import { Link } from "react-router-dom";
import { ABOUT_TEXT, VISION, MISSION, FAQS, FAQ_ANSWER, IMG } from "../data/content";
import { Reveal, ClipReveal } from "../components/motion";
import { PageHero } from "../components/common/PageHero";
import { Eyebrow, SectionTitle } from "../components/common/Eyebrow";
import { TopServices, StatsBand, Testimonial } from "../components/common/Sections";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";

const Purpose = () => (
  <section data-testid="about-purpose" className="relative overflow-hidden bg-km-soft py-20 lg:py-24">
    <div className="mx-auto grid max-w-[1300px] items-center gap-14 px-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <Reveal>
          <Eyebrow align="left">OUR PURPOSE</Eyebrow>
          <SectionTitle className="mt-6">Inspiring The Future</SectionTitle>
        </Reveal>
        {[["Vision", VISION], ["Mission", MISSION]].map(([t, text], i) => (
          <Reveal key={t} delay={0.1 + i * 0.15} className="mt-10 flex gap-6" >
            <img src={IMG("Group-98-1.jpg")} alt="" className="h-[60px] w-auto shrink-0" />
            <div>
              <h3 className="font-inter text-2xl font-semibold text-[#111]">{t}</h3>
              <p className="mt-3 font-inter text-[15px] leading-7 text-[#666]" data-testid={`about-${t.toLowerCase()}`}>{text}</p>
            </div>
          </Reveal>
        ))}
      </div>
      <ClipReveal from="left">
        <img src={IMG("Group-96-2.png")} alt="Student" className="w-full max-w-[560px]" />
      </ClipReveal>
    </div>
  </section>
);

const TrustCta = () => (
  <section className="relative overflow-hidden bg-white py-10">
    <Reveal className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 bg-km-red px-10 py-10 text-white sm:flex-row">
      <div className="flex items-center gap-5">
        <img src={IMG("Group-159.png")} alt="" className="h-12 w-12" />
        <h3 className="font-inter text-2xl font-semibold">Most Trusted Visa &amp; Immigration Agency!</h3>
      </div>
      <Link to="/contact-us" data-testid="about-trust-discover" className="bg-white px-7 py-3 font-inter text-sm font-semibold text-km-red transition-transform duration-300 hover:-translate-y-0.5">
        Discover more
      </Link>
    </Reveal>
  </section>
);

const Faq = () => (
  <section data-testid="about-faq" className="bg-white py-20">
    <div className="mx-auto max-w-4xl px-6">
      <Reveal>
        <Eyebrow>COMMON FAQS</Eyebrow>
        <SectionTitle className="mt-6 text-center">Frequently Asked Questions?</SectionTitle>
      </Reveal>
      <Reveal delay={0.15}>
        <Accordion type="single" collapsible defaultValue="faq-0" className="mt-12 space-y-4">
          {FAQS.map((q, i) => (
            <AccordionItem key={q} value={`faq-${i}`} className="border bg-km-soft px-6 data-[state=open]:border-km-red" data-testid={`faq-item-${i}`}>
              <AccordionTrigger className="font-inter text-lg font-medium hover:no-underline data-[state=open]:text-km-red" data-testid={`faq-trigger-${i}`}>
                {q}
              </AccordionTrigger>
              <AccordionContent className="font-inter text-[15px] leading-7 text-[#666]">{FAQ_ANSWER}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </div>
  </section>
);

export default function About() {
  return (
    <div data-testid="about-page">
      <PageHero title="About us" crumbs={["ABOUT US"]} image={IMG("student-red-gown.png")} />
      <section className="bg-white py-20">
        <Reveal>
          <Eyebrow>Get to know</Eyebrow>
          <SectionTitle className="mt-4 text-center uppercase">WHO WE ARE</SectionTitle>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-[1300px] items-center gap-14 px-6 lg:grid-cols-2">
          <ClipReveal className="mx-auto">
            <img src={IMG("Group-233-2.png")} alt="Students studying" className="w-full max-w-[565px]" />
          </ClipReveal>
          <Reveal delay={0.15}>
            <h3 className="font-inter text-2xl font-medium text-km-red">We have the most qualified instructors in your hometown.</h3>
            <p className="mt-5 font-inter text-[15px] leading-7 text-[#666]">{ABOUT_TEXT}</p>
            <Link to="/sevices" data-testid="about-discover-more" className="mt-8 inline-block bg-km-red px-6 py-3 font-inter text-sm font-semibold text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-km-redDark">
              Discover more
            </Link>
          </Reveal>
        </div>
      </section>
      <Purpose />
      <TopServices
        abroadImg="yeah-full-length-view-travel-couple-rejoicing-while-holding-their-passport-tickets-standing-airport-hall-before-their-journey-stock-photo-1.png"
        domesticImg="Group-213.png"
        tab
      />
      <StatsBand />
      <TrustCta />
      <Faq />
      <Testimonial />
    </div>
  );
}
