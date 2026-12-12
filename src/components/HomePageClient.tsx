"use client";

import { Suspense, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { useConsultation } from "./ConsultationProvider";
import ConsultationPrefill from "./ConsultationPrefill";
import SiteFrameShell from "./SiteFrameShell";
import ContactIcon from "./ContactIcon";
import { cars, usageOptions, budgetRanges, dealer } from "@/data/site";
import CompareBar from "@/components/CompareBar";
import LoanCalculator from "@/components/LoanCalculator";
import DeliveryCarousel from "@/components/DeliveryCarousel";

type HomeTopic = { href: string; title: string; description: string };
type HomePhoto = { src: string; alt: string; width: number; height: number };

export default function HomePageClient({ introduction, mobileIntroduction, jimnyTopics, jimnyPhoto, deliveryImages, serviceReviews, carCards, header, privacyNotice }: { introduction: string; mobileIntroduction: string; jimnyTopics: HomeTopic[]; jimnyPhoto: HomePhoto; deliveryImages?: string[]; serviceReviews: ReactNode; carCards: ReactNode; header: ReactNode; privacyNotice: ReactNode }) {
  const { form, update, submitted, formError, website, setWebsite, sending, handleSubmit } = useConsultation();


  const lineHref = `https://line.me/R/ti/p/~${dealer.line}`;
  const phoneHref = `tel:${dealer.phone.replace(/\D/g, "")}`;


  return (
    <>
      <Suspense fallback={null}><ConsultationPrefill /></Suspense>
      <SiteFrameShell header={header}>
        <main>
          {/* ═══════ HERO — 大頭照 + 資訊 ═══════ */}
          <section
            data-entry="hero"
            className="relative px-11 pb-[50px] pt-[34px] text-white overflow-hidden lg:py-8 max-sm:px-[22px] max-sm:pb-6 max-sm:pt-5"
            style={{ background: "var(--hero-gradient)" }}
          >
            <div className="absolute w-[420px] h-[110px] -left-[120px] bottom-12 bg-white/[0.05] skew-x-[-24deg] pointer-events-none max-sm:hidden" />
            <div className="absolute w-[360px] h-[160px] -right-[100px] top-[88px] bg-white/[0.05] skew-x-[-24deg] pointer-events-none max-sm:hidden" />

            <div className="relative z-10 flex items-center gap-10 lg:gap-7 xl:gap-9 max-md:flex-col max-md:text-center max-sm:grid max-sm:grid-cols-[84px_minmax(0,1fr)] max-sm:gap-x-4 max-sm:gap-y-4 max-sm:text-left">
              {/* 大頭照 */}
              <div className="flex-shrink-0">
                <div className="w-[140px] h-[140px] lg:w-[132px] lg:h-[132px] max-sm:w-[84px] max-sm:h-[84px] rounded-full border-4 border-white/70 shadow-[0_8px_24px_rgba(0,0,0,0.18)] overflow-hidden bg-white/10">
                  <img
                    src="/images/avatar.jpg"
                    alt={dealer.fullName}
                    className="w-full h-full object-cover"
                    style={{ objectPosition: "center 0%" }}
                    onError={(e) => {
                      const t = e.currentTarget;
                      t.style.display = "none";
                      t.parentElement!.classList.add(
                        "flex",
                        "items-center",
                        "justify-center",
                        "text-white/60",
                        "font-bold",
                        "text-3xl"
                      );
                      t.parentElement!.textContent = dealer.fullName.charAt(0);
                    }}
                  />
                </div>
              </div>

              <div className="min-w-0 flex-1 max-sm:contents lg:grid lg:grid-cols-[auto_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:gap-x-7 xl:gap-x-8 lg:gap-y-2">
                <div className="lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:flex lg:flex-col lg:justify-between">
                  <h1
                    className="m-0 text-[clamp(44px,7vw,72px)] leading-none tracking-[0.06em] font-bold lg:text-[52px] xl:text-[58px] max-sm:text-4xl"
                  >
                    <span className="mb-4 flex items-center gap-3 text-xl leading-snug tracking-normal lg:mb-2.5 lg:h-9 lg:gap-2.5 lg:text-[17px] max-md:justify-center max-sm:mb-2 max-sm:h-auto max-sm:justify-start max-sm:gap-2 max-sm:text-sm">
                      <img
                        src="/suzuki-logo.svg"
                        alt="SUZUKI"
                        width={496}
                        height={332}
                        className="h-[42px] w-auto shrink-0 brightness-0 invert lg:h-[32px] max-sm:h-[26px]"
                      />
                      <span>台北汽車顧問</span>
                    </span>
                    {dealer.fullName}
                  </h1>
                  <p className="inline-block mt-[18px] pb-3 border-b-2 border-white/80 text-[19px] font-medium tracking-[0.18em] lg:mt-3 lg:border-b-0 lg:pb-0 lg:text-[16px] xl:text-[17px] lg:tracking-[0.16em] lg:whitespace-nowrap max-sm:hidden">
                    全台購車諮詢
                  </p>
                </div>

                <div className="max-sm:contents lg:col-start-2 lg:row-start-2 lg:self-end lg:border-l lg:border-white/30 lg:pl-7 xl:pl-8">
                  <p className="mt-3 max-w-[700px] text-balance text-[15px] font-medium leading-7 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.14)] lg:mt-0 lg:max-w-none lg:text-pretty lg:leading-[1.7] max-sm:hidden">{dealer.biography}</p>
                  <p className="mt-2 max-w-[650px] text-balance text-[15px] font-medium leading-7 text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.14)] lg:mt-1.5 lg:max-w-none lg:text-pretty lg:leading-[1.7] max-sm:hidden">{introduction}</p>
                  <p className="hidden text-balance text-[15px] font-medium leading-7 text-white max-sm:col-span-2 max-sm:block">{mobileIntroduction}</p>
                </div>

                {/* 社群按鈕 — 僅 logo 小圓 */}
                <div className="mt-4 flex justify-end gap-2 md:mt-0 lg:col-start-2 lg:row-start-1 lg:self-start lg:justify-self-end max-md:justify-center max-sm:col-span-2 max-sm:mt-0 max-sm:justify-end">
                  <a
                    href="https://www.facebook.com/profile.php?id=100092443294776&locale=zh_TW"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-11 w-11 place-items-center rounded-full bg-[#145DBF] text-[17px] font-bold text-white no-underline transition-colors hover:bg-[#0F4C9B] lg:h-9 lg:w-9 lg:text-[15px]"
                    aria-label="Facebook 粉絲專頁"
                  >
                    f
                  </a>
                  <a
                    href="https://www.threads.net/@lian____06"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="grid h-11 w-11 place-items-center rounded-full bg-[#000] text-[17px] font-bold text-white no-underline transition-colors hover:bg-[#222] lg:h-9 lg:w-9 lg:text-[15px]"
                    aria-label="Threads"
                  >
                    @
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* ═══════ 聯絡資訊 3 欄 ═══════ */}
          <section aria-label="聯絡資訊" data-entry="hero" className="w-[calc(100%-88px)] mx-auto mt-[34px] lg:mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 max-sm:w-[calc(100%-28px)] max-sm:mt-5 max-sm:grid-cols-1 max-sm:gap-[14px]">
            <article className="flex min-w-0 items-center gap-3 p-4 bg-surface border border-stroke rounded-card shadow-card border-l-5 border-l-brand">
              <div className="flex-shrink-0 grid place-items-center w-11 h-11 rounded-full bg-brand text-white">
                <ContactIcon type="phone" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="my-1 whitespace-nowrap text-[22px] font-semibold leading-7 text-brand">
                  {dealer.phone}
                </h2>
                <a
                  href={phoneHref}
                  className="mt-2 inline-flex min-h-10 items-center justify-center whitespace-nowrap px-3 py-2 border border-brand rounded-control text-brand font-extrabold no-underline transition-colors hover:bg-brand hover:text-white text-sm"
                >
                  立即撥打
                </a>
              </div>
            </article>

            <article className="flex min-w-0 items-center gap-3 p-4 bg-surface border border-stroke rounded-card shadow-card border-l-5 border-l-line-badge">
              <div aria-hidden="true" className="flex-shrink-0 grid place-items-center w-11 h-11 rounded-full bg-line-badge text-white text-[11px] font-extrabold">
                LINE
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="my-1 whitespace-nowrap text-[22px] font-semibold leading-7 text-line">
                  {dealer.line}
                </h2>
                <a
                  href={lineHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex min-h-10 items-center justify-center whitespace-nowrap px-3 py-2 border border-line rounded-control text-line font-extrabold no-underline transition-colors hover:bg-line hover:text-white text-sm"
                >
                  加入好友
                </a>
              </div>
            </article>

            <article className="sm:col-span-2 lg:col-span-1 flex min-w-0 items-center gap-3 p-4 bg-surface border border-stroke rounded-card shadow-card border-l-5 border-l-brand">
              <div className="flex-shrink-0 grid place-items-center w-11 h-11 rounded-full bg-brand text-white">
                <ContactIcon type="location" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="my-1 text-lg font-semibold leading-6 text-brand">
                  凱騰鈴木北投所
                </h2>
                <p className="m-0 text-[13px] leading-5 text-ink-muted">
                  {dealer.location.split("｜")[1] || dealer.location}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dealer.location.replace(/｜.*/, ""))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center justify-center whitespace-nowrap px-3 py-2 border border-brand rounded-control text-brand font-extrabold no-underline transition-colors hover:bg-brand hover:text-white text-sm"
                >
                  查看地圖
                </a>
                <Link href="/visit/beitou" className="inline-flex min-h-10 items-center whitespace-nowrap text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">交通與試乘</Link>
                </div>
              </div>
            </article>
          </section>

          <section id="cars" aria-labelledby="home-cars-heading" className="mx-auto mt-5 w-[calc(100%-28px)] scroll-mt-6 border-t border-stroke pt-6 sm:mt-[34px] sm:w-[calc(100%-88px)] sm:pt-[34px]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h2 id="home-cars-heading" className="text-[23px] font-bold text-ink sm:text-[28px]">找到適合你的 Suzuki</h2>
              <Link href="/cars" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">車款總覽與比較 <span aria-hidden="true">→</span></Link>
            </div>
            {carCards}
            <div className="mt-3 flex justify-end">
              <a href="#loan-calculator" className="inline-flex min-h-11 items-center text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">貸款試算 →</a>
            </div>
          </section>

          <section aria-labelledby="jimny-topics-heading" className="mx-auto mt-5 grid w-[calc(100%-28px)] grid-cols-[min(32vw,8rem)_minmax(0,1fr)] items-center gap-3 rounded-card border border-brand-stroke bg-brand-soft p-3 shadow-card sm:mt-[34px] sm:w-[calc(100%-88px)] sm:p-4 md:grid-cols-[min(26%,17.5rem)_minmax(0,1fr)] md:gap-x-6 md:gap-y-3 lg:p-5">
            <Image
              src={jimnyPhoto.src}
              alt={jimnyPhoto.alt}
              width={jimnyPhoto.width}
              height={jimnyPhoto.height}
              sizes="(min-width: 1180px) 270px, (min-width: 768px) 24vw, (min-width: 400px) 128px, 32vw"
              className="aspect-[12/11] h-auto w-full rounded-control object-cover object-bottom md:row-span-2"
            />
            <div className="min-w-0 md:flex md:items-center md:justify-between md:gap-3 md:self-end">
              <h2 id="jimny-topics-heading" className="text-xl font-bold leading-snug text-ink lg:text-2xl">Jimny <span className="lg:hidden">專題</span><span className="hidden lg:inline">歷代車型與改裝指南</span></h2>
              <Link href="/cars/jimny#faq" className="inline-flex min-h-9 shrink-0 items-center whitespace-nowrap text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">常見 QA →</Link>
            </div>
            <div className="col-span-2 grid grid-cols-1 gap-2 sm:grid-cols-3 md:col-span-1 md:col-start-2 md:self-start md:gap-3">
              {jimnyTopics.map((topic) => <Link key={topic.href} href={topic.href} className="group min-w-0 rounded-control border border-stroke bg-surface px-2.5 py-3 no-underline shadow-card transition-colors hover:border-brand sm:p-4">
                <h3 className="flex items-center justify-between gap-1 text-base font-bold leading-6 text-ink lg:text-lg">{topic.title}<span aria-hidden="true" className="text-brand transition-transform group-hover:translate-x-0.5">→</span></h3>
                <p className="mt-1 text-xs leading-5 text-ink-body sm:text-sm">{topic.description}</p>
              </Link>)}
            </div>
          </section>

          {/* ═══════ 交車照片 — Carousel ═══════ */}
          <section className="w-[calc(100%-88px)] mx-auto mt-[34px] pt-[34px] border-t border-stroke max-sm:w-[calc(100%-28px)] max-sm:mt-5">
            <div className="flex items-end justify-between gap-5 mb-5 max-sm:flex-col max-sm:items-start">
              <div>
                <p className="m-0 text-ink-muted text-[15px] font-bold">真實交車紀錄</p>
                <h2 className="mt-0.5 mb-0 text-[28px] leading-tight text-ink max-sm:text-[23px]">
                  交車日實拍，謝謝每位車主的信任
                </h2>
              </div>
              <Link href="/deliveries" className="inline-flex min-h-11 shrink-0 items-center text-sm font-bold text-brand underline underline-offset-4 hover:text-brand-hover">
                查看完整交車紀錄牆 →
              </Link>
            </div>

            <DeliveryCarousel initialImages={deliveryImages} />
          </section>

          {serviceReviews}

          {/* ═══════ 詢問表單區塊 ═══════ */}
          <section
            id="contact"
            data-entry="contact"
            data-car-id={cars.find((car) => car.name === form.car)?.id}
            className="w-[calc(100%-88px)] mx-auto mt-[34px] p-[26px] bg-surface border border-stroke rounded-card shadow-card max-sm:w-[calc(100%-28px)] max-sm:mt-5 max-sm:p-[18px]"
          >
            <div className="flex items-center gap-[14px] mb-[22px]">
              <div className="flex-shrink-0 grid place-items-center w-12 h-12 rounded-full bg-brand text-white">
                <ContactIcon type="inquiry" className="h-6 w-6" />
              </div>
              <div>
                <p className="m-0 text-ink-muted text-[15px] font-bold">快速諮詢</p>
                <h2 tabIndex={-1} id="contact-heading" className="mt-0.5 mb-0 text-[28px] leading-tight text-ink max-sm:text-[23px]">
                  留下聯絡方式，鈺漣會盡快回覆你
                </h2>
              </div>
            </div>

            {submitted ? (
              <div className="text-center py-8 space-y-3" role="status">
                <div className="flex-shrink-0 grid place-items-center w-16 h-16 rounded-full bg-brand text-white text-[30px] font-extrabold mx-auto">
                  ✓
                </div>
                <h3 className="text-2xl font-bold text-ink">已收到你的訊息</h3>
                <p className="text-ink-muted">
                  我會盡快聯繫你；若預約試乘，會再跟你確認車款與時段。
                </p>
                <a
                  href={lineHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-1 text-sm font-bold text-line underline underline-offset-4 hover:text-line-hover"
                >
                  想更快回覆？直接加 LINE →
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-[280px_1fr] gap-[34px] items-stretch max-lg:grid-cols-1">
                <aside className="grid place-items-center content-center min-h-[320px] p-6 border border-stroke rounded-card text-center bg-surface-muted/50 max-lg:min-h-[auto] max-lg:py-8 max-sm:hidden">
                  <img
                    src="/images/line-qr.jpg"
                    alt="LINE QR Code"
                    className="w-[180px] h-[180px] object-contain rounded-control bg-surface p-1.5 shadow-card"
                    onError={(event) => { event.currentTarget.hidden = true; }}
                  />
                  <h3 className="mt-4 text-[22px] font-bold text-ink">掃碼加入 LINE</h3>
                  <p className="m-0 text-ink-muted text-sm">詢問車款、報價與試乘</p>
                </aside>

                <form onSubmit={handleSubmit} className="grid gap-[14px]" aria-busy={sending}>
                  <fieldset disabled={sending} className="contents">
                  <div className="hidden" aria-hidden="true">
                    <label>網站<input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
                  </div>
                  <label className="grid grid-cols-[120px_1fr] gap-[18px] items-center font-extrabold text-ink max-sm:grid-cols-1 max-sm:gap-1.5">
                    <span>姓名 <span aria-hidden="true" className="text-xs font-normal text-ink-muted">必填</span></span>
                    <input
                      required
                      maxLength={50}
                      autoComplete="name"
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      className="w-full h-12 px-4 border border-stroke-strong rounded-control bg-surface font-normal text-ink placeholder:text-ink-muted font-inherit outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-all"
                      placeholder="請輸入姓名或稱呼"
                    />
                  </label>
                  <label className="grid grid-cols-[120px_1fr] gap-[18px] items-center font-extrabold text-ink max-sm:grid-cols-1 max-sm:gap-1.5">
                    <span>聯絡方式 <span aria-hidden="true" className="text-xs font-normal text-ink-muted">必填</span></span>
                    <input
                      required
                      maxLength={30}
                      autoComplete="tel"
                      value={form.contact}
                      onChange={(e) => update("contact", e.target.value)}
                      type="tel"
                      className="w-full h-12 px-4 border border-stroke-strong rounded-control bg-surface font-normal text-ink placeholder:text-ink-muted font-inherit outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-all"
                      placeholder="請輸入台灣手機號碼（09xxxxxxxx）"
                    />
                  </label>
                  <label className="grid grid-cols-[120px_1fr] gap-[18px] items-center font-extrabold text-ink max-sm:grid-cols-1 max-sm:gap-1.5">
                    <span>想了解車款 <span aria-hidden="true" className="text-xs font-normal text-ink-muted">選填</span></span>
                    <select
                      value={form.car}
                      onChange={(e) => update("car", e.target.value)}
                      className={`w-full h-12 px-4 border border-stroke-strong rounded-control bg-surface font-normal font-inherit outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-all ${form.car ? "text-ink" : "text-ink-muted"}`}
                    >
                      <option value="">請選擇想了解的車款</option>
                      {cars.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                      <option value="還不確定">還不確定</option>
                    </select>
                  </label>
                  <label className="grid grid-cols-[120px_1fr] gap-[18px] items-center font-extrabold text-ink max-sm:grid-cols-1 max-sm:gap-1.5">
                    <span>購車用途 <span aria-hidden="true" className="text-xs font-normal text-ink-muted">選填</span></span>
                    <select
                      value={form.usage}
                      onChange={(e) => update("usage", e.target.value)}
                      className={`w-full h-12 px-4 border border-stroke-strong rounded-control bg-surface font-normal font-inherit outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-all ${form.usage ? "text-ink" : "text-ink-muted"}`}
                    >
                      <option value="">請選擇購車用途</option>
                      {usageOptions.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="grid grid-cols-[120px_1fr] gap-[18px] items-center font-extrabold text-ink max-sm:grid-cols-1 max-sm:gap-1.5">
                    <span>預算區間 <span aria-hidden="true" className="text-xs font-normal text-ink-muted">選填</span></span>
                    <select
                      value={form.budget}
                      onChange={(e) => update("budget", e.target.value)}
                      className={`w-full h-12 px-4 border border-stroke-strong rounded-control bg-surface font-normal font-inherit outline-none focus:border-brand focus:ring-2 focus:ring-brand/15 transition-all ${form.budget ? "text-ink" : "text-ink-muted"}`}
                    >
                      <option value="">請選擇預算區間</option>
                      {budgetRanges.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </label>
                  <p className="text-xs text-ink-muted leading-relaxed">
                    資料僅用於購車諮詢與聯繫，可透過 LINE 要求更正或刪除。
                  </p>
                  {formError && <p role="alert" className="p-3 rounded-control bg-brand-soft text-brand text-sm">{formError}</p>}
                  <button
                    type="submit"
                    disabled={sending}
                    className="w-full h-[54px] mt-1 border-0 rounded-control bg-brand text-white font-black text-[19px] tracking-[0.08em] cursor-pointer transition-all hover:bg-brand-hover hover:-translate-y-px disabled:opacity-50"
                  >
                    {sending ? "送出中⋯" : "送出需求"}
                  </button>
                  </fieldset>
                </form>
              </div>
            )}
          </section>

          {/* ═══════ 購車資訊入口 ═══════ */}
          <div className="mx-auto mt-8 grid w-[calc(100%-88px)] grid-cols-2 border-y border-stroke max-sm:w-[calc(100%-28px)]">
            {[
              { id: "tools", href: "/tools", title: "購車工具" },
              { id: "promotions", href: "/promotions", title: "當月優惠" },
              { id: "guides", href: "/guides", title: "購車指南" },
              { id: "faq", href: "/faq", title: "常見 QA" },
            ].map((item, idx) => <section key={item.id} id={item.id} aria-labelledby={`home-${item.id}-heading`} className={`min-w-0 scroll-mt-6 ${idx % 2 === 0 ? "border-r border-stroke" : ""} ${idx >= 2 ? "border-t border-stroke" : ""}`}>
              <Link href={item.href} className="group flex items-center justify-between gap-3 px-4 py-6 text-ink no-underline transition-colors hover:bg-surface-muted sm:px-6">
                <h2 id={`home-${item.id}-heading`} className="text-lg font-bold sm:text-xl">{item.title}</h2><span aria-hidden="true" className="text-brand transition-transform group-hover:translate-x-0.5">→</span>
              </Link>
            </section>)}
          </div>
          {/* ═══════ 貸款試算 ═══════ */}
          <section id="loan-calculator">
            <LoanCalculator />
          </section>
          <div className="mx-auto mt-4 flex w-[calc(100%-88px)] flex-wrap justify-end gap-x-6 gap-y-2 text-sm font-bold text-brand max-sm:w-[calc(100%-28px)]">
            <Link href="/tools/car-loan-calculator" className="underline underline-offset-4 hover:text-brand-hover">開啟完整車貸試算頁 →</Link>
            <Link href="/tools/car-ownership-cost" className="underline underline-offset-4 hover:text-brand-hover">試算每年養車成本 →</Link>
          </div>

          <footer className="py-[26px] px-6 text-ink-muted text-center text-sm">
            {privacyNotice}
            © 2026 SUZUKI 汽車顧問 {dealer.fullName}｜凱騰鈴木北投所
          </footer>
        </main>
      </SiteFrameShell>

      <CompareBar />
    </>
  );
}
