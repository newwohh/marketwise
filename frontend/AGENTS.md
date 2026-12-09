# Marketwise repository guide

This branch is the independent Next.js/TypeScript rebuild of the original React
frontend. Preserve its monochrome palette and plain landing page hero. Use
signs or line styles to distinguish gains and losses.

## Commands

- Node.js 24 LTS; install with `npm ci`.
- Develop: `npm run dev`.
- Verify: `npm test`, `npm run build`, `npm run typecheck`.
- Never commit `.env.local`, `.next`, `node_modules`, provider credentials, or
  generated payment/customer data.

## Feature ownership and contracts

- `src/lib/markets.ts`: fixed upstream provider adapters and explicit demo fallbacks.
- `src/lib/model.ts`: validated financial calculations and quote contracts.
- `src/app/page.tsx`: keep the landing page hero readable on a solid background.
- `src/lib/auth.ts`, Supabase helpers and `src/app/auth/`: validated account identity.
- Account identity must come from server-validated authentication, never a client user ID.
- Content/watchlist APIs must enforce ownership and keep database RLS enabled.
- Billing must validate signatures, configured price IDs and subscription period;
  a checkout redirect or browser flag is never proof of payment.
- `supabase/migrations/`: review and apply to the intended project before using accounts.
- `FEATURE_PARITY.md` records the legacy route/feature comparison. Keep it accurate.

## Homepage price ticker

- `src/components/price-ticker.tsx` polls `GET /api/prices` every 60 seconds.
  Keep the polling and server cache intervals aligned through `src/lib/ticker.ts`.
- `src/app/api/prices/route.ts` fetches USD prices and 24-hour changes for BTC,
  ETH, SOL, BNB, and XRP from CoinGecko's server-side Simple Price endpoint.
  Allow outbound HTTPS to `api.coingecko.com` in restricted cloud environments.
  Keep the optional `COINGECKO_API_KEY` server-side.
- Preserve the `live` and `demo` response modes. Omit invalid provider quotes
  from live results, show missing changes as unavailable, and keep sample
  results visibly labeled and uncached.
- Run `npm test -- tests/ticker-prices.test.ts` for the provider and fallback
  regression checks. For live verification, confirm a running instance returns
  `mode: "live"` from `/api/prices` and the homepage shows **CoinGecko** and its quote timestamp.

## Verification and deployment

Use focused regression tests for behaviour changes. Public HTTP checks do not
establish browser WebGL, speech, authentication, payment or database behaviour.
Report configure-later providers separately from features verified end to end.
Use atomic commits grouped by feature and retain legacy routes/history. Do not
overwrite the original default branch or force-push shared branches.
