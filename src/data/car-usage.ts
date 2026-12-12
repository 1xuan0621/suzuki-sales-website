import type { CarId } from "./site";

export interface UsageTopic {
  title: string;
  answer: string;
  checks: { label: string; text: string }[];
}

export interface CarUsageContent {
  label: string;
  title: string;
  introduction: string;
  image: { src: string; alt: string; caption: string; width: number; height: number; source?: { label: string; href: string } };
  topics: [UsageTopic, ...UsageTopic[]];
  reviewedAt: string;
  sources: { label: string; href: string }[];
}

// Imported only by the server-rendered car page; keep full editorial copy out of client bundles.
export const carUsage: Partial<Record<CarId, CarUsageContent>> = {
  swift: {
    label: "停車空間",
    title: "Swift 要多大的車位？直接用尺寸算給你看",
    introduction: "Swift 車長 3.860 m、車寬 1.735 m、車高 1.480 m，空車重 945 kg。平面車位看停好後還剩多少開門空間；機械車位則把這四個數字對上設備標示。",
    image: {
      src: "/images/usage/swift-parking.svg",
      alt: "Swift 停車檢查概念圖：俯視車位，標出左右開門及後方取物空間；另核對限長、限寬、限高與載重。",
      caption: "紅色虛線標示左右開門及後方取物的空間。",
      width: 640,
      height: 480,
    },
    topics: [{
      title: "寬 2.5 m、長 5 m 的車位，停好後還剩多少？",
      answer: "用這個尺寸作對照，扣掉 Swift 車身後，左右合計剩 76.5 cm，前後合計剩 114 cm。車停正中央時，左右各約 38 cm；兩側有牆或柱子時，開門會比隔壁是空車格更受限制。",
      checks: [
        { label: "常抱小孩，優先比較更寬的車位", text: "寬度從 2.5 m 增加到 2.7 m，左右合計多 20 cm，置中時每側多 10 cm。這是按車身寬度計算；後照鏡、柱位與車門開啟角度也會占用空間。" },
        { label: "機械車位限高 1.55 m，差額是 7 cm", text: "1.55 m 減去車高 1.48 m，帳面只多出 7 cm。有加裝車頂設備，就用加裝後的總高比較；升降設備的長、寬與承重也要同時符合。" },
        { label: "承重看公斤，進出看最窄處", text: "Swift 空車重 945 kg，車內物品及加裝設備另計。入口和轉角量的是牆柱間的淨寬；車格前方的止輪擋位置，則會影響後方能留下多少取物空間。" },
      ],
    }],
    reviewedAt: "2026-10-31",
    sources: [
      { label: "台灣 Suzuki Swift 官方規格表", href: "https://www.taiwansuzuki.com.tw/uploads/car_list/178781313014.pdf" },
      { label: "台灣 Suzuki Swift 官方介紹", href: "https://www.taiwansuzuki.com.tw/cars/swift" },
    ],
  },
  "e-vitara": {
    label: "充電安排",
    title: "eVitara 怎麼充？接頭、時間與費用一次看",
    introduction: "台灣 eVitara 的交流充電接頭是 Type 1，直流快充是 CCS1。家裡或公司長時間停車用 AC，旅途中需要補電則找相容的 DC 快充站。",
    image: {
      src: "/images/usage/e-vitara-charging.svg",
      alt: "eVitara 充電安排：AC Type 1 交流充電與 DC CCS1 直流快充兩種介面，日常安排之外另準備備用站點。",
      caption: "先安排日常充電，再準備長途與備用站點。",
      width: 640,
      height: 480,
    },
    topics: [{
      title: "一晚慢充與途中快充，分別要留多久？",
      answer: "依原廠室溫測試目標值：AC 7 kW 慢充從 10% 到 100% 約 9 小時；DC 快充從 10% 到 80% 約 45 分鐘。日常行程可用這兩種停留時間安排，現場再看充電樁功率與車上預估時間。",
      checks: [
        { label: "找站時，直接篩選 Type 1 或 CCS1", text: "先看站點的接頭種類，再看營業時間及車位是否開放。導航同時存一個備用站，遇到滿位或故障就能直接換站。" },
        { label: "固定車位，適合把充電排進停車時間", text: "晚上停到隔天早上，可優先規劃 AC 充電；安裝報價分成充電設備、配線工程與管理費三項。供電與配線由合格施工人員勘查。" },
        { label: "費用要把停車費加回來", text: "算法是充電度數 × 每度電價，再加停車或占位費。例如一次充 20 度、假設每度 8 元，加 30 元停車費，合計就是 190 元。" },
      ],
    }],
    reviewedAt: "2026-10-31",
    sources: [{ label: "台灣 Suzuki eVitara 充電資訊", href: "https://www.taiwansuzuki.com.tw/cars/eVITARA" }],
  },
  vitara: {
    label: "四驅用途",
    title: "Vitara 四種模式怎麼選？日常用 AUTO，其他模式各有用途",
    introduction: "ALLGRIP 會按模式與路況分配前後輪扭力。一般通勤從 AUTO 開始就好；SPORT、SNOW、LOCK 則分別對應更輕快的油門反應、濕滑路面與泥濘脫困。",
    image: {
      src: "/images/usage/vitara-modes.svg",
      alt: "Vitara ALLGRIP 模式用途概念圖：AUTO 日常行駛、SPORT 加速與過彎反應、SNOW 雪地等濕滑路況、LOCK 泥濘脫困。",
      caption: "AUTO、SPORT、SNOW、LOCK 四種模式的使用情境。",
      width: 640,
      height: 480,
    },
    topics: [{
      title: "四種模式，差別在動力如何分配",
      answer: "AUTO 平時以二輪傳動省油，偵測到需要抓地力時才自動切入四驅；其他模式則會調整油門反應與前後輪扭力分配。試乘時可以實際比較看看。",
      checks: [
        { label: "AUTO：日常通勤", text: "重視油耗，平時以二輪傳動為主；系統偵測到需要額外抓地力時，再切入四輪傳動。" },
        { label: "SPORT：更輕快的加速與過彎反應", text: "油門反應更輕快直接，過彎時也會透過四輪傳動讓車身更穩。" },
        { label: "SNOW：雪地等濕滑路面", text: "調整前後輪扭力與循跡控制，協助車身穩定；遇到濕滑路面，仍要放慢車速、拉長跟車距離。" },
        { label: "LOCK：泥濘或沙地脫困", text: "車輪陷入泥濘打滑時協助脫困。切換條件請依車主手冊；日常跑柏油路用 AUTO 就好，不需要一直開著 LOCK。" },
      ],
    }],
    reviewedAt: "2026-10-31",
    sources: [{ label: "台灣 Suzuki Vitara ALLGRIP 說明", href: "https://www.taiwansuzuki.com.tw/cars/vitara" }],
  },
  "s-cross": {
    label: "家庭載物",
    title: "S-Cross 家用空間：五人座與行李怎麼安排？",
    introduction: "S-Cross 提供五人座，行李廂在後座椅背調整前為 430 L、調整後為 440 L，後座傾倒後最大 1,230 L。全家出門保留後座；少人、多行李時，再利用 6/4 分離傾倒配置。",
    image: {
      src: "/images/usage/s-cross-luggage.svg",
      alt: "S-Cross 行李試放概念圖：先確認行李廂開口，再確認底面深度，最後檢查尾門能否正常關閉。",
      caption: "依開口、底面與尾門的順序，檢查行李擺放。",
      width: 640,
      height: 480,
    },
    topics: [{
      title: "嬰兒車試放：開口、底面、尾門三步驟",
      answer: "收折後的嬰兒車要把輪子、把手一起量；到店先讓最大件物品通過行李廂開口，再放進底面，最後緩慢關上尾門。這三步比只看公升數更容易知道每天好不好用。",
      checks: [
        { label: "四至五人出門：先放嬰兒車", text: "後座保持直立，把收折嬰兒車放在底面，再排旅行袋與隨身包。尿布包或雨具放在靠尾門處，臨時要拿時不用全部搬出來。" },
        { label: "少人多行李：利用 6/4 分離後座", text: "只放倒需要的一側，另一側保留給乘客。兒童安全座椅所在的位置必須保持直立，長件行李也要固定，避免滑向乘坐區。" },
        { label: "住家車位：車長 4.305 m、車高 1.585 m", text: "以長 5 m 的車格計算，扣除車身後前後共剩 69.5 cm。車高 1.585 m 已超過限高 1.55 m 的機械車位（多出 3.5 cm），這類車位停不進去，要改找限高更高的車格。" },
      ],
    }],
    reviewedAt: "2026-10-31",
    sources: [
      { label: "台灣 Suzuki S-Cross 官方規格表", href: "https://www.taiwansuzuki.com.tw/uploads/car_list/179015081377.pdf" },
      { label: "台灣 Suzuki S-Cross 官方介紹", href: "https://www.taiwansuzuki.com.tw/cars/s-cross" },
    ],
  },
  jimny: {
    label: "日常用車",
    title: "Jimny 四人坐滿還能放行李嗎？",
    introduction: "台灣三門 Jimny 四人坐滿時，後車廂深度約 24 公分。兩人出遊、後座全放倒時，原廠標示的車室深度為 98 公分，行李空間為 377 公升（VDA）。",
    image: {
      src: "/images/usage/jimny-seating.svg",
      alt: "Jimny 座位與載物概念圖：兩人用車可利用後座傾倒區域；四人乘坐時，行李需放在後座後方。",
      caption: "比較兩人用車與四人同行時的載物位置。",
      source: { label: "看台灣原廠後車廂尺寸圖", href: "https://www.taiwansuzuki.com.tw/uploads/car_list/image-178288017972.jpg" },
      width: 640,
      height: 480,
    },
    topics: [
      {
        title: "同一只行李箱，試兩種坐法",
        answer: "先量行李箱含輪子和把手的長、寬、厚度。24 公分是原廠圖上的後廂深度，椅背角度和尾門內飾也會影響實際能放的尺寸。",
        checks: [
          { label: "四人同行，保留兩個後座", text: "讓椅背直立，先試最大的硬殼箱，確認尾門能自然關上。若箱子太厚，可改試軟式旅行袋，再放其餘背包和雨具。" },
          { label: "兩人出遊，放倒兩側後座", text: "用同一只箱子平放，再試放收納箱或冰桶。重物放低並固定，留出後方視線。三人同行則可利用 50/50 分離式後座，只放倒一側。" },
        ],
      },
      {
        title: "後座從前門進出，長輩與幼兒接送要試這個動作",
        answer: "先讓前座乘客下車、移動前座，再讓後座乘客進出。日常有長輩或幼兒接送時，這個動作會比座位數更影響便利性。",
        checks: [
          { label: "家人試坐：進去、坐好、再出來", text: "前座調回平常坐姿後，再看後座膝部與頭部空間。讓家人自己走完一次進出動作，比只從外面看座艙更準。" },
          { label: "幼兒接送：試抱入與扣安全帶", text: "帶正在使用的兒童安全座椅到場，依座椅與車輛手冊試裝，再試抱孩子進出和扣帶的角度。" },
        ],
      },
      {
        title: "長 3.650 m，但限高 1.55 m 的機械位停不進",
        answer: "Jimny 車長 3.650 m、寬 1.645 m、高 1.705 m。車高比 1.55 m 的限高多 15.5 cm；選車位時也要留意側開尾門，後方緊貼牆面會影響拿行李。",
        checks: [
          { label: "尾門：停好後還要能打開", text: "賞車時把尾門打開，模擬搬出常用行李的動作。住家後方有牆柱時，將車格深度和止輪擋位置一起量出來。" },
          { label: "通勤：讓常同行的人坐後座試乘", text: "路線可包含一般停走、轉彎及路面起伏，留意身體晃動、噪音與坐姿。常跑長途時，可同場比較 Vitara 的乘坐感受。" },
        ],
      },
    ],
    reviewedAt: "2026-10-31",
    sources: [
      { label: "台灣 Suzuki Jimny 官方規格表", href: "https://www.taiwansuzuki.com.tw/uploads/car_list/178382615010.pdf" },
      { label: "台灣 Suzuki Jimny 官方介紹", href: "https://www.taiwansuzuki.com.tw/cars/jimny" },
      { label: "延伸閱讀：Mobile01 新年式試駕", href: "https://www.mobile01.com/topicdetail.php?f=277&t=7277644" },
    ],
  },
  carry: {
    label: "工作用車",
    title: "Carry 能載多少？貨台尺寸與一趟貨量怎麼算",
    introduction: "Carry 貨台長 2,565 mm、寬 1,660 mm，最大載重 915 kg，貨台離地 750 mm。尺寸決定放不放得下，重量決定一趟可以帶多少，裝卸位置則決定每天搬貨是否順手。",
    image: {
      src: "/images/usage/carry-loading.svg",
      alt: "Carry 貨台俯視示意：貨台長 2,565 mm、寬 1,660 mm，左、右與後方可開啟欄板。",
      caption: "虛線標示左、右與後方欄板的開啟方向。",
      width: 640,
      height: 480,
    },
    topics: [
      {
        title: "2 m 長、1.2 m 寬的物品，平放還剩多少？",
        answer: "用 2,000 × 1,200 mm 的包裝外尺寸計算，扣掉物品後，貨台長度剩 565 mm、寬度剩 460 mm。這些空間還要分配給固定帶、護角與取放動作。",
        checks: [
          { label: "算貨重：箱數 × 每箱公斤數", text: "例如 30 箱、每箱 20 kg，就是 600 kg。再加包材、棧板、工具及設備重量；加裝車體或固定設備後，可載貨量也會受到影響。" },
          { label: "選卸貨側：左、右、後方都可開", text: "停靠時選遠離車流的一側卸貨，保留行人通道；倉庫則對準搬運設備。把欄板開啟的位置與人員走道留出來。" },
          { label: "搬貨高度：貨台離地 75 cm", text: "可拿平常的箱子比對這個高度，想像一天搬幾十次的動作。重貨搭配推車或升降設備，長期送貨會省力很多。" },
        ],
      },
      {
        title: "多站配送與固定設備，裝車順序不同",
        answer: "多站配送把先送的貨放在容易取出的位置；餐車或固定設備則要先把設備自重、固定方式及工作動線畫出來。",
        checks: [
          { label: "配送：按卸貨順序排箱子", text: "把第一站要送的貨留在開口附近，易碎品加防護，工具另外固定。雨天需要取出的物品，放在掀開防雨覆蓋後就能拿到的位置。" },
          { label: "設備：把重量與施工一起估", text: "報價清單列出設備、支架、水箱與電源的重量，交由車商與合格施工單位安排固定方式、車籍及保固事項。" },
        ],
      },
    ],
    reviewedAt: "2026-10-31",
    sources: [
      { label: "台灣 Suzuki Carry 貨台與載重資料", href: "https://www.taiwansuzuki.com.tw/cars/carry" },
      { label: "延伸閱讀：U-CAR 行動咖啡車示範（2020）", href: "https://roadtest.u-car.com.tw/tv/watch/61681" },
    ],
  },
};
