import type { ContentSourceId } from "./content-sources";
import type { CarId } from "./site";
import { jimnyHistoryGuide } from "./jimny-guides";
import { jimnyModificationsGuide } from "./jimny-modifications";
import { accidentInsuranceGuide } from "./insurance-guide";
import { roadsideEmergenciesGuide } from "./roadside-guide";
import { insuranceBuyingGuides } from "./insurance-buying-guides";
import { exposureGuides } from "./exposure-guides";

interface GuideLink { href: string; label: string }
export interface GuidePoint { label: string; text: string; link?: GuideLink }

export interface GuideCalculation {
  title: string;
  context: string;
  assumptions?: GuidePoint[];
  steps: {
    title: string;
    description?: string;
    rows: { label: string; value: string; operation?: "add" | "subtract" | "divide" }[];
    result: { label: string; value: string };
    explanation?: string;
  }[];
  notice?: { title: string; text: string };
}

export interface Guide {
  slug: string;
  category: "process" | "selection" | "ownership" | "jimny" | "insurance";
  audience: string;
  title: string;
  description: string;
  introduction: string;
  emergency?: { steps: GuidePoint[]; notice: string };
  publishedAt: string;
  updatedAt: string;
  reviewedAt: string;
  image?: string;
  sourceIds: ContentSourceId[];
  sourceNote?: string;
  relatedSlugs: string[];
  relatedCars?: CarId[];
  sections: {
    id: string;
    step: string;
    action: string;
    title: string;
    paragraphs: string[];
    figure?: { src: string; alt: string; caption: string; width: number; height: number };
    points?: GuidePoint[];
    options?: { title: string; answer: string; facts: GuidePoint[] }[];
    comparison?: { caption: string; columns: string[]; rows: { label: string; values: string[] }[]; note?: string };
    calculation?: GuideCalculation;
    details?: { title: string; paragraphs: string[]; points?: GuidePoint[] };
    note?: string;
    link?: GuideLink;
  }[];
}

const guideReviewedAt = "2026-09-09";
export const guideIndex = {
  updatedAt: "2026-12-12",
  title: "Suzuki 購車指南｜第一次買車、換車與選車｜張鈺漣",
  description: "從第一次買車、舊車換新車、2026 隔熱紙新制與貨物稅減徵 10 萬，到小車比較與領牌，也提供 Jimny 專題、保養與車險選購指南。",
};

export const guideCategories = [
  { id: "process", title: "準備買車與換車", description: "從預算、報價到交車，先把購車這件事安排好。" },
  { id: "selection", title: "找到適合自己的車", description: "用家人、停車位與日常路線，決定空間和動力怎麼選。" },
  { id: "jimny", title: "Jimny 專題", description: "先認識小越野車的故事，再看改裝、通勤與選購時真正要確認的事。" },
  { id: "ownership", title: "交車後的保養與使用", description: "知道何時回廠、工單怎麼看，慢慢熟悉照顧愛車的方法。" },
  { id: "insurance", title: "車險選購與事故處理", description: "先分清強制險、第三人、超額與甲乙丙式車體險怎麼選；遇到車禍、爆胎或泡水，也有現場處理與回廠指南。" },
] as const;

