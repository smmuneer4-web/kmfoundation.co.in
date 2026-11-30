import { useContent } from "../../context/ContentContext";
import { SECTION_COMPONENTS } from "../../cms/registry";

export default function PageRenderer({ slug }) {
  const { getPage, ready } = useContent();
  if (!ready) return <div className="min-h-screen bg-white" data-testid="page-loading" />;
  const sections = getPage(slug).filter((s) => s.visible !== false && SECTION_COMPONENTS[s.type]);
  return (
    <div data-testid={`${slug}-page`}>
      {sections.map((s) => {
        const Comp = SECTION_COMPONENTS[s.type];
        return <Comp key={s.id} sid={s.id} data={s.data || {}} slugName={slug} />;
      })}
    </div>
  );
}
