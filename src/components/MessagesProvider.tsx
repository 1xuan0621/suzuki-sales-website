"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { createTranslate, type Translate } from "@/lib/format-message";

const MessagesContext = createContext<Readonly<Record<string, string>>>({});

export default function MessagesProvider({ messages, children }: { messages: Readonly<Record<string, string>>; children: ReactNode }) {
  return <MessagesContext.Provider value={messages}>{children}</MessagesContext.Provider>;
}

export function useTranslate(): Translate {
  const messages = useContext(MessagesContext);
  return useMemo(() => createTranslate(messages), [messages]);
}
