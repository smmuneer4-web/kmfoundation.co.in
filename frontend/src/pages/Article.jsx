import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarDays, Facebook, User } from "lucide-react";
import { WhatsAppIcon } from "../components/layout/Layout";
import { useContent } from "../context/ContentContext";
import { PageHero } from "../components/common/PageHero";
import { Reveal } from "../components/motion";
import NotFound from "../components/seo/SeoHead";

const blogPosts = (getPage) =>
  getPage("blog")
    .filter((s) => s.type === "blogGrid" && s.visible !== false)
    .flatMap((s) => (Array.isArray(s.data?.posts) ? s.data.posts : []))
    .filter((p) => p.slug);

const Related = ({ posts }) => (
  <div className="mt-16 border-t pt-10">
    <h2 className="font-inter text-xl font-semibold text-[#111]">More from the blog</h2>
    <div className="mt-6 grid gap-5 sm:grid-cols-3">
      {posts.map((p) => (
        <Link key={p.slug} to={`/blog/${p.slug}`} data-testid={`article-related-${p.slug}`} className="group block">
          <div className="aspect-[4/3] overflow-hidden bg-km-soft">
            <img src={p.image} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
          </div>
          <p className="mt-3 font-inter text-sm font-semibold leading-snug text-[#111] transition-colors group-hover:text-km-red">{p.title}</p>
        </Link>
      ))}
    </div>
  </div>
);

const ShareButtons = ({ title }) => {
  const url = window.location.origin + window.location.pathname;
  const links = [
    ["whatsapp", "WhatsApp", `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`, <WhatsAppIcon className="h-4 w-4" />, "bg-[#25D366] hover:bg-[#1ebe5b]"],
    ["facebook", "Facebook", `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, <Facebook className="h-4 w-4" />, "bg-[#1877F2] hover:bg-[#0f63d4]"],
  ];
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3 border-t pt-6" data-testid="article-share">
      <span className="text-sm font-semibold text-[#111]">Share this article:</span>
      {links.map(([k, label, href, icon, cls]) => (
        <a key={k} href={href} target="_blank" rel="noopener noreferrer" data-testid={`article-share-${k}`}
          className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white transition-[background-color,transform] duration-300 hover:-translate-y-0.5 ${cls}`}>
          {icon}{label}
        </a>
      ))}
    </div>
  );
};

export default function Article() {
  const { slug } = useParams();
  const { getPage, ready } = useContent();
  if (!ready) return <div className="min-h-screen bg-white" data-testid="page-loading" />;
  const posts = blogPosts(getPage);
  const post = posts.find((p) => p.slug === slug);
  if (!post) return <NotFound />;
  const paragraphs = String(post.body || "").split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(post.date || "") ? new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "";

  return (
    <div data-testid="article-page">
      <PageHero title={post.title} crumbs={["Blogs"]} image="/km/Group-231.png" testId="article-hero" />
      <article className="mx-auto max-w-3xl bg-white px-6 py-16 font-inter lg:py-20">
        <Link to="/blog-page" data-testid="article-back" className="inline-flex items-center gap-2 text-sm text-km-red hover:underline"><ArrowLeft className="h-4 w-4" />All articles</Link>
        <Reveal>
          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-[#666]">
            {post.author && <span className="inline-flex items-center gap-2" data-testid="article-author"><User className="h-4 w-4 text-km-red" />By {post.author}</span>}
            {date && <span className="inline-flex items-center gap-2" data-testid="article-date"><CalendarDays className="h-4 w-4 text-km-red" />{date}</span>}
          </div>
        </Reveal>
        {post.image && <img src={post.image} alt={post.title} className="mt-8 aspect-[16/10] w-full object-cover" data-testid="article-image" />}
        {post.excerpt && <p className="mt-8 text-lg font-medium leading-8 text-[#333]" data-testid="article-excerpt">{post.excerpt}</p>}
        <div className="mt-6 space-y-5 text-[15px] leading-7 text-[#555]" data-testid="article-body">
          {paragraphs.map((t, i) => <p key={i} className="whitespace-pre-line">{t}</p>)}
        </div>
        <ShareButtons title={post.title} />
        {posts.length > 1 && <Related posts={posts.filter((p) => p.slug !== slug).slice(0, 3)} />}
      </article>
    </div>
  );
}
