import DashboardLayout from "@/components/DashboardLayout";
import { AuthProvider } from "@/components/AuthProvider";

export default function DashboardRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthProvider>
            <DashboardLayout>{children}</DashboardLayout>
        </AuthProvider>
    );
}
