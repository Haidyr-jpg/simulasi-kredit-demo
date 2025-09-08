import { createTheme, ThemeOptions } from "@mui/material/styles";
const lightPalette = {
    palette: {
        mode: 'light',
        primary: {
            main: '#03519b',
            light: '#03519b',
            dark: '#043A6E'
        },
        secondary: {
            main: '#f36f22',
            light: '#f36f22',
            dark: '#00B8D4'
        },
        error: {
            main: '#f44336',
            light: '#e57373',
            dark: '#d32f2f'
        },
        warning: {
            main: '#ffa726',
            light: '#ffb74d',
            dark: '#f57c00'
        },
        info: {
            main: '#29b6f6',
            light: '#4fc3f7',
            dark: '#0288d1'
        },
        success: {
            main: '#66bb6a',
            light: '#81c784',
            dark: '#388e3c'
        },
        background: {
            default: '#cadff0',
            paper: '#edf5fa'
        },
        text: {
            primary: 'rgba(0, 0, 0, 0.87)',
            secondary: 'rgba(0, 0, 0, 0.6)',
            disabled: 'rgba(0, 0, 0, 0.38)'
        },
        divider: 'rgba(0, 0, 0, 0.12)',
        action: {
            active: 'rgba(0, 0, 0, 0.54)',
            hover: 'rgba(0, 0, 0, 0.04)',
            selected: 'rgba(0, 0, 0, 0.08)',
            disabled: 'rgba(0, 0, 0, 0.26)',
            disabledBackground: 'rgba(0, 0, 0, 0.12)'
        },
        grey: {
            50: '#fafafa',
            100: '#f5f5f5',
            200: '#eeeeee',
            300: '#e0e0e0',
            400: '#bdbdbd',
            500: '#9e9e9e',
            600: '#757575',
            700: '#616161',
            800: '#424242',
            900: '#212121'
        }
    }
};

const darkPalette = {
    palette: {
        mode: 'dark',
        primary: {
            main: '#03519b',
            light: '#03519b',
            dark: '#043A6E'
        },
        secondary: {
            main: '#f36f22',
            light: '#f36f22',
            dark: '#00B8D4'
        },
        error: {
            main: '#f44336',
            light: '#e57373',
            dark: '#d32f2f'
        },
        warning: {
            main: '#ffa726',
            light: '#ffb74d',
            dark: '#f57c00'
        },
        info: {
            main: '#29b6f6',
            light: '#4fc3f7',
            dark: '#0288d1'
        },
        success: {
            main: '#66bb6a',
            light: '#81c784',
            dark: '#388e3c'
        },
        background: {
            default: '#121212',
            paper: '#1e1e1e'
        },
        text: {
            primary: '#ffffff',
            secondary: 'rgba(255, 255, 255, 0.7)',
            disabled: 'rgba(255, 255, 255, 0.5)'
        },
        divider: 'rgba(255, 255, 255, 0.12)',
        action: {
            active: 'rgba(255, 255, 255, 0.7)',
            hover: 'rgba(255, 255, 255, 0.08)',
            selected: 'rgba(255, 255, 255, 0.16)',
            disabled: 'rgba(255, 255, 255, 0.3)',
            disabledBackground: 'rgba(255, 255, 255, 0.12)'
        },
        grey: {
            50: '#fafafa',
            100: '#f5f5f5',
            200: '#eeeeee',
            300: '#e0e0e0',
            400: '#bdbdbd',
            500: '#9e9e9e',
            600: '#757575',
            700: '#616161',
            800: '#424242',
            900: '#212121'
        }
    }
};

export const getTheme = (mode: "light" | "dark") =>
    createTheme({
        ...(mode === "light" ? lightPalette : darkPalette),
        typography: {
            fontFamily: "'Inter', sans-serif",
            h1: {
                fontWeight: 700
            },
            button: {
                textTransform: 'none'
            }
        },
        shape: {
            borderRadius: 14
        },
        transitions: {
            duration: {
                standard: 300
            }
        },
        components: {
            MuiButton: {
                defaultProps: {
                    size: 'large'
                }
            },
            MuiTextField: {
                defaultProps: {
                    size: 'large'
                }
            },
            MuiMenuItem: {
                defaultProps: {
                    size: 'large'
                }
            },
            MuiFab: {
                defaultProps: {
                    size: 'large'
                }
            },
            MuiTable: {
                defaultProps: {
                    size: 'large'
                }
            },
            MuiSwitch: {
                defaultProps: {
                    size: 'large'
                }
            },
            MuiChip: {
                defaultProps: {
                    size: 'large'
                }
            },
            MuiCssBaseline: {
                styleOverrides: {
                    body: {
                        ...(mode === "light"
                            ? {
                                background: `linear-gradient(135deg, #cadff0 0%, #edf5fa 100%), radial-gradient(circle at 80% 20%,rgb(228, 125, 66) 0%, transparent 70%), radial-gradient(circle at 20% 80%, #03519b 0%, transparent 70%)`,
                                backgroundBlendMode: 'screen, lighten, normal',
                                minHeight: '100vh',
                                position: 'relative',
                                '::before': {
                                    content: '""',
                                    position: 'fixed',
                                    top: 0,
                                    left: 0,
                                    width: '100vw',
                                    height: '100vh',
                                    zIndex: -1,
                                    background: `radial-gradient(ellipse 50% 50% at 100% 10%,rgb(233, 139, 85) 0%, transparent 80%),
                                                 radial-gradient(ellipse 100% 100% at 0% 100%,rgb(145, 192, 236) 0%, transparent 80%)`,
                                    pointerEvents: 'none',
                                },
                            }
                            : {
                                background: `linear-gradient(135deg, #121212 0%, #1e1e1e 100%), radial-gradient(circle at 80% 20%,rgb(113, 55, 22) 0%, transparent 70%), radial-gradient(circle at 20% 80%,rgb(27, 60, 92) 0%, transparent 70%)`,
                                backgroundBlendMode: 'screen, lighten, normal',
                                minHeight: '100vh',
                                position: 'relative',
                                '::before': {
                                    content: '""',
                                    position: 'fixed',
                                    top: 0,
                                    left: 0,
                                    width: '100vw',
                                    height: '100vh',
                                    zIndex: -1,
                                    background: `radial-gradient(ellipse 50% 50% at 100% 10%,rgb(76, 37, 12)%, transparent 80%),
                                                 radial-gradient(ellipse 100% 100% at 0% 100%,rgb(14, 41, 67) 0%, transparent 80%)`,
                                    pointerEvents: 'none',
                                },
                            }),
                    },
                },
            },
        },
        spacing: 8
        // Add more customizations here
    } as unknown as ThemeOptions);
