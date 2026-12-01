# Suzuki Sales Website 維運

維護日期：2026-11-18。本文件只保留維運現況、操作限制與待辦；已被取代的稽核、健檢、SEO 計畫與改版過程可從 Git 歷史查閱。10/22 已完成 Next.js 與本機 Node.js 安全更新；Next.js 16.4.2 已依業主確認發布，正式網域部署及唯讀 HTTP 核對通過。10/18 已依業主授權完成 Google 接收端設定、網站發布與正式收件／新通知全鏈路驗收；私人 Blob、Discord 及新試算表均已實際核對。舊 Apps Script 撤銷及資料保存期限另列獨立待辦。

## 近期發布與本機差異

- 2026-11-18 本機盤點。正式 sitemap 當日共 54 個網址，以公開 HTTP 逐頁確認回應 200、單一 H1、自指 canonical、無 noindex，標題與描述存在；robots 允許檢索，www 以 308 導向主網域。是否收錄及實際流量另見[搜尋成效](docs/SEO_MEASUREMENT.md)。
- 2026-11-18 20:55（台灣時間）已發布提交 `40f6e631b061bf6ea420c34d5719ce99d219830b`。Vercel 正式部署 `dpl_9uA5M2mvPDuzHbfHLVPKgRdDmPUc` 已就緒，主網域與 www 均已綁定。此版本補強 SWIFT 報價、Jimny 試乘清單與兩篇 Jimny 指南的購車連結。四語首頁、內容頁及中文手機聯絡列的 LINE 文字對比從 2.26:1 調為 5.38:1，全站採系統字型。相依套件修補見下方紀錄。正式站以 390px 手機模擬抽查首頁、SWIFT 報價、Jimny 試乘，實際點選兩篇指南與兩款車頁的六處新連結均到達目標，四個更新頁的 sitemap 日期為 11/18。
- 本機最終版本通過含建置的 `npm run test:browser -- http`，上述四個中文頁面的 sitemap 日期為 11/18。於 360px 及 1280px Chromium 檢視四語首頁、兩款車的修改段落與 LINE 配色，沒有橫向溢位、執行錯誤或外部字型請求。實際點選兩篇指南的四個目的連結及報價單清單均到達目標。另以乾淨目錄完成 `npm ci` 與 `npm audit`，以及工作樹的 `git diff --check`。
- 2026-11-05 SEO 內容更新已依業主授權發布，提交 `49de6fd8d1c410b20234467f909a905c65bf53f9`，Vercel production `dpl_2pYx1JCSCNoQb3PmRLgy6Gn45VRL` READY，正式及 www 網域已綁定。Jimny 五門問答說明台灣僅平行輸入（水貨）、非總代理官方販售，有興趣可另向鈺漣詢問，車源與售後條件依供應車商確認；補入進口商來源但不採用其矛盾年式、庫存或價格。同步發布 SWIFT／Mazda2／FIT 選車答案及較新的 Jimny 公開車主自述，明列改款前車輛。業主取消 Threads，草稿與 UTM 計畫已移除，未發文。只發布四個內容檔，既有外語草稿、文件／測試整理保留本機；GitHub 連接器快進 main，遠端 Git tree 與已驗證來源一致，本機 main 已對齊且工作檔保留。發布版本 HTTP 案例 1 項通過（含建置），正式 Jimny、SWIFT、FAQ 的 200、新內容、來源、canonical、可索引狀態與 sitemap 日期均核對。發布時 Chrome 暫不可用；同日後續已恢復並快速抽查正式版：Jimny 五門與共用 FAQ 的 1280px 桌機及 360px 手機模擬畫面正常，Jimny 車主摘要與 SWIFT 比較問答的 360px 版面及來源展開正常。未發現需修正問題，未重跑完整測試或再次部署；手機為 Chrome 模擬，未驗實體裝置。雲端建置與 TypeScript、`git diff --check` 通過，未送諮詢或外部通知。搜尋口徑及後續觀察窗見 [SEO 量測紀錄](docs/SEO_MEASUREMENT.md)。

- 2026-11-01 正式站易用度複查後續及概覽一致化已依業主授權發布，提交 `a1b74de47704f5ab9a414b612b2ba731c8d638e6`，Vercel production `dpl_93vKYkuYX1hPpPQ1kdU7iowh3Lx5` READY，正式與 www 網域已綁定：依業主指示執行建議 1、2、4、5、6、7；第 3 項「比較中直接前往完整車頁」暫不執行。比較摘要新增加油／充電、驅動、座椅與載物差異，細項規格預設收合，全空欄位隱藏；手機固定雙欄，選三台時可切換車款，桌面保留三台表格。底部選車列預設收成一列，展開後可移除／清空；至少選兩台才可比較。同頁籤重新整理保留已選車款、比較視窗及左右欄，瀏覽器前後頁與失效比較紀錄正常處理；車頁返回總覽會定位到對應車卡。清空或移除最後一台後，鍵盤焦點回可繼續選車的入口。首頁插圖及單張照片概覽、聯絡流程維持原樣。主要資訊沿用既有資料；另核對台灣 Suzuki 官方 e VITARA 車頁、SWIFT 2026.08 規配表及 CARRY 型錄，補載物條件、SWIFT 五人座與 CARRY 後驅，來源與核對日留在 `specifications.ts`。 六車首頁概覽統一四格標題及位置：「動力／官方油耗與續航／空間與載物／行車配備」；保留原插圖卡片、單照片、適合對象與完整車頁入口，電動車續航保留 NEDC，載物保留座椅條件。

  - 驗證：最終 `npm run build`、React 檢核與 `git diff --check` 通過。Chromium 人工檢視 1280×900、360×640 及四語 320×568；手機收合列為 61px，雙欄切換、更多規格、全空列隱藏、單台提示、前後頁／重新整理、總覽定位與鍵盤焦點正常，未見受檢畫面水平溢位或 pageerror。另核對儲存被拒、無效資料、失效比較紀錄降級；未新增測試、未跑無關回歸、未送諮詢；未使用真機或 Safari／Firefox 驗證。
  - 發布核對：只納入上述 10 個 src 檔，既有文件／測試整理與外語 FAQ／交通草稿保留本機；乾淨發布 checkout 建置通過，六車在 1280×900、390×844、360×640、320×568、667×375、568×320 共 36 畫面均四格一致、單照片、無溢位及內部捲動。概覽進完整頁及返回、比較選車／雙欄／重新整理／前後頁與對應車卡定位通過。以 GitHub 連接器建立提交並快進 main，遠端 Git tree 與驗證來源 `d0fcb9e52c90842f13bdd2196531906fb95b5b7b` 一致，本機 main 已對齊。Vercel 部署清單連接器回 403，改用同一專案／團隊的 CLI 查得 READY；正式網域部署識別及 GitHub Vercel success 皆對應本次提交。正式首頁、四語總覽、SWIFT 為 200，www 308 正確導向；正式桌面 1280px／手機 360px 六車照片載入、四格順序、比較與返回操作通過，受檢頁未見 pageerror。未送出諮詢或外部通知。

