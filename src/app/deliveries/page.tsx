import Image from "next/image";
import Link from "next/link";
import ContentShell from "@/components/ContentShell";
import { dealer, homeCars } from "@/data/site";
import { siteUrl } from "@/data/content";
import { breadcrumbSchema, pageMetadata, serializeJsonLd } from "@/data/seo";
import { getDeliveryImageIds } from "@/lib/delivery-images";

const title = `SUZUKI 台北交車實拍紀錄｜北投所交車照片牆｜${dealer.fullName}`;
const description = `SUZUKI 凱騰鈴木北投所汽車顧問${dealer.fullName}的真實交車紀錄實拍照片牆，包含台北與外縣市車主的交車紀念時刻。`;

export const metadata = pageMetadata("/deliveries", title, description);

export default function DeliveriesPage() {
  const images = getDeliveryImageIds();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ImageGallery",
        "@id": `${siteUrl}/deliveries#gallery`,
        url: `${siteUrl}/deliveries`,
        name: title,
        description,
        inLanguage: "zh-TW",
        image: images.map((n) => `${siteUrl}/images/delivery-${n}.jpg`),
      },
      breadcrumbSchema("/deliveries", "交車紀錄"),
    ],
  };

  return (
    <ContentShell label="交車紀錄">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }} />
      <div className="mx-auto max-w-5xl">
        <header>
          <p className="mb-2 text-xs font-bold tracking-wide text-brand">真實交車紀錄 · 凱騰鈴木北投所</p>
          <h1 className="text-3xl font-black leading-snug text-ink sm:text-4xl">SUZUKI 台北交車實拍紀錄牆</h1>
          <p className="mt-3 max-w-3xl text-base leading-8 text-ink-body">
            謝謝每一位把人生第一台車或換車計畫交給鈺漣的車主。以下收錄共 {images.length} 張真實交車紀念實拍。
          </p>
        </header>

        <section aria-label="交車實拍照片列表" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((n, index) => (
            <figure key={n} className="overflow-hidden rounded-card border border-stroke bg-surface shadow-card">
              <div className="relative aspect-[4/3] bg-surface-muted">
                <Image
                  src={`/images/delivery-${n}.jpg`}
                  alt={`SUZUKI 台北北投實車交車紀念照（編號 ${n}）｜汽車顧問${dealer.fullName}`}
                  fill
                  sizes="(min-width: 1024px) 310px, (min-width: 640px) 46vw, 92vw"
                  priority={index < 3}
                  className="h-full w-full object-cover"
                  style={{ objectPosition: n === "15" ? "center 70%" : "center bottom" }}
                />
              </div>
              <figcaption className="px-4 py-2.5 text-xs font-bold text-ink-muted">
                交車紀念實拍 #{n}
              </figcaption>
            </figure>
          ))}
        </section>

        <section aria-labelledby="deliveries-explore-heading" className="mt-10 rounded-card border border-stroke bg-surface-muted p-6">
          <h2 id="deliveries-explore-heading" className="text-lg font-bold text-ink">探索 SUZUKI 現行車款與 3D 賞車</h2>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2.5 text-sm font-bold text-brand">
            {homeCars.map((car) => (
              <Link key={car.id} href={`/cars/${car.id}`} className="underline underline-offset-4 hover:text-brand-hover">
                SUZUKI {car.name} →
              </Link>
            ))}
            <Link href="/tools/3d-showroom" className="underline underline-offset-4 hover:text-brand-hover">
              全車系 3D 線上選色 →
            </Link>
          </div>
        </section>
      </div>
    </ContentShell>
  );
}
