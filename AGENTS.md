# AGENTS.md — Suzuki Sales Website

This file applies to this repository and its subdirectories. Run commands from the repository root.

## Project Overview

- Suzuki 汽車顧問官網
- Next.js 16 + React 19 + TypeScript + Tailwind CSS v4
- Deployed on Vercel through GitHub push auto-deploy; see `OPERATIONS.md` for the verified plan and pending commercial-hosting decision.
- Domain: `suzuki-taipei.com` through Cloudflare DNS and Vercel SSL
- Start with `README.md`; current operations and follow-up priorities live in `OPERATIONS.md`.
- Superseded audit reports are available in Git history; retained dated research records are historical evidence, not the current issue list.

## Commands

- Reproduce locked dependencies: `npm ci` (use `npm install` when intentionally changing dependencies)
- Start dev server: `npm run dev`
- Production build: `npm run build`
- Serve the production build locally: `npm start`
- Data/logic checks: `npm test -- prices` or `npm test -- promotions` (scope is required)
- HTTP/browser checks: `npm run test:browser -- http`, `contact`, or `loan` (scope is required; UI flows cover desktop/mobile). Multiple affected scopes share one production build and isolated server on port 3101; UI checks require Chromium.
- Inventory only: `npm test -- --list` and `npm run test:browser -- --list` (no build or test execution). Use the current checkout's inventory and [test runner](scripts/run-tests.mjs); historical verification checkouts retain their own snapshot.
- Dependency scan: `npm audit` (do not apply `--force` fixes without reviewing the changes)

## File Map

- `src/app/page.tsx`, `src/components/HomePageClient.tsx` — homepage metadata and interactive composition
- `src/app/cars/[slug]/`, `src/app/guides/[slug]/`, `src/app/visit/beitou/` — public SEO content pages
- `src/app/sitemap.ts` — sitemap generation
- `src/app/layout.tsx`, `src/data/seo.ts` — metadata and JSON-LD
- `src/app/api/notify/route.ts`, `src/lib/consultation*.ts` — private lead storage and notification delivery
- `src/app/api/delivery/route.ts` — dynamically discovers public delivery photos
- `src/components/` — car comparison, modal, delivery carousel, calculator, and UI sections
- `src/data/site.ts` — public site content
- `src/data/content.ts` — page copy, related links, source review dates and meaningful update dates
- `src/components/ConsultationProvider.tsx` — in-memory consultation state across client navigation
- `src/components/SiteHeader.tsx`, `src/components/ContactLinks.tsx` — shared navigation and the single LINE/phone action group on content pages; homepage retains separate phone, LINE and map cards
- `src/lib/analytics.ts`, `src/components/Analytics.tsx` — production-only GA4 allowlist and event deduplication
- `src/data/constants.ts` — car/business constants
- `src/data/promotions.ts` — campaign periods in Taiwan time
- `tests/` — maintained regression tests, not disposable test artifacts
- `docs/IMAGE_ASSETS.md` — image sources, compression and naming rules
- `OPERATIONS.md` — deployment, SEO, Google Business Profile, automation notes
- `docs/SEO_MEASUREMENT.md` — search baseline, analytics activation, qualified leads and release checks

## Editing Rules

- 稱呼：頁首、頁尾、正式顧問資料、作者署名、SEO／分享標題使用「張鈺漣」（`dealer.fullName`）；文章內文、自我介紹及自然對話中的自稱使用「鈺漣」（`dealer.name`）。不要全站搜尋取代姓名。

- Prefer structured data edits in `src/data/` before changing component logic.
- Current documentation references canonical configuration or inventory commands for mutable tool versions and test counts; dated evidence retains the values actually observed.
- Preserve SEO-sensitive metadata, sitemap behavior, and public contact paths unless the owner asks to change them.
- Do not hand-edit generated files or tool state: `.next/`, `.vercel/`, `node_modules/`, `next-env.d.ts`, `*.tsbuildinfo`, or `.DS_Store`. Normal build/install commands may regenerate them.
- Use Git history instead of source backups. Keep `*.bak`, build caches and browser test reports out of Git; remove confirmed obsolete backups when cleanup is authorized.
- Do not delete public assets solely because a text search finds no reference: `delivery-N.jpg` files are discovered dynamically, and icons/share images have public URL consumers. Preserve deliberate reserve images unless their removal is requested.
- Verify price/specification/campaign changes against Taiwan Suzuki official sources. Keep source URLs and review dates accurate; use explicit `+08:00` campaign boundaries and an exclusive end. Expiry hides an offer but does not fetch its replacement.
- Keep credentials server-only. `.env.example` contains names and empty values only; do not print `.env.local` or copy real webhook URLs into source, fixtures or documentation.
- Keep consultation success tied to durable storage and preserve request-ID deduplication. Notification failure must not discard stored leads. Local unit tests must use mocked storage and delivery.
- Local environment files may contain production credentials. Do not submit valid test consultations or trigger real Discord/Sheets delivery without explicit authorization; intercept the API for browser checks.
- Do not push, deploy, alter Cloudflare/Vercel settings, or change production automation without explicit approval.
- Do not expose private customer photos, webhook URLs, tokens, or unpublished lead/contact data.

## Verification

- 預設不新增測試，先修改或補充既有案例。新增前說明：要攔住哪個核心錯誤，以及最接近的現有測試為何攔不住。
- 文案、排版、圖示、固定選項、版本更新或單純重構，不因此增加測試。
- 新實作取代舊實作時，同輪移除過時或重複測試，保留仍有效的獨有保護。
- 每次先按實際變更選擇 [最小驗證](docs/TESTING.md)，只跑受影響範圍；不因改到共用資料檔、準備發布或一般版本更新就跑全套。只有所有核心範圍確實都受影響，或業主明確要求時，才逐項指定全部範圍並說明原因。
- 文件只跑 `git diff --check`；純文案／圖片／FAQ 資料只核對改動處，無須資料測試、瀏覽器回歸或完整建置。新增／刪除頁面、路由、canonical、sitemap 或索引輸出才跑 `http`。
- 車價／版本／Offer 價格關聯改動只跑 `npm test -- prices`；優惠期間／判定改動只跑 `npm test -- promotions`。不要按檔名把無關範圍一起選入。
- 元件邏輯／樣式／型別／建置設定有改動，且本輪未跑含建置的 HTTP／瀏覽器測試時，執行一次 `npm run build`。
- 不再保留照片手勢／彈窗、FAQ 搜尋／分類、指南巡覽、來源登記與內鏈全量掃描的自動回歸；修改時只人工核對當次受影響操作，不因一般更新重建這些套件。
- The owner requested deletion of consultation storage/retry/notification/input-validation, JSON-LD security and analytics regression tests. Do not recreate them as routine cleanup or require them for unrelated website updates.
- For visual changes, verify desktop and mobile layouts before reporting completion.
- For consultation navigation or draft changes, run `npm run test:browser -- contact`; for loan calculation changes, run `npm run test:browser -- loan`. These run desktop and mobile. Combine only affected scopes in one command to avoid repeated builds. Other interactions get focused manual checks. Keep test receivers isolated and reports ignored.
- Browser tests already build the production app; do not also run a separate build for the same unchanged revision.
- Run `git diff --check` and report what was actually checked; local verification does not prove production deployment or external delivery.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
