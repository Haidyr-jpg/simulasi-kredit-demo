import type { Metadata } from "next";
import "../globals.css";
import { AuthProvider } from "@/components/AuthProvider";

export const metadata: Metadata = {
    title: "Credit Simulation Widget",
    description: "Embeddable credit simulation widget",
};

export default function EmbedLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (<AuthProvider>
        {children}
    </AuthProvider>
    );
}
