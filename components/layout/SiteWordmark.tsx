import Image from "next/image";
import Link from "next/link";

export function SiteWordmark() {
  return (
    <Link href="/" className="wordmark" aria-label="FaceOnTrend home">
      <Image src="/brand/faceontrend-wordmark.svg" width={735} height={278} alt="" />
    </Link>
  );
}
