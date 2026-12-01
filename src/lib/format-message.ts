export type MessageValues = Record<string, string | number>;
export type Translate = (text: string, values?: MessageValues) => string;

// English source text is the key; a missing entry falls back to that text.
export function createTranslate(dictionary: Readonly<Record<string, string>>): Translate {
  return (text, values = {}) =>
    (dictionary[text] ?? text).replace(/\{(\w+)\}/g, (placeholder, key: string) => String(values[key] ?? placeholder));
}
