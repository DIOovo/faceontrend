import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { seoMetadata } from "@/lib/seo";
import { PageShell } from "@/components/layout/PageShell";
import { OneTimePurchase } from "@/components/one-time/OneTimePurchase";
import { BuyButton } from "@/components/generator/BuyButton";
import { CheckoutReturnNotice } from "@/components/payments/CheckoutReturnNotice";
import { FAQAccordion } from "@/components/content/FAQAccordion";
import { NanoBananaImagePricing } from "@/components/content/NanoBananaImagePricing";
import { nanoBanana } from "@/lib/config/nanoBanana";
import { GeneratorChoiceFaq } from "@/components/content/GeneratorChoiceFaq";
import { CHECKOUT_CURRENCY, getConfiguredPlans, getTemplateResolutionPricing, getTemplateResolutionPricingByDuration } from "@/lib/config/pricing";
import { creditPurchasesEnabled } from "@/lib/config/features";
import { oneTimeCheckoutReady, oneTimeProduct } from "@/lib/config/oneTime";
import { generationTemplates } from "@/lib/config/generationTemplates";
import { site } from "@/lib/config/site";

export const metadata: Metadata = seoMetadata("/pricing");

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: CHECKOUT_CURRENCY });
const moneyPerCredit = new Intl.NumberFormat("en-US", { style: "currency", currency: CHECKOUT_CURRENCY, maximumFractionDigits: 4 });

const PROVIDER_MODEL_LABELS: Record<string, string> = { nanoapi: "Genjutsu 1.0" };

