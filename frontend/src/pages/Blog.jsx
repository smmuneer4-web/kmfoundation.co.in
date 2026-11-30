import { IMG, BLOG_POSTS } from "../data/content";
import { Stagger } from "../components/motion";
import { PageHero } from "../components/common/PageHero";
import { BlogCard } from "../components/common/Sections";

export default function Blog() {
  return (
    <div data-testid="blog-page">
      <PageHero title="Blogs" crumbs={["Blogs"]} image={IMG("Group-231.png")} />
      <section className="bg-white py-20">
        <Stagger className="mx-auto grid max-w-[1290px] gap-5 px-6 sm:grid-cols-2 lg:grid-cols-3" gap={0.1}>
          {BLOG_POSTS.map((p, i) => (
            <BlogCard key={i} post={p} i={i} />
          ))}
        </Stagger>
      </section>
    </div>
  );
}
