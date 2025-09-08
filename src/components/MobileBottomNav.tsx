"use client"
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import Paper from '@mui/material/Paper';
import { usePathname, useRouter } from 'next/navigation';
import { useIntl } from "react-intl";

const navItems = [
    { label: 'Home', icon: <i className='fi fi-br-home fi-sm' />, href: '/app' },
    { label: 'Simulasi', icon: <i className='fi fi-br-calculator fi-sm' />, href: '/app/simulasi' },
    { label: 'Profile', icon: <i className='fi fi-br-user fi-sm' />, href: '/app/profile' },
];

export default function MobileBottomNav() {
    const router = useRouter();
    const pathname = usePathname();
    const intl = useIntl();

    // Find the index of the current path
    const currentIndex = navItems.findIndex(item => item.href === pathname);
    const showNav = navItems.some(item => item.href === pathname);

    if (!showNav) {
        return null; // Do not render the navigation if the current path is not in navItems
    }

    return (
        <Paper sx={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 1000 }} elevation={3}>
            <BottomNavigation
                showLabels
                value={currentIndex === -1 ? 0 : currentIndex}
                onChange={(_, newValue) => {
                    router.push(navItems[newValue].href);
                }}
            >
                {navItems.map((item) => (
                    <BottomNavigationAction key={item.label} label={intl.formatMessage({ id: `nav.${item.label.toLowerCase()}` })} icon={item.icon} />
                ))}
            </BottomNavigation>
        </Paper>
    );
}
