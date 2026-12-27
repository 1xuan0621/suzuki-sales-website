import { dealer, type CarId } from "./site";
import type { ContentSourceId } from "./content-sources";
import { emergencyFaqs } from "./emergency-faqs";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  reviewedAt?: string;
  points?: string[];
  table?: { caption: string; columns: string[]; rows: string[][] };
  sourceIds: ContentSourceId[];
  links?: { href: string; label: string }[];
}

export const faqPage = {
  updatedAt: "2026-12-28",
  title: `常見 QA｜購車、事故保險與 SUZUKI 車型問題｜${dealer.fullName}`,
  description: "整理 SUZUKI 購車報價、訂金貸款、2026 隔熱紙規定、交車領牌、保養胎壓，以及停車被撞、飛石、爆胎、泡水與借車出險等車主常見問題。",
};

export const generalFaqGroups: { id: string; title: string; items: FaqItem[] }[] = [
  { id: "selection", title: "選車與用車需求", items: [
    { id: "suv-or-hatchback", question: "小家庭一定要買休旅車嗎？掀背小車夠不夠？", answer: "一至兩人市區通勤、以好停車為優先，可以先看 Swift；後座直立有 265 L 行李廂空間。經常全家出遊、要同時放嬰兒車和行李，優先比較 S-Cross 的 430–440 L 行李廂（依椅背角度）。如果後座要裝兩張安全座椅再加一位大人，一定要把座椅實際裝好再試坐，因為標示五人座不代表三個座位一樣寬。", reviewedAt: "2026-10-31", sourceIds: ["swift", "sCross"], links: [{ href: "/guides/suv-selection", label: "比較家庭用車的空間與動力" }] },
    { id: "two-child-seats", question: "後座放兩張安全座椅，中間還能坐大人嗎？", answer: "不能只看標示五人座就判斷坐得下。把兩張安全座椅實際裝好後，直接請大人坐進中間，確認肩膀會不會太擠、安全帶扣具好不好扣。安裝位置和固定方式一定要照車輛及安全座椅手冊，不要為了擠空間硬移固定點。", sourceIds: [], links: [{ href: "/guides/suv-selection#seating", label: "帶家人試坐時確認這幾件事" }] },
    { id: "hybrid-payback", question: "一年只開五千公里，買油電就不划算嗎？", answer: "只為省油而多付車價，年里程少時較難回收。假設兩車價差 6 萬元、油耗分別 15 與 20 km/L、油價 30 元/L，一年開 5,000 公里只省 2,500 元油錢，要 24 年才抵銷價差；選車仍可把起步感受與乘坐需求一起考慮。", sourceIds: ["energyLabel"], links: [{ href: "/guides/powertrain-choice#cost", label: "看油電成本與回本算式範例" }] },
    { id: "hybrid-plug", question: "輕油電、一般油電、純電都要插電嗎？", answer: "Swift、Vitara、S-Cross 的輕油電都不用插電，加汽油即可；減速時回收電能，再用來輔助引擎。一般 HEV 油電也不用插電。eVitara 是純電車，要用充電設備補電；PHEV 則同時有油箱與外接充電功能。沒有固定充電位置、想維持加油習慣的人，可先選汽油或免插電油電。", reviewedAt: "2026-10-31", sourceIds: ["swift", "vitara", "sCross", "fit", "eVitara"], links: [{ href: "/guides/powertrain-choice#systems", label: "一次看懂動力系統差異" }] },
    { id: "suv-motion", question: "休旅車後座一定比較晃，或比較容易暈車嗎？", answer: "不一定，後座舒適度也受座椅、懸吊與路況影響。讓常坐車的家人坐後座，以相近路線比較起步、煞車、過彎與路面震動，比只看車型分類更實用。", sourceIds: [], links: [{ href: "/guides/suv-selection#test-drive", label: "如何安排有比較基準的試乘" }] },
  ] },
  { id: "budget", title: "預算與付款", items: [
    { id: "total-cost", question: "網頁車價就是交車總價嗎？還有哪些費用？", answer: "不是，網頁上是建議售價。真正把車開回家，還要加上保險、領牌稅費、加選配件，以及貸款手續費或外縣市運費（視個人需求）。核對報價單時把明細逐項加總就好，已經包含的項目不會重複算，付過的訂金也會扣抵車款。", sourceIds: ["consumer", "registration"], links: [{ href: "/guides/first-car#budget", label: "看購車預算與試算範例" }] },
    { id: "cash-or-loan", question: "現金、零利率或低月付，哪一種比較划算？", answer: "先問清楚各方案的實際車價有沒有差，再把頭期款、全部月付金、尾款和手續費加起來比總支出。低月付可能只是拉長期數或把金額留到後面；零利率也要留意車價折扣差異。同時把總費用年百分率、提前清償條件和自己的現金週轉需求一起評估。", sourceIds: ["loan"], links: [{ href: "/guides/first-car#payment", label: "看貸款與保險比較清單" }, { href: "/tools/car-loan-calculator#loan-offers", label: "試算零利率與現金折扣的總支出" }] },
    { id: "insurance-coverage", question: "只買強制險夠嗎？「全險」到底包含什麼？", answer: "不夠。強制險只賠對方人身傷亡的基本額度，完全不賠修車費。撞到別人的車要看第三人財損責任險，修自己的車看車體險；另外「全險」並不是固定保單組合，比價時一定要逐項列出險種、保額與自負額。", sourceIds: ["insurance", "autoInsuranceCurrent"], links: [{ href: "/guides/car-insurance-basics", label: "用四種損失看懂強制險、第三人與超額" }] },
    { id: "insurance-choice", question: "買新車一定要跟業務買乙式車險嗎？", answer: "不必。領牌必備的是有效強制險，乙式和其他車險都可以自由選擇通路。如果想比較業務報價和自行網路投保，用相同的險種、保額、自負額和駕駛條件報價才準；若特定貸款或優惠附帶保險條件，也可以請顧問寫明條件及不搭配時的價格再決定。", reviewedAt: "2026-10-03", sourceIds: ["carSalesContract", "insurance", "registration", "autoInsurance"], links: [{ href: "/guides/car-damage-insurance", label: "甲、乙、丙式情境比較" }, { href: "/guides/car-insurance-quote#buying-channel", label: "業務與網路投保怎麼比" }] },
  ] },
  { id: "order", title: "看車與訂車", items: [
    { id: "test-drive-booking", question: "試乘一定要先預約嗎？到北投所可以停車嗎？", answer: "建議先預約，才能先幫你安排想試的車款與時段。北投所現場有免費停車位，抵達後會有現場人員引導；在網站留下聯絡方式後，鈺漣會再回覆跟你確認時間。", sourceIds: [], links: [{ href: "/visit/beitou", label: "查看北投所交通與試乘預約" }] },
    { id: "deposit", question: "付了訂金可以退嗎？貸款沒過怎麼辦？", answer: "訂金能不能退，要看取消原因和合約怎麼約定。如果擔心貸款沒過、額度不夠或利率不如預期，下訂時就能先寫清楚處理方式，以及已施工配件怎麼計算；合約和訂金收據記得留好，雙方都有保障。", sourceIds: ["consumer"], links: [{ href: "/guides/first-car#contract", label: "看訂車前合約核對清單" }] },
    { id: "model-year", question: "年式、出廠年份和領牌日期有什麼不同？", answer: "年式代表款式與配備版本，出廠年月是車子生產的時間，領牌日則是車籍登記日。報價單上把這三項分開寫清楚，並確認是否為未領牌新車、配備內容與保固起算日。", sourceIds: ["consumer"], links: [{ href: "/guides/first-car#contract", label: "了解報價與車輛身分核對" }] },
    { id: "window-tint", question: "2026 年新車隔熱紙怎麼選？業務送的也要符合規定嗎？", answer: "2026 年 2 月 28 日起首次領牌的新車只要貼隔熱紙，一般自小客車的前擋透光率須達 70% 以上、前側窗須達 40% 以上，並貼有合格標識——業務送的也一樣。一般車的後側窗與後擋目前沒有這項數值門檻，計程車與幼童專用車則另有規定。", reviewedAt: "2026-10-03", points: ["報價單或訂單要寫明每一面車窗的隔熱紙廠牌、完整型號、透光率、費用及施工保固；只寫「送隔熱紙」四個字沒辦法核對。", "用完整型號到官方合格產品清單查詢；名單會持續更新，別用舊貼文的推薦名單判斷。", "交車時核對實際型號與合格標識，夜間或雨天留意視線；前擋有攝影機或感測器的區域，請施工師傅依車主手冊避開不可遮蔽位置。"], sourceIds: ["windowTintRules", "windowTintProducts"], links: [{ href: "/guides/first-car#contract", label: "看報價單還要寫清哪些配件" }] },
    { id: "waiting-time", question: "訂車後多久能交？有車是不是就能馬上領？", answer: "就算有現車，通常也還要跑完付款或核貸、備齊證件、領牌和貼隔熱紙／裝配件等流程，沒辦法當天立刻開走。如果有特定想用車的日期，下訂時先說好，並把車色版本、交車期限和延誤處理寫進訂單。", sourceIds: [], links: [{ href: "/guides/first-car#paperwork", label: "看訂車到交車的安排" }] },
  ] },
  { id: "delivery", title: "領牌與交車", items: [
    { id: "payment-inspection", question: "要先付尾款還是先驗車？領牌前能看車嗎？", answer: "付款、看車、領牌的順序可以在簽約時先講好。希望領牌前先看實車，就把指定車輛、看車時間和付款條件寫進訂單；交車當天再逐項點交，若有待處理事項當場白紙黑字記下來。", sourceIds: ["consumer"], links: [{ href: "/guides/first-car#paperwork", label: "看付款與領牌前的安排" }] },
    { id: "registration-documents", question: "領牌要準備什麼？證件什麼時候交？", answer: "個人、公司行號或委託代辦要準備的文件不太一樣，一般個人需要身分證件、印章、發票、強制險與車輛出廠完稅資料等，承辦時會給你完整清單。交出證件前都會先講好用途與歸還日期；本站諮詢表單完全不用填證件或銀行帳號。", sourceIds: ["registration"], links: [{ href: "/guides/first-car#paperwork", label: "看領牌文件與交車準備" }, { href: "/guides/license-plate", label: "車牌怎麼選？看費用、競標與領牌期限" }] },
    { id: "remote-purchase", question: "住外縣市也能買嗎？可以送到家嗎？", answer: "可以！很多外縣市車主都是先用 LINE 談車款和報價。外縣市交車會依你的地點安排運送，交車地點、日期、運費、運送保險與現場驗收方式都會事先寫進約定。", sourceIds: [], links: [{ href: "/guides/first-car#paperwork", label: "看跨縣市購車與交車流程" }] },
  ] },
  { id: "ownership", title: "換車與售後", items: [
    { id: "local-service", question: "在台北買車，之後保養一定要回台北嗎？", answer: "保養可預約就近的 Suzuki 官方保修據點，不必回台北。購車贈送的保養或經銷商專案，則看約定的使用門市；保固與加裝配件依各自文件辦理。", sourceIds: ["service"], links: [{ href: "/guides/first-car#paperwork", label: "看跨縣市交車安排" }] },
    { id: "trade-in-tax", question: "沒有舊車也能減稅嗎？換購一定能折 10 萬嗎？", answer: "新購小客車減稅與汰舊換新是兩組條件。依財政部現行規則，符合條件的新購 2,000cc 以下小客車可減徵最高 5 萬元；符合汰舊換新可另申請最高 5 萬元，合計受已繳貨物稅額限制。純電車、小貨車等須另核對，不是每台車都能折 10 萬。", sourceIds: ["tax"], links: [{ href: "/guides/trade-in#tax", label: "看舊車換購與減稅注意事項" }] },
  ] },
  { id: "maintenance", title: "保養與日常檢查", items: [
    { id: "maintenance-low-mileage", question: "半年開不到三千公里，也要保養嗎？", answer: "若保養表採「時間或里程先到者」，即使半年不到三千公里，時間到仍要保養。首次檢查與後續定保分開看，以自己車型、年式的台灣隨車保養表為準。", sourceIds: ["maintenancePrinciples", "service"], links: [{ href: "/guides/car-maintenance#schedule", label: "找到自己適用的保養週期" }] },
    { id: "maintenance-extras", question: "保養單上的清潔、添加劑都一定要做嗎？", answer: "不一定，不用全部照單全收。保養工單可以分成三類：手冊到期該換的、檢查出真有磨耗要修的，以及自選的清潔／添加劑。自選項目可以自己決定要不要做；任何追加維修也應先講清楚價格、經你同意再施工。", sourceIds: ["repairConsent"], links: [{ href: "/guides/car-maintenance#work-order", label: "把保養工單分成三類來看" }] },
    { id: "tire-pressure", question: "胎壓要打多少？可以跟別台車一樣嗎？", answer: "每台車標準胎壓不同，別直接照別人的數字打，也不要把輪胎側壁印的「最大承受胎壓」當建議值。打開駕駛座車門框看原廠貼紙（或查車主手冊），在冷胎時量測並留意前後輪與單位；看不懂時，直接請服務廠幫忙核對就好。", sourceIds: ["tirePressure"], links: [{ href: "/guides/car-maintenance#daily-checks", label: "查看日常檢查與紀錄清單" }] },
    { id: "tire-replacement", question: "第一次換輪胎，幾公里或幾年一定要換？", answer: "沒有適用所有車的固定公里數。先看四輪最淺胎紋與磨耗指示點，再看胎側是否有裂傷、鼓包或異常變形，以及製造日期與使用狀況。交通部建議輪胎從製造日起最長使用 10 年，並非保證 10 年內都安全。胎紋任一點不足 1.6 mm 不得行駛高速或快速公路；雨天抓地和排水可能在磨到下限前就變差，有疑慮應請專業人員檢查。", reviewedAt: "2026-10-03", points: ["請技師量四輪胎紋、指出是否偏磨，說明是調整胎壓、檢查定位，還是需要換胎。", "輪胎破損、胎壓持續下降或行駛異常時，先安全停車尋求協助，不靠補氣或只看胎紋判定能繼續開。"], sourceIds: ["tireSafety", "tireAge", "tireManufacturerAdvice", "tireReplacement"], links: [{ href: "/guides/car-maintenance#daily-checks", label: "平常怎麼檢查輪胎與胎壓" }] },
    { id: "tire-pair", question: "只換兩條輪胎可以嗎？新胎要放前輪還是後輪？", answer: "先看另外兩條的胎紋、胎齡與損傷，不能只因兩條看起來還有紋就保留。輪胎廠建議四條一致；若經檢查只換兩條，至少同軸成對，尺寸與類型須符合原車規格，新胎通常裝後軸以維持濕地穩定。四驅車更要先依車主手冊及服務廠確認四輪規格與磨耗差，不能直接套用一般換兩條的做法。", reviewedAt: "2026-10-03", points: ["帶車主手冊或車門標示，請店家列明新胎尺寸、載重與速度指數、完整型號、製造日期及含安裝的總價。", "問清楚新胎安裝位置、是否需要檢查定位與胎壓警示系統，施工後核對工單；選安靜、耐磨或濕地表現時，以自己常走路況排序。"], sourceIds: ["tireReplacement", "tireManufacturerAdvice"], links: [{ href: "/faq#tire-replacement", label: "先看自己的輪胎是否該換" }, { href: "/faq#tire-pressure", label: "確認適用的冷胎胎壓" }] },
    { id: "ev-maintenance", question: "油電車少換機油、純電車不用保養，是真的嗎？", answer: "油電車仍有汽油引擎，機油依保養表更換。純電車沒有引擎機油，輪胎、煞車等仍需定期檢查；各項週期看自己的車主手冊。", sourceIds: ["maintenancePrinciples", "service"], links: [{ href: "/guides/car-maintenance#powertrain", label: "不同動力的保養差別" }] },
    { id: "battery-life", question: "油電或電動車的電池，保固到期就得換嗎？", answer: "不用因保固到期就換電池。是否更換取決於檢測與車況；一般供電電瓶、輕油電電池和純電動力電池也有不同的檢查與更換項目。", sourceIds: [], links: [{ href: "/guides/powertrain-choice#decision", label: "選車前要問清楚哪些電池條件？" }] },
  ] },
  { id: "emergency", title: "事故與保險", items: emergencyFaqs },
];

