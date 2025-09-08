"use client";
import {
    Refresh as RefreshIcon,
} from "@mui/icons-material";
import {
    Alert,
    Box,
    IconButton,
    Tooltip,
    Typography
} from "@mui/material";
import { useCallback, useEffect, useState } from 'react';
import { useIntl } from "react-intl";
import LoanParametersTable from '@/components/LoanParametersTable';

interface LoanParameter {
    id?: number;
    product_type: string;
    flat_rate: number;
    eff_rate: number;
    admin_fee: number;
    fiducia_fee: number;
    insurance_fee: number;
    provision_rate: number;
    created_at?: string;
    updated_at?: string;
}

export default function ConfigPage() {
    const intl = useIntl();
    const [loanParameters, setLoanParameters] = useState<LoanParameter[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);

    const fetchLoanParameters = useCallback(async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/loan-parameters');
            const result = await response.json();

            if (result.success) {
                setLoanParameters(result.data);
            } else {
                setError(result.error || intl.formatMessage({ id: "dashboard.loan_parameters.error.fetch", defaultMessage: "Failed to fetch loan parameters" }));
            }
        } catch (error) {
            console.error('Error fetching loan parameters:', error);
            setError(intl.formatMessage({ id: "dashboard.loan_parameters.error.fetch", defaultMessage: "Failed to fetch loan parameters" }));
        } finally {
            setLoading(false);
        }
    }, [intl]);

    useEffect(() => {
        fetchLoanParameters();
    }, [fetchLoanParameters]);

    const handleSuccess = (message: string) => {
        setSuccess(message);
    };

    const handleError = (message: string) => {
        setError(message);
    };

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" gutterBottom>
                    {intl.formatMessage({ id: "dashboard.loan_parameters.title", defaultMessage: "Loan Parameters Management" })}
                </Typography>
                <Box>
                    <Tooltip title={intl.formatMessage({ id: "dashboard.loan_parameters.actions.refresh", defaultMessage: "Refresh" })}>
                        <IconButton onClick={fetchLoanParameters} disabled={loading}>
                            <RefreshIcon />
                        </IconButton>
                    </Tooltip>
                </Box>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
                    {error}
                </Alert>
            )}

            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
                    {success}
                </Alert>
            )}

            <LoanParametersTable
                loanParameters={loanParameters}
                loading={loading}
                onRefresh={fetchLoanParameters}
                showViewDetails
                showAddButton={false}
                onSuccess={handleSuccess}
                onError={handleError}
            />
        </Box>
    );
}