export const firstCarGuide: Guide = {
  slug: "first-car",
  category: "process",
  audience: "第一次買車",
  title: "第一次買 Suzuki，從看車到開回家",
  description: "第一次買車不用先背熟規格。鈺漣陪你從用車需求與預算開始，弄懂 Suzuki 試乘、購車菜單、訂金、貸款保險和交車當天要確認的事。",
  introduction: "第一次買車，先分開算交車前的自備款與每月養車費。試乘帶家人與常用行李；訂車時，把版本、配件、總價和交期寫進明細。",
  publishedAt: "2026-09-09",
  updatedAt: "2026-11-01",
  reviewedAt: guideReviewedAt,
  image: "/images/swift.jpg",
  sourceIds: ["consumer", "loan", "insurance", "registration", "service", "swift", "jimny", "eVitara"],
  relatedSlugs: ["suv-selection", "car-maintenance"],
  sections: [
    {
      id: "budget", step: "需求與預算", title: "買車前，要準備哪兩筆錢？",
      paragraphs: [
        "先留好生活預備金，再把購車預算分成兩筆。"
      ],
      link: { href: "/#loan-calculator", label: "用貸款試算抓每月支出" },
      action: "分開算買車與養車",
      options: [
        {
          title: "買車時要付的錢",
          answer: "一次準備",
          facts: [
            {
              label: "包含什麼",
              text: "自己出的車款、保險、領牌及另購配件。貸款支付的部分不用再算一次。"
            }
          ]
        },
        {
          title: "交車後的養車費",
          answer: "每月預留",
          facts: [
            {
              label: "包含什麼",
              text: "月付、停車、油電費，另預留每年的保險、稅費和保養費。"
            }
          ]
        }
      ],
      calculation: {
        title: "買一台 80 萬的車，要自己出多少？",
        context: "假設成交車價 80 萬、貸款 50 萬，保險、領牌與配件共 6 萬。",
        steps: [
          {
            title: "先算自己需要支付的總額",
            rows: [
              {
                label: "成交車價",
                value: "80 萬元"
              },
              {
                label: "貸款支付的部分",
                value: "50 萬元",
                operation: "subtract"
              },
              {
                label: "保險、領牌與配件",
                value: "6 萬元",
                operation: "add"
              }
            ],
            result: {
              label: "自己共要出",
              value: "36 萬元"
            }
          },
          {
            title: "如果已經付了 2 萬訂金",
            rows: [
              {
                label: "自己共要出的錢",
                value: "36 萬元"
              },
              {
                label: "已付訂金",
                value: "2 萬元",
                operation: "subtract"
              }
            ],
            result: {
              label: "接下來還要付",
              value: "34 萬元"
            },
            explanation: "訂金是先付的一部分車款，所以要扣掉，不是再加一次。"
          }
        ]
      },
    },
    {
      id: "test-drive", step: "看車與試乘", title: "試乘看三件事：乘坐、載物與駕駛感受",
      paragraphs: [
        "帶著平常會坐車的人一起來，按日常使用方式試。"
      ],
      note: "預約時說一下想看的版本；如果要親自試駕，記得帶駕照，預約時一起確認時段就好。",
      link: { href: "/visit/beitou", label: "查看北投所位置與到店資訊" },
      action: "帶家人與常用行李",
      points: [
        {
          label: "坐得舒服嗎？",
          text: "前座調成正常坐姿，再試後座與上下車。"
        },
        {
          label: "東西放得下嗎？",
          text: "後座保留平常乘坐人數，放入嬰兒車或常用行李，看看尾門能否關上、物品是否方便拿取。"
        },
        {
          label: "開起來習慣嗎？",
          text: "感受起步、煞車、震動與停車視野。考慮純電車，再確認平常在哪裡充電。"
        }
      ],
    },
    {
      id: "contract", step: "報價與訂車", title: "拿到報價，先看清楚買到什麼",
      paragraphs: [
        "購車「菜單」就是報價明細。比較兩張報價時，車款版本與付款方式要一致。"
      ],
      points: [
        {
          label: "車輛資料",
          text: "車款、版本、車色、年式、出廠年月，及是否已領牌。"
        },
        {
          label: "配件明細",
          text: "寫出品牌、型號、價格及保固窗口；隔熱紙另分車窗寫明完整型號與透光率，贈送也一樣。"
        },
        {
          label: "最後總額",
          text: "車價、配件、保險、領牌稅費分開列，問清優惠與減稅是否已算進去。"
        }
      ],
      note: "下訂前先看完完整合約，把交期、付款、退訂和貸款沒過的處理都寫清楚。匯款務必核對車商指定帳戶並留收據；要留意的是，合約審閱期不等於簽約後可隨時無條件退款。",
      link: { href: "/faq#window-tint", label: "隔熱紙的合格標識與前擋、前側窗規定" },
      action: "把車、配件、費用寫清楚",
    },
    {
      id: "payment", step: "貸款與保險", title: "貸款比總支出，保險看保額與賠償範圍",
      paragraphs: [],
      link: { href: "/guides/car-insurance-basics", label: "先看懂強制險、第三人與超額保誰" },
      action: "貸款看總額，保險看保障",
      options: [
        {
          title: "貸款",
          answer: "全部付完，要花多少？",
          facts: [
            {
              label: "請業務列出",
              text: "頭期款、全部月付金、尾款和手續費，全部加起來再跟現金價比較。"
            },
            {
              label: "提前還清要付多少",
              text: "留意總費用年百分率（APR）、綁約期間與提前清償違約金；核貸結果出來後，記得用核准條件重算一次總支出。"
            }
          ]
        },
        {
          title: "保險",
          answer: "出事時，哪些損失有賠？",
          facts: [
            {
              label: "先分清楚",
              text: "強制險不賠修車費。對方財物與自己的車損，要分別看第三人責任險、車體險等保障。"
            },
            {
              label: "自己要負擔多少",
              text: "逐項看保額、自負額與不理賠的除外條件；業界沒有固定叫「全險」的保單，一定要看細項。"
            }
          ]
        }
      ],
    },
    {
      id: "paperwork", step: "領牌與安排", title: "訂車後，把時間表排好",
      paragraphs: [
        "看車、付款、保險生效、領牌與配件施工，先和業務約定順序。"
      ],
      link: { href: "/guides/license-plate", label: "想自己挑車牌？先看選號、競標與領牌期限" },
      action: "約定每一步的日期",
      points: [
        {
          label: "希望領牌前看車",
          text: "簽約時就提出，安排查看指定實車及付款的時間。"
        },
        {
          label: "準備領牌文件",
          text: "依個人、公司或委託代辦拿到對應文件清單，並講好證件交給誰、哪一天歸還。"
        },
        {
          label: "有指定用車日",
          text: "提早告知；供車、核貸及領牌進度都會影響交期。"
        }
      ],
      details: {
        title: "住外縣市，交車怎麼安排？",
        paragraphs: [
          "可以先用 LINE 遠端詢價、談好細節，有必要再北上。如果希望送到你所在的縣市交車，會事先確認運送方式、運費、運送保險與驗收安排。"
        ]
      },
    },
    {
      id: "delivery", step: "交車與上路", title: "交車當天，照清單一項一項看",
      paragraphs: [
        "帶著契約與配件明細，預留不趕時間的空檔。"
      ],
      points: [
        {
          label: "看車況",
          text: "核對車色與車身號碼（VIN），巡一圈漆面、玻璃、輪圈、內裝，順手記下里程與油量／電量。"
        },
        {
          label: "自己操作一次",
          text: "試燈光、車窗、空調、手機連線與加裝配件；請業務說明駕駛輔助限制。純電車另練習充電。"
        },
        {
          label: "收好物品與單據",
          text: "點收鑰匙、行照、發票、保險及結算資料，確認保固、首次保養與聯絡窗口。"
        }
      ],
      note: "有刮傷、操作問題或未裝好的配件，當場拍照，寫下由誰處理、何時完成，雙方各留一份。",
      action: "看車況、試操作、收單據",
    },
  ],
};