- 2026-11-01 易用度調整已發布，提交 `76afe2b933734cfdb08682b005e84b6c46ff868f`，Vercel production `dpl_BLmJLZchX6caLpSMaWsNJ82xnU1q` READY，正式及 www 網域已綁定：隱藏首頁服務卡片並保留資料；中文首頁保留原 CSS 車款插圖及置中白底圓角陰影風格，卡片顯示簡介與起價；點擊開啟單張照片、四格主要規格、適合對象與完整車頁入口的一屏概覽，沒有輪播或內部捲動；移除卡片下方重複介紹連結。新增中文 `/cars` 及英／日／韓總覽，頁首、車頁麵包屑與頁尾統一連回總覽；總覽與詳細頁提供比較入口。手機比較改為逐項呈現，桌面保留表格，三台額滿明示原因；比較視窗支援瀏覽器前後頁、Esc 與關閉，列表返回保留選車及捲動位置。加深重要灰字並放大比較、圖片翻頁及試算控制；未改車價、優惠、試算公式、FAQ 搜尋或後續聯絡流程。以精簡 CarPreview 取代舊 CarModal，移除 LocalizedCarCards；原車形 CSS 與公開圖片保留。
  - 驗證：現有 HTTP 案例 1 項通過（含建置，涵蓋 54 個公開網址的 canonical、hreflang、sitemap）；操作時發現滑軌背景樣式衝突，修正後另建置通過。人工核對桌面 1280px、手機 360px 與三語 320px 的改動處；最終建置的滑軌維持 44px 點擊區及 8px 軌道，比較前後頁、重新整理、跨語言導覽正常。首頁保留原插圖與短版概覽後，既有 contact 案例補上開啟概覽的步驟，桌面／手機 2 項通過（含建置）；手機插圖置中與錨點入口關閉後的鍵盤焦點修正後再建置通過，人工核對 1280／360／320px，關閉與完整車頁返回保留原捲動位置，瀏覽器前後頁及鍵盤焦點正常。React 檢核與 git diff --check 通過，未見 pageerror 或受檢頁面水平溢位。後續卡片樣式與一屏概覽調整已建置通過；六款車各核對 1280×900、390×844、360×640、320×568、667×375、568×320，共 36 個畫面，均只有一張照片、四格規格，沒有內容超出畫面或內部捲動；桌面與手機再核對鍵盤關閉、前進重開及完整車頁返回。規格摘要沿用既有 facts，未修改數值。未新增測試；檢查攔截 notify／GA，未送出真實諮詢。

  - 發布驗證：只納入本輪 26 個 src 檔案，既有外語 FAQ／交通草稿與文件、測試整理保留本機；乾淨發布來源的 HTTP 案例 1 項通過（含建置，54 個公開網址）。本機 Git／gh 認證失效，改以已授權 GitHub 連接器建立提交並快進 main；遠端與驗證來源的 Git tree 完全一致，本機 main 已對齊。GitHub Vercel 狀態 success；正式站首頁、四語總覽、SWIFT、robots、sitemap HTTP 均 200，sitemap 54 網址，www 正確 308 導向。正式桌面 1280px 及手機 360px 核對原插圖、單張照片與四格規格、手機比較、完整車頁與返回選車狀態，未見 pageerror 或受檢畫面溢位。

- 2026-11-01 第二輪正式站文案整理已發布，提交 `621244378d95f32a80fe1ea0202e59ae9a7bfd2b`，Vercel production `dpl_FgQnvJY8y6ik68HZEmHPAVAgxete` READY，正式及 www 網域已綁定，GitHub Vercel 狀態 success。逐頁讀取正式 50 個網址後，刪減指南重複聯絡／填空範本／閱讀說明、車頁重複提醒與外語空優惠卡片，補油錢及換車淨額算例；保養與事故問答改為直接答案。按交通部 2026/6/4 新規修正選號領牌期限為次日起第二個工作日，更換公路局全文 PDF 來源；e VITARA 四語充電規格統一標示室溫開發目標。只發布本輪 26 個 src 檔案，舊外語 FAQ／交通草稿及文件、測試整理保留本機。乾淨發布來源與遠端 Git tree 一致，既有 HTTP 案例 1 項通過（含一次正式建置）；桌機手機檢視首頁、CARRY、到店、3 篇指南及英日韓 e VITARA／FAQ，來源開關、目錄跳轉正常，未見溢位或 pageerror。正式更新後再讀 50 頁全 200、canonical 正確，sitemap 保持 50 網址、更新日期 11/1；正式領牌／油費 FAQ、首頁／CARRY／到店在 1280／360px 抽查通過。首次 DOM 快照未掛載的三款優惠另等候掛載後確認正常，未改優惠判定。主內容快照字元約減 11.5%（含跨頁及跨語重複，非獨立中文字數）。保留搜尋標題／網址、優惠條件及必要安全操作；React 檢核與 git diff --check 通過，未新增測試，瀏覽器攔截 notify／GA，未送真實諮詢。

