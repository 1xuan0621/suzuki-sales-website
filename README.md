# Suzuki 汽車顧問網站

Next.js App Router、React、TypeScript、Tailwind CSS。網站提供車款介紹與比較、照片瀏覽、貸款試算及購車諮詢。

## 本機開發

```sh
npm ci
npm run dev
```

開啟 http://localhost:3000。一般瀏覽和單元測試不需要外部服務憑證；需要串接時，參考 `.env.example` 的變數名稱，在本機另設 `.env.local`。

**本機既有環境檔可能連到正式服務。** 有效表單會寫入私人儲存並嘗試發送通知；瀏覽器測試應攔截 `/api/notify`，整合測試使用隔離接收端。

## 驗證

每次只做受影響範圍的最小驗證。目前範圍可用 `npm test -- --list` 與 `npm run test:browser -- --list` 查詢；選擇規則與先前刪除理由見 [測試清單](docs/TESTING.md)。

```sh
# 車價或版本價格關聯有改動
npm test -- prices
# 優惠期間或判定有改動
npm test -- promotions
# 貸款試算互動有改動（桌面＋手機）
npm run test:browser -- loan
# 諮詢導覽／草稿保留有改動（桌面＋手機）
npm run test:browser -- contact
# 路由／canonical／sitemap／索引輸出有改動
npm run test:browser -- http
# 元件邏輯／樣式／型別／建置設定有改動，且本次沒有跑上方 HTTP／瀏覽器測試
npm run build

git diff --check
```

以上為選項，不是每次逐行執行的清單。文件只做 `git diff --check`；純文案／圖片／FAQ 資料只核對改動處。未修改的功能不重測。

`npm test` 與 `npm run test:browser` 不帶範圍會提示用法並結束，不會執行全套。可用 `--list` 只列清單。多個範圍確實受影響時才合併，例如 `npm run test:browser -- contact loan`，共用一次建置。範圍由實際變更決定，指令不會自動分析 Git 差異。

瀏覽器測試會自行建置並在 3101 埠啟動隔離的正式版本，不需額外重複建置。首次使用可執行 `npx playwright install chromium`。測試伺服器清空外部接收與 GA4 設定，表單 API 另由瀏覽器攔截；失敗 trace 位於已忽略的 `test-results/`，不再每次產生全站截圖。視覺修改仍應檢視受影響頁面的桌面與手機版面。

依賴更新時另外執行 `npm audit`。支援的 Node.js 版本以已安裝 Next.js 的 `engines` 要求為準，正式建置版本需與 Vercel 專案設定核對。

## 文件入口

- [AGENTS.md](AGENTS.md)：代理協作、修改範圍與驗證規則。
- [OPERATIONS.md](OPERATIONS.md)：現況、維運流程與後續優先事項。
- [SEO 量測與發布作業](docs/SEO_MEASUREMENT.md)：搜尋基準、GA4 事件、有效諮詢定義及上線核對。
- [圖片素材紀錄](docs/IMAGE_ASSETS.md)：來源、壓縮與動態交車照片命名。
- [購車指南與 QA 研究](docs/BUYING_CONTENT_RESEARCH.md)：選題依據、官方來源、車型問答歸屬及舊網址轉址。
- [保險投保指南研究](docs/INSURANCE_BUYING_RESEARCH_2026-10-17.md)：公開討論樣本、常見投保疑問、三篇指南架構與正式來源。
- 已被取代的稽核與改版報告可從 Git 歷史查閱；現況以 OPERATIONS.md 為準。

## 部署

GitHub push 會觸發 Vercel 自動部署。推送、部署、Cloudflare/Vercel 設定及正式自動化變更均需明確授權。一般整理與本機驗證不會自動上線。
