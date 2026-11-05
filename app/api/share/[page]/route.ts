import { pageShareImages, type PageShareKey } from "@/lib/seo/pageShareImages";
import { renderPageShareImage } from "@/lib/seo/shareImages";

export function generateStaticParams() {
  return Object.keys(pageShareImages).map(page => ({ page }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  if (!Object.hasOwn(pageShareImages, page)) return new Response("Not found", { status: 404 });
  return renderPageShareImage(page as PageShareKey);
}
