"use client";

import { createContext, useContext } from "react";
import type { Contact } from "@/lib/content";

const Ctx = createContext<Contact>({ email: "", whatsapp: "", socials: [] });

export function ContactProvider({ value, children }: { value: Contact; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useContact = () => useContext(Ctx);