export const tradeInGuide: Guide = {
  slug: "trade-in",
  category: "process",
  audience: "舊車換新車",
  title: "換一台 Suzuki，舊車和新車怎麼接上？",
  description: "舊車還能開，現在換 Suzuki 值不值得？鈺漣帶你分開看舊車估價、新車報價與減稅，算出要補的錢，再安排交車和舊車交接。",
  introduction: "換車要另外準備多少錢，就是「新車自備款」扣掉「舊車實際拿回來的錢」。如果舊車還有貸款，先扣掉結清金額與費用；再對好舊車款入帳、新車付款與交接日期，避免卡到資金或中間沒車開。",
  publishedAt: "2026-09-08",
  updatedAt: "2026-11-01",
  reviewedAt: guideReviewedAt,
  sourceIds: ["consumer", "tradeInTax", "registration", "service", "eVitara"],
  relatedSlugs: ["first-car", "powertrain-choice"],
  sections: [
    {
      id: "needs", step: "確認換車原因", title: "這次換車，最想改善什麼？",
      paragraphs: [
        "先挑一至兩個最在意的問題，試乘時才知道新車有沒有解決。"
      ],
      link: { href: "/#cars", label: "看看 Suzuki 車款與比較" },
      action: "選出最想改善的問題",
      points: [
        {
          label: "空間不夠",
          text: "帶家人與常用行李，實際試坐、試放。"
        },
        {
          label: "停車或通勤不方便",
          text: "帶車位限制與日常路線，比較視野、轉彎與操作。"
        },
        {
          label: "想改開純電車",
          text: "先確認充電位置與設備費，再試 eVitara。"
        }
      ],
    },
    {
      id: "valuation", step: "舊車估價", title: "舊車賣掉後，能拿多少錢買新車？",
      paragraphs: [
        "舊車售價不一定全都能用。如果還有貸款，要先扣掉還清貸款所需的金額與費用。"
      ],
      action: "舊車款先扣掉未還貸款",
      calculation: {
        title: "還要另外準備多少？分兩步算",
        context: "以下都是假設金額。先算舊車留下的錢，再用這筆錢支付新車。",
        steps: [
          {
            title: "先看舊車能留下多少",
            rows: [
              {
                label: "舊車賣出收入",
                value: "25 萬元"
              },
              {
                label: "還清舊貸款及費用",
                value: "10 萬元",
                operation: "subtract"
              }
            ],
            result: {
              label: "可用的舊車款",
              value: "15 萬元"
            },
          },
          {
            title: "舊車款能抵新車時，還差多少？",
            rows: [
              {
                label: "新車要自己支付的錢",
                value: "36 萬元"
              },
              {
                label: "拿舊車款支付",
                value: "15 萬元",
                operation: "subtract"
              }
            ],
            result: {
              label: "另外要準備",
              value: "21 萬元"
            },
            description: "假設新車需自備 36 萬（已扣貸款、含其他費用），而舊車剩下的 15 萬已收到，或已書面約定能抵款。"
          }
        ],
        notice: {
          title: "還沒收到、也不能抵款：先備 36 萬",
          text: "舊車款之後才到手，就不能用來付眼前的新車款。先問清兩筆錢的日期，再安排付款。"
        }
      },
      details: {
        title: "估價前，準備哪些資料？",
        paragraphs: [
          "提供車型、年份、里程、保養及事故／改裝紀錄，安排看實車估價。問清楚估價有效期，以及交車前繼續開會不會影響價格。",
          "舊貸款的結清金額與費用，向原貸款機構確認。新車報價、舊車收購價與換購優惠要分開列。"
        ]
      },
    },
    {
      id: "tax", step: "賣車或報廢", title: "舊車要出售，還是報廢？",
      paragraphs: [
        "比較舊車出售淨額與報廢回收、減稅合計，才知道哪一種能抵更多新車款。"
      ],
      note: "同一台舊車只能選出售或報廢，不能把兩邊收入相加。新購減稅另外計算；退稅尚未入帳時，交車款仍需先備妥。",
      action: "比較兩種舊車處理方式",
      options: [
        {
          title: "出售舊車",
          answer: "收購價減去結清款",
          facts: [
            {
              label: "算可用收入",
              text: "收購價－貸款結清金額－相關費用。另約定車款入帳或抵款日期。"
            }
          ]
        },
        {
          title: "報廢換購",
          answer: "回收價加上適用減稅",
          facts: [
            {
              label: "算可用收入",
              text: "回收價＋符合資格的舊換新減稅－貸款結清金額及費用。減稅款與回收款分開記入帳時間。"
            }
          ]
        }
      ],
      details: {
        title: "報廢換購有哪些條件與文件？",
        paragraphs: [],
        points: [
          {
            label: "車齡與持有時間",
            text: "舊汽車車齡 10 年以上、持有滿 1 年，並核對新舊車主關係。"
          },
          {
            label: "新舊車時間",
            text: "購買新車及完成新領牌，須符合報廢前後 6 個月內的規定。"
          },
          {
            label: "文件與特殊身分",
            text: "車體回收、車籍報廢文件都要留；公司、純電車與工作用車另確認適用條件。辦理前請承辦人核對資格及送件方式。"
          }
        ]
      },
    },
    {
      id: "schedule", step: "銜接交車時間", title: "每天要用車，先排好交接日期",
      paragraphs: [
        "每天需要用車，就把舊車交付日排在新車可交之後。交接日期與估價有效期一起寫明。"
      ],
      points: [
        {
          label: "新車延後時",
          text: "舊車能不能晚交？估價是否仍有效？"
        },
        {
          label: "新車要付款時",
          text: "舊車款能否及時入帳或抵款？誰負責結清舊貸款？"
        },
        {
          label: "中間沒車用時",
          text: "先安排租車、家人接送等交通，把天數與費用一起算進去。"
        }
      ],
      action: "新車可交，再安排舊車交付",
      details: {
        title: "新舊車在不同縣市交接",
        paragraphs: [
          "先約定兩台車各自的交付地點、運送費、保險與驗收方式。"
        ]
      },
    },
    {
      id: "handover", step: "交接與後續", title: "交出舊車前，做完這三件事",
      paragraphs: [],
      link: { href: "/guides/first-car#delivery", label: "打開新車交車檢查清單" },
      action: "清資料，留交接紀錄",
      points: [
        {
          label: "取走個人物品",
          text: "檢查車內置物空間，取走行車紀錄器記憶卡。"
        },
        {
          label: "清除及移轉服務",
          text: "刪除車機藍牙配對、通訊錄與導航的住家地址；記得取消原本的停車場車牌辨識，並辦理 eTag 異動與舊車保險退保／轉移。"
        },
        {
          label: "留下交接證明",
          text: "出售留交付時間、里程、款項及過戶紀錄；報廢留回收與車籍文件。另追蹤貸款結清與減稅入帳。"
        }
      ],
    },
  ],
};

