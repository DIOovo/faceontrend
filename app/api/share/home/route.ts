import { renderPageShareImage } from "@/lib/seo/shareImages";

export async function GET() {
  return renderPageShareImage("home");
}
