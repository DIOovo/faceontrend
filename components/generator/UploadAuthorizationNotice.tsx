"use client";

import Link from "next/link";
import { useId, useRef, useState } from "react";
import { getDict, type Lang } from "@/lib/i18n/dictionaries";

export function useUploadAuthorization<Action = true>(lang: Lang, optionalPhoto = false) {
  const declarations = getDict(lang).toolConsentItems;
  const items = optionalPhoto && lang === "en" ? [
    "If I upload a photo, I have permission to use it.",
    declarations[1],
    "My prompt and any photo I upload respect other people’s likeness and intellectual property rights.",
    declarations[3],
  ] : declarations;
  const [checked, setChecked] = useState<readonly boolean[]>([]);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pendingAction = useRef<Action | null>(null);
  const accepted = items.every((_, index) => checked[index]);

  function setItem(index: number, value: boolean) {
    setChecked((current) => items.map((_, i) => i === index ? value : Boolean(current[i])));
  }

  function setAll(value: boolean) {
    setChecked(items.map(() => value));
  }

  function requestConfirmation(action: Action) {
    if (!dialogRef.current || dialogRef.current.open) return;
    pendingAction.current = action;
    dialogRef.current.showModal();
  }

  function dismissConfirmation() {
    pendingAction.current = null;
    dialogRef.current?.close();
  }

  function confirm() {
    if (!dialogRef.current?.open || pendingAction.current === null) return null;
    const action = pendingAction.current;
    setAll(true);
    dismissConfirmation();
    return action;
  }

  return {
    items,
    optionalPhoto,
    accepted,
    checked,
    setItem,
    setAll,
    dialogRef,
    requestConfirmation,
    dismissConfirmation,
    confirm,
    reset: () => {
      dismissConfirmation();
      setChecked([]);
    },
  };
}

function PolicyLinks({ lang, openInNewTab = false }: { lang: Lang; openInNewTab?: boolean }) {
  const t = getDict(lang);
  const target = openInNewTab ? "_blank" : undefined;
  return <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
    <Link href="/terms" target={target} className="underline underline-offset-2">{t.toolConsentTerms}</Link>
    <Link href="/privacy" target={target} className="underline underline-offset-2">{t.toolConsentPrivacy}</Link>
    <Link href="/acceptable-use-policy" target={target} className="underline underline-offset-2">{t.toolProhibitedAupLink}</Link>
  </p>;
}

export function UploadAuthorizationNotice<Action>({ lang, authorization, disabled, onConfirm }: {
  lang: Lang;
  authorization: ReturnType<typeof useUploadAuthorization<Action>>;
  disabled: boolean;
  onConfirm: (action: Action) => void;
}) {
  const t = getDict(lang);
  const titleId = useId();
  const { dialogRef, items } = authorization;

  return <><fieldset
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
    {items.map((item, index) => (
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
    <PolicyLinks lang={lang} />
    <p className="mt-1"><strong>{t.toolProhibitedTitle}.</strong> {t.toolProhibitedNote}</p>
  </fieldset>
  <dialog
    ref={dialogRef}
    className="generation-consent"
    aria-labelledby={titleId}
    onCancel={(event) => { event.preventDefault(); authorization.dismissConfirmation(); }}
  >
    <h3 id={titleId} className="text-2xl font-extrabold leading-tight">{t.toolConsentTitle}</h3>
    <p className="mt-3">{authorization.optionalPhoto && lang === "en" ? "Please review and confirm all four statements to generate your image." : t.toolConsentReview}</p>
    <ul className="my-3 list-disc space-y-1.5 pl-5">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
    <PolicyLinks lang={lang} openInNewTab />
    <div className="mt-5 grid gap-2.5">
      <button type="button" className="generation-consent__agree" disabled={disabled} onClick={() => {
        const action = authorization.confirm();
        if (action !== null) onConfirm(action);
      }}>{t.toolConsentAgreeAndGenerate}</button>
      <button type="button" autoFocus onClick={() => authorization.dismissConfirmation()}>{t.toolConsentBack}</button>
    </div>
  </dialog></>;
}
