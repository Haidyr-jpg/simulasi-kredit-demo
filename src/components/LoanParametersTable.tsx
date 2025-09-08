"use client";
import {
    Add as AddIcon,
    Cancel as CancelIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Save as SaveIcon,
    Visibility as VisibilityIcon,
} from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    FormControl,
    FormHelperText,
    IconButton,
    InputLabel,
    MenuItem,
    Paper,
    Select,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import { useState } from 'react';
import { useIntl } from "react-intl";
import { useRouter } from 'next/navigation';
import { PRODUCT_TYPE_OPTIONS } from '@/config/productTypes';

interface LoanParameter {
    id?: number;
    product_type: string;
    flat_rate: number;
    eff_rate: number;
    admin_fee: number;
    fiducia_fee: number;
    insurance_fee: number;
    provision_rate: number;
    agent_id?: string | null;
    created_at?: string;
    updated_at?: string;
}

interface FormData {
    product_type: string;
    flat_rate: string;
    eff_rate: string;
    admin_fee: string;
    fiducia_fee: string;
    insurance_fee: string;
    provision_rate: string;
}

interface LoanParametersTableProps {
    loanParameters: LoanParameter[];
    loading: boolean;
    onRefresh: () => void;
    agentId?: string | null; // If provided, will filter and manage parameters for specific agent
    showViewDetails?: boolean; // Whether to show view details action
    showAddButton?: boolean; // Whether to show add button
    emptyMessage?: string; // Custom empty message
    onSuccess?: (message: string) => void; // Success callback
    onError?: (message: string) => void; // Error callback
}

const initialFormData: FormData = {
    product_type: '',
    flat_rate: '',
    eff_rate: '',
    admin_fee: '',
    fiducia_fee: '',
    insurance_fee: '',
    provision_rate: '',
};