export default function PricingPage() {
  const oneTime = oneTimeProduct();
  const oneTimeReady = oneTimeCheckoutReady();
  const plans = getConfiguredPlans();
  const tieredTemplates = generationTemplates
    .filter((template) => template.display.publicPage !== false)
    .map((template) => ({ template, pricing: getTemplateResolutionPricing(template.id, template.durationSeconds[0]), pricingByDuration: getTemplateResolutionPricingByDuration(template.id) }))
    .filter((item): item is { template: typeof item.template; pricing: NonNullable<typeof item.pricing>; pricingByDuration: typeof item.pricingByDuration } => Boolean(item.pricing));
  return (
    <PageShell lang="en">
      <div className="zine-pricing mx-auto max-w-4xl px-4 py-12">
        <Suspense fallback={null}><CheckoutReturnNotice lang="en"/></Suspense>
        <h1 className="text-3xl font-black">Pricing and credits</h1>
        <p className="mt-3 text-sm text-zinc-400">Credits are reserved when a generation starts and returned automatically when it fails. Current prices and generation costs are shown below.</p>
        <section className="zine-pass-plan mt-8 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6">
          <h2 className="text-xl font-bold">Generate Once</h2>
          <p className="mt-2 text-sm text-zinc-400">No account required. Pay once, then upload your authorized photos, generate, preview and download in this browser.</p>
          <p className="mt-2 text-sm text-zinc-400">A pass covers one 720P video at the template’s shortest available duration. Image generation requires credits.</p>
          {oneTime && <p className="mt-3 text-2xl font-black text-lime-400">{new Intl.NumberFormat("en-US", { style: "currency", currency: oneTime.currency }).format(oneTime.amountCents / 100)}</p>}
          {oneTimeReady ? <div className="mt-4 flex flex-wrap gap-4"><div className="w-full rounded-xl border border-zinc-700 bg-zinc-950/30 p-4 sm:p-5" aria-label="Universal One-Time Pass details"><p className="text-base font-semibold text-zinc-100">One-Time Pass for video templates</p><p className="mt-2 text-sm leading-6 text-zinc-300">Use it for one generation with any available video template. Choose your template after payment and generate at 720P. When a template offers multiple durations, this pass covers only the shortest option.</p><p className="mt-2 text-xs leading-5 text-zinc-400">One pass covers one video generation.</p></div><OneTimePurchase priceLabel={oneTime ? new Intl.NumberFormat("en-US", { style: "currency", currency: oneTime.currency }).format(oneTime.amountCents / 100) : ""} /><Link href="/one-time/orders" className="inline-block rounded-xl border border-zinc-700 px-5 py-3 text-sm font-bold text-zinc-200">View guest orders</Link></div> : <p className="mt-3 text-sm text-amber-300">One-time checkout is temporarily unavailable.</p>}
          <p className="mt-4 text-xs leading-6 text-zinc-400">Unused One-Time Passes may be submitted for refund review within 7 days of purchase. <Link href="/refund" className="font-semibold text-lime-400 underline underline-offset-2 hover:text-lime-300">Refund Policy</Link> · <a href={`mailto:${site.supportEmail}?subject=FaceOnTrend%20Refund%20Request`} className="font-semibold text-lime-400 underline underline-offset-2 hover:text-lime-300">Contact support</a></p>
        </section>
        <h2 id="credit-packs" className="mt-12 scroll-mt-24 text-xl font-bold">Credit Packs</h2>
        <p className="mt-2 text-sm text-zinc-400">Sign in to buy credits, use your existing balance and access completed images and videos from account history.</p>
        {plans.length > 0 ? <><div className="mt-4 grid gap-4 sm:grid-cols-2">{plans.map((plan) => <article key={plan.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6"><h2 className="font-bold">{plan.credits.toLocaleString()} credits</h2><p className="mt-2 text-3xl font-black text-lime-400">{money.format(plan.priceUsd)}</p><div className="mt-5"><BuyButton productKey={plan.id} label={`Buy ${plan.credits.toLocaleString()} credits`} purchasesEnabled={creditPurchasesEnabled} lang="en"/></div></article>)}</div><p className="mt-3 text-sm text-zinc-400">Per-credit value: {plans.map((plan, index) => <span key={plan.id}>{index > 0 && " · "}{plan.id.charAt(0).toUpperCase() + plan.id.slice(1)} {moneyPerCredit.format(plan.priceUsd / plan.credits)}</span>)}</p></> : <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 text-sm text-zinc-400">Credit packs will appear here after the FaceOnTrend Waffo products and prices are configured.</div>}
        <p className="mt-4 text-xs leading-6 text-zinc-400">Unused Credit Packs may be submitted for refund review within 7 days of purchase. <Link href="/refund" className="font-semibold text-lime-400 underline underline-offset-2 hover:text-lime-300">Refund Policy</Link> · <a href={`mailto:${site.supportEmail}?subject=FaceOnTrend%20Refund%20Request`} className="font-semibold text-lime-400 underline underline-offset-2 hover:text-lime-300">Contact support</a></p>
        <section className="mt-12" aria-labelledby="image-generation-costs">
          <h2 id="image-generation-costs" className="text-xl font-bold">Image generation costs</h2>
          <p className="mt-2 text-sm text-zinc-400">Generate one PNG with Nano Banana 3. The <Link className="underline underline-offset-2" href={nanoBanana.href}>image generator</Link> shows the exact quote before you generate. Reserved credits return automatically if generation definitively fails.</p>
          <NanoBananaImagePricing />
        </section>
        <h2 className="mt-12 text-xl font-bold">Video generation costs</h2>
        <p className="mt-2 text-sm text-zinc-400">Credit costs depend on video duration and resolution: 480P, 720P, or 1080P. The exact credit cost is shown in the generator before you generate. Credits are returned to your balance when a generation definitively fails.</p>
        {tieredTemplates.map(({ template, pricing, pricingByDuration }) => <section key={template.id} className="mt-8"><h3 className="font-bold">{template.title.en}{template.provider ? <> — {template.nanoApiModel === "seedance-2.5" ? "Seedance 2.5" : PROVIDER_MODEL_LABELS[template.provider] ?? template.provider}</> : null}</h3><p className="mt-1 text-sm text-zinc-400">{template.durationSeconds.join(", ")}-second output, resolution-based pricing</p>{pricingByDuration ? Object.entries(pricingByDuration).filter((entry): entry is [string, NonNullable<(typeof entry)[1]>] => Boolean(entry[1])).map(([duration, tiers]) => <div key={duration} className="mt-3"><p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{duration}-second output</p><div className="mt-2 overflow-hidden rounded-xl border border-zinc-800"><table className="w-full text-left text-sm"><thead className="bg-zinc-900"><tr><th className="p-3">Resolution</th><th className="p-3">Credits</th></tr></thead><tbody>{tiers.map((tier) => <tr key={tier.id} className="border-t border-zinc-800"><td className="p-3">{tier.label}</td><td className="p-3">{tier.credits}</td></tr>)}</tbody></table></div></div>) : <div className="mt-3 overflow-hidden rounded-xl border border-zinc-800"><table className="w-full text-left text-sm"><thead className="bg-zinc-900"><tr><th className="p-3">Resolution</th><th className="p-3">Credits</th></tr></thead><tbody>{pricing.map((tier) => <tr key={tier.id} className="border-t border-zinc-800"><td className="p-3">{tier.label}</td><td className="p-3">{tier.credits}</td></tr>)}</tbody></table></div>}</section>)}
        <section className="mt-12"><h2 className="text-xl font-bold">Purchase FAQ</h2><div className="mt-4"><FAQAccordion items={[
          { q: "Can I buy one generation without creating an account?", a: "Yes, when Generate Once is configured and enabled. The paid order creates one separate generation entitlement and does not add credits to an account." },
          { q: "Do I need to provide an email?", a: "No. The site waits for the verified payment webhook, then the secure browser session starts generation without an account or delivery email." },
          { q: "How is a one-time video delivered?", a: "After generation succeeds, preview and download it from the order page or Guest orders in the same browser. Save a copy: clearing browser data may remove access to guest records." },
        ]}/></div></section>
      </div>
      <GeneratorChoiceFaq />
    </PageShell>
  );
}
