import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Play } from "lucide-react";
import { ABOUT_TEXT, BENEFITS, HOME_POSTS, IMG } from "../data/content";
import { Reveal, Stagger, StaggerItem, ClipReveal, ParallaxBg } from "../components/motion";
import { Eyebrow, SectionTitle } from "../components/common/Eyebrow";
import { TopServices, Testimonial, BlogCard, Colleges } from "../components/common/Sections";
import { ContactSection } from "../components/common/ContactSection";

const SLIDES = ["Group-2088.png", "Group-2155.jpg", "3e4138bff4fd9eedf09a393bde1deaa7-scaled.jpg"];

const Hero = () => {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 5000);
    return () => clearInterval(t);
  }, []);
  return (
    <section data-testid="home-hero" className="relative flex h-[560px] items-center overflow-hidden bg-km-ink sm:h-[640px] lg:h-[720px]">
      <AnimatePresence>
        <motion.img
          key={SLIDES[i]}
          src={IMG(SLIDES[i])}
          alt=""
          initial={{ opacity: 0, scale: 1.12 }}
          animate={{ opacity: 1, scale: 1.02 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.2 }, scale: { duration: 6, ease: "linear" } }}
          className="absolute inset-0 h-full w-full object-cover"
        />
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/30 to-black/10" />
      <div className="relative z-10 mx-auto w-full max-w-[1500px] px-6 sm:px-12 lg:px-[9.5%]">
        <motion.h1
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[860px] font-inter text-4xl font-bold leading-[1.12] text-white sm:text-5xl lg:text-[60px]"
          data-testid="home-hero-title"
        >
          Your career depends on the course that you choose
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.3 }}
          className="mt-6 max-w-[780px] font-inter text-base font-medium leading-7 text-white sm:text-lg"
        >
          We offer complete assistance in finding top-rated universities and career-promising courses for your bright future
        </motion.p>
      </div>
      <motion.img
        src={IMG("planeimg-home.png")}
        alt=""
        initial={{ opacity: 0, x: -60, y: 30 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 1.6, delay: 0.6 }}
        className="km-float pointer-events-none absolute right-[25%] top-[28%] hidden w-36 lg:block"
      />
      <div className="absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {SLIDES.map((s, idx) => (
          <button
            key={s}
            onClick={() => setI(idx)}
            aria-label={`Slide ${idx + 1}`}
            data-testid={`hero-dot-${idx}`}
            className={`h-1.5 rounded-full transition-[width,background-color] duration-500 ${i === idx ? "w-10 bg-km-red" : "w-4 bg-white/60"}`}
          />
        ))}
      </div>
    </section>
  );
};

const WhoWeAre = () => (
  <section data-testid="who-we-are" className="relative overflow-hidden bg-white py-20 lg:py-28">
    <img src={IMG("image-211.png")} alt="" className="absolute left-0 top-0 h-full opacity-60" />
    <div className="relative mx-auto grid max-w-[1400px] items-center gap-14 px-6 lg:grid-cols-[1fr_1.1fr] lg:px-10">
      <ClipReveal className="mx-auto">
        <img src={IMG("Group-233-3.png")} alt="Students studying" className="w-full max-w-[565px]" />
      </ClipReveal>
      <div>
        <Reveal>
          <Eyebrow align="left">GET TO KNOW</Eyebrow>
          <SectionTitle className="mt-6 uppercase">WHO WE ARE</SectionTitle>
        </Reveal>
        <Reveal delay={0.15}>
          <h3 className="mt-8 font-inter text-xl font-medium text-km-red sm:text-2xl">We have the most qualified instructors in your hometown.</h3>
          <p className="mt-5 font-inter text-[15px] leading-7 text-[#666]">{ABOUT_TEXT}</p>
          <Link
            to="/about-us"
            data-testid="home-discover-more"
            className="mt-8 inline-block bg-km-red px-6 py-3 font-inter text-sm font-semibold text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 hover:bg-km-redDark"
          >
            Discover More
          </Link>
        </Reveal>
      </div>
    </div>
  </section>
);