const suvSelectionGuide: Guide = {
  slug: "suv-selection",
  category: "selection",
  audience: "家庭休旅怎麼選",
  title: "家庭休旅怎麼選？先試家人、行李和停車位",
  description: "小家庭一定需要休旅車嗎？從安全座椅、嬰兒車、長輩上下車、後座舒適度到停車條件，用五個步驟縮小選擇。",
  introduction: "常帶嬰兒車與行李，優先看 S-Cross；想要四驅的家庭休旅，可從 Vitara 開始。接著用家人試坐、行李容量與車位空間，選出適合每天使用的車。",
  publishedAt: "2026-09-11",
  updatedAt: "2026-11-01", reviewedAt: "2026-09-11",
  image: "/images/s-cross.jpg",
  sourceIds: ["swift", "vitara", "sCross", "jimny", "eVitara"],
  sourceNote: "試坐與比較清單為本站依用車需求整理；乘坐舒適度沒有統一排名，車型配置以台灣版本為準。",
  relatedSlugs: ["powertrain-choice", "first-car"],
  relatedCars: ["vitara", "s-cross"],
  sections: [
    {
      id: "needs", step: "列出乘坐情境", title: "先列出最常遇到的用車情境",
      paragraphs: [
        "以每週會發生的需求為主；偶爾一次的大量載物，先放在後面考慮。"
      ],
      points: [
        {
          label: "平日坐誰",
          text: "幾位大人、小孩？有幾張安全座椅？"
        },
        {
          label: "假日帶什麼",
          text: "嬰兒車、旅行箱、露營裝備，哪些要同時上車？"
        },
        {
          label: "未來會不會改變",
          text: "家中成員、通勤地點或照顧長輩的需求會改變嗎？"
        }
      ],
      action: "列出平常坐誰、帶什麼",
    },
    {
      id: "seating", step: "家人一起試坐", title: "座位夠，不代表你的組合坐得下",
      paragraphs: [
        "前座保持平常駕駛坐姿，再讓後座乘客入座，空間比較才有意義。"
      ],
      note: "想帶安全座椅現場試裝，預約時先跟鈺漣說一聲；安裝照車輛和座椅手冊固定，不要為了擠空間硬改固定點。",
      action: "全家一起試坐與上下車",
      points: [
        {
          label: "有安全座椅",
          text: "帶實際型號試裝，確認前座仍能正常使用。兩張裝好後，若中間要坐大人，也要實試空間與安全帶。"
        },
        {
          label: "常載長輩",
          text: "讓長輩自己上下車試一次，看門檻會不會太高、腳踩地穩不穩、手有沒有好抓的地方。"
        }
      ],
    },
    {
      id: "luggage-parking", step: "試放與量車位", title: "行李與車位，分開檢查",
      paragraphs: [],
      action: "同一組行李，量同一個車位",
      options: [
        {
          title: "行李放得進？",
          answer: "後座保持直立",
          facts: [
            {
              label: "怎麼試",
              text: "用全家就座的狀態，放同一組嬰兒車、旅行箱與袋子。"
            },
            {
              label: "看哪裡",
              text: "開口、輪拱、尾門能否關閉，以及物品能否固定。"
            }
          ]
        },
        {
          title: "車位停得下？",
          answer: "停得下，也要能開門",
          facts: [
            {
              label: "車身與車位",
              text: "車位淨長、淨寬與入口限高要大於車身尺寸；機械車位還要符合設備的載重上限。"
            },
            {
              label: "實際進出",
              text: "把柱子、牆面與停好的鄰車算進去：駕駛能否下車、後門能否放入安全座椅、尾門打開會不會碰到天花板。"
            }
          ]
        }
      ],
    },
    {
      id: "test-drive", step: "同條件試乘", title: "同一條件試乘，才容易比較",
      paragraphs: [
        "固定乘坐位置與相近路線。每個人記下一項最在意的感受，試完再討論。"
      ],
      link: { href: "/visit/beitou", label: "先確認可安排的展示與試乘車" },
      action: "用相近路線比較感受",
      points: [
        {
          label: "駕駛觀察",
          text: "起步和煞停是否容易控制？轉彎時能否看清車頭兩側，倒車時能否判斷車尾位置？"
        },
        {
          label: "乘客觀察",
          text: "後座過路面接縫會不會彈跳、腰背是否有支撐，以及行駛中交談是否吃力。"
        }
      ],
      details: {
        title: "試乘時想了解駕駛輔助",
        paragraphs: [
          "試乘時看看 ACC 跟車加減速是否平順、車道輔助的方向盤回饋是否習慣，並了解停下後如何重新起步。駕駛全程掌握方向與煞車。"
        ]
      },
    },
    {
      id: "shortlist", step: "留下兩三台", title: "先刪掉不合用的車，再比價格",
      paragraphs: [
        "乘坐、行李或車位有一項不合，就先排除。剩下的車再比較成交價、油電、保險、保養及輪胎費。"
      ],
      link: { href: "/cars/vitara#vitara-vs-s-cross", label: "比較 Vitara 與 S-Cross 的空間與四驅" },
      action: "留下合用的，再比花費",
      points: [
        {
          label: "Vitara、S-Cross",
          text: "S-Cross 行李廂為 430–440 L（依椅背角度），Vitara 為 375 L；常帶嬰兒車與多件行李，可優先試 S-Cross。"
        },
        {
          label: "Jimny",
          text: "三門車後座進出需要前座讓位；若經常接送後座乘客，優先比較有獨立後車門的車款。"
        },
        {
          label: "eVitara",
          text: "有住家或公司充電位，可利用停車時間補電；主要靠公共站，則把繞路、充電與等候時間算進每週行程。"
        }
      ],
    },
  ],
};

