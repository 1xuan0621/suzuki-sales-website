import HomePageClient from "@/components/HomePageClient";
import ServiceReviews from "@/components/ServiceReviews";
import CarCards from "@/components/CarCards";
import PrivacyNotice from "@/components/PrivacyNotice";
import SiteHeader from "@/components/SiteHeader";
import { homeContent } from "@/data/content";
import { pageMetadata, homeSchema, serializeJsonLd } from "@/data/seo";
import { getDeliveryImageIds } from "@/lib/delivery-images";

export const metadata = pageMetadata("/", homeContent.title, homeContent.description);
export default function HomePage() {
  const deliveryImages = getDeliveryImageIds();
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(homeSchema) }} />
    <HomePageClient introduction={homeContent.introduction} mobileIntroduction={homeContent.mobileIntroduction} jimnyTopics={homeContent.jimnyTopics} jimnyPhoto={homeContent.jimnyPhoto} deliveryImages={deliveryImages} serviceReviews={<ServiceReviews />} carCards={<CarCards compact />} header={<SiteHeader />} privacyNotice={<PrivacyNotice />} />
  </>;
}
