"use client";
import { createContext, useContext, useState, ReactNode } from "react";
import { BioDataFormValues } from "@/components/steps/BioDataForm";
import { BaseFormValues } from "./forms/types";

export type CreditFormValues = Partial<BioDataFormValues> & Partial<BaseFormValues> & {
    consent?: boolean;
};

interface CreditFormContextProps {
    formData: CreditFormValues;
    setFormData: (data: Partial<CreditFormValues>) => void;
}

const CreditFormContext = createContext<CreditFormContextProps | undefined>(undefined);

export function useCreditForm() {
    const ctx = useContext(CreditFormContext);
    if (!ctx) throw new Error("useCreditForm must be used within CreditFormProvider");
    return ctx;
}

export function CreditFormProvider({ children }: { children: ReactNode }) {
    const [formData, setFormDataState] = useState<CreditFormValues>({});
    const setFormData = (data: Partial<CreditFormValues>) => {
        setFormDataState((prev) => ({ ...prev, ...data }));
    };
    return (
        <CreditFormContext.Provider value={{ formData, setFormData }}>
            {children}
        </CreditFormContext.Provider>
    );
}