const maintenanceGuide: Guide = {
  slug: "car-maintenance",
  category: "ownership",
  audience: "第一次保養怎麼準備",
  title: "第一次汽車保養怎麼準備？週期、工單與日常檢查",
  description: "Suzuki 保養該看 5,000 還是 10,000 公里？學會核對台灣適用年式手冊與使用條件，再用匿名 Swift 歷史工單分清檢查、更換與費用。",
  introduction: "保養單分成三類看：到期保養、故障維修、自選清潔。先看各項材料與工資，再決定要做哪些；輪胎、煞車等安全項目則依檢查結果處理。",
  publishedAt: "2026-09-11",
  updatedAt: "2026-11-01", reviewedAt: "2026-10-16",
  sourceIds: ["service", "suzukiAfterSales", "repairContract", "tirePressure", "swiftMaintenanceCase2023"],
  sourceNote: "本次未取得可確認適用各台灣年式 Suzuki 的完整保養表，因此不列統一換油公里數、耗材更換週期或保固結論；請依自己的隨車手冊、保養與保證文件核對。公開車主工單僅用於歷史案例判讀，不能取代原廠規範或當次報價。",
  relatedSlugs: ["powertrain-choice", "first-car"],
  sections: [
    {
      id: "schedule", step: "找到保養表", title: "保養表怎麼看？分清里程、時間與更換項目",
      paragraphs: [
        "5,000 或 10,000 公里不能單獨當成換油答案：先找到自己車型年式保養表的「引擎機油」那一列，看更換里程、月份與使用條件。其他零件及首次檢查各有對應項目。"
      ],
      link: { href: "https://www.taiwansuzuki.com.tw/contact", label: "向 Taiwan Suzuki 詢問售後服務與適用文件" },
      action: "核對年式、項目與使用條件",
      points: [
        {
          label: "找到自己的保養表",
          text: "使用隨車的保養與保證文件，找到車型、年式及動力版本對應的表格；再用上次工單的日期與里程往下排。"
        },
        {
          label: "里程少，也要讀時間欄",
          text: "表格若註明「時間或里程先到者為準」，即使里程少，月份到了也要安排。每一列再分清是檢查、補充或更換。"
        },
        {
          label: "把實際用車方式說清楚",
          text: "告知單趟距離、塞車怠速、山路、載重及長期停放情況，讓技師判斷哪些項目需要加強檢查。"
        },
        {
          label: "需要縮短週期的項目",
          text: "如果服務廠建議提早保養，請技師在工單上寫清楚原因（例如屬於哪種嚴苛路況）、要提早換哪些零件和費用，再決定要不要做。"
        }
      ],
      details: {
        title: "手冊不在身邊，或兩種說法不一致時怎麼問？",
        paragraphs: [
          "準備車型年式、目前里程與上次工單，向原服務廠或 Taiwan Suzuki 客服 0800-098345 取得適用保養表。",
          "請接待人員直接圈出三件事：這次到期要換的、只需檢查的、下次回廠的日期或里程。建議與手冊不同時，再問是哪種使用條件或檢查結果造成差異。"
        ]
      },
    },
    {
      id: "work-order", step: "看懂保養工單", title: "拿到工單，先把項目分成三類",
      paragraphs: [],
      note: "維修與追加項目都應先告知費用、取得同意再施工。取車時對照材料規格、數量、工資及總額，分清已更換與待處理項目。",
      link: { href: "/faq#maintenance-extras", label: "保養加項可以怎麼問？" },
      action: "每個項目先分清楚用途",
      options: [
        {
          title: "到期定保",
          answer: "對照保養表",
          facts: [
            {
              label: "要問什麼",
              text: "這次到期的是檢查，還是更換？要求檢查不代表每次都要換。"
            }
          ]
        },
        {
          title: "車況維修",
          answer: "看檢查結果",
          facts: [
            {
              label: "要問什麼",
              text: "發現什麼磨耗、滲漏或異音？處理有多急？費用多少？"
            }
          ]
        },
        {
          title: "自選服務",
          answer: "了解用途再選",
          facts: [
            {
              label: "要問什麼",
              text: "美容、除臭或額外清潔的用途是什麼？是否屬於手冊要求？"
            }
          ]
        }
      ],
      details: {
        title: "匿名工單實例：2023 年式 Swift，當次 5,090 元怎麼看？",
        paragraphs: [
          "車主於 2024-08-24 分享的歷史工單：2023 年式 Swift 1.2 輕油電，當時里程 10,000 公里。下列金額為該次支出。"
        ],
        points: [
          { label: "材料與工資：合計 5,090 元", text: "保養工資 1,200 元、機油 2,472 元、機油濾芯 370 元、洩油塞墊片 45 元、洩油螺絲 86 元、引擎空氣濾芯 917 元。" },
          { label: "列為檢查，沒有獨立金額", text: "變速箱油量、電瓶性能與動力皮帶列為檢查項目；這張單並沒有更換變速箱油。" },
          { label: "車主當次未採用的項目", text: "車主自述刪去引擎拔水劑、冷氣濾網與節氣門清洗。收到這類加項報價時，可要求列出檢查結果與費用，再決定是否施作。" }
        ]
      },
    },
    {
      id: "daily-checks", step: "平常看什麼", title: "平常先留意這三件事",
      paragraphs: [],
      link: { href: "/faq#tire-pressure", label: "胎壓要打多少？" },
      action: "看輪胎、燈光，記下異常",
      points: [
        {
          label: "輪胎",
          text: "每月及長途前查看狀態；冷胎時依車門標籤或手冊核對胎壓，留意前後輪、負載與單位。"
        },
        {
          label: "燈光與視線",
          text: "開啟頭燈、方向燈與雨刷，查看燈泡是否亮、玻璃能否刮乾淨。"
        },
        {
          label: "偶發異音",
          text: "停妥後記下冷車或熱車、車速、天候與發生頻率，提供技師判斷。"
        }
      ],
      note: "煞車、轉向異常或明顯輪胎損傷，先安全停車並聯絡專業協助，不等下次保養。",
    },
    {
      id: "powertrain", step: "分清動力系統", title: "油電與純電，都要按表保養",
      paragraphs: [],
      link: { href: "/guides/powertrain-choice#systems", label: "先弄懂汽油、輕油電、油電與純電的差別" },
      action: "有引擎、純電分開看",
      options: [
        {
          title: "輕油電／一般油電",
          answer: "仍要保養引擎",
          facts: [
            {
              label: "重點",
              text: "有汽油引擎，換油就按自己的保養表安排。"
            }
          ]
        },
        {
          title: "純電車",
          answer: "仍要檢查耗材",
          facts: [
            {
              label: "重點",
              text: "沒有引擎機油，但輪胎、煞車等仍需按表檢查。"
            }
          ]
        }
      ],
      details: {
        title: "問電池費用時，要說清楚哪一種",
        paragraphs: [
          "報價單要分清一般供電電瓶、輕油電電池或純電動力電池，並列出檢測結果、零件費、工資及保固。"
        ]
      },
    },
    {
      id: "records", step: "留單據與預算", title: "取車時，把下次需要的資料帶走",
      paragraphs: [],
      link: { href: "/faq#local-service", label: "購車與保養可以在不同縣市嗎？" },
      action: "收工單，記下次時間",
      points: [
        {
          label: "收好工單",
          text: "保留日期、里程、材料、工資與檢查結果。比價時，將自備機油、贈送項目及折扣分開看。"
        },
        {
          label: "問清後續",
          text: "記下下次回廠日期、里程與項目；待觀察或未完成的部分，寫明何時複查、由誰處理。"
        },
        {
          label: "預留耗材費",
          text: "除了定保，也預留輪胎、電瓶等較低頻率的支出。"
        }
      ],
      details: {
        title: "有贈送保養，另外確認什麼？",
        paragraphs: [
          "查看贈送範圍是否包含材料與工資、可用據點及到期日；預約時一併約好取車時間。"
        ]
      },
    },
  ],
};

