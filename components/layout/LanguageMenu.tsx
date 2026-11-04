"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Globe } from "lucide-react";
import type { Lang } from "@/lib/i18n/dictionaries";
import { getDict } from "@/lib/i18n/dictionaries";
import { LANGUAGE_OPTIONS } from "@/lib/i18n/languages";

/**
 * 顶部导航四语言下拉菜单。菜单项是真实 <Link>(可抓取),当前语言来自
 * 页面级 lang 属性(服务端传入,不依赖 localStorage);<380px 视口收窄为
 * 仅图标,保持切换功能不隐藏。
 */
export function LanguageMenu({ lang }: { lang: Lang }) {
  const t = getDict(lang);
  const [open, setOpen] = useState(false);
  // Next.js 客户端导航会在 DOM 中保留旧页面树(不可见),静态 id 会因此重复
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeydown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeydown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeydown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const items = menuRef.current?.querySelectorAll<HTMLAnchorElement>("a[role='menuitem']");
    if (!items) return;
    const current = Array.from(items).find((item) => item.getAttribute("aria-current") === "true");
    (current ?? items[0])?.focus();
  }, [open]);

  function focusItem(index: number) {
    const items = menuRef.current?.querySelectorAll<HTMLAnchorElement>("a[role='menuitem']");
    if (!items || items.length === 0) return;
    const list = Array.from(items);
    list[((index % list.length) + list.length) % list.length]?.focus();
  }

  function moveFocus(offset: number) {
    const items = menuRef.current?.querySelectorAll<HTMLAnchorElement>("a[role='menuitem']");
    if (!items || items.length === 0) return;
    const list = Array.from(items);
    const index = list.findIndex((item) => item === document.activeElement);
    focusItem(index + offset);
  }

  // React 合成 onBlur 会冒泡:任一菜单项失焦且焦点离开整个菜单时收起
  function onBlur(event: React.FocusEvent<HTMLDivElement>) {
    if (rootRef.current && !rootRef.current.contains(event.relatedTarget as Node)) setOpen(false);
  }

  const current = LANGUAGE_OPTIONS.find((option) => option.lang === lang);

  if (LANGUAGE_OPTIONS.length < 2) return null;

  return (
    <div ref={rootRef} className="relative shrink-0" onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={`${t.navLanguage}: ${current?.label ?? ""}`}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
        className="flex items-center gap-1 rounded-full border border-zinc-700 px-2 py-1 text-zinc-300 hover:border-lime-400 hover:text-lime-400 sm:px-3"
      >
        <Globe className="h-4 w-4" aria-hidden="true" />
        <span className="hidden min-[380px]:inline">{current?.label}</span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>
      <div
        id={menuId}
        ref={menuRef}
        role="menu"
        aria-label={t.navLanguage}
        className={`absolute right-0 top-full z-50 mt-2 w-40 origin-top-right rounded-xl border border-zinc-700 bg-zinc-900 py-1 shadow-xl ${
          open ? "" : "hidden"
        }`}
      >
        {LANGUAGE_OPTIONS.map((option) => {
          const selected = option.lang === lang;
          return (
            <Link
              key={option.lang}
              href={option.href}
              role="menuitem"
              lang={option.lang}
              aria-current={selected ? "true" : undefined}
              onClick={() => setOpen(false)}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown") {
                  event.preventDefault();
                  moveFocus(1);
                } else if (event.key === "ArrowUp") {
                  event.preventDefault();
                  moveFocus(-1);
                } else if (event.key === "Home") {
                  event.preventDefault();
                  focusItem(0);
                } else if (event.key === "End") {
                  event.preventDefault();
                  focusItem(-1);
                }
              }}
              className="flex items-center justify-between gap-2 px-3 py-2 text-sm text-zinc-200 hover:bg-zinc-800 hover:text-lime-400 focus:bg-zinc-800 focus:text-lime-400 focus:outline-none"
            >
              <span>{option.label}</span>
              {selected ? <Check className="h-4 w-4 text-lime-400" aria-hidden="true" /> : null}
            </Link>
          );
        })}
      </div>
    </div>
  );
}
