"use client";

import { budgetRanges, cars, dealer, usageOptions } from "@/data/site";
import { useConsultation } from "./ConsultationProvider";
import { useTranslate } from "./MessagesProvider";

const usageLabels: Record<(typeof usageOptions)[number], string> = {
  "市區通勤代步": "City driving and commuting",
  "家庭出遊": "Family trips",
  "戶外露營／越野": "Camping and off-road driving",
  "商用載貨": "Business and cargo",
  "第一台車": "My first car",
  "換車升級": "Replacing or upgrading my car",
  "其他": "Other",
};

const budgetLabels: Record<(typeof budgetRanges)[number], string> = {
  "50 萬以下": "Under NT$500,000",
  "50-70 萬": "NT$500,000–700,000",
  "70-90 萬": "NT$700,000–900,000",
  "90-120 萬": "NT$900,000–1,200,000",
  "120 萬以上": "Over NT$1,200,000",
  "還不確定": "Not sure yet",
};

const fieldClass = "min-w-0 w-full min-h-12 rounded-control border border-stroke-strong bg-surface px-3 py-3 font-normal text-ink placeholder:text-ink-muted outline-none transition-all focus:border-brand focus:ring-2 focus:ring-brand/15";
const labelClass = "grid min-w-0 gap-1.5 font-bold text-ink";

export default function LocalizedConsultation() {
  const t = useTranslate();
  const { form, update, submitted, formError, website, setWebsite, sending, handleSubmit } = useConsultation();

  return <section id="contact" aria-labelledby="contact-heading" data-entry="contact" data-car-id={cars.find((car) => car.name === form.car)?.id} className="mt-10 scroll-mt-6 rounded-card border border-stroke bg-surface p-5 shadow-card sm:p-8">
    <p className="text-sm font-bold text-brand">{t("LET'S TALK")}</p>
    <h2 id="contact-heading" tabIndex={-1} className="mt-2 text-2xl font-bold leading-tight text-ink sm:text-3xl">{t("Tell me what you're looking for")}</h2>
    <p className="mt-3 max-w-2xl leading-7 text-ink-muted">{t("Ask about a model, a quote or a test drive in Beitou. Leave your details and I'll get back to you.")}</p>

    {submitted ? <div role="status" className="space-y-3 py-8 text-center">
      <div aria-hidden="true" className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand text-3xl font-bold text-white">✓</div>
      <h3 className="text-2xl font-bold text-ink">{t("Your request has been received")}</h3>
      <p className="text-ink-muted">{t("I'll contact you as soon as possible. You can also message me on LINE.")}</p>
      <p className="text-sm text-ink-muted">{t("A test drive is booked only after your appointment is confirmed.")}</p>
      <a href={`https://line.me/R/ti/p/~${dealer.line}`} target="_blank" rel="noopener noreferrer" className="inline-block py-2 font-bold text-line underline underline-offset-4">{t("Chat on LINE")}</a>
    </div> : <form onSubmit={handleSubmit} aria-busy={sending} className="mt-6">
      <fieldset disabled={sending} className="grid min-w-0 gap-5 sm:grid-cols-2">
        <div className="hidden" aria-hidden="true">
          <label>{t("Website")}<input name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} /></label>
        </div>
        <label className={labelClass}>
          <span>{t("Name")}{" "}<span aria-hidden="true" className="text-xs font-normal text-ink-muted">{t("Required")}</span></span>
          <input required maxLength={50} autoComplete="name" value={form.name} onChange={(event) => { event.target.setCustomValidity(""); update("name", event.target.value); }} onInvalid={(event) => event.currentTarget.setCustomValidity(t("Please enter your name."))} placeholder={t("Your name")} className={fieldClass} />
        </label>
        <label className={labelClass}>
          <span>{t("Taiwan mobile number")}{" "}<span aria-hidden="true" className="text-xs font-normal text-ink-muted">{t("Required")}</span></span>
          <input required maxLength={30} autoComplete="tel" type="tel" inputMode="tel" value={form.contact} aria-describedby="contact-phone-hint" onChange={(event) => { event.target.setCustomValidity(""); update("contact", event.target.value); }} onInvalid={(event) => event.currentTarget.setCustomValidity(t("Please enter your Taiwan mobile number."))} placeholder={t("09xxxxxxxx or +8869xxxxxxxx")} className={fieldClass} />
        </label>
        <p id="contact-phone-hint" className="-mt-2 text-sm leading-6 text-ink-muted sm:col-span-2">{t("Use a Taiwan mobile number beginning with 09 (or +8869). If you don't have one,")}{" "}<a href={`https://line.me/R/ti/p/~${dealer.line}`} target="_blank" rel="noopener noreferrer" className="font-bold text-line underline underline-offset-4">{t("contact me on LINE")}</a>.</p>
        <label className={labelClass}>
          <span>{t("Model of interest")}{" "}<span aria-hidden="true" className="text-xs font-normal text-ink-muted">{t("Optional")}</span></span>
          <select value={form.car} onChange={(event) => update("car", event.target.value)} className={`${fieldClass} ${form.car ? "text-ink" : "text-ink-muted"}`}>
            <option value="">{t("Choose a model")}</option>
            {cars.map((car) => <option key={car.id} value={car.name}>{car.name}</option>)}
            <option value="還不確定">{t("Not sure yet")}</option>
          </select>
        </label>
        <label className={labelClass}>
          <span>{t("Main use")}{" "}<span aria-hidden="true" className="text-xs font-normal text-ink-muted">{t("Optional")}</span></span>
          <select value={form.usage} onChange={(event) => update("usage", event.target.value)} className={`${fieldClass} ${form.usage ? "text-ink" : "text-ink-muted"}`}>
            <option value="">{t("Choose a main use")}</option>
            {usageOptions.map((usage) => <option key={usage} value={usage}>{t(usageLabels[usage])}</option>)}
          </select>
        </label>
        <label className={labelClass}>
          <span>{t("Budget")}{" "}<span aria-hidden="true" className="text-xs font-normal text-ink-muted">{t("Optional")}</span></span>
          <select value={form.budget} onChange={(event) => update("budget", event.target.value)} className={`${fieldClass} ${form.budget ? "text-ink" : "text-ink-muted"}`}>
            <option value="">{t("Choose a budget")}</option>
            {budgetRanges.map((budget) => <option key={budget} value={budget}>{t(budgetLabels[budget])}</option>)}
          </select>
        </label>
        <p className="text-xs leading-6 text-ink-muted sm:col-span-2">{t("Your details are used only for your car enquiry and follow-up. You can ask to correct or delete them through LINE.")}</p>
        {formError && <p role="alert" className="rounded-control bg-brand-soft p-3 text-sm leading-6 text-brand sm:col-span-2">{t(formError)}</p>}
        <button type="submit" disabled={sending} className="min-h-14 w-full cursor-pointer rounded-control bg-brand px-4 py-3 text-lg font-bold text-white transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand disabled:opacity-50 sm:col-span-2">{t(sending ? "Sending…" : "Send my request")}</button>
      </fieldset>
    </form>}
  </section>;
}