const powertrainGuide: Guide = {
  slug: "powertrain-choice",
  category: "selection",
  audience: "汽油、油電與純電怎麼選",
  title: "汽油、輕油電、油電與純電怎麼選？從里程和充電開始",
  description: "一年開不多就不適合油電嗎？先分清輕油電、一般油電與純電，再用年里程、實際價差、能源費和充電時間評估。",
  introduction: "想省油又維持加油習慣，可先看輕油電或一般油電；有固定充電位置，再把純電車納入比較。用一年開多少公里、每年省多少能源費，算出多付的車價幾年能回收。",
  publishedAt: "2026-09-11",
  updatedAt: "2026-11-01", reviewedAt: "2026-09-11",
  image: "/images/e-vitara.jpg",
  sourceIds: ["swift", "vitara", "sCross", "eVitara", "fit", "energyLabel"],
  sourceNote: "費用範例全部為假設值，展示計算方式；不是現行油價、電價、實測油耗或 Suzuki 報價。各車型的充電、保養與保固依台灣版本資料確認。",
  relatedSlugs: ["suv-selection", "car-maintenance"],
  relatedCars: ["swift", "e-vitara"],
  sections: [
    {
      id: "systems", step: "先分清動力", title: "四種動力，日常使用差在哪？",
      paragraphs: [],
      action: "先看加油還是充電",
      options: [
        {
          title: "汽油車",
          answer: "加油",
          facts: [
            {
              label: "動力",
              text: "以汽油引擎驅動。"
            }
          ]
        },
        {
          title: "輕油電 MHEV",
          answer: "加油，不用插電",
          facts: [
            {
              label: "動力",
              text: "回收電能輔助引擎，例如 Swift、Vitara、S-Cross。"
            }
          ]
        },
        {
          title: "一般油電 HEV",
          answer: "加油，不用插電",
          facts: [
            {
              label: "動力",
              text: "依條件切換馬達與引擎，例如 FIT e:HEV；純電運作有條件限制。"
            }
          ]
        },
        {
          title: "純電 BEV",
          answer: "需要充電",
          facts: [
            {
              label: "動力",
              text: "靠電池與馬達行駛，例如 eVitara。"
            }
          ]
        }
      ],
      note: "PHEV 是可外接充電的插電式油電，與不用插電的 MHEV、HEV 不同。",
    },
    {
      id: "routine", step: "記下一週路線", title: "先用自己的路線比較",
      paragraphs: [],
      action: "記下里程與常走路線",
      points: [
        {
          label: "一年大約開多少",
          text: "例如每天通勤來回 40 公里 × 每週 5 天 × 50 週＝10,000 公里，再加假日 2,000 公里，年里程約 12,000 公里。"
        },
        {
          label: "常走什麼路",
          text: "市區停走、高速巡航分開看；試乘時留意起步、引擎介入、再加速與煞車。"
        }
      ],
      note: "比較官方油耗或續航時，要先確認測試標準相同（如 NEDC、WLTP）。實際還會受冷氣、載重與塞車影響，抓每月油電預算時建議抓寬鬆一點。",
    },
    {
      id: "cost", step: "算持有成本", title: "多花的車價，能靠油費省回來嗎？",
      paragraphs: [
        "購車價差 ÷ 每年省下的油費＝單靠油費回收價差的年數。再與預計持有年限比較。"
      ],
      link: { href: "/guides/first-car#budget", label: "交車前現金需求，另看購車預算" },
      action: "看每年省多少、要花幾年",
      calculation: {
        title: "假設多花 6 萬買較省油的車",
        context: "兩台假設車使用相同的年里程與油價，條件如下。",
        steps: [
          {
            title: "先看一年少付多少油錢",
            rows: [
              {
                label: "A 車一年油費",
                value: "24,000 元"
              },
              {
                label: "B 車一年油費",
                value: "18,000 元",
                operation: "subtract"
              }
            ],
            result: {
              label: "每年省下",
              value: "6,000 元"
            }
          },
          {
            title: "再看多久省回購車價差",
            rows: [
              {
                label: "買 B 車多花的錢",
                value: "60,000 元"
              },
              {
                label: "每年省下的油錢",
                value: "6,000 元",
                operation: "divide"
              }
            ],
            result: {
              label: "單靠油費約需",
              value: "10 年"
            },
          }
        ],
        notice: {
          title: "若只開 5 年，油費省 3 萬，還差 3 萬",
          text: "以上例計算，5 年省下 6,000 × 5＝30,000 元，尚未抵回 6 萬價差。再加上保險、稅費、保養、融資及賣車收入差額，才是完整持有成本。"
        },
        assumptions: [
          {
            label: "兩車年里程",
            text: "12,000 公里"
          },
          {
            label: "假設油價",
            text: "30 元／公升"
          },
          {
            label: "A 車油耗",
            text: "15 公里／公升"
          },
          {
            label: "B 車油耗",
            text: "20 公里／公升"
          }
        ]
      },
      details: {
        title: "上面的油費怎麼來？自己要怎麼算？",
        paragraphs: [],
        points: [
          {
            label: "A 車一年油費",
            text: "12,000 公里 ÷ 15 公里／公升 × 30 元／公升＝24,000 元。"
          },
          {
            label: "B 車一年油費",
            text: "12,000 公里 ÷ 20 公里／公升 × 30 元／公升＝18,000 元。"
          },
          {
            label: "比較純電車",
            text: "先以年里程除以每度電可跑公里數，算出用電量，再乘每度電價。另加充電損耗、停車與其他收費；按分鐘計價須另估。"
          },
          {
            label: "避免重複加算",
            text: "已算完整車價，就不再加貸款本金，只另計利息與費用；已用車價扣出售收入，就不再另加折舊。"
          }
        ]
      },
    },
    {
      id: "charging", step: "安排充電", title: "家用慢充或公共快充，哪一種適合你的作息？",
      paragraphs: ["eVitara 的交流充電接頭為 Type 1，直流快充為 CCS1。依原廠室溫測試目標值：7 kW 交流慢充從 10% 到 100% 約 9 小時；直流快充從 10% 到 80% 約 45 分鐘。"],
      link: { href: "/cars/e-vitara#e-vitara-charging", label: "查 eVitara 台灣充電接頭與準備事項" },
      action: "實走一次平常的補電安排",
      options: [
        {
          title: "想裝家用充電",
          answer: "停車時補電",
          facts: [
            {
              label: "安裝前",
              text: "取得社區同意，安排專業人員勘查供電容量、配線路徑與設備位置。"
            },
            {
              label: "報價項目",
              text: "充電樁設備、拉線工程、施工費與電費算法分開列；就算車位旁原本就有插座，也要請專業水電先評估安全性。"
            }
          ]
        },
        {
          title: "主要用公共充電",
          answer: "找 CCS1 快充站",
          facts: [
            {
              label: "選站點",
              text: "以住家或公司附近的 CCS1 站為主，查看營業時間、每度電費與停車費。"
            },
            {
              label: "安排時間與備用站",
              text: "把充電排進購物或用餐時間，另外計入繞路與等候；主站滿位時，改去第二個相容站點。"
            }
          ]
        }
      ],
    },
    {
      id: "decision", step: "試乘後決定", title: "最後，把費用與使用感受分開看",
      paragraphs: [
        "詢價時固定版本與配備，拿到完整報價、定保項目及電池保固，再做最後比較。"
      ],
      link: { href: "/guides/car-maintenance#powertrain", label: "不同動力的保養要留意什麼？" },
      action: "核對保固，再試乘決定",
      points: [
        {
          label: "錢的部分",
          text: "買車差額、年能源費、保險、稅費、保養及融資費。"
        },
        {
          label: "每天使用的部分",
          text: "自己與家人的試乘感受，以及補充能源所花的時間。"
        }
      ],
      note: "保固到期不等於電池必須更換。請分清故障與容量保障，核對年限、里程及除外事項。",
    },
  ],
};