const suvTable = {
  caption: "Vitara 與 S-Cross：動力、驅動與行李空間",
  columns: ["比較項目", "Vitara", "S-Cross"],
  rows: [
    ["動力", "1.4L 渦輪、48V 輕油電", "1.4L 渦輪、48V 輕油電"],
    ["驅動", "ALLGRIP 四驅", "前輪驅動"],
    ["後座直立行李空間", "375 L", "430–440 L（依椅背角度）"],
    ["適合優先考慮的需求", "需要四驅、常遇低抓地路面", "家庭出遊、嬰兒車與行李載物"],
  ],
};

export const carFaqs: Record<CarId, FaqItem[]> = {
  swift: [
    { id: "swift-vs-small-cars", question: "Swift、Mazda2 和 FIT，小車怎麼選？", answer: "市區通勤、巷弄停車優先，可先看車長 3.86 m、迴轉半徑 4.8 m 的 Swift，搭配 1.2L 輕油電與 CVT；偏好汽油四缸與有段自排，可比較 Mazda2 的 1.5L／6 速手自排。常載高物品則試試 FIT 後座上掀與前倒；FIT 可選汽油或具純電驅動模式的 e:HEV，這三款都不用外接充電。", points: ["帶自己的摺疊推車、吉他或行李試放，保留乘客與兒童安全座椅的位置，確認尾門可關閉，別只比行李廂公升數。", "用相近路線、車速與冷氣設定試乘，分別感受停等、起步與巡航的振動和噪音，讓常同行的家人一起坐。", "先比較含配件、保險與領牌費的完整報價，再按年里程估油錢，另列稅費、保養與耗材；購車價差不等於日後一定能省回的油錢。"], reviewedAt: "2026-11-05", table: { caption: "Swift 與 Honda FIT：依台灣版本整理的選車重點", columns: ["比較項目", "Swift", "Honda FIT"], rows: [["動力選擇", "1.2L、12V 輕油電", "1.5L 汽油／e:HEV 油電"], ["座椅與載物", "後座直立 265 L、傾倒 579 L", "後座可上掀、前倒，適合高物品與多種裝載方式"], ["選擇重點", "車長 3.86 m，偏重市區通勤與好停車", "偏重後座與載物彈性，可選 e:HEV 油電"]] }, sourceIds: ["swift", "swiftSpecs", "mazda2", "fit"], links: [{ href: "/guides/first-car#budget", label: "把完整購車與養車成本也算進去" }] },
    { id: "swift-hybrid", question: "Swift 輕油電需要充電嗎？和一般油電一樣嗎？", answer: "不用充電，日常加汽油即可。Swift 的 1.2L 引擎搭配 12V 輕油電與 CVT，減速時回收電能，起步與加速時輔助引擎。它以引擎驅動為主；如果想要一般油電那種低速純電行駛模式，可一起比較 FIT e:HEV。", reviewedAt: "2026-10-31", sourceIds: ["swift", "swiftSpecs", "fit"], links: [{ href: "/guides/powertrain-choice", label: "比較輕油電、一般油電與純電的選購條件" }] },
    { id: "swift-rear-seat", question: "Swift 後座和行李廂夠用嗎？可以放嬰兒車嗎？", answer: "後座直立時有 265 L 行李廂，傾倒後可擴充到 579 L。一至兩人通勤、日常採買適合先看 Swift；經常帶嬰兒車又要載全家出遊，建議同時比較 430–440 L 的 S-Cross。嬰兒車能否放入取決於收折後的長寬高，到店時保留安全座椅與後座乘客的位置實際試放最準。", reviewedAt: "2026-10-31", sourceIds: ["swift", "swiftSpecs", "sCross"], links: [{ href: "/visit/beitou", label: "帶著家人與行李尺寸到店確認" }] },
    { id: "swift-parking", question: "Swift 尺寸多大？可以停機械車位嗎？", answer: "Swift 車長 386 cm、車寬 173.5 cm、車高 148 cm，空車重 945 kg，最小迴轉半徑 4.8 m，適合以巷弄通勤、停車便利為優先的買家。以限高 155 cm 的機械車位為例，車身高度有 7 cm 餘裕；限高 145 cm 的車位則不適用。長、寬、載重也須符合車位標示，機械設備還要比對輪槽與入口，這兩項可直接用車位照片和設備尺寸討論。", reviewedAt: "2026-10-31", sourceIds: ["swiftSpecs"] },
    { id: "swift-consumption", question: "Swift 實際油耗怎麼算？官方數字和車主心得能直接比較嗎？", answer: "Swift 官方能源效率標示為 24.5 km/L。要算自己的通勤油耗，用兩次加滿之間的行駛公里數除以補入油量；例如跑 420 km、補 21 L，就是 20 km/L。估油錢時用自己的加油紀錄，儀表數字和車主心得則適合比較不同路線、塞車比例帶來的差異。", reviewedAt: "2026-10-31", points: ["每次加至油槍第一次自動跳停，記下里程與補入公升數。", "連續記錄幾次後，用總行駛里程除以總補入油量；起始第一次加滿的油量不計入。"], sourceIds: ["swift", "swiftSpecs"], links: [{ href: "/cars/swift#owner-experience", label: "看 Swift 車主的通勤與出遊心得" }, { href: "/guides/first-car#budget", label: "看每月養車費怎麼抓" }] },
    { id: "swift-vibration", question: "Swift 三缸引擎會很抖嗎？試乘要怎麼判斷？", answer: "Swift 使用 1.2L 三缸引擎與 12V 輕油電；在意振動的人，試乘重點是停等怠速、熄火後再啟動、低速起步這三段。開著平常會用的冷氣，留意方向盤、座椅與引擎聲，再讓經常同行的家人坐後座感受。這比只在順暢道路繞一圈，更容易判斷是否適合每天通勤。", reviewedAt: "2026-10-31", sourceIds: ["swift", "swiftSpecs"], links: [{ href: "/cars/swift#owner-experience", label: "把車主心得當成自己的試乘檢查項目" }] },
  ],
  jimny: [
    { id: "jimny-model-update", question: "Jimny 2026 改款差在哪？新舊配備要怎麼比？", answer: "與官方 2024 台灣型錄相比，Jimny 2026 改款的重點是主動安全與車內介面升級：ACC 主動式車距巡航、DSBS II 煞車輔助、LDP 車道偏離輔助、TSR 交通標誌辨識，以及支援無線 Apple CarPlay／Android Auto 的 9 吋車機。仍保留 1.5L 引擎、四速自排、大樑與加力箱四驅配置。", reviewedAt: "2026-09-20", table: { caption: "Jimny：2024 台灣型錄與 2026 現行台灣規配對照", columns: ["核對重點", "2024 台灣型錄", "2026 現行台灣規配"], rows: [["煞車輔助", "DSBS 雙感知器", "DSBS II 雙感知器"], ["巡航", "定速巡航", "ACC 主動式車距巡航"], ["車道與路標", "LDWS 車道偏離警示", "保留 LDWS，加入 LDP 與 TSR"], ["車機", "CD／MP3、藍牙；觸控螢幕為選配", "標配 9 吋觸控螢幕、無線手機連結"], ["動力與四驅", "1.5L、四速自排、加力箱四驅", "維持 1.5L、四速自排、加力箱四驅"]] }, points: ["訂單列出年式、出廠年月與配備。", "ACC 等駕駛輔助需依車主手冊操作，駕駛仍須注意路況。"], sourceIds: ["jimny", "jimnySpecs", "jimnyPrevious", "jimny2026"], links: [{ href: "/faq#model-year", label: "年式、出廠與領牌日期有何不同？" }] },
    { id: "jimny-daily-use", question: "Jimny 只跑市區、平地適合嗎？後座和長途要注意什麼？", answer: "一至兩人用車、喜歡方正外型，也可以選 Jimny 作市區通勤。車長 3.65 m、車寬 1.645 m，車身短小；但車高 1.705 m，低限高車位要先排除。三門四人座的後座需要從前門進出，經常三、四人長途又帶行李，會更建議先看五門的 Vitara 或 S-Cross。", reviewedAt: "2026-10-31", points: ["兩人用車可將後座傾倒載物；需要乘坐後座時，保留座位再安排行李。", "長途試乘帶常同行的家人一起，重點感受後座進出、路面起伏與噪音。"], sourceIds: ["jimny", "jimnySpecs"], links: [{ href: "/cars/jimny#daily-use", label: "照人數、行李與車位檢查日常適用性" }, { href: "/cars/jimny#owner-experience", label: "看 Jimny 車主的實開優缺點心得" }, { href: "/cars/vitara#vitara-vs-s-cross", label: "看看 Vitara 與 S-Cross 的選擇方向" }] },
    { id: "jimny-four-wheel-drive", question: "Jimny 四驅可以一直開著嗎？下雨就要切 4H 嗎？", answer: "一般柏油路使用 2H，不要只因下雨就固定切到 4H。Jimny 採分時四驅，4H、4L 是給適合的低抓地路面與低速需求使用，切換方式依隨車手冊操作。日常通勤先熟悉 2H，真的需要走非鋪裝路面時，再學習四驅模式與路線判斷。", reviewedAt: "2026-10-07", sourceIds: ["jimny", "jimnyDrive"], links: [{ href: "/guides/jimny-history#off-road-design", label: "了解 Jimny 越野結構與日常使用的關係" }] },
    { id: "jimny-modifications", question: "Jimny 想改 AT 胎、升高或車頂架，先改哪一項？", answer: "先試原廠車，確認要改善的是舒適、裝載還是非鋪裝路能力。通勤不一定需要 AT 胎，升高也不等於一定更舒服。台灣避震器變更有不得超過原核定車身高度等規定；車頂架另按固定方式確認檢驗登記。現行 Jimny 的雷達、攝影機與保固，也要按實際配件核對。", reviewedAt: "2026-10-07", sourceIds: ["jimny", "allTerrainTyres", "vehicleModificationRules", "roofRackRules"], links: [{ href: "/guides/jimny-modifications", label: "看輪胎、升高、車頂架與保固的完整確認清單" }] },
    { id: "jimny-five-door", question: "Jimny 五門台灣有賣嗎？售價和三門、Sierra、Nomade 有何不同？", answer: "截至 2026 年 11 月 5 日，台灣 Suzuki 官方通路販售的是三門四人座 Jimny；五門版目前只有平行輸入（水貨），並非總代理正式引進，也沒有台灣官方售價。對五門版有興趣，可以另外向鈺漣詢問。本站列示的 Jimny 車價適用台灣三門版。", points: ["五門版的來源市場、年式與配備可能不同，實際車源、報價、交期及保固範圍，應向供應車商確認；不要直接套用台灣三門版配備或保固。", "日本 Jimny 是輕型版，Sierra 是較大的三門版；五門版於 2023 年全球發表，日本在 2025 年以 Nomade 名稱上市。"], reviewedAt: "2026-11-05", sourceIds: ["jimny", "jimnySpecs", "jimnyParallelImport", "jimnyHistory", "jimnyFiveDoor", "jimnyNomade"], links: [{ href: "/guides/jimny-history#model-names", label: "對照 JB64、JB74 與五門版的名稱" }] },
    { id: "jimny-all-terrain-tyres", question: "Jimny 換 AT 胎，雨天就一定更安全嗎？", answer: "不能這樣判斷。AT 代表全地形取向，不是濕地煞車保證；不同胎款的胎噪與公路操控感受也不同。如果多數時間跑柏油路通勤，先比較符合原廠規格的公路胎濕地表現、載重與速度等級，再依實際路況挑選，別只看胎紋外型。", reviewedAt: "2026-10-07", sourceIds: ["allTerrainTyres"], links: [{ href: "/guides/jimny-modifications#tyres", label: "換胎與輪圈前要核對哪些項目？" }] },
  ],
  "e-vitara": [
    { id: "e-vitara-charging", question: "eVitara 充電前要準備什麼？用哪種接頭？", answer: "台灣 eVitara 的慢充接頭是 Type 1（J1772），快充是 CCS1。家中能裝充電設備，可用晚間停車時間補電；主要使用公共充電的人，先找通勤路線上的 CCS1 快充與另一個備用站。家充安裝需要專業人員評估停車位供電、配線及社區施工安排。", reviewedAt: "2026-10-31", points: ["日常慢充找 Type 1（J1772），途中快充找 CCS1。", "比較站點時，把充電費、停車費與開放時間一起看。"], sourceIds: ["eVitara"], links: [{ href: "/guides/first-car#budget", label: "把設備、施工與充電費納入預算" }] },
    { id: "e-vitara-public-charging", question: "沒有家用充電樁，也適合買 eVitara 嗎？", answer: "可以，但更適合公司或常去地點有固定充電機會的人。只靠公共快充時，先把補電排進採買、用餐等原有行程，並找一個備用 CCS1 站；如果每次都要特地繞路、等候，免插電的 Vitara 或 S-Cross 會更省事。", reviewedAt: "2026-10-31", sourceIds: ["eVitara", "vitara", "sCross"] },
    { id: "e-vitara-charging-time", question: "充到滿一定只要官網寫的時間嗎？", answer: "快充約 45 分鐘指的是 DC CCS1 從 10% 充到 80%，不是充滿；AC Type 1 以 7 kW 慢充，10% 到 100% 約 9 小時。兩者是原廠室溫測試目標值，方便理解「途中補電」與「停一晚慢充」的差別，實際時間會隨充電樁功率與電池溫度改變。", reviewedAt: "2026-10-31", sourceIds: ["eVitara"] },
    { id: "e-vitara-range", question: "官方續航里程是實際保證嗎？長途怎麼安排？", answer: "2WD 的官方 NEDC 續航為 516 km，ALLGRIP-e 為 444 km；這是測試值，實際里程會受車速、冷氣與載重影響。長途規劃先找出路線上的 CCS1 快充，把補電排進用餐或休息站，再多記一個備用站，不必等到快沒電才找站。", reviewedAt: "2026-10-31", sourceIds: ["eVitara"] },
    { id: "e-vitara-versions", question: "eVitara 2WD 與 ALLGRIP-e 怎麼選？", answer: "市區通勤、一般公路旅行，想減少充電次數、跑得更遠，優先選單馬達前驅 2WD（官方 NEDC 續航 516 km）。需要四驅與 TRAIL 模式，再選前後雙馬達的 ALLGRIP-e（官方 NEDC 續航 444 km）。簡單說就是「長續航」與「四驅能力」的差別。", reviewedAt: "2026-10-31", sourceIds: ["eVitara"] },
  ],
  vitara: [
    { id: "vitara-vs-s-cross", question: "Vitara 和 S-Cross 怎麼選？", answer: "通勤、接送與家庭旅行為主，優先看 S-Cross：後座直立行李廂 430–440 L（依椅背角度），比 Vitara 的 375 L 更寬裕。需要 ALLGRIP 四驅、常遇到較低抓地路面，再選 Vitara。兩款都是 1.4L 渦輪、48V 輕油電，不用外接充電。", reviewedAt: "2026-10-31", table: suvTable, sourceIds: ["vitara", "sCross"], links: [{ href: "/cars/s-cross#s-cross-vs-vitara", label: "從 S-Cross 的需求看看怎麼選" }] },
    { id: "vitara-hybrid", question: "Vitara 和 eVitara 是同一種油電車嗎？", answer: "不同。Vitara 是 1.4L 汽油渦輪搭配 48V 輕油電，加汽油、不用插電；eVitara 是純電車，使用 Type 1 慢充與 CCS1 快充。想維持原本的加油習慣選 Vitara；有方便的充電位置、想改用純電，再比較 eVitara。", reviewedAt: "2026-10-31", sourceIds: ["vitara", "eVitara"], links: [{ href: "/cars/e-vitara#e-vitara-charging", label: "了解 eVitara 充電準備" }] },
    { id: "vitara-allgrip", question: "Vitara 有四驅，就適合所有露營或山路嗎？", answer: "Vitara 的 ALLGRIP 有 Auto、Sport、Snow、Lock 四種模式：日常道路用 Auto，需要時分配四驅動力；Snow 對應濕滑路面，Lock 用於泥濘打滑脫困。常跑一般柏油山路不一定需要四驅，優先比較乘坐與行李空間；路線涉及泥地、鬆軟地面時，四驅才是更值得比較的條件。", reviewedAt: "2026-10-31", sourceIds: ["vitara"] },
  ],
  "s-cross": [
    { id: "s-cross-vs-vitara", question: "S-Cross 與 Vitara，家庭用車先比什麼？", answer: "以全家接送、旅行與載行李為主，優先看 S-Cross。後座直立有 430–440 L 行李廂（依椅背角度），比 Vitara 的 375 L 更寬裕，也有 360 度環景輔助停車。若更需要四輪驅動，再選 ALLGRIP 的 Vitara；兩款都採免插電的 1.4L 渦輪、48V 輕油電。", reviewedAt: "2026-10-31", table: suvTable, sourceIds: ["sCross", "vitara"], links: [{ href: "/cars/vitara#vitara-vs-s-cross", label: "查看 Vitara 的比較與四驅問答" }] },
    { id: "s-cross-luggage", question: "S-Cross 行李廂夠放全家出遊行李嗎？", answer: "S-Cross 後座直立時有 430–440 L 行李空間，依椅背角度而變；傾倒後可擴充到 1,230 L。全家出遊以 430–440 L 規劃；兩人出門要載較大物件，才用得到傾倒後的空間。經常要同時放嬰兒車與行李，S-Cross 比 265 L 的 Swift 更值得優先試放。", reviewedAt: "2026-10-31", sourceIds: ["sCross", "swift"] },
    { id: "s-cross-hybrid", question: "S-Cross 要充電嗎？台灣版本有四驅嗎？", answer: "不用充電。台灣 S-Cross 採 1.4L 渦輪、48V 輕油電與前輪驅動，平常加汽油即可。想要相近動力並加上四驅，直接比較 Vitara ALLGRIP。", reviewedAt: "2026-10-31", sourceIds: ["sCross", "vitara"] },
  ],
  carry: [
    { id: "carry-loading", question: "Carry 貨台放得下，就代表可以載嗎？", answer: "Carry 貨台長 256.5 cm、寬 166 cm，最大載重 915 kg，貨台離地 75 cm，三邊側欄都能開啟。選車時先把常載貨物的總重量與堆放尺寸列出：輕而大的貨物先看尺寸，重物先看重量。加裝貨箱或工作設備後，也要把設備重量算進總載重，貨物則需固定妥當。", reviewedAt: "2026-10-31", sourceIds: ["carry"] },
    { id: "carry-business-purchase", question: "Carry 用公司名義購車，要先準備什麼？", answer: "先確認要登記在公司名下還是個人名下、發票怎麼開，以及現金或分期。告訴鈺漣後，會依公司行號及貸款需求直接整理好文件清單給你。商用車的優惠方案與減稅資格和小客車不同，不能直接套用，也會一併幫你核對。", sourceIds: ["registration", "tax"], links: [{ href: "/guides/trade-in#tax", label: "看舊車換購與減稅注意事項" }] },
    { id: "carry-test-drive", question: "可以直接到現場看 Carry 或帶貨物試放嗎？", answer: "可以先約看車，並提供常載貨物的長寬高、單件重量與裝卸方式。貨台是 256.5 × 166 cm、三邊可開；先用這個範圍規劃擺放，再和鈺漣約有展示車、能安排試放的時段。", reviewedAt: "2026-10-31", sourceIds: ["carry"], links: [{ href: "/visit/beitou", label: "查看到店與預約方式" }] },
  ],
};

// Shared references keep the hub and each car page's answer identical.
export const featuredCarFaqs: { carId: CarId; faqId: string }[] = [
  { carId: "swift", faqId: "swift-vs-small-cars" },
  { carId: "swift", faqId: "swift-hybrid" },
  { carId: "jimny", faqId: "jimny-model-update" },
  { carId: "jimny", faqId: "jimny-daily-use" },
  { carId: "jimny", faqId: "jimny-modifications" },
  { carId: "jimny", faqId: "jimny-five-door" },
];
