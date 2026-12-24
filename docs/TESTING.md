# 核心測試與最小驗證

只保留會影響車價、優惠、頁面可讀與索引、諮詢入口及月付金額的檢查。目前範圍與檔案以當前 checkout 的 [測試執行入口](../scripts/run-tests.mjs) 及下方 `--list` 指令為準；歷史驗證 checkout 保留當時快照，不代表目前工作樹已通過驗證。

## 先前盤點

原文件標示更新：2026-09-28。當次依業主要求，從 18 項縮減為 7 項（2 項資料／邏輯、1 項 HTTP、2 條動線各跑桌面／手機）；這是調整紀錄，不是現行數量登記。

原本已有「按修改範圍選跑」的文件規則，但 `npm test` 會執行全部 7 項單元測試，`npm run test:browser` 會執行全部 11 項 HTTP／UI 檢查，沒有強制指定範圍。指南與諮詢案例也陸續混入固定問答數量、多頁巡覽及其他功能細節，因此不能說原先每次更新都只會執行最小測試。

儲存庫沒有設定 GitHub Actions 測試流程或 npm 的 pretest／prebuild／prepare 等自動測試掛鉤；`build` 只執行 `next build`。本次不修改 Vercel 或外部自動化，也不推論其設定。

## 每次更新如何選擇

下表是依變更選一項或少數幾項，不是每次全部執行。每次最後都跑 `git diff --check`。

| 實際修改 | 最小驗證 |
|---|---|
| 維運文件、註解 | 核對改動內容與連結，執行 `git diff --check` |
| 純文案、FAQ 答案、圖片、來源或一般內鏈 | 核對改動處；涉及版面或連結時，只看受影響頁面／操作；不跑自動回歸或完整建置 |
| 車價、版本價格、搜尋 Offer 價格關聯 | `npm test -- prices` |
| 優惠期間、優惠是否有效的判定 | `npm test -- promotions` |
| 新增／刪除頁面、路由、canonical、sitemap、索引輸出 | `npm run test:browser -- http`；已包含建置，不另跑資料層 SEO 測試 |
| 諮詢導覽、車款帶入、草稿保留、共用聯絡入口 | `npm run test:browser -- contact`，桌面＋手機 |
| 貸款計算或試算互動 | `npm run test:browser -- loan`，桌面＋手機 |
| 其他元件邏輯、樣式、型別或建置設定 | 一次 `npm run build`；若本輪已跑 HTTP／瀏覽器測試則省略 |
| 視覺或其他互動改動 | 只人工檢視受影響處的桌面＋手機；不巡覽全站，不補回已刪除套件 |
| 依賴更新 | `npm audit`，若影響應用建置則建置一次；不因版本號更新預設跑全套 |
| 測試案例／執行入口修改 | 只驗證修改或受入口影響的保留案例；文件修改不觸發案例重跑 |

同一檔案可能包含文案、車價或連結，依實際改動判斷，不能只因檔名是 `site.ts` 或 `content.ts` 就把所有範圍一起跑。只有所有核心範圍確實都受影響，或業主明確要求時，才指定全部範圍並說明原因；「準備發布」本身不代表必須跑全套。

## 指令必須指定範圍

```sh
# 單一範圍
npm test -- prices
npm run test:browser -- contact

# 僅當兩個範圍都受影響；HTTP／瀏覽器合併後只建置一次
npm test -- prices promotions
npm run test:browser -- contact loan

# 只列清單，不建置、不執行測試
npm test -- --list
npm run test:browser -- --list
```

`npm test` 與 `npm run test:browser` 不帶範圍或傳入未知範圍會以非零狀態結束，提示用法，不會回退到全套。沒有預設全套或 `all` 選項，也不透過原始檔名／`--grep` 擴大選取。選擇器只是防止誤跑，並不自動分析 Git 差異；每輪仍須按上表判斷並回報實際驗證。

## 保留清單

