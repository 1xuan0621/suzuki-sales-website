# Suzuki 汽車顧問網站

- 頁首、頁尾、正式資料、署名及 SEO／分享標題用「張鈺漣」`dealer.fullName`。內文、自介和對話用「鈺漣」`dealer.name`。
- 車價、規格和優惠在 `src/data/`，以台灣 Suzuki 官網為準，記下來源和核對日。活動用 `+08:00`，含起點、不含終點。
- 保留各語系 SEO、sitemap 與聯絡路徑。`delivery-N.jpg` 由 API 動態讀取，刪圖前查[素材紀錄](docs/IMAGE_ASSETS.md)，備用圖須經要求才移除。
- 諮詢依請求 ID 去重，保存後才回報成功。通知失敗仍須保留收件。憑證只放伺服器，勿公開 webhook、客戶資料或私人照片。
- 本機可能連到正式服務。[測試](docs/TESTING.md)模擬儲存與通知，瀏覽器攔截 `/api/notify`。只驗證受影響的範圍。
- 有效表單送出、Discord／Sheets 實送、推送、部署或修改正式自動化、Cloudflare、Vercel 都須明確授權。見[維運文件](OPERATIONS.md)。