export default function LoanParametersTable({
    loanParameters,
    loading,
    onRefresh,
    agentId = null,
    showViewDetails = true,
    showAddButton = true,
    emptyMessage,
    onSuccess,
    onError
}: LoanParametersTableProps) {
    const intl = useIntl();
    const router = useRouter();

    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [submitting, setSubmitting] = useState(false);
    const [localError, setLocalError] = useState<string | null>(null);

    const handleViewDetails = (loanParameterId: number) => {
        router.push(`/dashboard/loan-parameters/${loanParameterId}`);
    };

    const handleOpenDialog = (loanParam?: LoanParameter) => {
        if (loanParam) {
            setEditingId(loanParam.id || null);
            setFormData({
                product_type: loanParam.product_type,
                flat_rate: loanParam.flat_rate.toString(),
                eff_rate: loanParam.eff_rate.toString(),
                admin_fee: loanParam.admin_fee.toString(),
                fiducia_fee: loanParam.fiducia_fee.toString(),
                insurance_fee: loanParam.insurance_fee.toString(),
                provision_rate: loanParam.provision_rate.toString(),
            });
        } else {
            setEditingId(null);
            setFormData(initialFormData);
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setEditingId(null);
        setFormData(initialFormData);
        setLocalError(null);
    };

    const handleInputChange = (field: keyof FormData, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const validateForm = (): boolean => {
        const requiredFields = ['product_type', 'flat_rate', 'eff_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee', 'provision_rate'];

        for (const field of requiredFields) {
            if (!formData[field as keyof FormData].trim()) {
                const errorMessage = intl.formatMessage(
                    { id: "dashboard.loan_parameters.error.fieldRequired", defaultMessage: "{field} is required" },
                    { field: field.replace('_', ' ') }
                );
                setLocalError(errorMessage);
                if (onError) onError(errorMessage);
                return false;
            }
        }

        const numericFields = ['flat_rate', 'eff_rate', 'admin_fee', 'fiducia_fee', 'insurance_fee', 'provision_rate'];
        for (const field of numericFields) {
            const value = parseFloat(formData[field as keyof FormData]);
            if (isNaN(value) || value < 0) {
                const errorMessage = intl.formatMessage(
                    { id: "dashboard.loan_parameters.error.fieldInvalid", defaultMessage: "{field} must be a valid positive number" },
                    { field: field.replace('_', ' ') }
                );
                setLocalError(errorMessage);
                if (onError) onError(errorMessage);
                return false;
            }
        }

        return true;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        setSubmitting(true);
        try {
            const payload = {
                product_type: formData.product_type,
                flat_rate: parseFloat(formData.flat_rate),
                eff_rate: parseFloat(formData.eff_rate),
                admin_fee: parseFloat(formData.admin_fee),
                fiducia_fee: parseFloat(formData.fiducia_fee),
                insurance_fee: parseFloat(formData.insurance_fee),
                provision_rate: parseFloat(formData.provision_rate),
                ...(agentId && { agent_id: agentId }), // Include agent_id if provided
            };

            const url = editingId ? `/api/loan-parameters?id=${editingId}` : '/api/loan-parameters';
            const method = editingId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (result.success) {
                const successMessage = editingId ?
                    intl.formatMessage({ id: "dashboard.loan_parameters.updateSuccess", defaultMessage: "Loan parameter updated successfully" }) :
                    intl.formatMessage({ id: "dashboard.loan_parameters.createSuccess", defaultMessage: "Loan parameter created successfully" });

                if (onSuccess) onSuccess(successMessage);
                handleCloseDialog();
                onRefresh();
            } else {
                const errorMessage = result.error || intl.formatMessage({ id: "dashboard.loan_parameters.error.save", defaultMessage: "Failed to save loan parameter" });
                setLocalError(errorMessage);
                if (onError) onError(errorMessage);
            }
        } catch (error) {
            console.error('Error saving loan parameter:', error);
            const errorMessage = intl.formatMessage({ id: "dashboard.loan_parameters.error.save", defaultMessage: "Failed to save loan parameter" });
            setLocalError(errorMessage);
            if (onError) onError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm(intl.formatMessage({ id: "dashboard.loan_parameters.confirmDelete", defaultMessage: "Are you sure you want to delete this loan parameter?" }))) return;

        try {
            const response = await fetch(`/api/loan-parameters?id=${id}`, {
                method: 'DELETE',
            });

            const result = await response.json();

            if (result.success) {
                const successMessage = intl.formatMessage({ id: "dashboard.loan_parameters.deleteSuccess", defaultMessage: "Loan parameter deleted successfully" });
                if (onSuccess) onSuccess(successMessage);
                onRefresh();
            } else {
                const errorMessage = result.error || intl.formatMessage({ id: "dashboard.loan_parameters.error.delete", defaultMessage: "Failed to delete loan parameter" });
                if (onError) onError(errorMessage);
            }
        } catch (error) {
            console.error('Error deleting loan parameter:', error);
            const errorMessage = intl.formatMessage({ id: "dashboard.loan_parameters.error.delete", defaultMessage: "Failed to delete loan parameter" });
            if (onError) onError(errorMessage);
        }
    };

    const formatPercentage = (value: number) => `${(value * 100).toFixed(2)}%`;
    const formatCurrency = (value: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(value);

    const defaultEmptyMessage = emptyMessage || intl.formatMessage({
        id: "dashboard.loan_parameters.noData",
        defaultMessage: "No loan parameters found. Add your first parameter to get started."
    });

    return (
        <>
            {/* Table */}
            {loading ? (
                <Box display="flex" justifyContent="center" p={3}>
                    <CircularProgress />
                </Box>
            ) : (
                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>{intl.formatMessage({ id: "dashboard.loan_parameters.productType", defaultMessage: "Product Type" })}</TableCell>
                                <TableCell align="right">{intl.formatMessage({ id: "dashboard.loan_parameters.flatRate", defaultMessage: "Flat Rate" })}</TableCell>
                                <TableCell align="right">{intl.formatMessage({ id: "dashboard.loan_parameters.effectiveRate", defaultMessage: "Effective Rate" })}</TableCell>
                                <TableCell align="right">{intl.formatMessage({ id: "dashboard.loan_parameters.adminFee", defaultMessage: "Admin Fee" })}</TableCell>
                                <TableCell align="right">{intl.formatMessage({ id: "dashboard.loan_parameters.fiduciaFee", defaultMessage: "Fiducia Fee" })}</TableCell>
                                <TableCell align="right">{intl.formatMessage({ id: "dashboard.loan_parameters.insuranceFee", defaultMessage: "Insurance Fee" })}</TableCell>
                                <TableCell align="right">{intl.formatMessage({ id: "dashboard.loan_parameters.provisionRate", defaultMessage: "Provision Rate" })}</TableCell>
                                <TableCell align="center">{intl.formatMessage({ id: "dashboard.loan_parameters.actions", defaultMessage: "Actions" })}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loanParameters.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <Typography variant="body2" color="text.secondary">
                                            {defaultEmptyMessage}
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                loanParameters.map((param) => (
                                    <TableRow key={param.id}>
                                        <TableCell>
                                            <Chip label={param.product_type} variant="outlined" />
                                        </TableCell>
                                        <TableCell align="right">{formatPercentage(param.flat_rate)}</TableCell>
                                        <TableCell align="right">{formatPercentage(param.eff_rate)}</TableCell>
                                        <TableCell align="right">{formatCurrency(param.admin_fee)}</TableCell>
                                        <TableCell align="right">{formatCurrency(param.fiducia_fee)}</TableCell>
                                        <TableCell align="right">{formatCurrency(param.insurance_fee)}</TableCell>
                                        <TableCell align="right">{formatPercentage(param.provision_rate)}</TableCell>
                                        <TableCell align="center">
                                            {showViewDetails && (
                                                <Tooltip title={intl.formatMessage({ id: "dashboard.loan_parameters.actions.view", defaultMessage: "View Details" })}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleViewDetails(param.id!)}
                                                    >
                                                        <VisibilityIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            )}
                                            <Tooltip title={intl.formatMessage({ id: "dashboard.loan_parameters.actions.edit", defaultMessage: "Edit" })}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleOpenDialog(param)}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title={intl.formatMessage({ id: "dashboard.loan_parameters.actions.delete", defaultMessage: "Delete" })}>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDelete(param.id!)}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            )}

            {/* Add/Edit Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editingId ?
                        intl.formatMessage({ id: "dashboard.loan_parameters.editParameter", defaultMessage: "Edit Loan Parameter" }) :
                        intl.formatMessage({ id: "dashboard.loan_parameters.addNewParameter", defaultMessage: "Add New Loan Parameter" })
                    }
                </DialogTitle>
                <DialogContent>
                    {localError && (
                        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setLocalError(null)}>
                            {localError}
                        </Alert>
                    )}
                    <Stack spacing={2} sx={{ mt: 1 }}>
                        <FormControl fullWidth>
                            <InputLabel>
                                {intl.formatMessage({ id: "dashboard.loan_parameters.productType", defaultMessage: "Product Type" })}
                            </InputLabel>
                            <Select
                                value={formData.product_type}
                                onChange={(e) => handleInputChange('product_type', e.target.value)}
                                label={intl.formatMessage({ id: "dashboard.loan_parameters.productType", defaultMessage: "Product Type" })}
                            >
                                {PRODUCT_TYPE_OPTIONS.map((option) => (
                                    <MenuItem key={option.value} value={option.value}>
                                        {intl.formatMessage({ id: option.labelKey, defaultMessage: option.value })}
                                    </MenuItem>
                                ))}
                            </Select>
                            <FormHelperText>
                                {intl.formatMessage({ id: "dashboard.loan_parameters.form.productType.help", defaultMessage: "Select the product type from available options" })}
                            </FormHelperText>
                        </FormControl>

                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                fullWidth
                                label={intl.formatMessage({ id: "dashboard.loan_parameters.flatRate", defaultMessage: "Flat Rate" })}
                                type="number"
                                value={formData.flat_rate}
                                onChange={(e) => handleInputChange('flat_rate', e.target.value)}
                                placeholder={intl.formatMessage({ id: "dashboard.loan_parameters.form.flatRate.placeholder", defaultMessage: "0.05" })}
                                helperText={intl.formatMessage({ id: "dashboard.loan_parameters.form.flatRate.help", defaultMessage: "Enter as decimal (e.g., 0.05 for 5%)" })}
                                inputProps={{ step: "0.0001", min: "0" }}
                            />
                            <TextField
                                fullWidth
                                label={intl.formatMessage({ id: "dashboard.loan_parameters.effectiveRate", defaultMessage: "Effective Rate" })}
                                type="number"
                                value={formData.eff_rate}
                                onChange={(e) => handleInputChange('eff_rate', e.target.value)}
                                placeholder={intl.formatMessage({ id: "dashboard.loan_parameters.form.effectiveRate.placeholder", defaultMessage: "0.08" })}
                                helperText={intl.formatMessage({ id: "dashboard.loan_parameters.form.effectiveRate.help", defaultMessage: "Enter as decimal (e.g., 0.08 for 8%)" })}
                                inputProps={{ step: "0.0001", min: "0" }}
                            />
                        </Box>

                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                fullWidth
                                label={intl.formatMessage({ id: "dashboard.loan_parameters.adminFee", defaultMessage: "Admin Fee" })}
                                type="number"
                                value={formData.admin_fee}
                                onChange={(e) => handleInputChange('admin_fee', e.target.value)}
                                placeholder={intl.formatMessage({ id: "dashboard.loan_parameters.form.adminFee.placeholder", defaultMessage: "500000" })}
                                helperText={intl.formatMessage({ id: "dashboard.loan_parameters.form.adminFee.help", defaultMessage: "Enter in IDR" })}
                                inputProps={{ step: "1000", min: "0" }}
                            />
                            <TextField
                                fullWidth
                                label={intl.formatMessage({ id: "dashboard.loan_parameters.fiduciaFee", defaultMessage: "Fiducia Fee" })}
                                type="number"
                                value={formData.fiducia_fee}
                                onChange={(e) => handleInputChange('fiducia_fee', e.target.value)}
                                placeholder={intl.formatMessage({ id: "dashboard.loan_parameters.form.fiduciaFee.placeholder", defaultMessage: "750000" })}
                                helperText={intl.formatMessage({ id: "dashboard.loan_parameters.form.fiduciaFee.help", defaultMessage: "Enter in IDR" })}
                                inputProps={{ step: "1000", min: "0" }}
                            />
                        </Box>

                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                fullWidth
                                label={intl.formatMessage({ id: "dashboard.loan_parameters.insuranceFee", defaultMessage: "Insurance Fee" })}
                                type="number"
                                value={formData.insurance_fee}
                                onChange={(e) => handleInputChange('insurance_fee', e.target.value)}
                                placeholder={intl.formatMessage({ id: "dashboard.loan_parameters.form.insuranceFee.placeholder", defaultMessage: "1000000" })}
                                helperText={intl.formatMessage({ id: "dashboard.loan_parameters.form.insuranceFee.help", defaultMessage: "Enter in IDR" })}
                                inputProps={{ step: "1000", min: "0" }}
                            />
                            <TextField
                                fullWidth
                                label={intl.formatMessage({ id: "dashboard.loan_parameters.provisionRate", defaultMessage: "Provision Rate" })}
                                type="number"
                                value={formData.provision_rate}
                                onChange={(e) => handleInputChange('provision_rate', e.target.value)}
                                placeholder={intl.formatMessage({ id: "dashboard.loan_parameters.form.provisionRate.placeholder", defaultMessage: "0.02" })}
                                helperText={intl.formatMessage({ id: "dashboard.loan_parameters.form.provisionRate.help", defaultMessage: "Enter as decimal (e.g., 0.02 for 2%)" })}
                                inputProps={{ step: "0.0001", min: "0" }}
                            />
                        </Box>
                    </Stack>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog} startIcon={<CancelIcon />}>
                        {intl.formatMessage({ id: "dashboard.loan_parameters.actions.cancel", defaultMessage: "Cancel" })}
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        variant="contained"
                        startIcon={<SaveIcon />}
                        disabled={submitting}
                    >
                        {submitting ? <CircularProgress size={20} /> : (editingId ?
                            intl.formatMessage({ id: "dashboard.loan_parameters.actions.update", defaultMessage: "Update" }) :
                            intl.formatMessage({ id: "dashboard.loan_parameters.actions.create", defaultMessage: "Create" })
                        )}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Add Button */}
            {showAddButton && (
                <Box display="flex" justifyContent="flex-end" mt={2}>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                    >
                        {intl.formatMessage({ id: "dashboard.loan_parameters.addParameter", defaultMessage: "Add Parameter" })}
                    </Button>
                </Box>
            )}
        </>
    );
}
