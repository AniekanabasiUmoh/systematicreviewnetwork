import type { Metadata } from "next";
import Link from "next/link";
import { Section, Container } from "@/components/ui/Section";
import { PageHeader } from "@/components/ui/PageHeader";
import { NewsCard } from "@/components/ui/Cards";
import { getAllNews, getMedia } from "@/lib/queries";
import { richTextIsEmpty } from "@/components/ui/RichText";
export const metadata: Metadata = {
  title: "Blog",
  description: "News, calls and articles from the Systematic Reviews Network.",
};

const categories = [
  { value: "news", label: "News" },
  { value: "call", label: "Calls" },
  { value: "blog", label: "Blogs" },
] as const;

export async function BlogPage({ category }: { category?: string }) {
  const selected = categories.some((item) => item.value === category) ? category : undefined;
  const [allNews, headerPhoto] = await Promise.all([
    getAllNews(),
    getMedia("drive-selected/2026-09/ghana3.jpg"),
  ]);
  // Do not send readers to a detail page that cannot render a body.
  const news = allNews.filter((item) =>
    !richTextIsEmpty(item.body_rich) && (!selected || (item.category ?? "news") === selected),
  );

  return (
    <>
      <PageHeader
        eyebrow="From the network"
        title="News, calls and ideas."
        lede="Updates, opportunities and perspectives from across the Systematic Reviews Network."
        imageUrl={headerPhoto?.url}
        imageAlt={headerPhoto?.alt ?? ""}
      />
      <Section surface="paper">
        <Container>
          <nav aria-label="Filter articles" className="flex flex-wrap gap-2">
            {[{ value: "", label: "All articles" }, ...categories].map((item) => {
              const active = item.value === (selected ?? "");
              return (
                <Link
                  key={item.value}
                  prefetch={false}
                  href={item.value ? `/news?category=${item.value}` : "/news"}
                  aria-current={active ? "page" : undefined}
                  className={`text-small inline-flex items-center px-4 py-2 font-semibold transition-colors ${
                    active ? "bg-ink text-paper" : "border-hairline text-slate hover:border-ink hover:text-ink border"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          {news.length ? (
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {news.map((item) => (
                <NewsCard key={item.id} href={`/news/${item.slug}`} title={item.title}
                  excerpt={item.excerpt} author={item.author} published_at={item.published_at}
                  featured_image_url={item.featured_image_url} />
              ))}
            </div>
          ) : (
            <div className="border-hairline mt-10 border border-dashed p-10 text-center">
              <p className="text-ink font-semibold">No articles to show yet</p>
              <p className="text-slate text-small mt-1">Check back for updates from the network.</p>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