const Benefits = () => (
  <section data-testid="benefits-section" className="relative">
    <img src={IMG("services-two-shape-1-3.png")} alt="" className="block w-full bg-km-soft" />
    <div className="relative min-h-[640px] overflow-hidden">
      <ParallaxBg src={IMG("Group-301.png")} strength={100} />
      <div className="absolute inset-0 bg-black/30" />
      <div className="relative mx-auto flex min-h-[640px] max-w-[1500px] flex-col justify-between gap-10 px-6 py-16 lg:flex-row lg:items-end lg:px-12">
        <Reveal x={-50} y={0} className="w-full max-w-[580px] border-[3px] border-white bg-white p-3 shadow-2xl">
          <div className="border-2 border-[#777] p-8 sm:p-10">
            <Eyebrow align="left">OUR BENEFITS LIST</Eyebrow>
            <h3 className="mt-6 font-inter text-2xl font-semibold text-[#111]">Most Trusted Visa &amp; Immigration</h3>
            <Stagger className="mt-6 space-y-3" gap={0.1}>
              {BENEFITS.map((b) => (
                <StaggerItem key={b} className="flex items-center gap-3 bg-gradient-to-r from-[#f1f1f1] to-transparent px-4 py-2.5 font-inter text-[17px] text-[#555]">
                  <Check className="h-5 w-5 text-km-red" /> {b}
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </Reveal>
        <Reveal delay={0.2} className="flex flex-col items-end text-right text-white">
          <div data-testid="explore-globe-play" className="km-pulse relative flex h-24 w-24 items-center justify-center rounded-full border-[10px] border-white/30 bg-km-red">
            <Play className="ml-1 h-8 w-8" fill="currentColor" />
          </div>
          <p className="mt-8 font-inter text-3xl font-medium">Exploring Around The<br />Globe</p>
        </Reveal>
      </div>
    </div>
  </section>
);

const Gallery = () => (
  <section data-testid="home-gallery" className="relative overflow-hidden bg-km-red py-14">
    <img src={IMG("Group-247.png")} alt="" className="absolute inset-0 h-full w-full object-cover" />
    <Stagger className="relative mx-auto grid max-w-6xl grid-cols-2 gap-5 px-6 lg:grid-cols-4" gap={0.12}>
      {["Group-246-1.png", "Group-247-1.png", "Group-248-1.png", "Group-249-1.png"].map((g) => (
        <StaggerItem key={g} className="overflow-hidden shadow-xl">
          <img src={IMG(g)} alt="KM Foundation students" className="w-full transition-transform duration-700 hover:scale-110" />
        </StaggerItem>
      ))}
    </Stagger>
  </section>
);

const News = () => (
  <section data-testid="home-news" className="relative overflow-hidden bg-white py-20">
    <img src={IMG("about-one-shape-2-3-3.png")} alt="" className="km-float absolute left-0 top-10 hidden w-44 md:block" />
    <Reveal>
      <Eyebrow>NEWS AND BLOGS</Eyebrow>
      <SectionTitle className="mt-8 text-center">Latest News &amp; Articles From the Blog</SectionTitle>
    </Reveal>
    <Stagger className="mx-auto mt-12 grid max-w-[1290px] gap-4 px-6 md:grid-cols-3" gap={0.15}>
      {HOME_POSTS.map((p, i) => (
        <BlogCard key={i} post={p} i={i} />
      ))}
    </Stagger>
  </section>
);

export default function Home() {
  return (
    <div data-testid="home-page">
      <Hero />
      <WhoWeAre />
      <TopServices />
      <Benefits />
      <Gallery />
      <Testimonial />
      <News />
      <ContactSection source="home-appointment" />
      <Colleges />
    </div>
  );
}
