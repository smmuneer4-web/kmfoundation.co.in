import { Link } from "react-router-dom";
import { COLLEGE_LOGOS, IMG, TESTIMONIAL, STATS_IMAGES, CARD_TEXT } from "../../data/content";
import { Reveal, Stagger, StaggerItem, ClipReveal } from "../motion";
import { Eyebrow, SectionTitle } from "./Eyebrow";

export const Colleges = ({ title = "AFFILIATED COLLEGES" }) => (
  <section data-testid="affiliated-colleges" className="overflow-hidden bg-white py-16">
    <Reveal>
      <h3 className="text-center font-inter text-2xl uppercase text-black">{title}</h3>
    </Reveal>
    <div className="km-logo-track relative mt-12">
      <div className="km-marquee-slow flex w-max items-center gap-24">
        {[...COLLEGE_LOGOS, ...COLLEGE_LOGOS, ...COLLEGE_LOGOS].map((l, i) => (
          <img key={i} src={IMG(l)} alt="Affiliated college" className="h-10 w-auto grayscale-[30%] transition-[filter,transform] duration-300 hover:scale-110 hover:grayscale-0" />
        ))}
      </div>
    </div>
  </section>
);

export const Testimonial = ({ name = "Akbar Ali" }) => (
  <section data-testid="testimonial-section" className="bg-white py-20">
    <Reveal className="relative mx-auto max-w-[840px] overflow-hidden bg-km-soft">
      <div className="grid items-end md:grid-cols-2">
        <div className="relative z-10 px-8 pb-16 pt-10">
          <img src={IMG("mdi_message-text-outline.png")} alt="" className="ml-10 h-8 w-8" />
          <img src={IMG("Frame-4.png")} alt="5 stars" className="ml-10 mt-3 h-4 w-auto" />
          <p className="mt-8 font-inter text-[15px] leading-6 text-[#222]" data-testid="testimonial-quote">{TESTIMONIAL}</p>
          <p className="mt-6 font-inter text-lg font-semibold text-[#111]" data-testid="testimonial-name">{name}</p>
          <div className="mt-6 flex gap-3">
            <img src={IMG("Group-20.png")} alt="" className="h-8 w-8" />
            <img src={IMG("Group-21.png")} alt="" className="h-8 w-8" />
          </div>
        </div>
        <ClipReveal className="relative z-10 flex justify-center">
          <img src={IMG("88b2c6e631d49ba71bf78403b96ec1a0.png")} alt="Happy student" className="h-[360px] w-auto object-contain" />
        </ClipReveal>
      </div>
      <img src={IMG("f3caad266690e10ea87ce402eef9b3f9-1024x147.png")} alt="" className="absolute bottom-0 left-0 w-full opacity-70" />
    </Reveal>
  </section>
);

export const ServiceCard = ({ title, img, to, tab = false, testId }) => (
  <Link to={to} data-testid={testId} className="group block bg-white shadow-[0_10px_40px_rgba(0,0,0,0.05)] transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
    <div className="px-4 pt-4">
      <h3 className="font-inter text-[22px] font-medium text-[#111] transition-colors duration-300 group-hover:text-km-red">{title}</h3>
      <p className="mt-2 max-w-[290px] font-inter text-[13px] leading-5 text-[#777]">{CARD_TEXT}</p>
    </div>
    <div className="relative mt-3 overflow-hidden">
      <img src={IMG(img)} alt={title} className="w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      {tab && <img src={IMG("Group-172.png")} alt="" className="absolute right-0 top-0 h-14 w-auto" />}
    </div>
  </Link>
);

export const TopServices = ({ abroadImg = "Group-2599.png", domesticImg = "Group-25898.png", tab = false }) => (
  <section data-testid="top-services" className="relative overflow-hidden bg-km-soft pb-24">
    <div className="relative bg-white pb-10 pt-16">
      <img src={IMG("about-one-shape-2-1-3.png")} alt="" className="km-float absolute right-0 top-6 hidden w-52 opacity-80 md:block" />
      <Reveal>
        <Eyebrow>OUR TOP SERVICES</Eyebrow>
        <SectionTitle className="mx-auto mt-8 max-w-3xl text-center">We Offers Citizenship &amp; Immigration Services</SectionTitle>
      </Reveal>
    </div>
    <Stagger className="mx-auto mt-16 grid max-w-6xl gap-10 px-6 md:grid-cols-2 md:gap-32" gap={0.18}>
      <StaggerItem><ServiceCard title="Abroad Admissions" img={abroadImg} tab={tab} to="/abroad-admissions" testId="service-card-abroad" /></StaggerItem>
      <StaggerItem><ServiceCard title="Domestic Admissions" img={domesticImg} to="/domestic-admission" testId="service-card-domestic" /></StaggerItem>
    </Stagger>
  </section>
);

export const StatsBand = () => (
  <section data-testid="stats-band" className="relative overflow-hidden bg-km-red py-20">
    <img src={IMG("Group-234-3.png")} alt="" className="absolute inset-0 h-full w-full object-cover" />
    <Stagger className="relative mx-auto grid max-w-6xl grid-cols-1 justify-items-center gap-6 px-6 sm:grid-cols-2 lg:grid-cols-4" gap={0.12}>
      {STATS_IMAGES.map((s) => (
        <StaggerItem key={s}>
          <img src={IMG(s)} alt="KM Foundation statistic" className="w-[259px] transition-transform duration-500 hover:-translate-y-1.5" />
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);

export const ServiceTile = ({ title, img, i }) => (
  <StaggerItem>
    <div data-testid={`service-tile-${i}`} className="group h-full bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
      <div className="px-5 pb-2 pt-5">
        <h3 className="font-inter text-lg font-semibold text-[#111] transition-colors duration-300 group-hover:text-km-red">{title}</h3>
        <p className="mt-2 font-inter text-[13px] leading-5 text-[#777]">{CARD_TEXT}</p>
      </div>
      <div className="relative mt-3 h-48 overflow-hidden">
        <img src={IMG(img)} alt={title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
        <img src={IMG("Group-172.png")} alt="" className="absolute right-0 top-0 h-12 w-auto" />
      </div>
    </div>
  </StaggerItem>
);

export const BlogCard = ({ post, i }) => (
  <StaggerItem>
    <Link to="/blog-page" data-testid={`blog-card-${i}`} className="group relative block overflow-hidden">
      <img src={IMG(post.img)} alt={post.title} className="aspect-[359/449] w-full object-cover transition-transform duration-[900ms] group-hover:scale-105" />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-7 pb-[26%] pt-24 text-white">
        <div className="flex items-center gap-2 font-inter text-[13px]">
          <img src={IMG("Ellipse-11-1.png")} alt="" className="h-6 w-6 rounded-full" />
          By Nikesh Sharma
        </div>
        <h3 className="mt-2 font-inter text-lg font-semibold leading-snug transition-transform duration-500 group-hover:-translate-y-1">{post.title}</h3>
      </div>
    </Link>
  </StaggerItem>
);
