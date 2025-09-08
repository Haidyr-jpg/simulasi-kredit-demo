"use client";
import React, { createContext, useContext, useState, ReactNode, useCallback } from "react";
import { Snackbar, Alert, SnackbarOrigin } from "@mui/material";

type SnackbarContextType = {
    showSnackbar: (message: string, severity?: "success" | "error" | "info" | "warning") => void;
};

const SnackbarContext = createContext<SnackbarContextType>({
    showSnackbar: () => { },
});

export function useSnackbar() {
    return useContext(SnackbarContext);
}

export default function SnackbarProvider({ children }: { children: ReactNode }) {
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState("");
    const [severity, setSeverity] = useState<"success" | "error" | "info" | "warning">("info");
    const anchorOrigin: SnackbarOrigin = { vertical: "bottom", horizontal: "center" };

    const showSnackbar = useCallback((msg: string, sev: "success" | "error" | "info" | "warning" = "info") => {
        setMessage(msg);
        setSeverity(sev);
        setOpen(true);
    }, []);

    const handleClose = (_?: React.SyntheticEvent | Event, reason?: string) => {
        if (reason === "clickaway") return;
        setOpen(false);
    };

    return (
        <SnackbarContext.Provider value={{ showSnackbar }}>
            {children}
            <Snackbar
                open={open}
                autoHideDuration={4000}
                onClose={handleClose}
                anchorOrigin={anchorOrigin}
            >
                <Alert onClose={handleClose} severity={severity} sx={{ width: "100%" }}>
                    {message}
                </Alert>
            </Snackbar>
        </SnackbarContext.Provider>
    );
}
