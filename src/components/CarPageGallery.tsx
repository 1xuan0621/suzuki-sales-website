"use client";

import { useState } from "react";
import type { Car } from "@/data/site";
import CarPhotoGallery from "./CarPhotoGallery";

export default function CarPageGallery({ car }: { car: Car }) {
  const [expanded, setExpanded] = useState(false);
  return <div className="flex h-full w-full flex-col overflow-hidden rounded-card border border-stroke bg-surface shadow-card">
    <CarPhotoGallery car={car} photos={car.detail.galleryPhotos} expanded={expanded} onExpandedChange={setExpanded} />
  </div>;
}
