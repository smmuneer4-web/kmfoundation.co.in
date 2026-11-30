import { Facebook, Instagram, Linkedin } from "lucide-react";
import { useContent } from "../../context/ContentContext";

const Item = ({ text }) => (
  <span className="mx-6 inline-flex items-center gap-3">
    <span className="h-2.5 w-2.5 rounded-full bg-white" />
    {text}
  </span>
);

export const TopBar = () => {
  const { settings: S } = useContent();
  return (
  <div data-testid="top-bar" className="relative flex h-[46px] w-full overflow-hidden bg-black text-white">
    <div className="relative flex-1 overflow-hidden" data-testid="top-bar-ticker">
      <div className="km-marquee flex whitespace-nowrap font-roboto text-[15px] leading-[46px]">
        {Array.from({ length: 8 }).map((_, i) => (
          <Item key={i} text={S.ticker} />
        ))}
      </div>
    </div>
    <div className="km-slant relative hidden items-center gap-10 bg-km-red pl-16 pr-10 sm:flex">
      <span className="font-inter text-sm">Follow us on</span>
      {[
        [S.facebook, Facebook, "facebook"],
        [S.instagram, Instagram, "instagram"],
        [S.linkedin, Linkedin, "linkedin"],
      ].filter(([h]) => h).map(([href, Icon, key]) => (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={key}
          data-testid={`topbar-social-${key}`}
          className="transition-transform duration-300 hover:-translate-y-0.5 hover:scale-110"
        >
          <Icon className="h-5 w-5" fill={key === "instagram" ? "none" : "currentColor"} strokeWidth={key === "instagram" ? 2 : 0} />
        </a>
      ))}
    </div>
  </div>
);
};
