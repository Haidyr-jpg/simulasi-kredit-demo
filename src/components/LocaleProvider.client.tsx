"use client";
import { ReactNode, useState, createContext } from "react";
import { IntlProvider } from "react-intl";
import en from "../locales/en.json";
import id from "../locales/id.json";

const messages: Record<string, Record<string, string>> = { en, id };

export default function LocaleProvider({ children }: { children: ReactNode }) {
    const [locale, setLocale] = useState(() => {
        if (typeof window !== "undefined") {
            const browserLocale = (navigator.language || "en").split("-")[0];
            return messages[browserLocale] ? browserLocale : "en";
        }
        return "en";
    });

    const switchLocale = (newLocale: string) => {
        if (messages[newLocale]) setLocale(newLocale);
    };

    return (
        <LocaleContext.Provider value={{ locale, switchLocale }}>
            <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
                {children}
            </IntlProvider>
        </LocaleContext.Provider>
    );
}

export const LocaleContext = createContext({
    locale: "en",
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    switchLocale: (_: string) => { },
});
