import { notFound, redirect } from "next/navigation";
import { parseFilterKey } from "@/lib/public-filters";
import { oldEventHubRedirect } from "@/lib/editorial";
import { BlogPage } from "@/components/public/BlogPage";
export { metadata } from "@/components/public/BlogPage";

export const dynamic = "force-static";
export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

export default async function Page({
  params,
}: {
  params: Promise<{ filters: string }>;
}) {
  const { filters: key } = await params;
  const filters = parseFilterKey(key, ["view", "type", "category"]);
  if (!filters) notFound();
  const destination = oldEventHubRedirect(filters.view, filters.type);
  if (destination) redirect(destination);
  return <BlogPage category={filters.category} />;
}
