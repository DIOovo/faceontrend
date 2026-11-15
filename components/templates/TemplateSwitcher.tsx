"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Search, X, Check } from "lucide-react";

type Option = { slug: string; title: string; collection: string; posterUrl?: string };
export function TemplateSwitcher({ currentSlug, templates }: { currentSlug: string; templates: Option[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const current = templates.find(item => item.slug === currentSlug);
  const matches = templates.filter(item => `${item.title} ${item.collection}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <button className="template-switcher__trigger" type="button" aria-haspopup="dialog" onClick={() => { setQuery(""); dialog.current?.showModal(); }}>
      <span>{current?.title ?? "Choose a template"}</span><ChevronDown size={16} /><span className="sr-only">Switch template</span>
    </button>
    <dialog ref={dialog} className="template-switcher" aria-labelledby="template-switcher-title" onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div className="template-switcher__head"><h2 id="template-switcher-title">Choose your next template</h2><button type="button" aria-label="Close template picker" onClick={() => dialog.current?.close()}><X size={20} /></button></div>
      <label className="template-switcher__search"><Search size={18} /><span className="sr-only">Search templates</span><input autoFocus type="search" placeholder="Search by name or category" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <p className="template-switcher__count" role="status">{matches.length} templates</p>
      <ul className="template-switcher__list">{matches.map(item => <li key={item.slug}>
        <Link href={`/templates/${item.slug}`} prefetch={false} aria-current={item.slug === currentSlug ? "page" : undefined} onClick={() => dialog.current?.close()}>
          {item.posterUrl ? <Image src={item.posterUrl} alt="" width={48} height={60} /> : <span className="template-switcher__placeholder" />}
          <span><strong>{item.title}</strong><small>{item.collection}</small></span>{item.slug === currentSlug && <Check size={18} />}
        </Link>
      </li>)}</ul>
      {!matches.length && <p className="workspace-message">No matching templates. Try another name or category.</p>}
      <p className="template-switcher__note">Switching templates clears photos selected on this page. Submitted videos continue generating.</p>
    </dialog>
  </>;
}
