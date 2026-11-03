import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/layout/PageShell";
import { AccountClient } from "@/components/auth/AccountClient";
import { site } from "@/lib/config/site";

export const metadata: Metadata = {
  title: { absolute: `Your account — ${site.brand}` },
  description: "Your credits, orders and login details.",
  robots: { index: false, follow: false },
};

export default function AccountPage() {
  return (
    <PageShell lang="en">
      <div className="mx-auto max-w-5xl px-4 py-12">
        <Suspense fallback={null}>
          <AccountClient lang="en" />
        </Suspense>
      </div>
    </PageShell>
  );
}
