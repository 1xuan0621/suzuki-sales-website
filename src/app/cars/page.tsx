import CarCatalog from "@/components/CarCatalog";
import { carCatalogContent, carCatalogTitle } from "@/data/car-catalog";
import { pageMetadata } from "@/data/seo";

export const metadata = pageMetadata("/cars", carCatalogTitle, carCatalogContent["zh-TW"].description);

export default function CarsPage() {
  return <CarCatalog />;
}
