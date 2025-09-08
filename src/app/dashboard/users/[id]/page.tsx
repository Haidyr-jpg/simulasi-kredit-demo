"use client";
import { useIsSuperAdmin, useRole } from '@/components/AuthProvider';
import LoanParametersTable from '@/components/LoanParametersTable';
import {
    Add as AddIcon,
    ArrowBack as ArrowBackIcon
} from '@mui/icons-material';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    Grid,
    Stack,
    Typography
} from '@mui/material';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useIntl } from 'react-intl';

interface User {
    id: string;
    profile_id: string; // This is user_profiles.id for loan parameters
    email: string;
    role: 'super_admin' | 'agent';
    first_name: string;
    last_name: string;
    phone: string;
    created_at: string;
    email_confirmed_at?: string;
    last_sign_in_at?: string;
}

interface LoanParameter {
    id: number;
    product_type: string;
    flat_rate: number;
    eff_rate: number;
    admin_fee: number;
    fiducia_fee: number;
    insurance_fee: number;
    provision_rate: number;
    agent_id?: string | null;
    created_at: string;
    updated_at: string;
}

export default function UserDetailPage() {
    const router = useRouter();
    const params = useParams();
    const intl = useIntl();
    const { loading } = useRole();
    const isSuperAdmin = useIsSuperAdmin();

    const [user, setUser] = useState<User | null>(null);
    const [loanParameters, setLoanParameters] = useState<LoanParameter[]>([]);
    const [loadingUser, setLoadingUser] = useState(true);
    const [loadingParams, setLoadingParams] = useState(true);
    const [generatingParams, setGeneratingParams] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const userId = params.id as string; useEffect(() => {
        if (!loading && !isSuperAdmin) {
            router.push('/dashboard');
        }
    }, [loading, isSuperAdmin, router]);

    const fetchUserDetails = useCallback(async () => {
        try {
            setLoadingUser(true);
            const response = await fetch(`/api/users?id=${userId}`);
            const result = await response.json();

            if (response.ok && result.success) {
                setUser(result.data);
            } else {
                setError(result.error || 'Failed to fetch user details');
            }
        } catch (error) {
            setError('An error occurred while fetching user details');
            console.error('Error fetching user details:', error);
        } finally {
            setLoadingUser(false);
        }
    }, [userId]);

    const fetchAgentLoanParameters = useCallback(async (agentId: string) => {
        try {
            setLoadingParams(true);
            const response = await fetch(`/api/loan-parameters?agent_id=${agentId}`);
            const result = await response.json();

            if (response.ok && result.success) {
                setLoanParameters(result.data || []);
            } else {
                console.error('Error fetching loan parameters:', result.error);
                // Don't show error for loan parameters as it's not critical
                setLoanParameters([]);
            }
        } catch (error) {
            console.error('Error fetching loan parameters:', error);
            setLoanParameters([]);
        } finally {
            setLoadingParams(false);
        }
    }, []);

    useEffect(() => {
        if (userId && isSuperAdmin) {
            fetchUserDetails();
        }
    }, [userId, isSuperAdmin, fetchUserDetails]);

    // Fetch loan parameters after user details are available
    useEffect(() => {
        if (user?.profile_id && isSuperAdmin) {
            fetchAgentLoanParameters(user.profile_id);
        }
    }, [user?.profile_id, isSuperAdmin, fetchAgentLoanParameters]);

    const handleCreateLoanParameter = () => {
        if (user?.profile_id) {
            router.push(`/dashboard/loan-parameters/create?agent_id=${user.profile_id}`);
        }
    };

    const handleGenerateLoanParameters = async () => {
        if (!confirm(intl.formatMessage({
            id: 'loanParameters.generate.confirm',
            defaultMessage: 'This will copy all master loan parameters and assign them to this agent. Continue?'
        }))) {
            return;
        }

        try {
            setGeneratingParams(true);
            const response = await fetch('/api/loan-parameters/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ agent_id: user?.profile_id }),
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Show success message
                alert(result.message || 'Loan parameters generated successfully');
                // Refresh loan parameters
                if (user?.profile_id) {
                    await fetchAgentLoanParameters(user.profile_id);
                }
            } else {
                alert(result.error || 'Failed to generate loan parameters');
            }
        } catch (error) {
            console.error('Error generating loan parameters:', error);
            alert('An error occurred while generating loan parameters');
        } finally {
            setGeneratingParams(false);
        }
    };

    if (loading || loadingUser) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (!isSuperAdmin) {
        return null;
    }

    if (error) {
        return (
            <Box p={3}>
                <Alert severity="error">{error}</Alert>
            </Box>
        );
    }

    if (!user) {
        return (
            <Box p={3}>
                <Alert severity="warning">
                    {intl.formatMessage({ id: 'users.notFound', defaultMessage: 'User not found' })}
                </Alert>
            </Box>
        );
    }

    return (
        <Box p={3}>
            {/* Header */}
            <Stack direction="row" alignItems="center" spacing={2} mb={3}>
                <Button
                    startIcon={<ArrowBackIcon />}
                    onClick={() => router.push('/dashboard/users')}
                    variant="outlined"
                >
                    {intl.formatMessage({ id: 'common.back', defaultMessage: 'Back' })}
                </Button>
                <Typography variant="h4" component="h1">
                    {intl.formatMessage({ id: 'users.detail.title', defaultMessage: 'User Details' })}
                </Typography>
            </Stack>

            <Grid container spacing={3}>
                {/* User Information Card */}
                <Grid size={{ xs: 12 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                {intl.formatMessage({ id: 'users.detail.information', defaultMessage: 'User Information' })}
                            </Typography>
                            <Divider sx={{ mb: 2 }} />

                            <Grid container spacing={2}>
                                <Grid size={4}>
                                    <Typography variant="body2" color="text.secondary">
                                        {intl.formatMessage({ id: 'users.field.name', defaultMessage: 'Name' })}
                                    </Typography>
                                    <Typography variant="body1">
                                        {`${user.first_name} ${user.last_name}`}
                                    </Typography>
                                </Grid>

                                <Grid size={4}>
                                    <Typography variant="body2" color="text.secondary">
                                        {intl.formatMessage({ id: 'users.field.email', defaultMessage: 'Email' })}
                                    </Typography>
                                    <Typography variant="body1">{user.email}</Typography>
                                </Grid>

                                <Grid size={4}>
                                    <Typography variant="body2" color="text.secondary">
                                        {intl.formatMessage({ id: 'users.field.phone', defaultMessage: 'Phone' })}
                                    </Typography>
                                    <Typography variant="body1">{user.phone || '-'}</Typography>
                                </Grid>

                                <Grid size={4}>
                                    <Typography variant="body2" color="text.secondary">
                                        {intl.formatMessage({ id: 'users.field.role', defaultMessage: 'Role' })}
                                    </Typography>
                                    <Chip
                                        label={user.role}
                                        color={user.role === 'super_admin' ? 'error' : 'primary'}
                                        size="small"
                                    />
                                </Grid>

                                <Grid size={4}>
                                    <Typography variant="body2" color="text.secondary">
                                        {intl.formatMessage({ id: 'users.field.status', defaultMessage: 'Status' })}
                                    </Typography>
                                    <Chip
                                        label={user.email_confirmed_at ?
                                            intl.formatMessage({ id: 'users.status.active', defaultMessage: 'Active' }) :
                                            intl.formatMessage({ id: 'users.status.pending', defaultMessage: 'Pending Activation' })
                                        }
                                        color={user.email_confirmed_at ? 'success' : 'warning'}
                                        size="small"
                                    />
                                </Grid>

                                <Grid size={4}>
                                    <Typography variant="body2" color="text.secondary">
                                        {intl.formatMessage({ id: 'users.field.created_at', defaultMessage: 'Created At' })}
                                    </Typography>
                                    <Typography variant="body1">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </Typography>
                                </Grid>

                                {user.last_sign_in_at && (
                                    <Grid size={4}>
                                        <Typography variant="body2" color="text.secondary">
                                            {intl.formatMessage({ id: 'users.field.last_sign_in', defaultMessage: 'Last Sign In' })}
                                        </Typography>
                                        <Typography variant="body1">
                                            {new Date(user.last_sign_in_at).toLocaleString()}
                                        </Typography>
                                    </Grid>
                                )}
                            </Grid>
                        </CardContent>
                    </Card>
                </Grid>

                {/* Loan Parameters Section - Full Width */}
                <Grid size={{ xs: 12 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={3}>
                        <Typography variant="h6">
                            {intl.formatMessage({
                                id: 'users.detail.loanParameters',
                                defaultMessage: 'Assigned Loan Parameters'
                            })}
                        </Typography>
                        {user.role === 'agent' && (
                            <Stack direction="row" spacing={2}>
                                {loanParameters.length === 0 && (
                                    <Button
                                        variant="outlined"
                                        startIcon={<AddIcon />}
                                        onClick={handleGenerateLoanParameters}
                                        disabled={generatingParams}
                                    >
                                        {generatingParams
                                            ? intl.formatMessage({
                                                id: 'loanParameters.generating',
                                                defaultMessage: 'Generating...'
                                            })
                                            : intl.formatMessage({
                                                id: 'loanParameters.generate',
                                                defaultMessage: 'Generate from Master'
                                            })
                                        }
                                    </Button>
                                )}
                                <Button
                                    variant="contained"
                                    startIcon={<AddIcon />}
                                    onClick={handleCreateLoanParameter}
                                >
                                    {intl.formatMessage({
                                        id: 'loanParameters.create',
                                        defaultMessage: 'Create Loan Parameter'
                                    })}
                                </Button>
                            </Stack>
                        )}
                    </Stack>

                    <LoanParametersTable
                        loanParameters={loanParameters}
                        loading={loadingParams}
                        onRefresh={() => user?.profile_id && fetchAgentLoanParameters(user.profile_id)}
                        agentId={user?.profile_id || null}
                        // showViewDetails={false} // Hide view details for agent parameters
                        showAddButton={false} // We have custom add buttons above
                        emptyMessage={user.role === 'agent'
                            ? intl.formatMessage({
                                id: 'users.detail.noLoanParameters.agent',
                                defaultMessage: 'No loan parameters assigned to this agent. Create one to get started.'
                            })
                            : intl.formatMessage({
                                id: 'users.detail.noLoanParameters.user',
                                defaultMessage: 'This user has no loan parameters assigned.'
                            })
                        }
                    />
                </Grid>
            </Grid>
        </Box>
    );
}
