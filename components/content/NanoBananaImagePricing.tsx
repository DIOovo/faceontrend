import { nanoBanana } from "@/lib/config/nanoBanana";
import { NANO_BANANA_IMAGE_CREDITS } from "@/lib/config/pricing";

export function NanoBananaImagePricing() {
  return <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800">
    <table className="w-full text-left text-sm">
      <caption className="sr-only">Nano Banana 3 credits per PNG</caption>
      <thead className="bg-zinc-900"><tr><th scope="col" className="p-3">Resolution</th><th scope="col" className="p-3">Credits per PNG</th></tr></thead>
      <tbody>{nanoBanana.resolutions.map((resolution) => <tr key={resolution} className="border-t border-zinc-800">
        <th scope="row" className="p-3">{resolution}</th>
        <td className="p-3">{NANO_BANANA_IMAGE_CREDITS[resolution]}</td>
      </tr>)}</tbody>
    </table>
  </div>;
}
