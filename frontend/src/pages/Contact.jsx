import { Phone, Mail, MapPin, Headphones } from "lucide-react";
import { CONTACT, IMG, OFFICES, OFFICE_HOURS } from "../data/content";
import { Reveal, ClipReveal } from "../components/motion";
import { PageHero } from "../components/common/PageHero";
import { Eyebrow, SectionTitle } from "../components/common/Eyebrow";
import { EnquiryForm } from "../components/common/EnquiryForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";

const ENQ = [
  ["Student Enquiry :", "1800-123-3651", "tel:18001233651"],
  ["Business Enquiry :", "+918681000092", "tel:+918681000092"],
  ["Marketing Enquiry :", "+91 8681000092", "tel:+918681000092"],
];

const OfficeDetails = () => (
  <div className="grid gap-10 md:grid-cols-[1fr_1.2fr]">
    <ClipReveal>
      <img src={IMG("3d-rendering-modern-loft-office-lounge-co-working-space.png")} alt="Office" className="w-full object-cover" />
    </ClipReveal>
    <div>
      <p className="font-inter text-[15px] leading-7 text-[#777]">There Are Many Variations Of Passages The Simply Free Text Available In The Market Majority Dolore Magna.</p>
      <ul className="mt-6 space-y-4 font-inter text-[15px] text-[#444]">
        <li className="flex gap-3"><MapPin className="mt-0.5 h-5 w-5 shrink-0 text-km-red" />H. Office: No. 692, 5th Floor, KAY AAR IVY Building, 6th A Cross Rd, Koramangala 3rd Block, Bengaluru, Karnataka - 560034</li>
        <li className="flex gap-3"><Mail className="mt-0.5 h-5 w-5 shrink-0 text-km-red" /><a href={`mailto:${CONTACT.email}`} className="hover:text-km-red">{CONTACT.email}</a></li>
        <li className="flex gap-3"><Headphones className="mt-0.5 h-5 w-5 shrink-0 text-km-red" />Customer Support : <a href={`mailto:${CONTACT.supportEmail}`} className="hover:text-km-red">{CONTACT.supportEmail}</a></li>
        <li className="flex gap-3"><Phone className="mt-0.5 h-5 w-5 shrink-0 text-km-red" /><a href="tel:+918681000092" className="hover:text-km-red">{CONTACT.phone2}</a></li>
      </ul>
      <div className="mt-6 divide-y border bg-white">
        {OFFICE_HOURS.map(([d, h]) => (
          <div key={d} className="flex justify-between px-5 py-3 font-inter text-[15px]">
            <span className="font-medium text-[#111]">{d}</span>
            <span className="text-[#666]">{h}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default function Contact() {
  return (
    <div data-testid="contact-page">
      <PageHero title="Contact us" crumbs={["Contact us"]} image={IMG("Group-232.jpg")} />
      <section className="bg-white py-20">
        <div className="mx-auto grid max-w-6xl gap-14 px-6 lg:grid-cols-2">
          <Reveal>
            <Eyebrow align="left">Contact With Us</Eyebrow>
            <SectionTitle className="mt-6">Feel Free To Get In<br />Touch With Us</SectionTitle>
            <div className="mt-10 space-y-5">
              {ENQ.map(([l, v, href], i) => (
                <a key={l} href={href} data-testid={`contact-enquiry-${i}`} className="group flex items-center gap-5 border-l-4 border-km-red bg-km-soft px-6 py-5 transition-[transform,box-shadow] duration-300 hover:translate-x-1 hover:shadow-md">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-km-red text-white transition-transform duration-300 group-hover:rotate-12">
                    <Phone className="h-5 w-5" />
                  </span>
                  <span className="font-inter">
                    <span className="block text-sm text-[#777]">{l}</span>
                    <span className="block text-lg font-semibold text-[#111]">{v}</span>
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
      <section data-testid="offices-section" className="bg-km-soft py-20">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <Eyebrow>CHECKOUT OUR LOCATION</Eyebrow>
            <SectionTitle className="mt-6 text-center">Our Consultancy Offices In World</SectionTitle>
          </Reveal>
          <Reveal delay={0.1}>
            <Tabs defaultValue={OFFICES[0]} className="mt-12">
              <TabsList className="mx-auto mb-10 flex h-auto w-fit flex-wrap justify-center gap-2 rounded-none bg-transparent p-0">
                {OFFICES.map((o) => (
                  <TabsTrigger key={o} value={o} data-testid={`office-tab-${o.toLowerCase()}`} className="rounded-none border bg-white px-7 py-3 font-inter text-[15px] transition-colors data-[state=active]:border-km-red data-[state=active]:bg-km-red data-[state=active]:text-white">
                    {o}
                  </TabsTrigger>
                ))}
              </TabsList>
              {OFFICES.map((o) => (
                <TabsContent key={o} value={o} className="km-fade-in">
                  <OfficeDetails />
                </TabsContent>
              ))}
            </Tabs>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
