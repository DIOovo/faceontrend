import Link from "next/link";

export interface GuideLink {
  href: string;
  label: string;
}

export function RelatedGuides({
  title,
  links,
}: {
  title: string;
  links: GuideLink[];
}) {
  return (
    <nav aria-label={title} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5">
      <h2 className="mb-3 text-base font-bold text-zinc-100">{title}</h2>
      <ul className="flex flex-col gap-2 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-lime-400 underline-offset-2 hover:underline">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