export const licensePlateGuide: Guide = {
  slug: "license-plate",
  category: "process",
  audience: "選車牌與領牌",
  title: "新車車牌怎麼選？選號費用、競標與領牌期限",
  description: "順編、一般選號與競標差在哪？整理自用小型車選號費、英文與數字查詢、跨區領牌、委託代辦，以及付款前一定要確認的期限。",
  introduction: "不挑號碼可領順編號牌；想指定號碼，可選一般選號或競標。自用小型車一般選號基本費 2,000 元，網路轉帳成功後，須在次日起第二個工作日收件截止前完成領牌。",
  publishedAt: "2026-09-20",
  updatedAt: "2026-11-01",
  reviewedAt: "2026-11-01",
  sourceIds: ["platePortal", "plateRules", "plateSelection", "plateAuction", "plateCosts"],
  sourceNote: "本文以台灣自用小型車新領牌為主要情境；其他車種、已領牌車換號或有領牌限制者，需另向監理機關確認。選題參考公開買家討論，費用與期限依官方資料核對；付款前仍以當次系統及招標公告為準，不承諾指定號碼或交期。",
  relatedSlugs: ["first-car", "trade-in"],
  sections: [
    {
      id: "options", step: "選方式與預算", title: "先選一種方式，再抓預算",
      paragraphs: [
        "以下以自用小型汽車新領牌為例。"
      ],
      note: "選號費只是「挑號碼的費用」，領牌規費、牌照稅、燃料費、保險、轉帳手續費與代辦費另計。報價寫「含選號」時，請確認包含哪些項目。",
      action: "先決定要不要指定號碼",
      options: [
        {
          title: "順編",
          answer: "不指定號碼",
          facts: [
            {
              label: "怎麼取得",
              text: "按監理機關順序領用。"
            },
            {
              label: "挑號碼的費用",
              text: "不另收選號費。"
            }
          ]
        },
        {
          title: "一般選號",
          answer: "基本 2,000 元",
          facts: [
            {
              label: "怎麼取得",
              text: "從當下開放清單挑選。"
            },
            {
              label: "費用例外",
              text: "特殊或流標號牌可能依公告底價計費。"
            }
          ]
        },
        {
          title: "競標",
          answer: "依得標價付費",
          facts: [
            {
              label: "怎麼取得",
              text: "按公告出價競標。"
            },
            {
              label: "先做什麼",
              text: "設定預算上限，熱門號碼可能加價。"
            }
          ]
        }
      ],
    },
    {
      id: "timing", step: "先確認領牌日", title: "付款後多久要領牌？兩種期限別混用",
      paragraphs: [
        "付款前，先請承辦人確認車輛資料、文件、保險和辦理日期都能配合。"
      ],
      note: "逾期領牌會失去號牌權利，已繳款不退。車還沒準備好時，可以先查號碼，先不要付款占號。",
      link: { href: "/guides/first-car#paperwork", label: "先把付款、保險與領牌順序排好" },
      action: "車與文件就緒，再付款",
      options: [
        {
          title: "一般網路選號",
          answer: "次日起第二個工作日截止前",
          facts: [
            {
              label: "從何時算",
              text: "選號轉帳成功後。"
            },
            {
              label: "要完成什麼",
              text: "例如週一轉帳，週二、週三都是工作日，最遲週三收件截止前完成領牌；遇假日順延計算。"
            }
          ]
        },
        {
          title: "網路競標",
          answer: "領牌期限三個月",
          facts: [
            {
              label: "先繳款",
              text: "原則上決標後 24 小時內，以當次招標公告為準。"
            },
            {
              label: "再領牌",
              text: "須在決標次日起三個月內完成；繳款與領牌是兩個期限。"
            }
          ]
        }
      ],
    },
    {
      id: "find-number", step: "查號碼與備選", title: "查號碼時，英文與數字一起看",
      paragraphs: [
        "英文和數字是同一組號牌，不能拆開自由拼。"
      ],
      points: [
        {
          label: "到官方清單查詢",
          text: "監理服務網 → 選號標牌 → 網路選號 → 選號及轉帳。依管轄單位、領牌地點、車種及能源別查詢。"
        },
        {
          label: "準備三至五組候選",
          text: "註明是否指定英文、能否接受其他領牌地點。"
        },
        {
          label: "查到不等於保留",
          text: "收藏、截圖或傳給業務，都不代表已選號成功。第三方工具可能有時間差。"
        }
      ],
      link: { href: "https://www.mvdis.gov.tw/m3-emv-plate/webpickno/member/operatePickNo?keepQryData=y", label: "到監理服務網查詢可選號碼" },
      action: "列幾組候選，以官方為準",
      details: {
        title: "想要的號碼查不到？",
        paragraphs: [
          "想找同一組數字，可查其他監理所、站的英文組合。整組號牌也可能尚未開放、已被選走或正在標售，可查該站招標公告。"
        ]
      },
    },
    {
      id: "delegate", step: "確認誰辦與地點", title: "自己辦或請人代辦，先分清楚責任",
      paragraphs: [],
      note: "代辦不等於登記在代辦人名下。車主與車輛資料要正確，一般選號完成後不能任意移給別人或別台車。",
      link: { href: "/faq#registration-documents", label: "查看領牌文件與交付方式" },
      action: "約好誰查號、繳費、送件",
      options: [
        {
          title: "自己操作",
          answer: "會員、憑證與線上轉帳",
          facts: [
            {
              label: "核對項目",
              text: "會員、自然人憑證、讀卡機與付款方式。"
            }
          ]
        },
        {
          title: "委託操作",
          answer: "約好查號、繳費與送件",
          facts: [
            {
              label: "核對項目",
              text: "委託業務或具會員資格的親友代辦時，先講好誰查號、誰繳費、誰送件，以及代辦費怎麼算，繳完記得留官方證明。"
            }
          ]
        }
      ],
      details: {
        title: "想選外縣市的號碼",
        paragraphs: [
          "可以跨所、站查選，但須到該號牌管轄單位領牌，不能轉到另一站領。請先確認代辦費、文件與時間；特殊車種或車輛狀態另有限制。"
        ]
      },
    },
    {
      id: "before-payment", step: "付款前最後核對", title: "按下付款前，逐項確認",
      paragraphs: [],
      points: [
        {
          label: "號碼與登記資料",
          text: "英文、數字、車主及指定車輛，有沒有填錯？"
        },
        {
          label: "最後總額",
          text: "選號費或得標金、手續費、代辦費，是否已含在報價？"
        },
        {
          label: "辦理人與地點",
          text: "由誰到哪個監理單位領牌？"
        },
        {
          label: "繳款日與領牌日",
          text: "兩個期限分開記；車輛與文件趕得上嗎？"
        },
        {
          label: "完成紀錄",
          text: "保存官方繳費證明，領牌後核對車牌與行照。結果不明先查紀錄或聯絡承辦人。"
        }
      ],
      action: "核對資料、費用與期限",
    },
  ],
};

