"use client";
import { useUser } from "@/components/AuthProvider";
import SnackbarProvider from "@/components/SnackbarProvider";
import { createClient } from '@/utils/supabase/client';
import { Box, Button, Divider, Paper, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import { useIntl } from "react-intl";

export default function ProfilePage() {
    const intl = useIntl();
    const router = useRouter();
    const { user } = useUser();

    const signOut = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.replace('/auth/signin');
    };

    return (
        <SnackbarProvider>
            <Paper elevation={2} sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="h5" gutterBottom>{intl.formatMessage({ id: "profile.title" })}</Typography>
                <Divider sx={{ my: 2 }} />
                <Box sx={{ textAlign: 'left', mb: 2 }}>
                    <Typography variant="subtitle1" gutterBottom>
                        {intl.formatMessage({ id: "profile.email", defaultMessage: "Email" })} {user?.email}
                    </Typography>
                    <Typography variant="subtitle1" gutterBottom>
                        {intl.formatMessage({ id: "profile.firstName", defaultMessage: "First Name" })}: {user?.first_name || intl.formatMessage({ id: "profile.notProvided", defaultMessage: "Not provided" })}
                    </Typography>
                    <Typography variant="subtitle1" gutterBottom>
                        {intl.formatMessage({ id: "profile.lastName", defaultMessage: "Last Name" })}: {user?.last_name || intl.formatMessage({ id: "profile.notProvided", defaultMessage: "Not provided" })}
                    </Typography>
                    <Typography variant="subtitle1" gutterBottom>
                        {intl.formatMessage({ id: "profile.phone", defaultMessage: "Phone" })}: {user?.phone || intl.formatMessage({ id: "profile.notProvided", defaultMessage: "Not provided" })}
                    </Typography>
                    <Typography variant="subtitle1" gutterBottom>
                        {intl.formatMessage({ id: "profile.role", defaultMessage: "Role" })}: {user?.role || intl.formatMessage({ id: "profile.notProvided", defaultMessage: "Not provided" })}
                    </Typography>
                </Box>
                <Button onClick={signOut} variant="outlined" color="error" sx={{ mt: 3 }}>
                    {intl.formatMessage({ id: "profile.signOut" })}
                </Button>
            </Paper>
        </SnackbarProvider>
    );
}
