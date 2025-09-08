"use client";
import { useContext } from "react";
import { LocaleContext } from "./LocaleProvider.client";
import { IconButton, Menu, MenuItem } from "@mui/material";
import LanguageIcon from "@mui/icons-material/Language";
import { useState } from "react";

export default function LanguageSwitcher() {
    const { locale, switchLocale } = useContext(LocaleContext);
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const open = Boolean(anchorEl);

    const handleClick = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };
    const handleClose = () => {
        setAnchorEl(null);
    };
    const handleSelect = (lng: string) => {
        switchLocale(lng);
        handleClose();
    };

    return (
        <>
            <IconButton color="inherit" onClick={handleClick} size="large">
                <LanguageIcon />
            </IconButton>
            <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
                <MenuItem selected={locale === "en"} onClick={() => handleSelect("en")}>EN</MenuItem>
                <MenuItem selected={locale === "id"} onClick={() => handleSelect("id")}>ID</MenuItem>
            </Menu>
        </>
    );
}
