"use client";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import { IconButton } from "@mui/material";

export default function ThemeSwitcher({ onToggle, mode }: { onToggle: () => void; mode: "light" | "dark" }) {
    return (
        <IconButton color="inherit" onClick={onToggle} aria-label="Toggle theme" sx={{ ml: 1 }}>
            {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
        </IconButton>
    );
}
