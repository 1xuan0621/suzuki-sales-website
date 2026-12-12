import type { Guide } from "./guides";

export const windowTint2026Guide: Guide = {
  slug: "window-tint-2026",
  category: "process",
  audience: "2026 隔熱紙新制",
  title: "2026 新車隔熱紙法規與透光率標準：前擋 70%、前側窗 40% 與查詢步驟",
  description: "2026 年 2 月 28 日起首次領牌新車貼隔熱紙須符合透光率規定。整理一般自小客車前擋 70%、前側窗 40% 標準、合格標識查驗步驟、業務贈送核對重點與交車檢查清單。",
  introduction: "2026 年 2 月 28 日起首次領牌的新車只要貼隔熱紙，一般自小客車前擋風玻璃透光率須達 70% 以上、前側窗須達 40% 以上，並貼有合格標識；不論自費或業務贈送都適用。下訂前先查官方合格名單並寫進報價單最保險。",
  publishedAt: "2026-12-12",
  updatedAt: "2026-12-12",
  reviewedAt: "2026-12-12",
  image: "/images/swift.jpg",
  sourceIds: ["windowTintRules", "windowTintProducts", "consumer", "carSalesContract"],
  sourceNote: "透光率門檻與適用起日依交通部公路局 2026 年新車隔熱紙管理新制整理；合格型號清單持續更新，選購前請以車輛安全審驗中心最新公告為準。",
  relatedSlugs: ["first-car", "license-plate"],
  sections: [
    {
      id: "thresholds",
      step: "看懂透光率標準",
      action: "分清前擋與前側窗門檻",
      title: "哪些車適用？前擋、前側窗與後窗規定差在哪？",
      paragraphs: [
        "自 2026 年 2 月 28 日起首次辦理新領牌照的車輛，若要張貼隔熱紙，須符合交通部公告的可見光透過率標準與合格標識規範。",
      ],
      options: [
        {
          title: "前擋風玻璃",
          answer: "透光率 70% 以上",
          facts: [
            { label: "適用車種", text: "一般自用小客車；須使用合格產品並保留合格標識。" },
            { label: "夜間視線", text: "透光率越高，雨夜行駛與停車時越容易辨識行人與標線。" },
          ],
        },
        {
          title: "前側窗（駕駛／副駕）",
          answer: "透光率 40% 以上",
          facts: [
            { label: "為什麼管制", text: "確保左右轉彎與觀看後視鏡時的視野清晰。" },
            { label: "後側窗與後擋", text: "一般自小客車目前未設該數值門檻；計程車與幼童專用車另依專屬規定辦理。" },
          ],
        },
      ],
      note: "業務贈送或車商配合施工的隔熱紙同樣適用新制，不能因為是贈品就忽略透光率與合格標識。",
    },
    {
      id: "verify-product",
      step: "查詢合格清單",
      action: "用完整型號上網核對",
      title: "怎麼確認想貼的隔熱紙合不合格？三步驟查官方名單",
      paragraphs: [
        "不要只憑舊論壇貼文或口頭推薦判斷。合格名單會隨送驗進度更新，最準的方法是拿完整型號直接查官方清單。",
      ],
      points: [
        { label: "第一步：索取完整型號", text: "向業務或施工店家確認每一面車窗的廠牌、系列與完整型號（例如前擋與車身常為不同型號）。" },
        { label: "第二步：查詢官方合格產品清單", text: "前往車輛安全審驗中心隔熱紙合格產品查詢頁面，逐一比對型號與對應透光率。" },
        { label: "第三步：確認施工後保留合格標識", text: "合格產品須具對應合格標識，交車驗車時可一併確認位置不影響視線。" },
      ],
      link: { href: "https://www.car-safety.org.tw/car_safety/TemplateTwoContent?OpID=536", label: "前往車輛安全審驗中心查詢合格隔熱紙產品" },
    },
    {
      id: "contract-checklist",
      step: "報價單與交車驗收",
      action: "把型號寫進訂單並現場檢查",
      title: "訂車報價單與交車當天要核對哪些事？",
      paragraphs: [
        "報價單只寫「送全車隔熱紙」無法確認是否符合法規，也沒有辦法核對實際施工品項。",
      ],
      points: [
        { label: "分車窗寫明型號與保固", text: "在訂單或配件明細上分別列出前擋、前側窗、後側窗與後擋的廠牌、型號、透光率、費用及保固窗口。" },
        { label: "避開攝影機與感測器區域", text: "現售新車前擋多配備主動安全鏡頭與感測器，請施工師傅依車主手冊避開不可遮蔽區域，並確認金屬膜是否影響 eTag 或導航訊號。" },
        { label: "交車當場核對與留存保固卡", text: "檢查玻璃邊緣有無氣泡或刮傷、確認型號與合格標識，並收好施工保固證明。" },
      ],
      link: { href: "/guides/first-car#contract", label: "看完整的購車報價單核對清單" },
    },
  ],
};

