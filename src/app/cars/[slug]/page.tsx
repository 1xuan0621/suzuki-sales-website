import FaqList from "@/components/FaqList";
import { carFaqs } from "@/data/faq";
import ContactLinks from "@/components/ContactLinks";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cars, getCar, eVitaraPriceSource, type CarId } from "@/data/site";
import { carPages, carTitle } from "@/data/content";
import { catalogPrices } from "@/data/catalog-prices";
import { DEFAULT_LOAN } from "@/data/constants";
import { DEFAULT_OWNERSHIP } from "@/lib/ownership-cost";
import { getGuide } from "@/data/guides";
import { carSchema, pageMetadata, serializeJsonLd } from "@/data/seo";
import ContentShell, { ArticleSection } from "@/components/ContentShell";
import CarPageGallery from "@/components/CarPageGallery";
import Car3DViewer from "@/components/jimny3d/JimnyViewer";
import PromotionNotice from "@/components/PromotionNotice";
import CarUsageSection from "@/components/CarUsageSection";
import { carUsage } from "@/data/car-usage";
import OwnerExperienceSection from "@/components/OwnerExperienceSection";
import { ownerExperiences } from "@/data/owner-experiences";
import ReferenceDetails from "@/components/ReferenceDetails";
import CarCompareButton from "@/components/CarCompareButton";
import styles from "./CarSummary.module.css";

type Props = { params: Promise<{ slug: string }> };
const formatAmount = new Intl.NumberFormat("zh-TW").format;
const toolLink = "inline-flex min-h-10 items-center text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover";

function CarBudget({ id }: { id: CarId }) {
  const prices = catalogPrices.filter(row => row.id === id);
  const { ratio, months, annualRate, fee, balloon } = DEFAULT_LOAN;
  const { annualKm, fuelPrice, electricPrice, annualInsurance, annualMaintenance, monthlyParking } = DEFAULT_OWNERSHIP;
  const electric = id === "e-vitara";
  return <section aria-label="購車與養車預算範例" className="mt-4 rounded-card border border-brand-stroke bg-brand-soft px-3 pt-2 pb-1 sm:px-5">
    <div className={electric ? "grid gap-2 sm:grid-cols-2 sm:gap-8" : ""}>
      {prices.map(price => {
        const ownership = `/tools/car-ownership-cost?car=${id}${price.version ? `&version=${price.version}` : ""}`;
        return <div key={price.priceTwd} className={`border-b border-brand-stroke pt-1 ${electric ? "" : "md:grid md:grid-cols-[1fr_auto] md:items-center md:gap-10 md:pb-3"}`}>
          {price.version && <p className="mb-2 text-sm font-bold">{price.version} · {price.priceTwd / 10000} 萬</p>}
          <dl className="grid grid-cols-3 gap-1 text-center text-xs text-ink-body tabular-nums">
            {([
              ["頭期款", price.downPayment],
              ["每月車貸", price.monthly],
              ["年養車費", price.annualTotal],
            ] as const).map(([label, value]) => <div key={label}>
              <dt>{label}</dt>
              <dd className="mt-1 font-bold text-ink min-[360px]:text-sm sm:text-base">{formatAmount(value)} 元</dd>
            </div>)}
          </dl>
          <div className="flex flex-wrap justify-between gap-x-2 md:gap-x-5">
            <Link href={`/tools/car-loan-calculator?price=${price.priceTwd}`} prefetch={false} className={toolLink}>
              {price.version && <span className="sr-only">{price.version} </span>}調整車貸試算 →
            </Link>
            <Link href={ownership} prefetch={false} className={toolLink}>
              {price.version && <span className="sr-only">{price.version} </span>}試算養車費 →
            </Link>
          </div>
        </div>;
      })}
    </div>
    <details className="text-xs leading-5 text-ink-body sm:text-sm">
      <summary className="min-h-10 cursor-pointer py-2.5 font-bold">試算範例與條件（養車費不含車貸）</summary>
      <p>頭期 {100 - ratio}%、年利率 {annualRate}%、{months} 期本息平均攤還，手續費 {fee} 元、尾款 {balloon} 元。實際條件依核貸結果。</p>
      <p className="mt-1">假設年行駛 {formatAmount(annualKm)} 公里，{electric ? `每度電 ${electricPrice}` : `每公升油 ${fuelPrice}`} 元，每年保險 {formatAmount(annualInsurance)} 元、保養 {formatAmount(annualMaintenance)} 元，每月停車 {formatAmount(monthlyParking)} 元。</p>
      {prices.map(price => <p key={price.priceTwd} className="my-1">{price.version} {price.efficiency}，年{electric ? "電" : "油"}費約 {formatAmount(price.annualEnergy)} 元、年稅費 {formatAmount(price.annualTax)} 元{electric ? "（臺北市）" : ""}。</p>)}
    </details>
  </section>;
}

