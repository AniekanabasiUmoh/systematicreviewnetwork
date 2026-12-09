import { BlogPage } from "@/components/public/BlogPage";
export { metadata } from "@/components/public/BlogPage";

export const dynamic = "force-static";
export const revalidate = 300;

export default function Page() {
  return <BlogPage />;
}
