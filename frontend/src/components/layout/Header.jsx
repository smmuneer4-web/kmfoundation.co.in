import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { NAV } from "../../data/content";
import { useContent } from "../../context/ContentContext";

const mkLinkCls = (light) => ({ isActive }) =>
  `relative py-2 font-roboto text-[16px] font-medium transition-colors duration-300 hover:text-km-red ${isActive ? "text-km-red" : light ? "text-white drop-shadow" : "text-black"}`;

const DesktopItem = ({ item, light }) => {
  const linkCls = mkLinkCls(light);
  const [open, setOpen] = useState(false);
  if (!item.children)
    return (
      <NavLink to={item.to} end className={linkCls} data-testid={`nav-${item.to.replace("/", "") || "home"}`}>
        {item.label}
      </NavLink>
    );
  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <NavLink to={item.to} className={(s) => `${linkCls(s)} inline-flex items-center gap-1`} data-testid="nav-sevices">
        {item.label} <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </NavLink>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2 }}
            className="absolute left-0 top-full z-50 w-56 border-t-2 border-km-red bg-white py-2 shadow-xl"
            data-testid="nav-services-dropdown"
          >
            {item.children.map((c) => (
              <Link
                key={c.to}
                to={c.to}
                data-testid={`nav-${c.to.replace("/", "")}`}
                className="block px-5 py-2.5 font-roboto text-[15px] text-black transition-colors duration-200 hover:bg-km-soft hover:text-km-red"
              >
                {c.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const MobileMenu = ({ onClose }) => (
  <motion.div
    initial={{ height: 0 }}
    animate={{ height: "auto" }}
    exit={{ height: 0 }}
    className="overflow-hidden border-t bg-white lg:hidden"
    data-testid="mobile-menu"
  >
    <div className="flex flex-col px-6 py-4">
      {NAV.flatMap((n) => [n, ...(n.children || []).map((c) => ({ ...c, child: true }))]).map((n) => (
        <NavLink
          key={n.to + n.label}
          to={n.to}
          end
          onClick={onClose}
          data-testid={`mobile-nav-${n.to.replace("/", "") || "home"}`}
          className={({ isActive }) => `py-2.5 font-roboto text-base ${n.child ? "pl-5 text-[15px]" : "font-medium"} ${isActive ? "text-km-red" : "text-black"}`}
        >
          {n.label}
        </NavLink>
      ))}
    </div>
  </motion.div>
);

export const Header = ({ overlay = false }) => {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();
  const { settings } = useContent();
  useEffect(() => {
    setOpen(false);
  }, [pathname]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const clear = overlay && !scrolled && !open;
  const pos = overlay
    ? scrolled
      ? "fixed inset-x-0 top-0 km-slide-down bg-white/95 shadow-[0_6px_24px_rgba(0,0,0,0.08)] backdrop-blur-md"
      : `absolute inset-x-0 top-[46px] ${open ? "bg-white" : "bg-gradient-to-b from-black/35 to-transparent"}`
    : `sticky top-0 bg-[#FAFAF8] ${scrolled ? "shadow-[0_6px_24px_rgba(0,0,0,0.08)]" : ""}`;
  return (
    <header data-testid="site-header" data-transparent={clear} className={`z-40 transition-[background-color,box-shadow] duration-300 ${pos}`}>
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-5 sm:px-10 lg:px-14">
        <Link to="/" data-testid="header-logo" className="py-2">
          <img
            src={clear ? settings.footerLogo || settings.logo : settings.logo}
            alt="KM Foundation Educational Services LLP"
            className={`w-auto transition-all duration-300 ${scrolled ? "h-10 sm:h-11" : "h-10 sm:h-12"}`}
          />
        </Link>
        <nav className="hidden items-center gap-7 lg:flex" data-testid="desktop-nav">
          {NAV.map((n) => (
            <DesktopItem key={n.to} item={n} light={clear} />
          ))}
        </nav>
        <button
          className={`p-2 lg:hidden ${clear ? "text-white" : "text-black"}`}
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          data-testid="mobile-menu-toggle"
        >
          {open ? <X className="h-7 w-7" /> : <Menu className="h-7 w-7" />}
        </button>
      </div>
      <AnimatePresence>{open && <MobileMenu onClose={() => setOpen(false)} />}</AnimatePresence>
    </header>
  );
};
