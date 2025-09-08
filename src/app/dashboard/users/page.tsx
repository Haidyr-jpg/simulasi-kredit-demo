"use client";
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Box, CircularProgress } from '@mui/material';
import UsersManagement from '@/components/UsersManagement';
import { useIsSuperAdmin, useRole } from '@/components/AuthProvider';

export default function UsersPage() {
    const router = useRouter();
    const { loading } = useRole();
    const isSuperAdmin = useIsSuperAdmin();

    useEffect(() => {
        if (!loading && !isSuperAdmin) {
            router.push('/dashboard');
        }
    }, [loading, isSuperAdmin, router]);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <CircularProgress />
            </Box>
        );
    }

    if (!isSuperAdmin) {
        return null;
    }

    return <UsersManagement />;
}
