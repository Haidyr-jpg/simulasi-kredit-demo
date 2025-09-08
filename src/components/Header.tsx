"use client";
import { AppBar, Box, Toolbar, Typography, IconButton } from "@mui/material";
import { Settings as SettingsIcon } from "@mui/icons-material";
import { useContext } from "react";
import { useIntl } from "react-intl";
import { useRouter } from "next/navigation";
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeSwitcher from "./ThemeSwitcher";
import { ThemeContext } from "./ThemeRegistry";
import { useIsSuperAdmin } from "./AuthProvider";

// Use a wrapper to access react-intl in client
export function Header() {
    const intl = useIntl();
    const isSuperAdmin = useIsSuperAdmin(); // Assuming this is defined in RoleProvider
    const router = useRouter();
    const { mode, toggleTheme } = useContext(ThemeContext);

    const handleSettingsClick = () => {
        router.push('/dashboard');
    };

    return (
        <AppBar position="fixed" color="primary" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
            <Toolbar sx={{ justifyContent: "space-between", alignItems: "center" }}>
                {/* Logo placeholder */}
                <Box sx={{ display: "flex", alignItems: "center", minWidth: 48 }}>
                    <Box
                        sx={{
                            width: 32,
                            height: 32,
                            bgcolor: "#fff",
                            borderRadius: "50%",
                            mr: 2,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                            B
                        </Typography>
                    </Box>
                </Box>
                {/* Centered title */}
                <Box
                    sx={{
                        flex: 1,
                        display: "flex",
                        justifyContent: "center",
                        position: "absolute",
                        left: 0,
                        right: 0,
                        pointerEvents: "none",
                    }}
                >
                    <Typography
                        variant="h6"
                        color="inherit"
                        component="div"
                        sx={{ textAlign: "center", width: "100%", pointerEvents: "auto" }}
                    >
                        {intl.formatMessage({ id: "header.title" })}
                    </Typography>
                </Box>
                {/* Language switcher at right */}
                <Box sx={{ minWidth: 48, display: "flex", justifyContent: "flex-end", alignItems: "center" }}>
                    {isSuperAdmin && <IconButton
                        color="inherit"
                        onClick={handleSettingsClick}
                        sx={{ mr: 1 }}
                    >
                        <SettingsIcon />
                    </IconButton>}
                    <ThemeSwitcher mode={mode} onToggle={toggleTheme} />
                    <LanguageSwitcher />
                </Box>
            </Toolbar>
        </AppBar>
    );
}