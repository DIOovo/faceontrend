import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { nanoBanana } from "@/lib/config/nanoBanana";

export function NanoBananaVideoLink() {
  return <Link href={nanoBanana.videoHref} className="inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
    New to AI images? Turn a Nano Banana image into video <ArrowUpRight size={16} className="shrink-0" aria-hidden="true" />
  </Link>;
}
