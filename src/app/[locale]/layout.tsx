import { foreignLocales } from "@/data/locales";
import { requireForeignLocale } from "@/lib/site-locale";
import { localeMessages } from "@/data/translations";
import MessagesProvider from "@/components/MessagesProvider";

export const dynamicParams = false;
export function generateStaticParams() {
  return foreignLocales.map((locale) => ({ locale }));
}

export default async function LocalizedLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const locale = requireForeignLocale((await params).locale);
  return <MessagesProvider messages={localeMessages(locale)}>{children}</MessagesProvider>;
}