export const dynamicParams = false;
export function generateStaticParams() { return cars.map((car) => ({ slug: car.id })); }
export async function generateMetadata({ params }: Props) {
  const car = getCar((await params).slug);
  if (!car) notFound();
  return pageMetadata(`/cars/${car.id}`, carTitle(car.id), carPages[car.id].description, `/images/${car.id}.jpg`);
}

export default async function CarPage({ params }: Props) {
  const car = getCar((await params).slug);
  if (!car) notFound();
  const content = carPages[car.id];
  const focus = content.buyingFocus;
  const usage = carUsage[car.id];
  const ownerExperience = ownerExperiences[car.id];
  const priorityFaqs = focus?.faqIds.map((id) => carFaqs[car.id].find((item) => item.id === id)!) || [];
  const remainingFaqs = carFaqs[car.id].filter((item) => !focus?.faqIds.includes(item.id));
  const relatedGuides = content.relatedGuides.map(getGuide).filter((guide) => guide !== undefined);
  return <ContentShell label={`SUZUKI ${car.name}`} carId={car.id}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(carSchema(car)) }} />
    <div data-car-id={car.id} data-entry="car-page" className={styles.summary}>
      <div className={styles.intro}>
        <p className="mb-2 text-xs font-bold tracking-wide text-brand">{car.subtitle} · 台灣車款資訊</p>
        <h1 className="text-4xl font-black leading-tight tracking-tight text-ink sm:text-5xl">
          SUZUKI {car.name}
        </h1>
        {focus ? <p className="mt-1 text-xl font-black leading-8 text-ink-body sm:text-2xl">{focus.heading}</p>
          : <p className="mt-1 text-xl font-bold text-ink-body">{car.detail.tagline}</p>}
        <p className="mt-2 text-[15px] leading-7 text-ink-body">{content.introduction}</p>
      </div>
      <div className={styles.gallery}>
        <CarPageGallery car={car} />
      </div>
      <div id="pricing" className={`${styles.purchase} scroll-mt-6 rounded-card border border-stroke bg-surface p-4 shadow-card`}>
        <div className="flex flex-wrap items-center justify-between gap-x-2.5 gap-y-1">
          <div>
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-sm text-ink-muted">
              {car.id === "jimny" ? "台灣三門建議售價" : "建議售價"}
              <strong className="text-2xl font-black text-brand sm:text-[26px]">{car.price}</strong>
            </p>
            {car.id === "jimny" && <a href="#jimny-five-door" className={toolLink}>五門版在台灣有賣嗎？</a>}
          </div>
          <div className="w-fit max-w-full"><CarCompareButton car={car} locale="zh-TW" /></div>
        </div>
        <ContactLinks carId={car.id} entry="car-page" compact />
      </div>
    </div>
    <CarBudget id={car.id} />
    <nav aria-label={`${car.name} 車款資訊`} className="mt-4 flex flex-wrap justify-between gap-x-3 border-y border-stroke text-sm font-bold text-brand sm:justify-start sm:gap-x-8">
      {[[`#${car.id}-3d`, "3D 賞車"], ["#specifications", "主要規格"], ["#test-drive", "試乘重點"], ["#faq", "常見問答"]].map(([href, label]) =>
        <a key={href} href={href} className={toolLink}>{label}</a>)}
      <Link href={`/tools/parking-check?car=${car.id}`} prefetch={false} className={toolLink}>車位檢測 →</Link>
      <Link href={`/?car=${car.id}#contact`} prefetch={false} className={toolLink}>留言詢問 →</Link>
    </nav>
    {!!car.detail.colors?.length &&
      <Car3DViewer carId={car.id} carName={car.name} colors={car.detail.colors} sourceUrl={car.detail.sourceUrl} enableShare sharePath={car.id === "jimny" ? "/tools/jimny-3d" : "/tools/3d-showroom"} />}
    {focus && <section aria-labelledby="buying-focus-heading" className="mt-8">
      <h2 id="buying-focus-heading" className="mb-4 text-xl font-bold text-ink sm:text-2xl">{focus.faqHeading}</h2>
      <FaqList items={priorityFaqs} defaultOpenId={focus.faqIds[0]} />
    </section>}
    {usage && <CarUsageSection content={usage} />}
    <ArticleSection id="specifications" title="主要規格">
      <ul className="list-disc space-y-2 pl-5">{car.detail.specs.map((spec) => <li key={spec}>{spec}</li>)}</ul>
    </ArticleSection>
    <ArticleSection title="適合誰？選車時看這些">
      <p>{car.detail.whoFor}。</p>
      <ul className="list-disc space-y-2 pl-5">{content.considerations.map((text) => <li key={text}>{text}</li>)}</ul>
    </ArticleSection>
    {ownerExperience && <OwnerExperienceSection content={ownerExperience} />}
    <ArticleSection id="test-drive" title={`${car.name} 台北北投試乘，建議現場試這些`}>
      <ul className="list-disc space-y-2 pl-5">{content.testDrive.map((text) => <li key={text}>{text}</li>)}</ul>
      <p><Link href="/visit/beitou" className="font-bold text-brand underline underline-offset-4 hover:text-brand-hover">預約北投所賞車與試乘（現場免費停車）→</Link></p>
    </ArticleSection>
    <ArticleSection title="購車方案">
      <PromotionNotice promotion={car.detail.promotion} />
      <p><Link href="/promotions" className="font-bold text-brand underline underline-offset-4 hover:text-brand-hover">查看 SUZUKI 全車系當月購車優惠總整理 →</Link></p>
      {focus && <>
        <p>{focus.priceNote}</p>
        <p><Link href="/guides/first-car#contract" className="font-bold text-brand underline underline-offset-4 hover:text-brand-hover">查看購車報價單逐項核對清單 →</Link></p>
      </>}
      <ReferenceDetails>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-brand">
          <a href={car.detail.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand-hover">官方車款介紹</a>
          <a href={car.detail.specUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand-hover">官方規配表（PDF）</a>
          {car.id === "e-vitara" && <a href={eVitaraPriceSource} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand-hover">eVitara 官方上市價格</a>}
          {focus && <a href="https://www.taiwansuzuki.com.tw/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-brand-hover">官方建議售價</a>}
        </div>
      </ReferenceDetails>
    </ArticleSection>
    <section id="faq" aria-labelledby="car-faq-heading" className="mt-8 scroll-mt-6 rounded-card border border-stroke bg-surface p-6 shadow-card sm:p-8">
      <p className="text-sm font-bold text-brand">車型常見 QA</p>
      <h2 id="car-faq-heading" className="mb-2 mt-2 text-2xl font-bold text-ink">{car.name}，你可能想問</h2>
      <FaqList items={remainingFaqs} />
      <div className="mt-4 border-t border-stroke pt-5"><p className="text-sm leading-7 text-ink-muted">還有訂金、保險、交車或保養的問題？</p><Link href="/faq" className="mt-2 inline-block text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">查看通用購車 QA →</Link></div>
    </section>
    <ArticleSection title="延伸閱讀與相關車款">
      <ul className="space-y-3 text-brand">
        {relatedGuides.map((guide) => <li key={guide.slug}><Link href={`/guides/${guide.slug}`} className="underline underline-offset-4 hover:text-brand-hover">{guide.title}</Link></li>)}
        {car.id === "swift" && <li><Link href="/guides/swift-vs-fit-mazda2" className="underline underline-offset-4 hover:text-brand-hover">Swift vs Honda FIT vs Mazda2 台灣小車比較</Link></li>}
        {car.id === "jimny" && <li><Link href="/tools/jimny-3d" className="underline underline-offset-4 hover:text-brand-hover">Jimny 3D 改裝模擬器（含分享圖卡下載）</Link></li>}
        <li><Link href={`/tools/car-ownership-cost?car=${car.id}`} prefetch={false} className="underline underline-offset-4 hover:text-brand-hover">試算 {car.name} 年度稅費與養車成本</Link></li>
        <li><Link href={`/tools/parking-check?car=${car.id}`} prefetch={false} className="underline underline-offset-4 hover:text-brand-hover">檢查機械車位尺寸能否容納  {car.name}</Link></li>
        <li><Link href="/guides" className="underline underline-offset-4 hover:text-brand-hover">購車指南：從預算到交車</Link></li>
        {content.relatedCars.map((id) => <li key={id}><Link href={`/cars/${id}`} className="underline underline-offset-4 hover:text-brand-hover">了解 SUZUKI {getCar(id)!.name}</Link></li>)}
        <li><Link href="/visit/beitou" className="underline underline-offset-4 hover:text-brand-hover">北投所交通與預約資訊</Link></li>
      </ul>
    </ArticleSection>
    <nav aria-label="返回車款總覽" className="mt-8 border-t border-stroke pt-5">
      <Link href={`/cars#${car.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover"><span aria-hidden="true">←</span>回全車款總覽</Link>
    </nav>
  </ContentShell>;
}
