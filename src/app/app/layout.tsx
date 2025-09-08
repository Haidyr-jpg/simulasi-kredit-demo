import { Header } from "@/components/Header";
import MobileBottomNav from "@/components/MobileBottomNav";
import "../globals.css";
import { Container } from "@mui/material";
import { AuthProvider } from "@/components/AuthProvider";


export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (<AuthProvider>
        <Header />
        <Container maxWidth="sm" style={{ paddingBottom: 56, minHeight: "calc(100vh - 120px)", paddingTop: 32 }}>
            {children}
        </Container>
        <MobileBottomNav />
    </AuthProvider>
    );
}
