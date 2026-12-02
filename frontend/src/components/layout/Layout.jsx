import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { TopBar } from "./TopBar";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { useContent } from "../../context/ContentContext";
import { PAGE_LIST } from "../../cms/schemas";
import { SeoHead } from "../seo/SeoHead";

export const WhatsAppIcon = ({ className = "h-6 w-6" }) => (
  <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
    <path d="M16.04 3C9.4 3 4 8.38 4 15c0 2.34.68 4.6 1.95 6.55L4 29l7.66-1.9A12.03 12.03 0 0 0 16.04 27C22.68 27 28 21.62 28 15S22.68 3 16.04 3Zm0 21.8c-1.86 0-3.68-.5-5.27-1.45l-.38-.22-4.55 1.13 1.2-4.4-.25-.4A9.7 9.7 0 0 1 6.3 15c0-5.36 4.37-9.73 9.74-9.73 5.36 0 9.66 4.37 9.66 9.73 0 5.37-4.3 9.8-9.66 9.8Zm5.33-7.3c-.29-.15-1.73-.85-2-.95-.27-.1-.46-.15-.66.15-.19.29-.76.95-.93 1.14-.17.2-.34.22-.63.08-.29-.15-1.23-.45-2.34-1.44-.86-.77-1.45-1.72-1.62-2.01-.17-.29-.02-.45.13-.6.13-.13.29-.34.44-.51.15-.17.2-.29.29-.49.1-.2.05-.37-.02-.51-.07-.15-.66-1.58-.9-2.17-.24-.57-.48-.49-.66-.5h-.56c-.2 0-.51.07-.78.37-.27.29-1.02 1-1.02 2.43 0 1.43 1.05 2.82 1.2 3.01.15.2 2.06 3.14 4.98 4.4.7.3 1.24.48 1.67.61.7.22 1.33.19 1.83.12.56-.08 1.73-.71 1.97-1.39.24-.68.24-1.27.17-1.39-.07-.12-.27-.2-.56-.34Z" />
  </svg>
);

export const WhatsAppButton = () => {
  const { settings } = useContent();
  if (!settings.whatsapp) return null;
  return (
  <a
    href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`}
    target="_blank"
    rel="noopener noreferrer"
    data-testid="whatsapp-chat-button"
    className="km-wa fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-full bg-gradient-to-r from-[#1fc16b] to-[#0e9f4f] px-5 py-3 font-inter text-[15px] sm:py-3.5 sm:text-[17px] text-white shadow-[0_10px_30px_rgba(14,159,79,0.4)] transition-transform duration-300 hover:-translate-y-1 hover:scale-[1.03] sm:px-10"
  >
    <WhatsAppIcon />
    <span>Chat Now</span>
  </a>
  );
};

export default function Layout() {
  const { pathname } = useLocation();
  const { getPage } = useContent();
  const slug = (PAGE_LIST.find((p) => p[2] === pathname) || [])[0];
  const first = slug ? getPage(slug).find((x) => x.visible !== false) : null;
  const overlay = !!first && ["hero", "pageHero"].includes(first.type);
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
  return (
    <div className="min-h-screen bg-white font-inter text-[#111]">
      <SeoHead />
      <div className="relative z-40">
        <TopBar />
        <Header overlay={overlay} />
      </div>
      <main key={pathname} className="km-page-enter">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
