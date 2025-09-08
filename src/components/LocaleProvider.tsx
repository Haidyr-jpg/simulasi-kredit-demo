import { ReactNode } from "react";
import { IntlProvider } from "react-intl";
import en from "../locales/en.json";
import id from "../locales/id.json";

const messages: Record<string, Record<string, string>> = { en, id };

export default function LocaleProvider({ children }: { children: ReactNode }) {
    let locale = "en";
    if (typeof window !== "undefined") {
        locale = (navigator.language || "en").split("-")[0];
        if (!messages[locale]) locale = "en";
    }
    return (
        <IntlProvider locale={locale} messages={messages[locale]} defaultLocale="en">
            {children}
        </IntlProvider>
    );
}
