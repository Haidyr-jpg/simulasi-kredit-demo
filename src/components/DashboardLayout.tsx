"use client";
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    AppBar,
    Toolbar,
    Typography,
    IconButton,
} from "@mui/material";
import {
    Dashboard as DashboardIcon,
    Menu as MenuIcon,
    People as PeopleIcon,
    Cases as PartnersIcon,
    Business as BusinessIcon
} from "@mui/icons-material";
import { useState } from "react";
import { useIntl } from "react-intl";
import { useRouter, usePathname } from "next/navigation";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeSwitcher from "@/components/ThemeSwitcher";
import { useContext } from "react";
import { ThemeContext } from "@/components/ThemeRegistry";
import { useIsSuperAdmin } from "@/components/AuthProvider";
import Link from "next/link";

const drawerWidth = 240;
const collapsedDrawerWidth = 64;

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [desktopOpen, setDesktopOpen] = useState(true);
    const intl = useIntl();
    const router = useRouter();
    const pathname = usePathname();
    const { mode, toggleTheme } = useContext(ThemeContext);
    const isSuperAdmin = useIsSuperAdmin();

    const baseMenuItems = [
        {
            id: "dashboard.overview",
            path: "/dashboard",
            icon: DashboardIcon
        },
        {
            id: "dashboard.product_management",
            path: "/dashboard/products",
            icon: BusinessIcon
        },
        // {
        //     id: "dashboard.loan_parameters",
        //     path: "/dashboard/loan-parameters",
        //     icon: ProductsIcon
        // },
        // {
        //     id: "dashboard.config",
        //     path: "/dashboard/config",
        //     icon: ConfigIcon
        // },
        // {
        //     id: "dashboard.custom_formulas",
        //     path: "/dashboard/custom-formulas",
        //     icon: FormulaIcon
        // },
        {
            id: "dashboard.partners",
            path: "/dashboard/partners",
            icon: PartnersIcon
        },
    ];

    const superAdminMenuItems = [
        {
            id: "dashboard.nav.users",
            path: "/dashboard/users",
            icon: PeopleIcon
        },
    ];

    const menuItems = isSuperAdmin ? [...baseMenuItems, ...superAdminMenuItems] : baseMenuItems;

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    const handleDesktopDrawerToggle = () => {
        setDesktopOpen(!desktopOpen);
    };

    const drawer = (
        <div>
            <Toolbar />
            <List>
                {menuItems.map((item) => (
                    <ListItem key={item.path} disablePadding sx={{ display: 'block' }}>
                        <ListItemButton
                            component={Link}
                            href={item.path}
                            selected={pathname === item.path}
                            sx={{
                                minHeight: 48,
                                justifyContent: desktopOpen ? 'initial' : 'center',
                                px: 2.5,
                            }}
                        >
                            <ListItemIcon
                                sx={{
                                    minWidth: 0,
                                    mr: desktopOpen ? 3 : 'auto',
                                    justifyContent: 'center',
                                }}
                            >
                                <item.icon />
                            </ListItemIcon>
                            <ListItemText
                                primary={intl.formatMessage({
                                    id: item.id,
                                    defaultMessage: item.id.split('.')[1]
                                })}
                                sx={{ opacity: desktopOpen ? 1 : 0 }}
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </div>
    );

    return (
        <Box sx={{ display: "flex" }}>
            {/* Dashboard AppBar */}
            <AppBar
                position="fixed"
                sx={{
                    width: "100%",
                    zIndex: (theme) => theme.zIndex.drawer + 1,
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { xs: "none", sm: "block" } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
                        {intl.formatMessage({ id: "dashboard.title", defaultMessage: "Dashboard" })}
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <IconButton
                            color="inherit"
                            onClick={() => router.push("/")}
                            sx={{ display: { xs: "none", sm: "block" } }}
                        >
                            <i className="fi fi-br-home fi-sm" />
                        </IconButton>
                        <ThemeSwitcher mode={mode} onToggle={toggleTheme} />
                        <LanguageSwitcher />
                    </Box>
                </Toolbar>
            </AppBar>

            {/* Drawer */}
            <Box
                component="nav"
                sx={{
                    width: { sm: desktopOpen ? drawerWidth : collapsedDrawerWidth },
                    flexShrink: { sm: 0 },
                    transition: (theme) => theme.transitions.create('width', {
                        easing: theme.transitions.easing.sharp,
                        duration: theme.transitions.duration.leavingScreen,
                    }),
                }}
            >
                {/* Mobile Drawer */}
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={handleDrawerToggle}
                    ModalProps={{
                        keepMounted: true, // Better open performance on mobile.
                    }}
                    sx={{
                        display: { xs: "block", sm: "none" },
                        "& .MuiDrawer-paper": {
                            boxSizing: "border-box",
                            width: drawerWidth,
                        },
                    }}
                >
                    {drawer}
                </Drawer>
                {/* Desktop Drawer */}
                <Drawer
                    variant="persistent"
                    anchor="left"
                    open={true} // Always open for persistent drawer
                    sx={{
                        display: { xs: "none", sm: "block" },
                        "& .MuiDrawer-paper": {
                            boxSizing: "border-box",
                            width: desktopOpen ? drawerWidth : collapsedDrawerWidth,
                            transition: (theme) => theme.transitions.create('width', {
                                easing: theme.transitions.easing.sharp,
                                duration: theme.transitions.duration.enteringScreen,
                            }),
                            overflowX: 'hidden',
                            borderRight: 'none',
                        },
                    }}
                    // Setting PaperProps to handle the width transition based on desktopOpen state
                    PaperProps={{
                        sx: {
                            width: desktopOpen ? drawerWidth : collapsedDrawerWidth,
                            transition: (theme) => theme.transitions.create('width', {
                                easing: theme.transitions.easing.sharp,
                                duration: theme.transitions.duration.enteringScreen,
                            }),
                            overflowX: 'hidden',
                            borderRight: 'none',
                        }
                    }}
                    // Mocking the onClose for persistent drawer to control open/close via state
                    onClose={handleDesktopDrawerToggle}
                // The actual toggle is handled by the IconButton in the AppBar
                >
                    {/* The drawer content needs to be rendered inside the persistent drawer */}
                    {drawer}
                </Drawer>
            </Box>

            {/* Main content */}
            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    p: 3,
                    transition: (theme) => theme.transitions.create('margin', {
                        easing: theme.transitions.easing.easeOut,
                        duration: theme.transitions.duration.enteringScreen,
                    }),
                    marginLeft: { sm: desktopOpen ? `-${drawerWidth}px` : `-${collapsedDrawerWidth}px` },
                    ...(desktopOpen && {
                        marginLeft: 0,
                    }),
                }}
            >
                {children}
            </Box>
        </Box>
    );
}