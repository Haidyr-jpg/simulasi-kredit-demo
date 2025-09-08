"use client";
import * as React from "react";
import { ThemeProvider, CssBaseline } from "@mui/material";
import { getTheme } from "../config/theme";
import SnackbarProvider from "../components/SnackbarProvider";

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
    const [mode, setMode] = React.useState<"light" | "dark">("light");
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        const stored = localStorage.getItem("mui-theme-mode") as "light" | "dark" | null;
        if (stored) setMode(stored);
        setMounted(true);
    }, []);

    React.useEffect(() => {
        if (mounted) localStorage.setItem("mui-theme-mode", mode);
    }, [mode, mounted]);

    const toggleTheme = React.useCallback(() => {
        setMode((prev) => (prev === "light" ? "dark" : "light"));
    }, []);

    if (!mounted) return null;

    return (
        <ThemeProvider theme={getTheme(mode)}>
            <CssBaseline />
            <ThemeContext.Provider value={{ mode, toggleTheme }}>
                <SnackbarProvider>{children}</SnackbarProvider>
            </ThemeContext.Provider>
        </ThemeProvider>
    );
}

export const ThemeContext = React.createContext<{
    mode: "light" | "dark";
    toggleTheme: () => void;
}>({
    mode: "light",
    toggleTheme: () => { },
});
