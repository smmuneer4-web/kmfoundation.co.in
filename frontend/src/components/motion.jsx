import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef } from "react";

const EASE = [0.22, 1, 0.36, 1];

export const Reveal = ({ children, delay = 0, y = 40, x = 0, className = "", as = "div" }) => {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y, x, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, x: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </Comp>
  );
};

export const Stagger = ({ children, className = "", gap = 0.1 }) => (
  <motion.div
    className={className}
    initial="hidden"
    whileInView="show"
    viewport={{ once: true, amount: 0.15 }}
    variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = "", ...rest }) => (
  <motion.div
    className={className}
    variants={{
      hidden: { opacity: 0, y: 36, scale: 0.97 },
      show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } },
    }}
    {...rest}
  >
    {children}
  </motion.div>
);

export const ClipReveal = ({ children, className = "", delay = 0, from = "bottom" }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.2 });
  const start = from === "left" ? "inset(0% 100% 0% 0%)" : "inset(100% 0% 0% 0%)";
  return (
    <div ref={ref} className={className}>
      <div
        style={{
          clipPath: inView ? "inset(0% 0% 0% 0%)" : start,
          transition: `clip-path 1.1s cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export const ParallaxBg = ({ src, className = "", strength = 80 }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [0, strength]);
  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden ${className}`}>
      <motion.img
        src={src}
        alt=""
        style={{ y }}
        initial={{ scale: 1.12 }}
        animate={{ scale: 1.04 }}
        transition={{ duration: 2.4, ease: EASE }}
        className="absolute inset-0 h-[115%] w-full object-cover"
      />
    </div>
  );
};