export const guides = [firstCarGuide, tradeInGuide, licensePlateGuide, ...exposureGuides, suvSelectionGuide, powertrainGuide, jimnyHistoryGuide, jimnyModificationsGuide, maintenanceGuide, ...insuranceBuyingGuides, accidentInsuranceGuide, roadsideEmergenciesGuide];
export function getGuide(slug: string) { return guides.find((guide) => guide.slug === slug); }
export function guideTitle(guide: Guide) { return `${guide.title}｜張鈺漣購車指南`; }

// Keep published URLs useful; trade-in is restored as its own canonical article.
export const guideRedirects = [
  { source: "/guides/swift-buying-cost", destination: "/guides/first-car#budget", permanent: true },
  { source: "/guides/buying-cost", destination: "/guides/first-car#budget", permanent: true },
  { source: "/guides/quote-contract", destination: "/guides/first-car#contract", permanent: true },
  { source: "/guides/financing-insurance", destination: "/guides/first-car#payment", permanent: true },
  { source: "/guides/delivery-process", destination: "/guides/first-car#delivery", permanent: true },
  { source: "/guides/buying-process", destination: "/guides/first-car#paperwork", permanent: true },
  { source: "/guides/vitara-vs-s-cross", destination: "/cars/vitara#vitara-vs-s-cross", permanent: true },
  { source: "/guides/e-vitara-charging", destination: "/cars/e-vitara#e-vitara-charging", permanent: true },
];
