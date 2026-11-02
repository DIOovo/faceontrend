# Payments and launch setup

1. Create or select the FaceOnTrend Neon project, set pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED`, then run `npm run db:migrate` and `npm run db:check`.
2. Enable Neon Auth Google and email OTP. Set `NEON_AUTH_BASE_URL`, generate a private 32+ character cookie secret, and configure `https://faceontrend.com/api/auth/callback` plus the Neon-managed Google callback displayed by the console.
3. Keep existing demos and references in public `vidoro-assets`. Create a separate private R2 bucket with no public/custom domain, create scoped S3 credentials, and configure the four `R2_*` variables.
4. Configure only FaceOnTrend's own Waffo Store ID, merchant key, product IDs, currencies, and prices. Do not copy another site's catalog values.
5. Configure Production Mode webhook `https://faceontrend.com/api/waffo/webhook`, raw body, with `order.completed`, `refund.succeeded`, and `refund.failed`. Verify signing, site/store metadata, product, currency, amount, ownership, single issuance, and full-refund reversal without a real charge. Partial refunds are held for manual credit reconciliation.
6. Keep paid Wan requests blocked until Waffo reliably reports the store and every configured product as production-enabled. A visible checkout button is not proof of approval.
7. Add `CRON_SECRET` to the deployment scheduler calling `/api/internal/jobs/recover`; verify actual HTTP 200 and job advancement.

Never put credentials in source control, chat, logs, public environment variables, or template configuration.