export const carTaxSubsidyGuide: Guide = {
  slug: "car-tax-subsidy",
  category: "process",
  audience: "買車貨物稅減徵 10 萬",
  title: "2026 買新車貨物稅減徵最高 10 萬怎麼算？新購 5 萬＋汰舊換新 5 萬條件與試算",
  description: "沒有舊車也能減稅 5 萬嗎？整理財政部延長至 2030 年底的貨物稅減徵規定：2,000cc 以下新購小客車 5 萬、汰舊換新 5 萬疊加條件、6 個月期限與交車現金流算例。",
  introduction: "依財政部現行《貨物稅條例》第 12 條之 5，減徵期限已延長至 2030 年 12 月 31 日。購買 2,000cc 以下新小客車最高減徵 5 萬元（自 2025/9/7 起免舊車即可適用）；若同時符合汰舊換新條件，可再疊加最高 5 萬元，合計最高 10 萬元，但受該車實際已繳貨物稅額限制。",
  publishedAt: "2026-12-12",
  updatedAt: "2026-12-12",
  reviewedAt: "2026-12-12",
  image: "/images/vitara.jpg",
  sourceIds: ["tax", "tradeInTax", "commodityTaxLaw", "registration"],
  sourceNote: "減徵資格、稅額上限與送件期限依財政部及國稅局最新公告為準；純電動車、小貨車或特殊用途車輛之適用條件須另行確認。",
  relatedSlugs: ["trade-in", "first-car"],
  relatedCars: ["swift", "vitara", "s-cross"],
  sections: [
    {
      id: "two-parts",
      step: "分清兩筆減徵",
      action: "新購 5 萬與汰舊 5 萬分開看",
      title: "沒有舊車也能折 5 萬？兩項減徵怎麼疊加？",
      paragraphs: [
        "新購小客車減徵與汰舊換新是兩組獨立條件，符合單項可申請最高 5 萬元，同時符合兩項最高可疊加至 10 萬元，但減徵總額不會超過該輛新車實際已繳納的貨物稅額。",
      ],
      options: [
        {
          title: "新購 2,000cc 以下小客車",
          answer: "最高減徵 5 萬元",
          facts: [
            { label: "需不需要舊車", text: "不需要。自 2025 年 9 月 7 日起購買並完成新領牌照登記即適用。" },
            { label: "適用期間", text: "修法延長至民國 119 年（2030 年）12 月 31 日止。" },
          ],
        },
        {
          title: "汰舊換新減徵",
          answer: "另最高減徵 5 萬元",
          facts: [
            { label: "疊加條件", text: "報廢或出口符合車齡與持有條件之舊車，並於前後 6 個月內完成新車領牌。" },
            { label: "車種提醒", text: "純電動車（如 eVitara）與小貨車（如 Carry）之貨物稅減免規則不同，購車前請承辦人逐項核對。" },
          ],
        },
      ],
      note: "比較兩張購車報價單時，務必先問清楚「報價是否已先把政府貨物稅減徵扣除」，避免把政府退稅誤當成額外車商折價。",
    },
    {
      id: "calculation",
      step: "看懂現金流",
      action: "退稅入帳前仍需備妥交車款",
      title: "算給你看：買 73 萬新車，有無舊車各省多少？",
      paragraphs: [
        "減徵款項是透過車商向國稅局或海關申請退還，入帳需要作業時間。規劃自備款時，先確認車商是「核撥後退還」還是「合約約定先行折抵」。",
      ],
      calculation: {
        title: "以建議售價 73 萬元、2,000cc 以下小客車為例（假設已繳貨物稅足夠）",
        context: "以下僅展示兩項減徵之上限算法，不含保險、領牌費、配件與車商折讓。",
        steps: [
          {
            title: "情況 A：名下沒有舊車，只符合新購小客車減徵",
            rows: [
              { label: "範例車價", value: "730,000 元" },
              { label: "新購 2,000cc 以下貨物稅減徵（上限）", value: "50,000 元", operation: "subtract" },
            ],
            result: { label: "扣減後淨車價參考", value: "680,000 元" },
          },
          {
            title: "情況 B：同時報廢符合條件之 10 年以上舊車",
            rows: [
              { label: "情況 A 扣減後車價", value: "680,000 元" },
              { label: "汰舊換新貨物稅減徵（上限）", value: "50,000 元", operation: "subtract" },
            ],
            result: { label: "兩項疊加後淨車價參考", value: "630,000 元" },
            explanation: "實際可退金額以該車完稅證明所載貨物稅額為上限；若舊車賣給中古車商而非報廢／出口，則不適用汰舊換新 5 萬元。",
          },
        ],
        notice: {
          title: "提醒：舊車出售 vs 報廢只能二選一",
          text: "如果舊車中古行情高於「報廢回收金＋5 萬元減稅」，直接出售舊車反而比較划算。",
        },
      },
      link: { href: "/guides/trade-in#tax", label: "比較舊車出售與報廢換購哪一種划算" },
    },
    {
      id: "old-car-rules",
      step: "汰舊換新四條件",
      action: "核對車齡、親等與 6 個月時限",
      title: "申請汰舊換新 5 萬元，舊車必須符合哪四件事？",
      paragraphs: [
        "四項條件須同時成立，其中最容易出錯的是「6 個月時間差」與「持有滿 1 年」的起算日。",
      ],
      points: [
        { label: "出廠滿 10 年以上", text: "舊小客車、小貨車或小客貨兩用車須出廠滿 10 年以上。" },
        { label: "登記滿 1 年以上", text: "舊車須在舊車主名下登記滿 1 年以上，過戶後未滿 1 年即報廢不符合資格。" },
        { label: "本人、配偶或二親等內親屬", text: "新車主與舊車主不必是同一人，但須為本人、配偶或二親等以內親屬（父母、子女、兄弟姊妹、祖父母、孫子女等）。" },
        { label: "報廢與新領牌前後 6 個月內", text: "先買新車再報廢，或先報廢再買新車都可以，但兩者日期相距不得超過 6 個月。" },
      ],
    },
    {
      id: "documents",
      step: "準備申請文件",
      action: "由車商統一送件並追蹤入帳",
      title: "辦減徵要準備哪些文件？",
      paragraphs: [
        "實務上多由購車經銷商協助彙整向國稅局或海關送件，交車前可先備妥以下資料。",
      ],
      points: [
        { label: "舊車報廢文件（申請汰舊換新時）", text: "監理機關核發之車輛異動登記書（報廢）、環保署廢車回收管制三聯單、舊車行照影本（或持有期間證明）。" },
        { label: "新車與身分文件", text: "新車領牌登記書、新車貨物稅完稅證明；新舊車主非同一人時，另附戶口名簿等親屬關係證明。" },
      ],
      link: { href: "/tools/car-ownership-cost", label: "算完購車減稅，接著試算每年養車成本" },
    },
  ],
};

