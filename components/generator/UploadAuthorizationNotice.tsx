"use client";

import Link from "next/link";
import { useState } from "react";
import { getDict, type Lang } from "@/lib/i18n/dictionaries";

export function useUploadAuthorization(lang: Lang) {
  const items = getDict(lang).toolConsentItems;
  const [checked, setChecked] = useState<readonly boolean[]>([]);
  const accepted = items.every((_, index) => checked[index]);

  function setItem(index: number, value: boolean) {
    setChecked((current) => items.map((_, i) => i === index ? value : Boolean(current[i])));
  }

  return {
    accepted,
    checked,
    setItem,
    setAll: (value: boolean) => setChecked(items.map(() => value)),
    reset: () => setChecked([]),
  };
}

export function UploadAuthorizationNotice({ lang, authorization, disabled }: {
  lang: Lang;
  authorization: ReturnType<typeof useUploadAuthorization>;
  disabled: boolean;
}) {
  const t = getDict(lang);

  return <fieldset
    data-upload-authorization
    disabled={disabled}
    className="min-w-0 border-t border-[var(--paper-border)] pt-1 text-[0.75rem] leading-[1.4] text-[var(--muted)]"
  >
    <legend className="sr-only">{t.toolConsentTitle}</legend>
    <p aria-hidden="true" className="font-semibold text-[var(--foreground)]">{t.toolConsentTitle}</p>
    <label className="flex min-h-6 cursor-pointer items-start gap-2 py-1 font-semibold text-[var(--foreground)]">
      <input
        type="checkbox"
        checked={authorization.accepted}
        onChange={(event) => authorization.setAll(event.target.checked)}
        className="mt-0.5 size-3.5 shrink-0"
      />
      <span>{t.toolConsentConfirmAll}</span>
    </label>
    {t.toolConsentItems.map((item, index) => (
      <label key={item} className="flex min-h-6 cursor-pointer items-start gap-2 py-1">
        <input
          type="checkbox"
          checked={Boolean(authorization.checked[index])}
          onChange={(event) => authorization.setItem(index, event.target.checked)}
          className="mt-0.5 size-3.5 shrink-0"
        />
        <span>{item}</span>
      </label>
    ))}
    <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
      <Link href="/terms" className="underline underline-offset-2">{t.toolConsentTerms}</Link>
      <Link href="/privacy" className="underline underline-offset-2">{t.toolConsentPrivacy}</Link>
      <Link href="/acceptable-use-policy" className="underline underline-offset-2">{t.toolProhibitedAupLink}</Link>
    </p>
    <p className="mt-1"><strong>{t.toolProhibitedTitle}.</strong> {t.toolProhibitedNote}</p>
  </fieldset>;
}
