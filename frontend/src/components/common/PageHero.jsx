import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ParallaxBg } from "../motion";
import { IMG } from "../../data/content";

export const PageHero = ({ title, crumbs, image, testId }) => (
  <section data-testid={testId || "page-hero"} className="relative flex h-[340px] items-center justify-center overflow-hidden bg-km-ink sm:h-[460px] lg:h-[552px]">
    <ParallaxBg src={image} strength={120} />
    <div className="absolute inset-0 bg-black/45" />
    <div className="relative z-10 px-6 text-center text-white">
      <motion.img
        src={IMG("image-2.png")}
        alt=""
        initial={{ opacity: 0, x: -40, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 1.2, delay: 0.4 }}
        className="pointer-events-none absolute -top-14 left-1/2 w-40 -translate-x-[10%]"
      />
      <motion.h1
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="font-roboto text-4xl font-bold sm:text-5xl"
        data-testid="page-hero-title"
      >
        {title}
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.35 }}
        className="mt-4 font-roboto text-[13px] font-medium uppercase tracking-wide"
        data-testid="page-hero-breadcrumb"
      >
        <Link to="/" className="transition-colors hover:text-km-red">HOME</Link>
        {crumbs.map((c) => (
          <span key={c}> / {c}</span>
        ))}
      </motion.p>
    </div>
  </section>
);