export const swiftVsFitMazda2Guide: Guide = {
  slug: "swift-vs-fit-mazda2",
  category: "selection",
  audience: "Swift vs FIT vs Mazda2",
  title: "Swift vs Honda FIT vs Mazda2 怎麼選？2026 台灣小車價格、動力、空間與稅費比較",
  description: "70–85 萬日系掀背小車三強對決！從台灣建議售價、輕油電／e:HEV／自然進氣動力、車身尺寸、機械車位停車到每年牌照稅與燃料費，一次比較 Swift、FIT 與 Mazda2。",
  introduction: "預算落在 65–85 萬想買日系五門小車，多數買家會在 Suzuki Swift、Honda FIT 與 Mazda2 之間猶豫。三台車都不用插電，但定位很清楚：Swift 主打最短車身、輕油電省油與 1,197cc 低稅金；FIT 強在後座 Ultra Seat 空間變化與 e:HEV 油電；Mazda2 則以親民門檻與 1.5L 四缸 6 速手自排吸引用戶。",
  publishedAt: "2026-12-12",
  updatedAt: "2026-12-12",
  reviewedAt: "2026-12-12",
  image: "/images/swift.jpg",
  sourceIds: ["swift", "swiftSpecs", "fit", "mazda2", "energyLabel", "licenseTaxTable", "fuelFeeRules"],
  sourceNote: "Swift 數據依 Taiwan Suzuki 現行規配表；Honda FIT 與 Mazda2 參考售價與規格依 2026 年台灣各品牌公開資訊於 2026-12-12 核對，實際車價、編成與促銷以各原廠最新公告為準。",
  relatedSlugs: ["first-car", "powertrain-choice"],
  relatedCars: ["swift", "s-cross"],
  sections: [
    {
      id: "spec-table",
      step: "核心規格對照",
      action: "先看價格、動力與年度稅費",
      title: "Swift、Honda FIT、Mazda2 一表看懂關鍵差異",
      paragraphs: [
        "除了比較車價，長期養車還要把排氣量級距與油耗一起算進去。Swift 是三車中唯一落在 601–1,200cc 級距的車款，每年牌照稅加公路養管費只要 8,640 元。",
      ],
      comparison: {
        caption: "2026 台灣日系掀背小車核心條件比較",
        columns: ["SUZUKI Swift", "Honda FIT", "Mazda2（淬鍊版）"],
        rows: [
          { label: "台灣參考建議售價", values: ["73 萬起", "汽油 75.9 萬起／e:HEV 油電 82.9 萬起", "64.9 萬"] },
          { label: "動力與變速箱", values: ["1.2L 三缸 + 12V 輕油電／CVT", "1.5L 汽油／1.5L e:HEV 雙馬達油電", "1.5L 四缸自然進氣／6 速手自排"] },
          { label: "排氣量與年度稅費", values: ["1,197cc｜全年 8,640 元", "1.5L 級距｜全年 11,920 元", "1.5L 級距｜全年 11,920 元"] },
          { label: "車長與市區迴轉", values: ["車長 3,860 mm／迴轉半徑 4.8 m", "五門掀背（Ultra Seat 多變座椅）", "車長約 4,080 mm／迴轉半徑 4.8 m"] },
          { label: "官方平均油耗", values: ["24.5 km/L（官方能源效率）", "依汽油／e:HEV 版本而異", "17.9 km/L"] },
          { label: "最突出的強項", values: ["車身最短好停、省油又省稅金", "後座上掀與前倒，裝高物最彈性", "入手門檻低、四缸有段自排手感"] },
        ],
        note: "牌照稅＋公路養管費（原汽燃費）：601–1,200cc 為 4,320＋4,320＝8,640 元；1,201–1,800cc 為 7,120＋4,800＝11,920 元。",
      },
    },
    {
      id: "five-year-tax",
      step: "算長期稅費差",
      action: "把 5 年固定稅金攤開來算",
      title: "排氣量差一個級距，開 5 年光稅金差多少？",
      paragraphs: [
        "1.2L 與 1.5L 在台灣剛好跨過 1,200cc 的稅金門檻，即使一年里程不高，這筆固定費用每年都會發生。",
      ],
      calculation: {
        title: "5 年固定稅費差額（僅比較牌照稅＋公路養管費）",
        context: "比較 601–1,200cc（Swift）與 1,201–1,800cc（FIT／Mazda2）之台灣自用小客車年度固定稅費。",
        steps: [
          {
            title: "先看每年固定稅費差距",
            rows: [
              { label: "1,201–1,800cc 每年稅費", value: "11,920 元" },
              { label: "601–1,200cc 每年稅費", value: "8,640 元", operation: "subtract" },
            ],
            result: { label: "每年少繳", value: "3,280 元" },
          },
          {
            title: "持有 5 年累積差額",
            rows: [
              { label: "5 年累積稅費差（3,280 × 5）", value: "16,400 元" },
            ],
            result: { label: "5 年省下稅金", value: "16,400 元" },
            explanation: "若再搭配年里程與實際油耗計算油錢，總持有成本差異會更清楚；可使用下方養車成本計算機自行套入里程比較。",
          },
        ],
      },
      link: { href: "/tools/car-ownership-cost", label: "用台灣養車成本計算機直接套入你的年里程" },
    },
    {
      id: "how-to-choose",
      step: "依情境挑選",
      action: "帶實物與家人同條件試乘",
      title: "三台車各自適合哪一種買家？",
      paragraphs: [
        "規格表只能幫你縮小範圍，真正決定滿意度的是你每天停車、載物與開起來的感受。",
      ],
      points: [
        { label: "重視雙北巷弄與機械車位：優先試 Swift", text: "車長 386 cm、車高 148 cm，對限高 155 cm 的常見機械車位特別友善，同時兼顧 24.5 km/L 官方油耗與低稅金。", link: { href: "/tools/parking-check", label: "用機械車位檢測工具輸入你的車位尺寸" } },
        { label: "常載高大物品或重視後座變化：一起看 Honda FIT", text: "若常載盆栽、折疊腳踏車或需要低速純電行駛感受（e:HEV），可把 FIT 列入同天試乘清單。" },
        { label: "偏好四缸引擎與有段自排、預算先決：比較 Mazda2", text: "若你在意低轉速四缸運轉手感與 6 速自排換檔節奏，建議用相近路線與冷氣設定同日比較怠速與起步感受。" },
      ],
      link: { href: "/cars/swift", label: "查看 SUZUKI Swift 完整規格、3D 車色與試乘重點" },
    },
  ],
};

export const exposureGuides: Guide[] = [
  windowTint2026Guide,
  carTaxSubsidyGuide,
  swiftVsFitMazda2Guide,
];
