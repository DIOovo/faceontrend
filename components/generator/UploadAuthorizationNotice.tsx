import Link from "next/link";

export function UploadAuthorizationNotice() {
  return <p className="text-xs leading-6 text-zinc-400" data-upload-authorization>
    By generating, you confirm you are at least 18 and have permission to use all uploaded photos. You agree to our{" "}
    <Link href="/terms" className="text-lime-400 underline">Terms</Link>,{" "}
    <Link href="/privacy" className="text-lime-400 underline">Privacy Policy</Link> and{" "}
    <Link href="/acceptable-use-policy" className="text-lime-400 underline">Acceptable Use Policy</Link>.
  </p>;
}
