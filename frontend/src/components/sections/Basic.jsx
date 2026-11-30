import { Link } from "react-router-dom";
import { Check, CheckCircle2, Play } from "lucide-react";
import { Reveal, Stagger, StaggerItem, ClipReveal, ParallaxBg } from "../motion";
import { Eyebrow, SectionTitle } from "../common/Eyebrow";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../ui/accordion";
import { PageHero } from "../common/PageHero";
import { VideoStage, VideoList } from "./Videos";

export const SmartLink = ({ to, children, ...rest }) => {
  if (!to) return <div {...rest}>{children}</div>;
  if (/^(https?:|mailto:|tel:)/.test(to)) return <a href={to} target={to.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" {...rest}>{children}</a>;
  return <Link to={to} {...rest}>{children}</Link>;
};

const Head = ({ eyebrow, title, align = "center", className = "" }) =>
  eyebrow || title ? (
    <Reveal className={className}>
      {eyebrow && <Eyebrow align={align}>{eyebrow}</Eyebrow>}
      {title && <SectionTitle className={`mt-6 whitespace-pre-line ${align === "center" ? "mx-auto max-w-3xl text-center" : ""}`}>{title}</SectionTitle>}
    </Reveal>
  ) : null;

const RedBtn = ({ text, to, testId }) =>
  text ? (
    <SmartLink to={to} data-testid={testId} className="mt-8 inline-block bg-km-red px-6 py-3 font-inter text-sm font-semibold text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-km-redDark">
      {text}
    </SmartLink>
  ) : null;

export const PageHeroS = ({ data }) => <PageHero title={data.title} crumbs={data.crumb ? [data.crumb] : []} image={data.image} />;

export const AboutS = ({ data, sid }) => (
  <section data-testid={`section-about-${sid}`} className="relative overflow-hidden bg-white py-20 lg:py-24">
    <div className={`relative mx-auto grid max-w-[1300px] items-center gap-14 px-6 ${data.image ? "lg:grid-cols-2" : ""}`}>
      {data.image && (
        <ClipReveal className={`mx-auto w-full max-w-[565px] ${data.imageRight ? "lg:order-2" : ""}`}>
          <img src={data.image} alt={data.title} className="w-full" />
        </ClipReveal>
      )}
      <div>
        <Head eyebrow={data.eyebrow} title={data.title} align="left" />
        <Reveal delay={0.15}>
          {data.subtitle && <h3 className="mt-8 font-inter text-xl font-medium text-km-red sm:text-2xl">{data.subtitle}</h3>}
          {data.text && <p className="mt-5 whitespace-pre-line font-inter text-[15px] leading-7 text-[#666]">{data.text}</p>}
          <RedBtn text={data.buttonText} to={data.buttonLink} testId={`about-btn-${sid}`} />
        </Reveal>
      </div>
    </div>
  </section>
);

export const RichTextS = ({ data }) => (
  <section className="bg-white py-20">
    <div className="mx-auto max-w-4xl px-6">
      <Head eyebrow={data.eyebrow} title={data.title} />
      {data.text && <Reveal delay={0.1}><p className="mt-8 whitespace-pre-line text-center font-inter text-[15px] leading-7 text-[#666]">{data.text}</p></Reveal>}
    </div>
  </section>
);

export const ServicesS = ({ data, sid }) => (
  <section data-testid={`section-services-${sid}`} className="relative overflow-hidden bg-km-soft pb-24">
    {(data.eyebrow || data.title) && (
      <div className="relative bg-white pb-10 pt-16">
        <img src="/km/about-one-shape-2-1-3.png" alt="" className="km-float absolute right-0 top-6 hidden w-52 opacity-80 md:block" />
        <Head eyebrow={data.eyebrow} title={data.title} />
      </div>
    )}
    <Stagger className="mx-auto grid max-w-6xl gap-10 px-6 pt-16 md:grid-cols-2 md:gap-32" gap={0.18}>
      {(data.cards || []).map((c, i) => (
        <StaggerItem key={i}>
          <SmartLink to={c.link} data-testid={`service-card-${sid}-${i}`} className="group block bg-white shadow-[0_10px_40px_rgba(0,0,0,0.05)] transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
            <div className="px-4 pt-4">
              <h3 className="font-inter text-[22px] font-medium text-[#111] transition-colors duration-300 group-hover:text-km-red">{c.title}</h3>
              <p className="mt-2 max-w-[290px] font-inter text-[13px] leading-5 text-[#777]">{c.text}</p>
            </div>
            <div className="relative mt-3 overflow-hidden">
              {c.image && <img src={c.image} alt={c.title} className="w-full object-cover transition-transform duration-700 group-hover:scale-105" />}
              {c.tab && <img src="/km/Group-172.png" alt="" className="absolute right-0 top-0 h-14 w-auto" />}
            </div>
          </SmartLink>
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);

export const TilesS = ({ data, sid }) => (
  <section className="bg-km-soft py-20">
    <Head eyebrow={data.eyebrow} title={data.title} className="mb-12" />
    <Stagger className="mx-auto grid max-w-[1250px] gap-8 px-6 sm:grid-cols-2 lg:grid-cols-3" gap={0.07}>
      {(data.cards || []).map((c, i) => (
        <StaggerItem key={i}>
          <div data-testid={`service-tile-${sid}-${i}`} className="group h-full bg-white shadow-[0_10px_40px_rgba(0,0,0,0.06)] transition-[transform,box-shadow] duration-500 hover:-translate-y-2 hover:shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
            <div className="px-5 pb-2 pt-5">
              <h3 className="font-inter text-lg font-semibold text-[#111] transition-colors duration-300 group-hover:text-km-red">{c.title}</h3>
              <p className="mt-2 font-inter text-[13px] leading-5 text-[#777]">{c.text}</p>
            </div>
            <div className="relative mt-3 h-48 overflow-hidden">
              {c.image && <img src={c.image} alt={c.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />}
              <img src="/km/Group-172.png" alt="" className="absolute right-0 top-0 h-12 w-auto" />
            </div>
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);

export const BenefitsS = ({ data }) => (
  <section data-testid="benefits-section" className="relative">
    <img src="/km/services-two-shape-1-3.png" alt="" className="block w-full bg-km-soft" />
    <div className="relative min-h-[640px] overflow-hidden">
      {data.image && <ParallaxBg src={data.image} strength={100} />}
      <div className="absolute inset-0 bg-black/30" />
      <div className="relative mx-auto flex min-h-[640px] max-w-[1500px] flex-col justify-between gap-10 px-6 py-16 lg:flex-row lg:items-end lg:px-12">
        <Reveal x={-50} y={0} className="w-full max-w-[580px] border-[3px] border-white bg-white p-3 shadow-2xl">
          <div className="border-2 border-[#777] p-8 sm:p-10">
            {data.eyebrow && <Eyebrow align="left">{data.eyebrow}</Eyebrow>}
            <h3 className="mt-6 font-inter text-2xl font-semibold text-[#111]">{data.title}</h3>
            <Stagger className="mt-6 space-y-3" gap={0.1}>
              {(data.items || []).map((b, i) => (
                <StaggerItem key={i} className="flex items-center gap-3 bg-gradient-to-r from-[#f1f1f1] to-transparent px-4 py-2.5 font-inter text-[17px] text-[#555]">
                  <Check className="h-5 w-5 text-km-red" /> {b}
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Reveal>
        {data.showVideo ? (
          <Reveal delay={0.2} className="flex w-full flex-col items-stretch text-white lg:w-auto lg:items-end">
            <VideoStage fallbackText={data.sideText} />
            {data.sideText && <p className="mt-6 font-inter text-2xl font-medium sm:text-3xl lg:text-right">{data.sideText}</p>}
          </Reveal>
        ) : (
          data.sideText && (
            <Reveal delay={0.2} className="flex flex-col items-end text-right text-white">
              <div className="km-pulse relative flex h-16 w-16 items-center justify-center rounded-full border-[6px] border-white/30 bg-km-red sm:h-24 sm:w-24 sm:border-[10px]">
                <Play className="ml-1 h-6 w-6 sm:h-8 sm:w-8" fill="currentColor" />
              </div>
              <p className="mt-8 max-w-xs font-inter text-3xl font-medium">{data.sideText}</p>
            </Reveal>
          )
        )}
      </div>
    </div>
  </section>
);

export const GalleryS = ({ data }) => (
  <section data-testid="home-gallery" className="relative overflow-hidden bg-km-red py-14">
    {data.background && <img src={data.background} alt="" className="absolute inset-0 h-full w-full object-cover" />}
    {data.useYoutube ? (
      <VideoList title={data.title} />
    ) : (
      <Stagger className="relative mx-auto grid max-w-6xl grid-cols-2 gap-5 px-6 lg:grid-cols-4" gap={0.12}>
        {(data.images || []).map((g, i) => (
          <StaggerItem key={i} className="overflow-hidden shadow-xl">
            <img src={g} alt="KM Foundation students" className="w-full transition-transform duration-700 hover:scale-110" />
          </StaggerItem>
        ))}
      </Stagger>
    )}
  </section>
);

export const TestimonialS = ({ data }) => (
  <section data-testid="testimonial-section" className="bg-white py-20">
    <Reveal className="relative mx-auto max-w-[840px] overflow-hidden bg-km-soft">
      <div className="grid items-end md:grid-cols-2">
        <div className="relative z-10 px-8 pb-16 pt-10">
          <img src="/km/mdi_message-text-outline.png" alt="" className="ml-10 h-8 w-8" />
          <img src="/km/Frame-4.png" alt="5 stars" className="ml-10 mt-3 h-4 w-auto" />
          <p className="mt-8 font-inter text-[15px] leading-6 text-[#222]" data-testid="testimonial-quote">{data.quote}</p>
          <p className="mt-6 font-inter text-lg font-semibold text-[#111]" data-testid="testimonial-name">{data.name}</p>
          <div className="mt-6 flex gap-3">
            <img src="/km/Group-20.png" alt="" className="h-8 w-8" />
            <img src="/km/Group-21.png" alt="" className="h-8 w-8" />
          </div>
        </div>
        {data.image && (
          <ClipReveal className="relative z-10 flex justify-center">
            <img src={data.image} alt={data.name} className="mx-auto h-[360px] w-auto object-contain" />
          </ClipReveal>
        )}
      </div>
      <img src="/km/f3caad266690e10ea87ce402eef9b3f9-1024x147.png" alt="" className="absolute bottom-0 left-0 w-full opacity-70" />
    </Reveal>
  </section>
);

export const BlogGridS = ({ data, sid }) => (
  <section data-testid={`section-blog-${sid}`} className="relative overflow-hidden bg-white py-20">
    {data.title && <img src="/km/about-one-shape-2-3-3.png" alt="" className="km-float absolute left-0 top-10 hidden w-44 md:block" />}
    <Head eyebrow={data.eyebrow} title={data.title} className="mb-12" />
    <Stagger className="mx-auto grid max-w-[1290px] gap-5 px-6 sm:grid-cols-2 lg:grid-cols-3" gap={0.1}>
      {(data.posts || []).map((p, i) => (
        <StaggerItem key={i}>
          <SmartLink to={p.link} data-testid={`blog-card-${sid}-${i}`} className="group relative block overflow-hidden">
            <img src={p.image} alt={p.title} className="aspect-[359/449] w-full object-cover transition-transform duration-[900ms] group-hover:scale-105" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-7 pb-[26%] pt-24 text-white">
              {p.author && (
                <div className="flex items-center gap-2 font-inter text-[13px]">
                  <img src="/km/Ellipse-11-1.png" alt="" className="h-6 w-6 rounded-full" />By {p.author}
                </div>
              )}
              <h3 className="mt-2 font-inter text-lg font-semibold leading-snug transition-transform duration-500 group-hover:-translate-y-1">{p.title}</h3>
            </div>
          </SmartLink>
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);

export const LogosS = ({ data }) => {
  const logos = data.logos || [];
  return (
    <section data-testid="affiliated-colleges" className="overflow-hidden bg-white py-16">
      {data.title && <Reveal><h3 className="text-center font-inter text-2xl uppercase text-black">{data.title}</h3></Reveal>}
      <div className="km-logo-track relative mt-12">
        <div className="km-marquee-slow flex w-max items-center gap-24">
          {[...logos, ...logos, ...logos].map((l, i) => (
            <img key={i} src={l} alt="Affiliated college" className="h-10 w-auto grayscale-[30%] transition-[filter,transform] duration-300 hover:scale-110 hover:grayscale-0" />
          ))}
        </div>
      </div>
    </section>
  );
};

export const PurposeS = ({ data }) => (
  <section data-testid="about-purpose" className="relative overflow-hidden bg-km-soft py-20 lg:py-24">
    <div className="mx-auto grid max-w-[1300px] items-center gap-14 px-6 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <Head eyebrow={data.eyebrow} title={data.title} align="left" />
        {(data.items || []).map((it, i) => (
          <Reveal key={i} delay={0.1 + i * 0.15} className="mt-10 flex gap-6">
            {data.icon && <img src={data.icon} alt="" className="h-[60px] w-auto shrink-0" />}
            <div>
              <h3 className="font-inter text-2xl font-semibold text-[#111]">{it.title}</h3>
              <p className="mt-3 font-inter text-[15px] leading-7 text-[#666]">{it.text}</p>
            </div>
          </Reveal>
        ))}
      </div>
      {data.image && <ClipReveal from="left" className="w-full"><img src={data.image} alt="" className="w-full max-w-[560px]" /></ClipReveal>}
    </div>
  </section>
);

export const StatsS = ({ data }) => (
  <section data-testid="stats-band" className="relative overflow-hidden bg-km-red py-20">
    {data.background && <img src={data.background} alt="" className="absolute inset-0 h-full w-full object-cover" />}
    <Stagger className="relative mx-auto grid max-w-6xl grid-cols-1 justify-items-center gap-6 px-6 sm:grid-cols-2 lg:grid-cols-4" gap={0.12}>
      {(data.images || []).map((s, i) => (
        <StaggerItem key={i}><img src={s} alt="KM Foundation statistic" className="w-[259px] transition-transform duration-500 hover:-translate-y-1.5" /></StaggerItem>
      ))}
    </Stagger>
  </section>
);

export const CtaS = ({ data, sid }) => (
  <section className="bg-white py-10">
    <Reveal className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 bg-km-red px-10 py-10 text-white sm:flex-row">
      <div className="flex items-center gap-5">
        {data.icon && <img src={data.icon} alt="" className="h-12 w-12" />}
        <h3 className="font-inter text-2xl font-semibold">{data.title}</h3>
      </div>
      {data.buttonText && (
        <SmartLink to={data.buttonLink} data-testid={`cta-btn-${sid}`} className="bg-white px-7 py-3 font-inter text-sm font-semibold text-km-red transition-transform duration-300 hover:-translate-y-0.5">{data.buttonText}</SmartLink>
      )}
    </Reveal>
  </section>
);

export const FaqS = ({ data }) => (
  <section data-testid="about-faq" className="bg-white py-20">
    <div className="mx-auto max-w-4xl px-6">
      <Head eyebrow={data.eyebrow} title={data.title} />
      <Reveal delay={0.15}>
        <Accordion type="single" collapsible defaultValue="faq-0" className="mt-12 space-y-4">
          {(data.items || []).map((it, i) => (
            <AccordionItem key={i} value={`faq-${i}`} className="border bg-km-soft px-6 data-[state=open]:border-km-red" data-testid={`faq-item-${i}`}>
              <AccordionTrigger className="font-inter text-lg font-medium hover:no-underline data-[state=open]:text-km-red" data-testid={`faq-trigger-${i}`}>{it.q}</AccordionTrigger>
              <AccordionContent className="font-inter text-[15px] leading-7 text-[#666]">{it.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Reveal>
    </div>
  </section>
);

export const ImageStripS = ({ data }) => (
  <section className="bg-white py-16">
    {data.title && <Reveal><h3 className="text-center font-inter text-2xl uppercase">{data.title}</h3></Reveal>}
    {data.image && <ClipReveal from="left" className="mx-auto mt-10 max-w-5xl px-6"><img src={data.image} alt={data.title} className="w-full" /></ClipReveal>}
  </section>
);

export const ChecklistS = ({ data }) => (
  <section data-testid="post-arrival" className="bg-km-soft py-20">
    <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 lg:grid-cols-[1fr_1.5fr]">
      <div>
        <Head eyebrow={data.eyebrow} title={data.title} align="left" />
        {data.image && <ClipReveal className="mt-10 w-fit"><img src={data.image} alt="" className="h-40 w-auto" /></ClipReveal>}
      </div>
      <Stagger className="grid gap-4 sm:grid-cols-2" gap={0.08}>
        {(data.items || []).map((s, i) => (
          <StaggerItem key={i}>
            <div data-testid={`post-arrival-${i}`} className="group flex items-center gap-4 bg-white px-6 py-5 shadow-sm transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg">
              <CheckCircle2 className="h-6 w-6 shrink-0 text-km-red transition-transform duration-300 group-hover:scale-110" />
              <span className="font-inter text-[16px] font-medium text-[#222]">{s}</span>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </div>
  </section>
);

export const ShowcaseS = ({ data }) => (
  <section data-testid="countries-section" className="relative overflow-hidden bg-white py-20">
    <Head eyebrow={data.eyebrow} title={data.title} />
    {data.image && (
      <Reveal delay={0.15} className="mx-auto mt-10 flex max-w-3xl justify-center px-6">
        <img src={data.image} alt={data.title} className="km-spin-in w-full max-w-[640px]" />
      </Reveal>
    )}
  </section>
);
