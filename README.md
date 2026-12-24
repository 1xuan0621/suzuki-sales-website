# Suzuki 汽車顧問網站

Next.js App Router、React、TypeScript、Tailwind CSS。網站協助訪客比較車款、估算購車及用車成本、閱讀購車指南並聯絡顧問。

## 本機開發

```sh
npm ci
npm run dev
```

開啟 http://localhost:3000。一般瀏覽和單元測試不需要外部服務憑證；需要串接時，參考 `.env.example` 的變數名稱，在本機另設 `.env.local`。

**本機既有環境檔可能連到正式服務。** 有效表單會寫入私人儲存並嘗試發送通知；瀏覽器測試應攔截 `/api/notify`，整合測試使用隔離接收端。

## 驗證

依[最小驗證表](docs/TESTING.md)選擇受影響的範圍。用 `npm test -- --list`、`npm run test:browser -- --list` 查清單。執行時須指定範圍，例如 `npm test -- prices`。純文件變更核對內容與連結，執行 `git diff --check`。

HTTP 與瀏覽器檢查共用一次建置及[隔離伺服器](playwright.config.ts)。UI 檢查首次使用可先執行 `npx playwright install chromium`。失敗 trace 存在 Git 已忽略的 `test-results/`。

Node.js 需求見已安裝 Next.js 的 `engines`，正式建置版本另核對 Vercel 專案設定。

## 文件入口

- [AGENTS.md](AGENTS.md)：產品方向、資料原則與授權範圍。
- [OPERATIONS.md](OPERATIONS.md)：現況、維運流程與後續優先事項。
- [SEO 量測與發布作業](docs/SEO_MEASUREMENT.md)：搜尋基準、GA4 事件、有效諮詢定義及上線核對。
- [圖片素材紀錄](docs/IMAGE_ASSETS.md)：來源、壓縮與動態交車照片命名。
- [購車指南與 QA 研究](docs/BUYING_CONTENT_RESEARCH.md)：選題依據、官方來源、車型問答歸屬及舊網址轉址。
- [用車圖解與選車牌](docs/CAR_USAGE_RESEARCH_2026-09-27.md)、[Jimny 選題](docs/JIMNY_CONTENT_RESEARCH_2026-10-07.md)、[事故與出險](docs/INSURANCE_ACCIDENT_RESEARCH_2026-10-13.md)記錄各次查核依據。
- [保險投保指南研究](docs/INSURANCE_BUYING_RESEARCH_2026-10-17.md)：公開討論樣本、常見投保疑問、三篇指南架構與正式來源。
- 改版紀錄可從 Git 歷史查閱。確認正式版本時，另核對部署與線上驗收紀錄。

## 部署

依既有設定，推送至 GitHub 可能觸發 Vercel 自動部署。推送、部署、Cloudflare/Vercel 設定及正式自動化變更均需明確授權。一般整理與本機驗證不會自動上線。
