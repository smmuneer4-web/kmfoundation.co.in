import { MapPin, Mail, Phone } from "lucide-react";
import { CONTACT, FILLER, IMG } from "../../data/content";
import { Eyebrow } from "./Eyebrow";
import { Reveal, ClipReveal } from "../motion";
import { EnquiryForm } from "./EnquiryForm";

const Row = ({ icon: Icon, children }) => (
  <li className="flex gap-3 font-inter text-[15px] leading-6 text-[#555]">
    <Icon className="mt-1 h-4 w-4 shrink-0 text-km-red" fill="currentColor" strokeWidth={1} />
    <span>{children}</span>
  </li>
);

export const ContactSection = ({ source }) => (
  <section data-testid="contact-section" className="bg-km-soft py-20 lg:py-24">
    <div className="mx-auto grid max-w-[1400px] gap-14 px-6 lg:grid-cols-2 lg:px-10">
      <div>
        <Reveal>
          <Eyebrow align="left">CONTACT WITH US</Eyebrow>
          <h2 className="mt-8 font-inter text-3xl font-semibold text-[#231f20] sm:text-4xl lg:text-[44px]">Contact for Abroad Admissions</h2>
          <span className="mt-6 inline-block bg-km-red px-12 py-2 font-inter text-sm font-semibold text-white">Banglore</span>
          <p className="mt-6 max-w-md font-inter text-[15px] leading-7 text-[#777]">{FILLER}</p>
        </Reveal>
        <div className="mt-8 flex flex-col gap-8 sm:flex-row sm:items-start">
          <ClipReveal className="shrink-0">
            <img src={IMG("licensed-image-1.png")} alt="Bengaluru office" className="h-44 w-44 rounded-full object-cover grayscale" />
          </ClipReveal>
          <Reveal delay={0.15}>
            <ul className="space-y-4 pt-4">
              <Row icon={MapPin}>{CONTACT.address}</Row>
              <Row icon={Mail}>
                <a href={`mailto:${CONTACT.email}`} data-testid="contact-email-link" className="hover:text-km-red">{CONTACT.email}</a>
              </Row>
              <Row icon={Phone}>
                <a href="tel:+919747000092" data-testid="contact-phone-1" className="hover:text-km-red">{CONTACT.phone1}</a>
              </Row>
              <Row icon={Phone}>
                <a href="tel:+918681000092" data-testid="contact-phone-2" className="hover:text-km-red">{CONTACT.phone2}</a>
              </Row>
            </ul>
            <p className="mt-5 font-inter text-[15px] text-[#555]"><strong className="text-[#111]">Branches:</strong><br />{CONTACT.branches}</p>
          </Reveal>
        </div>
      </div>
      <Reveal delay={0.1} className="bg-white shadow-[0_20px_60px_rgba(0,0,0,0.06)]">
        <div className="relative bg-km-red px-10 py-8 lg:ml-20">
          <h3 className="font-inter text-xl font-semibold text-white">Request a Appointment</h3>
          <span className="absolute -bottom-3 left-14 h-0 w-0 border-x-[12px] border-t-[12px] border-x-transparent border-t-km-red" />
        </div>
        <div className="px-6 py-10 sm:px-10 lg:pl-24">
          <EnquiryForm source={source} testId="appointment-form" />
        </div>
      </Reveal>
    </div>
  </section>
);