- 2026-10-31 全站閱讀整理已依業主授權發布，提交 `de1c09f216ed148a780f57f24573f7feb558e56a`，Vercel production `dpl_9BKK15gDQYCX5ZJQCk68tfYY21QR` READY，正式及 www 網域已綁定：中文車頁將介紹與圖片並排，價格／聯絡與段落導覽各用完整一列；來源改為預設收合，移除核對日期、整理署名、重複但書與頁尾服務說明。六款用車內容、車型 QA、相關指南及英日韓摘要改為具體尺寸、容量、充電方式與算例；SWIFT 車位差額、S-CROSS 430–440 L 椅背條件、充電時間的開發階段室溫條件均按當輪台灣官方車頁／規配 PDF 核對，來源保留在資料檔。圖說只說明圖意，手機先顯示答案；優惠條件、費用假設與必要安全操作保留。`npm run test:browser -- http contact` 3 項通過（含一次正式建置），另人工檢視中文六車、FAQ、首頁改動、到店、代表指南及英日韓車頁的桌機／手機畫面與來源收合；SWIFT／Jimny 加看 320px，未見水平溢位。最後 S-CROSS 小標與彈窗適合對象的純文案微調另於桌機／手機核對，未重複建置。React 元件檢核與 `git diff --check` 通過；未新增測試，未送出真實諮詢，保留既有本機修改。 發布只納入本輪 32 個程式／內容檔案，既有文件、測試整理與 10/26 外語草稿保留本機；正式外語 FAQ 仍各 8 題。排除既有草稿後的發布來源另完成一次正式建置，遠端 Git tree 與本機一致；GitHub Vercel 狀態 success。正式站 SWIFT／Jimny 在 1280／360／320px、3 篇指南及英日韓 SWIFT 在 1280／360px 檢視通過，參考資料預設收合、Enter／Space 開關正常，沒有水平溢位或瀏覽器執行錯誤。首頁、六車、FAQ、到店、robots、sitemap 及 www 導向唯讀 HTTP 均為 200；正式瀏覽器核對攔截通知 API 與分析請求，未送出諮詢。
- 2026-10-31 SEO 內容補強已依業主授權發布，提交 `58c27c1ee725126397a2aa73b857249672bd2f08`，Vercel production `dpl_EeXvdRfL79kKYmsH293ZmYRSXqun` READY，正式及 www 網域已綁定：唯讀 GSC 台灣／Web 10/23–10/29 對 10/16–10/22 為 58／52 點擊、1,692／1,471 曝光；Jimny 單頁及改裝指南下滑，後者已核對正式 HTTP、canonical、robots、sitemap 與 GSC 已收錄狀態，未因單週波動改標題。Jimny、VITARA、CARRY 新增三篇公開車主自述摘要，保留年式、優缺點、作者、日期及原文，SWIFT 既有來源重新核對；新增心得快速連結及來源核對說明，不使用星等或評分結構化資料。補強 Jimny 市區／平地通勤、SWIFT 實際油耗計算，新增 SWIFT 三缸振動試乘 QA。四個中文車頁及共用答案所在 `/faq` 更新日期調整，未改車價、優惠、canonical、外語內容或聯絡路徑。`npm run test:browser -- http` 1 項通過（含一次正式建置）；本機桌面 1280px、手機 360px 核對心得、來源、問答展開與心得跳轉，改動區塊未見排版溢出；另核對五頁 sitemap 日期與無評分 schema。瀏覽器有 CSS preload 提示，未見影響本輪內容顯示；未把此檢查當成全站執行錯誤稽核。React 元件檢核與 `git diff --check` 通過，未新增測試、未送出諮詢或觸發通知，既有本機修改保留。數據與選題依據見 [SEO 量測](docs/SEO_MEASUREMENT.md)及[購車內容研究](docs/BUYING_CONTENT_RESEARCH.md)。
- 本輪 SEO 發布核對：僅發布 7 個相關檔案，10/26 外語 FAQ／交通草稿及既有文件／測試整理保留本機。乾淨發布 checkout 建置通過；舊 HTTP 案例未計入 27 個外語網址而失敗，改用現行維護案例對同一建置執行 1 項通過，未重複建置、未新增測試。英日韓 SWIFT 頁於 1280px／360px 檢視正常，英切日維持車款，中文新心得未混入外語。正式 Python 請求 403、Playwright 逾時，改用 curl 核對 27 外語頁及 5 中文改動頁皆 200，語言、canonical、四向 hreflang、可索引狀態與新內容正確；sitemap 50 個網址、5 頁新日期及外語既有日期正確，robots 200 且允許檢索。Jimny 正式心得桌面／手機可讀。雲端 Next.js 16.4.2、TypeScript 與 54 靜態頁建置完成，遠端 main 與發布提交一致；未送出諮詢或外部通知。
- 2026-10-31 11 月優惠已依業主授權發布，提交 `6b2770a16f08d0f3ac35b3fce2d9d5291e16a206`；僅包含 `src/data/promotions.ts`、`src/data/site.ts` 及優惠測試的本次日期更新，既有文件／測試刪減、外語內容及其他進行中修改保留本機。透過 GitHub 連線更新 `main`，遠端與核對過的發布檔案樹一致，Vercel status 為 success；production `dpl_B3BVyibBJxdjmZejYAtfBcsLwJe8` READY，正式及 www 網域已綁定。雲端 Next.js 16.4.2 建置與 TypeScript 通過，產生 54 個靜態頁面。正式五款優惠頁在 1280px／360px 均回應 200，日期、金額、官方來源及條件已核對，無水平溢位或瀏覽器執行錯誤；SWIFT／CARRY 展開條件版面及首頁 SWIFT 彈窗已檢視，e VITARA 贈鞋維持不刊登。另以瀏覽器模擬 `2026-12-01T00:00:00+08:00`，確認正式版本 SWIFT 於排他終點隱藏優惠並顯示一般洽詢文字。發布版本優惠邊界案例 1 項及 `git diff --check` 通過；未新增回歸套件、未送出諮詢或外部通知，核對瀏覽器攔截收件 API 及 GA 請求。
- 2026-10-26 外語內容補充已完成本機修改，尚未發布：英／日／韓 FAQ 增加購車三步驟及 5 題問答（台灣與海外規格、舊車換購、交車檢查、保養售後、語言安排），各由 8 題增至 13 題；北投到店頁同步 756／757 公車與捷運轉乘、中文站名辨識、官方到站及步行導航。交通路線當日重新核對[官方 756](https://pda5284.gov.taipei/MQS/route.jsp?rid=16504)及[官方 757](https://pda5284.gov.taipei/MQS/route.jsp?rid=16707)，共用交通核對日期更新，未更動車價／規格／優惠。三語各補 31 個翻譯鍵；只更新六個受影響外語頁面的 sitemap 日期，網址、canonical 與語言對應維持。`npm run test:browser -- http` 1 項通過（含一次正式建置）；桌面 1280px、手機 360px／320px 的三語 FAQ 與交通區塊、5 題新問答展開及新增連結已核對，無水平溢位或執行錯誤；六頁 sitemap 更新日期、翻譯鍵與插值及 `git diff --check` 通過。未新增測試、未送出諮詢或觸發通知，既有文件與測試精簡修改保留。
- 2026-10-22 依業主授權完成本機安全更新：Next.js 16.3.8 → 16.4.2，保留 React／React DOM 19.2.8 與 sharp 0.35.5；Homebrew Node.js 26.5.0 → 26.12.1、npm 11.20.0，連帶更新 18 項必要 Homebrew 依賴。使用新 Node 執行一次 `npm run build` 成功，TypeScript 檢查通過並產生 54 個靜態頁面；僅有 `module.register` 棄用提示，未造成建置失敗。`npm audit` 為 0 項漏洞，`git diff --check` 通過。未新增測試。業主確認後，僅發布 `package.json` 的 Next 版本與 `package-lock.json`，提交 `9ed336adf5c41e2a945ec890d96f6cdf0d31e516`；既有文件與測試精簡修改保留本機。Vercel production `dpl_Ef6jkbd4aQhqgEch6jNrtxqS74mC` READY，正式及 www 網域已綁定；雲端建置確認 Next.js 16.4.2、54 個靜態頁面完成。正式首頁、Jimny、SWIFT、北投到店、robots、sitemap 均回應 HTTP 200，抽查 canonical 正確、sitemap 保留 50 個網址。未送出正式諮詢或觸發外部通知。正式 Node.js 設定仍為 24.x，實際 patch 版尚未核實。SEO 最新量測另見 [SEO 量測作業](docs/SEO_MEASUREMENT.md)。
- 2026-10-18 手機首頁、到店交通與簽章收件已依業主授權發布，提交 `69e72937c318b20b82c7d5014b66986b337ed9c0`；Git push 成功、GitHub Vercel status 為 success，production `dpl_AATLEP9kBnMkZM22UngRwa8MvUJT` READY，正式及 www 網域已綁定。手機首頁改為短版核心介紹與縮小頭像，桌面保留完整介紹；北投到店頁新增 756／757「建民里」下車資訊、臺北車站／捷運大橋頭轉乘方式、官方到站及步行導航連結。交通資料當日核對臺北市公車動態資訊；保留既有門面照片，未擷取 Street View 圖片。本機首頁及交通區塊已人工核對桌面 1280px、手機 360px／320px，無水平溢位；包含新簽章通知程式的最終 `npm run build` 與 `git diff --check` 通過。正式首頁與到店頁已核對桌面 2048px、手機 360px，皆無水平溢位；首頁、到店頁、robots、sitemap 均回應 HTTP 200，正式 HTML 已含短版介紹與交通內容，到店頁 canonical 正確。僅發布本輪 7 個來源／設定範例檔，既有文件及測試整理保留本機；Google 接收端授權、正式環境切換與全鏈路驗收已完成，詳見「諮詢收件」。
- 2026-10-17 保險投保指南已依業主授權發布，提交 `5a0b7e0`；Vercel production `dpl_EsYYMW33YFFmdzQfP8Kf6UB2mhtv` READY，正式及 www 網域已綁定。保險專區新增「強制險、第三人與超額」「甲乙丙式車體險」「報價、出險與續保」三篇，保留既有兩篇事故應變；總覽增加分類跳轉及投保／事故分組，桌面用比較表、手機用情境卡片。既有購車流程與兩題保險 QA 連到新指南，網址清單與 sitemap 由共用資料自動納入。HTTP 核心檢查 1 項（含正式建置）通過；1280px／360px 核對總覽與三篇文章、段落跳轉、來源與續保說明展開，無水平溢位或執行錯誤，算例另核對 320px。建置後僅有強制險給付界線與短標籤文案修正，已核對本機最終呈現；未新增測試、未送真實諮詢或外部通知。正式站總覽、三篇新文章、robots 與 sitemap 均回應 200，canonical 與新增 sitemap 項目正確；正式 1280px／360px 專區與比較內容已核對，文章入口正常，無水平溢位或執行錯誤。Git CLI 登入不可用，透過既有 GitHub 連線發布，遠端檔案樹與本機提交相同；只發布本次 8 個來源及研究檔，既有文件及測試精簡修改保留。研究與來源見 [保險投保指南研究](docs/INSURANCE_BUYING_RESEARCH_2026-10-17.md)。
- 2026-10-13 GSC 四語發布後提交：依業主授權重新提交 `https://suzuki-taipei.com/sitemap.xml`，GSC 顯示成功，提交與最近讀取日期均為 2026-10-13，已發現 47 個網址；此數量不是已收錄數量。另逐一為 `/en`、`/ja`、`/ko` 首頁要求建立索引，三者均顯示「已要求建立索引」、已加入優先檢索佇列；其餘頁面交由 Sitemap 發現。尚不能視為已收錄，不重複提交已成功要求。
- 2026-10-13 四語核心頁面及版面修正已依業主授權發布，提交 `ecf49ed`；Vercel production `dpl_HTUNQg9HJ4iPbZty5m4QgEmXMe3H` READY 並綁定正式及 www 網域。新增日、韓文各 9 頁，英日韓共用核心頁面與諮詢元件，四語共用頁面外框及規格數值；語言選單為「繁體中文／English／日本語／한국어」、縮寫「中／EN／JP／KR」。移除房子圖示、保留品牌首頁連結，外語首頁改為與中文一致的滿版紅色主視覺及三張聯絡卡片；單行主標、車款價格與按鈕對齊，Facebook 改深藍 `#145DBF`。HTTP 及桌面／手機四語諮詢動線共 3 項通過（含建置）；韓文斷行微調後另完成最終建置及 1280／360／320px 視覺核對，較早的首頁亦核對 1024／768px。320 個翻譯鍵、插值及 6 車款共用規格核對通過；本機攔截式驗證英日韓錯誤／成功訊息、切換後成功狀態及比較保留、鍵盤操作與未知路由 404。正式 27 個外語頁面回應 200、語言／canonical／四向 hreflang 正確，robots 與 sitemap 回應 200；正式桌面及手機四語選單、SWIFT 對應切換、單行主標、Facebook 顏色正常，無水平溢位或執行錯誤。僅發布 36 個相關來源檔變更（含搬移刪除），遠端檔案樹與本機來源一致；既有文件與測試精簡留於本機。未送出真實諮詢或觸發外部通知。
- 2026-10-13 中英文第一階段與緊湊語言切換已依業主授權發布，提交 `758e692`；Vercel production `dpl_5fwySDfaeYPfDV4WDAq3AG5t9qWh` READY 並綁定正式及 www 網域。新增 9 個英文公開頁面（首頁、6 款車、北投到店、8 題精選 QA），包含英文諮詢、精簡比較、獨立 canonical、雙向 hreflang、sitemap 與英文分析路由。右上角顯示「(中)／EN」，導覽連結靠右排列。第一階段車價檢查 1 項及 HTTP／桌面與手機諮詢 3 項（含建置）通過；本輪頁首調整另完成建置及 1280／1024／768／360／320px 中英文頁首核對。正式首頁、9 個英文頁面、robots 與 sitemap 回應 200，英文 canonical／語言對應及 sitemap 項目正確；正式桌面 1280px／手機 360px 的頁首、語言切換與 SWIFT 對應頁切換正常，無橫向溢位或瀏覽器執行錯誤。先前本機比較／草稿／成功收件提示保留與攔截式表單狀態已核對，本輪未送出真實諮詢或觸發外部通知。透過已連線 GitHub 工具僅發布 21 個程式／資料檔，核對遠端檔案樹與本機來源一致；既有文件與測試精簡維持本機。
- 2026-10-13 購車指南排序已依業主授權發布，提交 `66dc742`；Vercel production `dpl_MtM8i5BqXhXnnfD2P8JBNQnsU2gU` READY 並綁定正式域名。總覽改為買車換車、選車、Jimny、保養、保險的順序，開場與 SEO 文案聚焦購車，移除獨立事故速查區塊；兩篇事故文章內的緊急摘要保留。HTTP 檢查（含建置）、本機及正式桌機／手機版面核對通過；未修改文章網址或再次提交 GSC。僅發布兩個相關程式／資料檔，既有文件及測試精簡仍留在本機。
- 2026-10-13 GSC：已對 `/guides/car-accident-insurance` 及 `/guides/roadside-emergencies` 提交索引要求，兩篇均顯示「已要求建立索引」、已加入優先檢索佇列；第二篇首次提交遇到一般錯誤，重試成功。此狀態不代表已收錄，不重複提交已成功要求。`/faq` 重新查詢確認已編入索引，最近檢索 2026-10-09 09:17:25、Googlebot 智慧型手機、擷取成功、允許檢索與索引、Google canonical 與本站相同；10/13 15:44 即時測試亦顯示可編入索引。前次查詢錯誤發生在 GSC 讀取索引資料階段，未提供詳細錯誤碼，不能推定 FAQ 頁面故障；Sitemap 發現方式欄另顯示暫時性處理錯誤，但不影響本次已收錄判定。今天新增的 FAQ 內容仍待重新檢索，未對 FAQ 另送索引要求。
- 2026-10-13 保險專區已依業主授權發布，提交 `1358aee`；Vercel production `dpl_GwpxpAebg9nXczT5VMHDWxXSRWyL` 為 READY，正式域名與 www 已綁定。新增碰撞出險／回廠及爆胎／道路應變兩篇指南、8 題事故與保險 QA；文章開頭提供安全摘要、110／119 與鈺漣聯絡捷徑，列明出險、回廠及不知所措時的聯絡提醒。HTTP 檢查（含建置）及本機桌面／手機核對通過；正式站兩篇文章、首頁、指南總覽、robots、sitemap 回應 200，canonical 與新增 sitemap 項目正確。正式桌面 1280px／手機 360px 聯絡捷徑及 QA 深連結正常，無水平溢位或瀏覽器執行錯誤；未送出諮詢或觸發外部通知。Git 推送登入不可用，改用已連線 GitHub 工具發布並核對檔案樹一致；僅發布本次 10 個檔案，既有文件／測試精簡保留本機。選題與來源見 [事故保險研究](docs/INSURANCE_ACCIDENT_RESEARCH_2026-10-13.md)。
- 2026-10-13 評論版面與照片說明調整已依業主授權發布，提交 `30cde0d`；Vercel production `dpl_EPJ7S4YDX3dbs8eFEzBh5YSPNVrs` 為 READY，正式域名與 www 已綁定。首頁評論移除星星／日期／副標，前兩則節錄補長並統一兩行及展開截圖高度；原始截圖保留，頁面以 CSS 隱藏星星／時間列。車主心得改為較明顯的綠色底與深色側框；Facebook／Threads 使用藍／黑色。移除首頁 Jimny 合照提示、北投照片來源說明及各車款頁／彈窗的圖片來源文字。最終建置與 `git diff --check` 通過；本機及正式站桌面 1280px／手機 360px 視覺、評論展開收合、照片文字移除均已核對，無橫向溢位或瀏覽器執行錯誤；正式首頁、Jimny、robots、sitemap 回應 200。僅發布 9 個相關程式／資料檔案，既有文件／測試精簡留在本機；未提交真實諮詢。
- 2026-10-13 評論與內容更新已依業主授權發布，提交 `30f06b6`；Vercel production `dpl_CJsPwgff3rrRvLqi924ansfSQXHM` 為 READY 並綁定正式域名。首頁新增三則北投所服務評論與僅含星星／留言的可展開截圖；SWIFT 新增真實車主心得摘要；北投到店頁新增官方門面入口照片，另兩張官方室內照保留素材庫。已通過 HTTP 索引檢查（含建置）、桌面 1280px／手機 360px 視覺及評論展開驗證；正式頁面及四張新增圖片回應 200。GitHub CLI 登入失效，透過已連線 GitHub 工具發布並核對檔案樹與本機測試版相同；未改憑證、未提交真實諮詢。原有文件／測試精簡修改仍保留本機。
- 2026-10-09 安全修補以提交 `18bfd61` 發布至 GitHub `main`；Vercel production 部署 `dpl_44MVS8s6432e6Arv6KKAKiyTKkH7` 為 READY，正式域名與 www 已綁定。本輪僅發布套件修補、安全標頭、圖片來源限制及 `server-only` 邊界；既有文件／測試精簡仍留於本機，未一併提交。
- 依既有部署紀錄，10 月方案於 2026-10-07 以提交 `f892c70` 部署並完成正式驗收；活動至 10/30，台灣時間 `2026-10-31T00:00:00+08:00` 為排他終點。各車款來源與條件由網站資料維護。
- 本機仍有尚未提交的測試精簡：2 項資料／邏輯、1 項 HTTP、諮詢與貸款各桌面／手機，共 7 項。指令必須指定範圍，詳見 [測試清單](docs/TESTING.md)。本次整理保留這批修改。
- 正式署名及 SEO 使用「張鈺漣」，文章自然自稱使用「鈺漣」，以 [AGENTS.md](AGENTS.md) 為準。


## 部署
- 推送、部署、正式設定及自動化變更須取得本次任務的明確授權；歷史發布授權不代表持續授權。
- **平台**：Vercel。2026-11-18 以 CLI 核對目前連結的專案與團隊，團隊方案為 Hobby，專案 Node.js 設定為 24.x。
- **自動部署**: GitHub push → Vercel auto-deploy
- **網域**: `suzuki-taipei.com` → Cloudflare DNS → Vercel SSL
- **商用託管待決策**。Hobby 限個人非商業用途，官方將宣傳商品或服務銷售列為商用。本站提供報價及試乘諮詢，建議由業主選擇可商用的 Vercel 方案或其他主機。本輪唯讀確認方案，沒有更動帳務或部署。[Vercel 使用規範](https://vercel.com/docs/limits/fair-use-guidelines#commercial-usage)


- 發布驗證用 checkout `/Users/1xuan/.codex/worktrees/seo-release-check/suzuki-sales-website` 的本機伺服器已停止。應用程式將它視為本聊天主要 checkout，歸檔被拒；原始專案不是 managed worktree，重新掛回亦被拒，因此保留此乾淨驗證 checkout，不強制刪除。後續維運仍請明確使用原始專案 `/Users/1xuan/side_projects/suzuki-sales-website`。

## Google Business Profile
- 2026-10-13 已透過業主提供的[商家連結](https://maps.app.goo.gl/U3cVJzrEQ2niPrXb7)及登入中的管理介面確認：「Suzuki 汽車顧問 張鈺漣」檔案已存在且本次可管理。地址為北投區承德路六段337號，手機與網站欄位與本站一致；這只確認檔案及操作權限，不代表已確認商家資格符合政策。
- **照片去重已完成**：業主確認永久刪除後，刪除整理前一般相簿編號 1、2、3、4、5、7、8、11，共 8 張重複上傳；留下原編號 6、9、10、12、13、14、15，共 7 張一般照片。分組為 1/2/9、3/13、4/10、5/12、6/11、7/14、8/15；每組保留一張，有瀏覽紀錄者優先保留。管理介面逐張核對移除成功，封面、標誌及工作區原檔保留；公開地圖同步時間未驗收。
- **商家說明已更新**：移除說明內的網址，網站專用欄位維持原連結；補上「賞車與試乘建議提前聯繫，確認接待時間及車款安排。歡迎帶著預算、用車需求與正在比較的車款，一起討論適合您的選擇。」其他服務描述維持。送出時曾顯示待審核，離開前重開管理介面已顯示新版為目前值，待審提示消失；未另以未登入環境驗收公開頁同步。
- 目前每週七天均設為 24 小時營業。業主表示理論上全天可接待，本次未改時間；仍須區分全天可聯繫安排與實際全天到店有人接待，若僅預約制應依真實營運調整，不為曝光填寫不實時段。
- 10/13 盤點原有工作區45件圖片；主要照片／示意圖目錄的40件素材沒有位元完全相同的檔案。另有用途不同但內容相同的 favicon／Suzuki SVG，依既有規則保留。
- **同日後續新增五張照片已上傳**：依業主明確要求，上傳既有 Jimny 車門側面／車頭正面合照2張，以及從官方北投所／北投廠卡片核對的門面入口、展示洽談區、顧客休息區3張。官方三張已由業主確認公司使用授權，保存原圖並另製一般等比例壓縮版，沒有AI修改。一般相簿由去重後7張增為12張；最後檢查兩張合照已無待審標籤、三張場地照仍等候審查，未另驗收未登入公開頁。檔案、來源及處理方式見[素材紀錄](docs/IMAGE_ASSETS.md)；保存於已忽略的 `.business-profile-private/2026-10-13/`，未發布至網站。尚無可核實的停車進出動線照。
- 2026-10-13 再次核對 [Google 商家規範](https://support.google.com/business/answer/3038177?hl=zh-Hant)：企業業務人員不符合個人專業執業人員檔案資格。若此檔案代表經銷商受僱業務個人，須優先確認資格及長期經營方式；本次未擅自更名成展示中心、合併、移除商家或變更管理權限。說明欄不可含連結，營業時間須符合實際接待。
- 後續：先確認檔案資格與實際接待方式，再補據點實拍；對所有真實服務顧客提供同樣的自願[評論連結](https://g.page/r/CbmtXIsqvT1IEBM/review)，不指定星數、不換贈品、不篩選滿意者。每月觀察電話、網站點擊、路線及實際預約來源；本次未代發邀評、刊登廣告或建立自動化。

## 自動化
- Discord #交車照片 → 下載 → commit → push → Vercel deploy
- 以上為既有紀錄；本次未檢查或變更外部排程。
- 網站以 `/api/delivery` 讀取 `public/images/delivery-N.jpg`，編號缺號可以正常運作，不要為了連號刪除或重新命名。

## 諮詢收件

- 前端 → 同站 `/api/notify` → Vercel 私人 Blob 保存後立即回覆成功；Discord、Google 試算表通知與通知狀態儲存透過 Next.js `after` 在回應後執行，不阻塞表單。前端成功只表示已確認保存收件，通知結果須另核對。相同內容重試沿用 UUID，僅首次建立收件觸發通知；UUID 保留於內部核對，成功畫面不再顯示案件編號。
- 伺服器變數：`BLOB_READ_WRITE_TOKEN`、`DISCORD_WEBHOOK_URL`、`GOOGLE_SHEETS_WEBHOOK_URL`，新簽章接收端另需 `GOOGLE_SHEETS_WEBHOOK_SECRET`；全部僅供伺服器使用。`.env.example` 只列空值，真實值不得放入 Git 或文件。新 secret 必須與 Apps Script 的 `CONSULTATION_WEBHOOK_SECRET` property 相同。
- 私人儲存路徑：`consultations/<UUID>.json` 為收件；`delivery/<UUID>.json` 為通知狀態。
- **切換前測試紀錄保留**：2026-10-18 台灣時間 00:39:53，依業主授權透過瀏覽器提交一筆明確標示的測試；UUID `5c171d90-813d-422d-88b8-d3de09467c74`。前端成功、私人 Blob 收件存在，通知紀錄為 `discord: confirmed`、`spreadsheet: unconfirmed`；Discord 介面另核對到同 UUID 單筆訊息。這筆是切換前結果，未改寫為新表成功，也未重送整份表單補此筆通知。
- **新試算表與簽章接收端已啟用**：依業主要求另建私人 Google 試算表與 Apps Script 專案；「諮詢收件」分頁使用 A:J「收件時間、姓名、聯絡方式、想了解車款、購車用途、預算區間、案件編號、處理狀態、最後聯繫、備註」。Google 授權、`setupReceiver()` 執行與 web app v1 部署均已完成；新的 URL 與 secret 已設為 Vercel Production 敏感環境變數，網站亦已發布切換，本機 `.env.local` 同步新伺服器設定且未輸出真實值。接收端來源為 [scripts/google-sheets-receiver.gs](scripts/google-sheets-receiver.gs)，採 HMAC-SHA256、5 分鐘時效、UUID 查重與 ScriptLock，保留手機前導零並阻止公式解讀；setup 只驗證目標表與建立尚不存在的 secret，不寫入案件。網站缺少 secret 時不傳送至試算表，Blob 保存及 Discord 通知各自維持。
- **隔離驗證通過**：一次性記憶體 mock 核對實際 sender／接收端的簽章互通、只新增一列、電話與公式文字、UUID 重送查重、錯誤簽章／過期／錯標題／缺 secret 拒絕，以及 setup 保留既有 secret 且不寫表；該隔離檢查沒有真實網路或通知，也未新增回歸測試。正式接收端另以公開 GET 與未簽章空 JSON 核對，分別回傳 `method_not_allowed`、`invalid_request` 且沒有寫入；Apps Script HTTP 狀態均為 200，須讀取 JSON 拒絕結果，不能把 HTTP 200 當成收件成功。
- **正式收件與新通知全鏈路驗收已結案**：2026-10-18 台灣時間 01:00:44，切換後僅透過正式網站瀏覽器新增一筆驗收案件，UUID `9a7d8f3a-8951-4649-9b8b-aea035f35122`。前端成功、私人 Blob 已保存，通知紀錄的 `discord` 與 `spreadsheet` 均為 `confirmed`；另在 Discord 與新試算表實際核對同 UUID，試算表僅一列。對新接收端以同 UUID 再送一次簽章請求，回覆 `ok: true`、同 `requestId` 與 `duplicate: true`，沒有新增資料列或重送 Discord。新表唯一資料列為第 2 列，H 欄已標記「驗收完成」，J 欄註明「系統驗收資料，請勿回電／不列入有效諮詢」；A:G 與 I 欄維持。舊 Apps Script 撤銷與資料保存政策仍分別追蹤，不影響本次已核實的收件／通知驗收結果。
- `failed`、`unconfirmed`、`not_configured` 或缺少通知紀錄時，先按 UUID 核對接收端，再決定補送。未知結果不自動重送，避免重複通知；缺少通知不代表沒有收件。
- 2026-10-09 透過 Vercel active firewall API 唯讀確認防火牆已啟用，`POST /api/notify` 有每 IP 每 10 分鐘 5 次固定視窗限流；規則未限定 hostname。這是 Vercel 設定，不是程式內限流，也不保證其他平台／環境受保護；未對正式站送請求觸發 429。
- **收件維護流程**：以 UUID 對照 Blob、通知狀態、Discord 及試算表；接收端有缺漏先查證原筆結果，再處理補送，不重新建立同一案件。新表以「處理狀態」追蹤待聯繫／已聯繫／已結案，接待後填「最後聯繫」時間與必要「備註」；保留案件編號，避免破壞查重。後續變更接收端的驗收亦須同時核對四處，不能只看表單成功。
- 更正或刪除案件需同步處理 Blob、Discord 及試算表；測試資料亦依相同方式處理。保存期限、定期清理及未結案件的追蹤時限仍待業務決定，本輪未代訂期限或建立清理自動化。

## 安全現況（2026-10-31 依賴公告待後續更新）

- **11/18 相依套件修補已發布**。正式依賴鎖檔的稽核起始為 5 high、1 moderate，含相依套件連帶計數。本機將 Next.js 16.4.2 升至 16.4.6，Undici 升至 6.29.1。Blob SDK 使用的 cli-config 0.2.4 指定 Zod 4.1.11，因此只對該父套件覆寫至 4.6.6；日後升級時應檢查是否可移除覆寫。完整 npm audit 已降為 0。在封鎖外連的 mock 環境以真實 SDK 核對私人收件寫入、重送讀回原收據與 cli-config schema，正式接收端未操作。[Next.js 版本](https://github.com/vercel/next.js/releases/tag/v16.4.6) · [Zod 公告](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5) · [Undici 公告](https://github.com/advisories/GHSA-xjj6-f33q-929c)
- **10/31 依賴公告紀錄**：鎖定依賴安裝後 `npm audit` 顯示 5 high（含傳遞影響），根因為 zod 4.1.11 與 undici 6.28.1。Zod 只經 Blob／OIDC／cli-config 解析 CLI 設定，表單未使用 Zod 且有 4KB 限制；Undici 用於 Blob，但目的地與 UUID 路徑由伺服器控制，未使用受影響的自訂 TLS callback，未找到一般表單輸入可直接觸發的已證實路徑。這不代表零風險。本次純 SEO 發布維持鎖檔，未執行 force 修正；後續核對 undici ≥6.29.1、zod ≥4.6.6 相容性並做隔離收件驗證。公告：[Zod](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5)、[Undici 編碼](https://github.com/advisories/GHSA-xjj6-f33q-929c)、[TLS callback](https://github.com/advisories/GHSA-2m5v-pch6-74hx)、[TLS 重新協商](https://github.com/advisories/GHSA-qrxm-fqhp-jwvm)。

- **10/22 Next.js 修補已完成本機驗證並發布**：升至當日 npm 最新穩定版 16.4.2，涵蓋 [10/14 官方安全更新](https://nextjs.org/blog/nextjs-security-update-october-14-2026)要求的 16.4.1 修補。React／React DOM 19.2.8 符合新版 peer requirement，本次 RSC 修補隨 Next 內含套件更新，未另升級頂層 React。本站未發現 Cache Components／`use cache` 或 Server Actions，未符合該公告兩項相關攻擊前提；圖片處理的 sharp 已為官方列出的修補版本 0.35.5。這些條件判斷不取代升級；正式站已發布 Next.js 16.4.2，部署建置紀錄已核對。更新前後 `npm audit` 均為 0，僅表示當時依賴資料庫無命中，不能取代官方公告與實際暴露條件核對。
- **10/22 本機 Node.js 已修補，正式 runtime patch 待核實**：[10/21 Node.js 安全公告](https://nodejs.org/en/blog/vulnerability/october-2026-security-releases)包含 Brotli 解碼 RCE（CVE-2026-111497）與 TLS／DNS 等問題，修補版為 22.23.4、24.22.1、26.12.1；本機已升至 26.12.1。正式 Vercel 專案使用 24.x，仍須核對是否已取得 24.22.1 或後續修補版。[Vercel 10/21 公告](https://vercel.com/kb/bulletin/node-js-security-advisory)表示已自動部署 inbound 攻擊的 WAF 防護，受管 runtime 正逐步更新；不能將此公告當成本站 runtime 已更新完成。WAF 不涵蓋函式對外抓取的回應，不能取代 runtime 修補。
- **10/21 PHP 公告不直接適用本站程式**：[PHP 官方公告](https://www.php.net/archive/2026.php#2026-10-21-5)的 CVE-2026-109618／CVE-2026-109619 影響 PHP 網站執行環境；本專案使用 Next.js／Node.js，未發現 PHP 程式或 runtime。
- **10/09 套件修補已發布**：Next.js 16.3.4 → 16.3.8、sharp 0.35.4 → 0.35.5、source-map-js 1.2.1 → 1.2.2。當時 `npm audit` 從 1 critical、2 high 降為 0；這只表示當時依賴公告無命中，不代表全面安全。Next 的 critical `next/og` SVG RCE 必須符合特定輸入條件，本站未使用 `next/og`／`ImageResponse`，未證明本站可遭該攻擊。[Next 修補版本](https://github.com/vercel/next.js/releases/tag/v16.3.8)、[RCE 條件](https://github.com/vercel/next.js/security/advisories/GHSA-vcvr-r3jv-pc5j)。
- `next.config.ts` 加入禁止被其他頁面嵌入、禁止 object、限制 base/form 目的地、`nosniff`、Referrer-Policy、停用不使用的相機／麥克風／定位權限，並移除 X-Powered-By。圖片最佳化只允許 `/images/**`、`/personal/**`，不接受來源查詢字串。私人儲存與通知模組加入 `server-only`，避免日後誤匯入前端。
- CSP 是基礎防護，**尚未限制 script-src，不能宣稱完整阻擋 XSS**。現有 JSON-LD 保留 `<` 跳脫；全面 nonce 策略會影響靜態頁與快取，應另行評估。[OWASP 標頭建議](https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html)、[Next CSP 與渲染限制](https://nextjs.org/docs/app/guides/content-security-policy)。
- **歷史接收端曝光處理進度**：遮蔽掃描確認 Git 歷史曾包含 Discord webhook，以及 Apps Script 端點（曾在頁面原始碼與 `.bak`）；歷史資料仍可取回。2026-10-18 對歷史 Discord webhook 實際 GET 回應 404，已確認該舊端點目前失效，可關閉舊 Discord webhook 有效性的待查項；正式 Discord 收件另由本次測試核對。舊 Apps Script 管理位置尚不明，不能標記已撤銷，仍須找回管理權限並停用舊部署。新私人表與簽章接收端已完成正式切換與驗收，詳見上方「諮詢收件」；只刪檔或清 Git 歷史不能代替端點撤銷。切換前正式環境值與本機值的比對未核實，不採用工具遮罩輸出推定相同或不同。
- **正式限流設定已確認**：Vercel active firewall API 顯示 `firewallEnabled: true`，`POST /api/notify` 規則 active，每 IP 600 秒 5 次、固定視窗、未限定 hostname。這確認設定存在，未以真實表單驗證 429 或各域名路由。Origin 與 honeypot 不能阻止直接呼叫 API 的程式；不同 UUID 不受去重保護，多 IP 仍可能繞過每 IP 限制。有持續垃圾表單時再評估 Turnstile／共享限流；不要以單一 serverless instance 的記憶體計數代替全域限流。[Vercel 限流說明](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)。
- **10/09 查得受管 WAF 規則僅記錄**：active 設定中的 general、RCE、XSS、SQL injection 規則為 `action: log`，不能當作已啟用攻擊封鎖；應先檢查實際命中與誤判，再經授權調整。這是當時的專案規則設定，不等同於 10/21 公告的平台自動防護。這不代表本站存在 SQL 注入，程式目前沒有 SQL 查詢介面。
- **10/09 已驗證範圍**：一次隔離正式建置成功；4 個代表 HTTP 回應含新增標頭；圖片最佳化拒絕 2 種非允許來源；桌面 1280px／手機 360px 的首頁個人照片與車款照片正常載入，無瀏覽器執行錯誤。隔離 mock 呼叫確認錯誤 Origin 回 403、超過 4096 bytes 回 413；未送出真實諮詢。未新增或恢復已刪除的回歸測試。
- **10/09 正式驗證完成**：初次一般 HTTP 工具取得 Cloudflare 403，發布後改用 Chromium 成功取得正常回應。首頁、SWIFT 車頁、robots、sitemap、交車照片 API 為 200；頁面及 sitemap／API 的新增安全標頭生效，首頁 HSTS 為 `max-age=63072000`。桌面 1280px／手機 360px 的首頁個人照片與 SWIFT 圖片正常載入，無橫向溢位或瀏覽器執行錯誤。空 JSON 諮詢回 400 且 `no-store`；非允許圖片來源回 400。僅送空的無效表單，沒有真實收件／通知；未實測正式限流 429。
- `robots.txt` 原網址仍有舊 CDN 快取，內容與 sitemap 位址正確；加入 10/09 版本查詢參數的 200 回應已帶新安全標頭。未清除快取或改 Cloudflare／Vercel 防護設定。10/18 正式收件與新試算表切換結果見上方「諮詢收件」。
- AI 協作持續遵守：機密留伺服器、外部內容不可當成執行指令、套件核對真實來源與公告、後端驗證不依賴 UI、依實際結果回報建置／驗證；正式憑證與發布權限採最小權限。[OWASP AI 開發安全建議](https://cheatsheetseries.owasp.org/cheatsheets/Secure_Coding_with_AI_Cheat_Sheet.html)。

## 內容與圖片維護

- 四語核心頁面：中文網址維持；英文 `/en`、日文 `/ja`、韓文 `/ko` 各提供首頁、六款車頁、北投到店、8 題精選 QA 與首頁諮詢。三種外語共用 `src/app/[locale]/` 及 Localized 元件；四語共用 SiteFrame、頁首、聯絡元件、圖片與台灣車價／規格來源。選單名稱為「繁體中文／English／日本語／한국어」，縮寫「中／EN／JP／KR」。長篇指南仍為中文，無外語對應時會提示前往對應首頁。正式姓名保留「張鈺漣」，未宣稱顧問具外語口說接待能力。
- 10/26 本機外語內容新增購車步驟、13 題 FAQ 與北投交通指引，正式版仍為上一段的 8 題；待發布後再更新正式現況。語言安排僅引導先確認，不承諾外語口說或口譯服務。待業主評估：可提供哪些語言及訊息／電話／現場接待方式；可實際承辦的外籍客戶購車、文件與貸款範圍。資格與證件專文需依確認後的承辦流程及最新官方資料另行查核。長篇指南的翻譯優先順序可依實際外語諮詢需求安排。
- 外語內容範圍以 `src/data/english.ts` 為基準；翻譯位於 `src/data/messages/{en,ja,ko}.json`，由 `src/data/translations.ts` 插值。路由及語言對應集中於 `src/data/locales.ts`。車價及搜尋 Offer 共用 `carVersions()`；規格數值集中於 `src/data/specifications.ts`，各語使用相同數值。介紹、重點及 FAQ 文字仍需隨中文更新同步核對翻譯。原始來源核對日期保留，不以翻譯日期代替查證日期；外語活動區引導洽詢當期方案，沒有另存月度優惠。
- 語言切換共用記憶體中的諮詢草稿及比較車款；重新整理或關閉分頁仍會清除草稿。表單顯示所在語言，但車款、用途與預算沿用既有後端值，收件成功仍須取得私人儲存確認。外語表單限台灣手機號碼，沒有該號碼者可改用 LINE。切換僅保留四種語言皆存在的段落錨點。
- 車款規格／售價及優惠摘要：`src/data/site.ts`；優惠期間與實際核對日期：`src/data/promotions.ts`。2026-10-31 已核對 [11 月總覽](https://www.taiwansuzuki.com.tw/news/671)及各車款當期公告，並依業主授權發布，提交與正式驗收見上方紀錄。未修改車價、重新逐頁驗證規配表或改全站規格／價格核對日期。
- 11 月已核實方案：[SWIFT](https://www.taiwansuzuki.com.tw/news/665)試乘贈 LINE 貼圖、領牌贈丙式車體險（須審核，排除租賃、營業、政府及專案批／標購車）；[S-CROSS](https://www.taiwansuzuki.com.tw/news/667)及 [VITARA](https://www.taiwansuzuki.com.tw/news/668)為 90 萬／84 期／3.50%；[e VITARA](https://www.taiwansuzuki.com.tw/news/669)為 100 萬／84 期／3.50%；[CARRY](https://www.taiwansuzuki.com.tw/news/670)為 40 萬／48 期／3.19%、月付 8,888 元，另有指定車款當車當次購車金上限 10,000 元。貸款均須經銷商及和潤審核，且不得與其他優惠專案併用；CARRY 購車金依 10/30 公告「即日起」至 11/30，與貸款的 10/31 起日分開說明並保留排除資格，未承諾兩方案可併用。[Jimny 當期公告](https://www.taiwansuzuki.com.tw/news/666)未列月度購車金、貸款或贈品，不新增優惠。
- 貸款活動明訂自 `2026-10-31T00:00:00+08:00` 起；SWIFT 公告與優惠圖寫「即日起」，依 10/30 發布日單獨設定為 `2026-10-30T00:00:00+08:00`。11/30 含當日，皆以 `2026-12-01T00:00:00+08:00` 為 exclusive end。10 月舊方案不延長；CARRY 卡片原本不受期限控制的「低月付方案」已改為官方可核實的「三邊開啟貨台」。既有優惠邊界測試已更新並通過（1 項，涵蓋兩種起日及排他終點），未新增測試；`git diff --check` 通過。每月仍須查核並替換活動、條件和來源，期滿隱藏不代表已取得下期方案。
- **待官方確認：e VITARA 贈鞋兌換起日矛盾。** 11 月總覽第 11 點寫 2026/10/31–12/31，車款公告第 4 點卻寫 2026/09/01–12/31；購車／領牌資格皆為 10/31–11/30。正式與本機均暫不刊登贈鞋方案，不擇一推測，也不延用已到期的 10 月贈鞋內容。另總覽的 CARRY 貸款細節連結仍指向 10 月 `/news/640`，已改用內容一致的當期 `/news/670` 作為本站來源。
- 圖片已於上一階段壓縮，車款彈窗／交車照片使用 Next Image；詳見 [素材紀錄](docs/IMAGE_ASSETS.md)。11/18 以 390px Chromium 測正式站，首頁 Google 字型檔與 CSS 約 1.29 MB，Jimny 約 1.34 MB。正式版已移除外部字型，四語頁面採裝置字型。
- `public/personal/dealer-portrait.jpg` 沒有在目前程式引用，但已有備用照片紀錄，本次保留。`favicon.svg` 與 `suzuki-logo.svg` 內容相同，但兩個公開路徑各有用途，保留。

## 例行檢查（2026-09-28 更新）

- 每月：優惠、官網規配表、照片來源及內容核對日期。
- 每次更新：依 [測試清單](docs/TESTING.md) 選擇最小驗證，最後執行 `git diff --check`。文件只查差異格式，純文案／圖片只核對改動處。元件邏輯／樣式／型別／建置設定才建置；HTTP／瀏覽器測試已包含建置，勿重跑。依賴更新另跑 `npm audit`。
- 每次視覺修改：只看受影響處的桌面與手機版面、操作，不額外巡覽全站或檢查無關功能。
- 正式部署後：首頁／robots／sitemap、實際互動、收件及通知狀態；本機通過不能取代正式環境驗收。

## SEO 與內容維護

- 搜尋基準、GA4 啟用紀錄、有效諮詢定義與每週／28 天追蹤，集中於 [SEO 量測作業](docs/SEO_MEASUREMENT.md)。歷史數據不是目前成效，不以 LINE／電話點擊代替有效案件。
- 公開路由與 sitemap 以現行程式產生結果為準，不沿用歷史文件固定頁數；既有 canonical、轉址與公開聯絡路徑須保留。
- 內容來源與選題限制保留於 [購車研究](docs/BUYING_CONTENT_RESEARCH.md)、[Jimny 研究](docs/JIMNY_CONTENT_RESEARCH_2026-10-07.md) 及 [用車圖解研究](docs/CAR_USAGE_RESEARCH_2026-09-27.md)；圖片來源與備用用途見 [素材紀錄](docs/IMAGE_ASSETS.md)。研究文件中的日期與驗收狀態是當時快照。
- 指南維持桌面橫向／手機直向流程、問題式小標與逐步計算；必要費用條件與期限直接顯示，次要補充可收合。保留可驗證來源，不以字數減幅宣稱閱讀或排名改善，不虛構實車經驗。

## 後續優先事項

1. Vercel 已確認為 Hobby，商用託管方案待業主決定；Google Business Profile 已於 10/13 確認存在且可管理，個人業務檔案資格及實際接待時段仍須釐清，詳見上方紀錄。
2. 找回並撤銷歷史 Apps Script 部署；另由業務決定資料保存與未結案件追蹤期限，並檢視 WAF 僅記錄規則的封鎖適用性。新接收端的 Google 授權、正式切換與 Blob／Discord／新試算表全鏈路驗收已於 10/18 結案，歷史 Discord webhook 亦已確認失效；上述獨立待辦保留，詳見上方紀錄。
3. 按實際搜尋資料追蹤 Jimny／SWIFT 等購車意圖頁及選車牌指南收錄；9/27 已提交選車牌索引要求，實際收錄需另查 GSC，不重複提交作為例行操作。
4. 每月核對官方優惠、價格／規配與來源日期；到期只隱藏舊方案，不會自動取得下一期。
5. 字型修改發布後，追蹤行動裝置 Core Web Vitals。再評估中文頁載入外語字典的程式量與按需載入收益；貸款本金／頭期款輸入屬可評估功能，尚非已實作承諾。
