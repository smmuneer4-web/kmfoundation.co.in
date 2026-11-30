import { Link } from "react-router-dom";
import { Mail, MapPin, Clock } from "lucide-react";
import { CONTACT, IMG } from "../../data/content";
import { Reveal } from "../motion";

const Col = ({ title, links }) => (
  <div>
    <h4 className="mb-5 font-inter text-lg font-semibold text-white">{title}</h4>
    <ul className="space-y-3">
      {links.map(([label, to]) => (
        <li key={label}>
          <Link
            to={to}
            data-testid={`footer-link-${label.toLowerCase().replace(/\s+/g, "-")}`}
            className="group inline-flex items-center gap-2 font-inter text-[15px] text-white/70 transition-colors duration-300 hover:text-white"
          >
            <span className="h-[2px] w-0 bg-km-red transition-all duration-300 group-hover:w-3" />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  </div>
);

export const Footer = () => (
  <footer data-testid="site-footer" className="bg-km-dark text-white">
    <div className="mx-auto max-w-6xl px-6 pt-16">
      <Reveal className="flex items-center gap-5">
        <img src={IMG("Group-56.png")} alt="" className="h-8 w-8" />
        <div className="font-inter text-sm">
          <p>Have Question?</p>
          <a href={`tel:${CONTACT.tollFree}`} data-testid="footer-tollfree" className="transition-colors hover:text-km-red">
            Free {CONTACT.tollFree}
          </a>
        </div>
      </Reveal>
      <div className="my-10 h-px w-full bg-white/40" />
      <div className="grid gap-12 pb-14 md:grid-cols-[1.3fr_1fr_1fr_1.4fr]">
        <Reveal>
          <img src={IMG("km-logos-300x70.png")} alt="KM Foundation" className="mb-6 h-14 w-auto" />
          <p className="font-inter text-[15px] leading-7 text-white/70">
            KM Foundation was formed in the year of 2010 and has evolved to become one of the most trusted organizations in India.
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <Col title="Explore" links={[["Home", "/"], ["About us", "/about-us"], ["Services", "/sevices"], ["Careers", "/careers"], ["Contact Us", "/contact-us"]]} />
        </Reveal>
        <Reveal delay={0.2}>
          <Col title="Services" links={[["Abroad Admissions", "/abroad-admissions"], ["Domestic Admissions", "/domestic-admission"]]} />
        </Reveal>
        <Reveal delay={0.3}>
          <h4 className="mb-5 font-inter text-lg font-semibold">Contact us</h4>
          <ul className="space-y-4 font-inter text-[15px] text-white/70">
            <li className="flex gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-km-red" />
              <a href={`mailto:${CONTACT.email}`} data-testid="footer-email" className="hover:text-white">{CONTACT.email}</a>
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-km-red" />
              <span>H. Office: No. : 692, 5th Floor, KAY AAR IVY Building, 6th A Cross Rd, Koramangala 3rd Block, Bengaluru, Karnataka – 560034</span>
            </li>
            <li className="flex gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-km-red" />
              <span>{CONTACT.hours}</span>
            </li>
          </ul>
        </Reveal>
      </div>
    </div>
    <div className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 font-inter text-sm text-white/60 sm:flex-row">
        <p>Copyright © 2025 KM Foundation. All Rights Reserved.</p>
        <div className="flex gap-6">
          <Link to="/privacy" data-testid="footer-privacy" className="hover:text-white">Privacy Policy</Link>
          <Link to="/terms-of-use" data-testid="footer-terms" className="hover:text-white">Terms & Condition</Link>
        </div>
      </div>
    </div>
  </footer>
);