| 範圍 | 案例來源 | 核心錯誤 |
|---|---|---|
| `prices` | `tests/prices.test.ts` | 車款起價、版本價格與搜尋 Offer 不一致 |
| `promotions` | `tests/promotions.test.mjs` | 台灣時間活動提早開始或到期仍顯示；含起點及排他終點 |
| `http` | `tests/browser/http.spec.ts` | 頁面失效、缺少 H1、意外 noindex、語系或 canonical 錯誤、頁面與 sitemap 的 hreflang 或網址不符 |
| `contact` | `tests/browser/contact.spec.ts`，桌面／手機 | 車頁 LINE／電話入口錯誤，返回諮詢或切換語言時遺失草稿、焦點或選定車款 |
| `loan` | `tests/browser/loan.spec.ts`，桌面／手機 | 代表月付金額錯誤、利率／期數更新無效、負車價造成錯誤試算 |

HTTP 按現有公開路由清單請求頁面，不啟動 Chromium；UI 檢查涵蓋 Swift／Carry 跨四語諮詢，以及中文首頁的貸款試算。價格測試只核對站內一致性，不代替人工查核台灣 Suzuki 官方售價。

## 先前刪除與縮減

| 原檔案／範圍 | 處理與理由 |
|---|---|
| `content.test.ts`，2 項 | 刪除指南轉址資料、來源登記、所有內鏈／FAQ 關聯掃描。屬編輯輔助；改動時局部核對，頁面失效另由 HTTP 核心檢查負責 |
| `photo-gestures.test.ts`，2 項 | 刪除滑動方向、距離與角度邊界；屬照片操作細節，改手勢時人工操作 |
| `promotions.test.mjs`，2 → 1 項 | 刪除無效日期／NaN 案例及重複的到期後時間點；保留四個有效活動邊界 |
| `seo.test.ts`，1 項 | 改名 `prices.test.ts` 並只保留價格關聯；canonical／sitemap 由實際 HTTP 輸出檢查，不再雙層重測 |
| `site.spec.ts`，4 → 2 項 | 刪除照片彈窗、圖片載入、Esc／焦點／捲動鎖定；保留貸款，改名 `loan.spec.ts` |
| `guides-faq.spec.ts`，4 項 | 刪除 FAQ 搜尋／分類／空結果與指南巡覽／段落／返回焦點；問答數量、目錄數量、文案或新增文章不應要求調整回歸 |
| `seo.spec.ts`，2 項 | 改名 `contact.spec.ts`；刪除比較狀態、固定聯絡列顯隱門檻、第二款車、問答展開與全頁寬度斷言；只保留諮詢動線 |
| `http.spec.ts`，1 項 | 刪除標題文案完全相同、Open Graph 重複網址、固定 QA／PDF 文字、固定月份優惠、單一 H1 數量、未知網址 404 及 sitemap 可選欄位限制 |

判斷標準是實際影響，不以「目前紅燈」作為刪除理由。保留案例若失敗，仍須釐清並修復核心問題，不改成跳過、放寬金額或忽略失敗。

先前依業主要求刪除的諮詢儲存／重試／通知／輸入驗證、JSON-LD 安全與分析回歸繼續維持刪除，不因本輪整理恢復。詳細舊清單保存在 Git 歷史。

## 隔離與驗證邊界

[Playwright 設定](../playwright.config.ts)在本機啟動隔離的正式建置，清空 Blob、Discord、Sheets 及 GA4 設定；UI 測試攔截 `/api/notify`，不送出真實諮詢。保留失敗 trace，不產生例行截圖，報告維持忽略。

諮詢動線測試不代表後端收件／通知已驗證，本機檢查也不證明正式部署成功。

## 先前驗證紀錄

當次只改測試、指令與規則，沒有修改網站功能。

當次執行入口及保留案例均有調整，因此各驗證一次：`npm test -- prices promotions` 2 項通過；`npm run test:browser -- http contact loan` 5 項通過，包含一次正式建置。另確認空範圍、未知範圍及 `all` 會停止執行，單一範圍只列對應案例、重複範圍會去重。`git diff --check` 通過；未推送或部署。
