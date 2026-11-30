import { motion } from "framer-motion";

export const Eyebrow = ({ children, light = false, align = "center", className = "" }) => (
  <div className={`flex flex-col ${align === "center" ? "items-center" : "items-start"} ${className}`}>
    <span className={`font-inter text-[15px] font-medium uppercase tracking-wide ${light ? "text-white/80" : "text-[#6b6b6b]"}`}>
      {children}
    </span>
    <motion.span
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay: 0.2 }}
      className={`mt-1 block h-[3px] w-16 origin-left bg-km-red ${align === "center" ? "origin-center" : ""}`}
    />
  </div>
);

export const SectionTitle = ({ children, className = "", light = false }) => (
  <h2 className={`font-inter text-3xl font-semibold leading-tight sm:text-4xl lg:text-[44px] ${light ? "text-white" : "text-[#111]"} ${className}`}>
    {children}
  </h2>
);
