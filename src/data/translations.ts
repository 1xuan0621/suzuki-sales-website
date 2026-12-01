import japanese from "./messages/ja.json";
import korean from "./messages/ko.json";
import type english from "./messages/en.json";
import type { SiteLocale } from "./locales";
import { createTranslate } from "@/lib/format-message";

type Messages = Record<keyof typeof english, string>;
// English keys are the display copy, so English needs no dictionary at runtime.
const messages: Partial<Record<SiteLocale, Messages>> = { ja: japanese, ko: korean };

// Server-side lookup. Client components read the current page's dictionary
// from MessagesProvider so Chinese pages do not download foreign copy.
export function localeMessages(locale: SiteLocale): Readonly<Record<string, string>> {
  return messages[locale] ?? {};
}

// Brand names, model names and Taiwan-market values are shared. Only display
// copy changes; placeholders keep variable data out of the translations.
export function translator(locale: SiteLocale) {
  return createTranslate(localeMessages(locale));
}
