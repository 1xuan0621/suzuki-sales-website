"use client";

import type { FocusEvent, ReactNode } from "react";
import styles from "./CarSummary.module.css";

function revealFocusedLink(event: FocusEvent<HTMLElement>) {
  const nav = event.currentTarget;
  if (!(event.target instanceof HTMLAnchorElement) || nav.scrollWidth <= nav.clientWidth) return;
  const link = event.target.getBoundingClientRect();
  const viewport = nav.getBoundingClientRect();
  const inset = 4;
  if (link.left < viewport.left + inset) nav.scrollLeft += link.left - viewport.left - inset;
  else if (link.right > viewport.right - inset) nav.scrollLeft += link.right - viewport.right + inset;
}

export default function CarSectionNav({ children }: { children: ReactNode }) {
  return <nav aria-label="車款選購重點" className={styles.sections} onFocus={revealFocusedLink}>{children}</nav>;
}
