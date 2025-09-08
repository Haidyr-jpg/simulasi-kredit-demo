"use client";
import {
    Add as AddIcon,
    ArrowBack as ArrowBackIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Refresh as RefreshIcon,
    Settings as SettingsIcon,
} from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    Divider,
    Grid,
    IconButton,
    Paper,
    Skeleton,
    Snackbar,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { useRouter } from "next/navigation";
import ConfigAddDialog from "@/components/ConfigAddDialog";
import ConfigEditDialog from "@/components/ConfigEditDialog";
import { startCase } from "lodash";

interface LoanParameter {
    id: number;
    product_type: string;
    flat_rate: number;
    eff_rate: number;
    admin_fee: number;
    fiducia_fee: number;
    insurance_fee: number;
    provision_rate: number;
    created_at: string;
    updated_at: string;
}

interface SimulationConfig {
    id: number;
    config_key: string;
    config_value: string | number | boolean | Array<unknown> | Record<string, unknown>;
    config_type: 'string' | 'number' | 'boolean' | 'array' | 'object';
    description: string;
    loan_parameter_id?: number | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface PageProps {
    params: Promise<{ id: string }>;
}

export default function LoanParameterDetailsPage({ params }: PageProps) {
    const intl = useIntl();
    const router = useRouter();
    const [loanParameter, setLoanParameter] = useState<LoanParameter | null>(null);
    const [simulationConfigs, setSimulationConfigs] = useState<SimulationConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [configsLoading, setConfigsLoading] = useState(true);
    const [editingConfig, setEditingConfig] = useState<SimulationConfig | null>(null);
    const [openAddDialog, setOpenAddDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [paramId, setParamId] = useState<string | null>(null);
    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: 'success' | 'error' | 'warning' | 'info';
    }>({ open: false, message: '', severity: 'info' });

    const fetchLoanParameter = useCallback(async () => {
        if (!paramId) return;

        try {
            setLoading(true);
            const response = await fetch(`/api/loan-parameters?id=${paramId}`);
            const result = await response.json();

            if (result.success) {
                setLoanParameter(result.data);
            } else {
                showSnackbar(
                    intl.formatMessage({
                        id: "dashboard.loan_parameter_details.error.fetch_param",
                        defaultMessage: "Failed to load loan parameter"
                    }),
                    'error'
                );
            }
        } catch (error) {
            console.error('Error fetching loan parameter:', error);
            showSnackbar(
                intl.formatMessage({
                    id: "dashboard.loan_parameter_details.error.fetch_param",
                    defaultMessage: "Failed to load loan parameter"
                }),
                'error'
            );
        } finally {
            setLoading(false);
        }
    }, [paramId, intl]);

    const fetchSimulationConfigs = useCallback(async () => {
        if (!paramId) return;

        try {
            setConfigsLoading(true);
            const response = await fetch(`/api/simulation-config?loan_parameter_id=${paramId}`);
            const result = await response.json();

            if (result.success) {
                setSimulationConfigs(result.data || []);
            } else {
                showSnackbar(
                    intl.formatMessage({
                        id: "dashboard.loan_parameter_details.error.fetch_configs",
                        defaultMessage: "Failed to load simulation configurations"
                    }),
                    'error'
                );
            }
        } catch (error) {
            console.error('Error fetching simulation configs:', error);
            showSnackbar(
                intl.formatMessage({
                    id: "dashboard.loan_parameter_details.error.fetch_configs",
                    defaultMessage: "Failed to load simulation configurations"
                }),
                'error'
            );
        } finally {
            setConfigsLoading(false);
        }
    }, [paramId, intl]);

    const generateConfigurations = async () => {
        if (!paramId) return;

        try {
            const response = await fetch('/api/simulation-config/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    loan_parameter_id: parseInt(paramId),
                    overwrite: false
                }),
            });

            const result = await response.json();

            if (response.ok) {
                showSnackbar(
                    intl.formatMessage({
                        id: "dashboard.loan_parameter_details.success.generate",
                        defaultMessage: "Simulation configurations generated successfully"
                    }),
                    'success'
                );
                fetchSimulationConfigs();
            } else {
                if (response.status === 409) {
                    // Configurations already exist
                    showSnackbar(
                        intl.formatMessage({
                            id: "dashboard.loan_parameter_details.warning.configs_exist",
                            defaultMessage: "Simulation configurations already exist for this loan parameter"
                        }),
                        'warning'
                    );
                } else {
                    throw new Error(result.error || 'Failed to generate configurations');
                }
            }
        } catch (error) {
            console.error('Error generating configurations:', error);
            showSnackbar(
                intl.formatMessage({
                    id: "dashboard.loan_parameter_details.error.generate",
                    defaultMessage: "Failed to generate simulation configurations"
                }) + `: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'error'
            );
        }
    };

    const showSnackbar = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const handleEdit = (config: SimulationConfig) => {
        setEditingConfig(config);
        setOpenEditDialog(true);
    };

    const handleSaveEdit = async (updatedConfig: Partial<SimulationConfig>) => {
        if (!editingConfig) return;

        try {
            const response = await fetch(`/api/simulation-config?id=${editingConfig.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(updatedConfig),
            });

            if (response.ok) {
                showSnackbar(
                    intl.formatMessage({
                        id: "dashboard.loan_parameter_details.success.updated",
                        defaultMessage: "Configuration updated successfully"
                    }),
                    'success'
                );
                setEditingConfig(null);
                setOpenEditDialog(false);
                fetchSimulationConfigs();
            } else {
                throw new Error('Failed to update configuration');
            }
        } catch (error) {
            showSnackbar(
                intl.formatMessage({
                    id: "dashboard.loan_parameter_details.error.update",
                    defaultMessage: "Error updating configuration"
                }) + `: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'error'
            );
        }
    };

    const handleCloseEditDialog = () => {
        setEditingConfig(null);
        setOpenEditDialog(false);
    };

    const handleAddNew = async (newConfig: Omit<SimulationConfig, 'id' | 'created_at' | 'updated_at'>) => {
        if (!paramId) return;

        try {
            const configWithLoanParam = {
                ...newConfig,
                loan_parameter_id: parseInt(paramId)
            };

            const response = await fetch('/api/simulation-config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(configWithLoanParam),
            });

            if (response.ok) {
                showSnackbar(
                    intl.formatMessage({
                        id: "dashboard.loan_parameter_details.success.added",
                        defaultMessage: "Configuration added successfully"
                    }),
                    'success'
                );
                setOpenAddDialog(false);
                fetchSimulationConfigs();
            } else {
                throw new Error('Failed to add configuration');
            }
        } catch (error) {
            showSnackbar(
                intl.formatMessage({
                    id: "dashboard.loan_parameter_details.error.add",
                    defaultMessage: "Error adding configuration"
                }) + `: ${error instanceof Error ? error.message : 'Unknown error'}`,
                'error'
            );
            throw error;
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm(
            intl.formatMessage({
                id: "dashboard.loan_parameter_details.confirmDelete",
                defaultMessage: "Are you sure you want to delete this configuration?"
            })
        )) return;

        try {
            const response = await fetch(`/api/simulation-config?id=${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                showSnackbar(
                    intl.formatMessage({
                        id: "dashboard.loan_parameter_details.success.deleted",
                        defaultMessage: "Configuration deleted successfully"
                    }),
                    'success'
                );
                fetchSimulationConfigs();
            } else {
                throw new Error('Failed to delete configuration');
            }
        } catch (error) {
            console.error('Error deleting config:', error);
            showSnackbar(
                intl.formatMessage({
                    id: "dashboard.loan_parameter_details.error.delete",
                    defaultMessage: "Error deleting configuration"
                }),
                'error'
            );
        }
    };

    const formatConfigValue = (value: string | number | boolean | Array<unknown> | Record<string, unknown>, type: string) => {
        if (type === 'object') {
            return Object.entries(value).map(([key, val]) => `${key}: ${val}`).join('\n');
        }
        if (type === 'array' && Array.isArray(value)) {
            return value.map((item) => JSON.stringify(item)).join(', ');
        }
        return String(value);
    };

    const getTypeChipColor = (type: string) => {
        switch (type) {
            case 'string': return 'default';
            case 'number': return 'primary';
            case 'boolean': return 'secondary';
            case 'array': return 'success';
            case 'object': return 'warning';
            default: return 'default';
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatPercentage = (rate: number) => {
        return `${(rate * 100).toFixed(2)}%`;
    };

    useEffect(() => {
        const resolveParams = async () => {
            const resolvedParams = await params;
            setParamId(resolvedParams.id);
        };
        resolveParams();
    }, [params]);

    useEffect(() => {
        if (paramId) {
            fetchLoanParameter();
            fetchSimulationConfigs();
        }
    }, [paramId, fetchLoanParameter, fetchSimulationConfigs]);

    if (loading) {
        return (
            <Box>
                <Skeleton variant="rectangular" height={100} sx={{ mb: 2 }} />
                <Skeleton variant="rectangular" height={400} />
            </Box>
        );
    }

    if (!loanParameter) {
        return (
            <Box>
                <Typography variant="h6" color="error">
                    {intl.formatMessage({
                        id: "dashboard.loan_parameter_details.not_found",
                        defaultMessage: "Loan parameter not found"
                    })}
                </Typography>
            </Box>
        );
    }

    return (
        <Box>
            {/* Header */}
            <Box display="flex" alignItems="center" mb={3}>
                <IconButton
                    onClick={() => router.back()}
                    sx={{ mr: 2 }}
                >
                    <ArrowBackIcon />
                </IconButton>
                <Typography variant="h4" gutterBottom sx={{ mb: 0, flexGrow: 1 }}>
                    {intl.formatMessage({
                        id: "dashboard.loan_parameter_details.title",
                        defaultMessage: "Loan Parameter Details"
                    })}
                </Typography>
            </Box>

            {/* Loan Parameter Info Card */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        {intl.formatMessage({
                            id: "dashboard.loan_parameter_details.parameter_info",
                            defaultMessage: "Parameter Information"
                        })}
                    </Typography>
                    <Grid container spacing={3}>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({
                                    id: "dashboard.loan_parameter_details.product_type",
                                    defaultMessage: "Product Type"
                                })}
                            </Typography>
                            <Chip label={loanParameter.product_type} variant="outlined" />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({
                                    id: "dashboard.loan_parameter_details.flat_rate",
                                    defaultMessage: "Flat Rate"
                                })}
                            </Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {formatPercentage(loanParameter.flat_rate)}
                            </Typography>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({
                                    id: "dashboard.loan_parameter_details.eff_rate",
                                    defaultMessage: "Effective Rate"
                                })}
                            </Typography>
                            <Typography variant="body1" fontWeight="bold">
                                {formatPercentage(loanParameter.eff_rate)}
                            </Typography>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({
                                    id: "dashboard.loan_parameter_details.admin_fee",
                                    defaultMessage: "Admin Fee"
                                })}
                            </Typography>
                            <Typography variant="body1">
                                {formatCurrency(loanParameter.admin_fee)}
                            </Typography>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({
                                    id: "dashboard.loan_parameter_details.fiducia_fee",
                                    defaultMessage: "Fiducia Fee"
                                })}
                            </Typography>
                            <Typography variant="body1">
                                {formatCurrency(loanParameter.fiducia_fee)}
                            </Typography>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({
                                    id: "dashboard.loan_parameter_details.insurance_fee",
                                    defaultMessage: "Insurance Fee"
                                })}
                            </Typography>
                            <Typography variant="body1">
                                {formatCurrency(loanParameter.insurance_fee)}
                            </Typography>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({
                                    id: "dashboard.loan_parameter_details.provision_rate",
                                    defaultMessage: "Provision Rate"
                                })}
                            </Typography>
                            <Typography variant="body1">
                                {formatPercentage(loanParameter.provision_rate)}
                            </Typography>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            <Divider sx={{ my: 3 }} />

            {/* Simulation Configurations Section */}
            <Box>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h5" gutterBottom sx={{ mb: 0 }}>
                        {intl.formatMessage({
                            id: "dashboard.loan_parameter_details.simulation_configs",
                            defaultMessage: "Simulation Configurations"
                        })}
                    </Typography>
                    <Box>
                        <Button
                            variant="outlined"
                            startIcon={<RefreshIcon />}
                            onClick={fetchSimulationConfigs}
                            sx={{ mr: 1 }}
                        >
                            {intl.formatMessage({
                                id: "dashboard.loan_parameter_details.refresh",
                                defaultMessage: "Refresh"
                            })}
                        </Button>
                        {simulationConfigs.length === 0 && (
                            <Button
                                variant="contained"
                                startIcon={<SettingsIcon />}
                                onClick={generateConfigurations}
                                sx={{ mr: 1 }}
                                color="secondary"
                            >
                                {intl.formatMessage({
                                    id: "dashboard.loan_parameter_details.generate_configs",
                                    defaultMessage: "Generate Configurations"
                                })}
                            </Button>
                        )}
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => setOpenAddDialog(true)}
                        >
                            {intl.formatMessage({
                                id: "dashboard.loan_parameter_details.add_config",
                                defaultMessage: "Add Configuration"
                            })}
                        </Button>
                    </Box>
                </Box>

                {simulationConfigs.length === 0 && !configsLoading && (
                    <Alert severity="info" sx={{ mb: 3 }}>
                        <Typography variant="body2">
                            {intl.formatMessage({
                                id: "dashboard.loan_parameter_details.no_configs",
                                defaultMessage: "No simulation configurations found for this loan parameter. You can generate default configurations or add them manually."
                            })}
                        </Typography>
                    </Alert>
                )}

                <TableContainer component={Paper}>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>
                                    {intl.formatMessage({
                                        id: "dashboard.loan_parameter_details.table.config_key",
                                        defaultMessage: "Configuration Key"
                                    })}
                                </TableCell>
                                <TableCell>
                                    {intl.formatMessage({
                                        id: "dashboard.loan_parameter_details.table.value",
                                        defaultMessage: "Value"
                                    })}
                                </TableCell>
                                <TableCell>
                                    {intl.formatMessage({
                                        id: "dashboard.loan_parameter_details.table.type",
                                        defaultMessage: "Type"
                                    })}
                                </TableCell>
                                <TableCell>
                                    {intl.formatMessage({
                                        id: "dashboard.loan_parameter_details.table.description",
                                        defaultMessage: "Description"
                                    })}
                                </TableCell>
                                <TableCell>
                                    {intl.formatMessage({
                                        id: "dashboard.loan_parameter_details.table.active",
                                        defaultMessage: "Active"
                                    })}
                                </TableCell>
                                <TableCell>
                                    {intl.formatMessage({
                                        id: "dashboard.loan_parameter_details.table.actions",
                                        defaultMessage: "Actions"
                                    })}
                                </TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {configsLoading ? (
                                Array.from({ length: 5 }).map((_, index) => (
                                    <TableRow key={index}>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                        <TableCell><Skeleton /></TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                simulationConfigs.map((config) => (
                                    <TableRow key={config.id}>
                                        <TableCell>
                                            <Typography variant="body2" fontWeight="bold">
                                                {startCase(config.config_key)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Typography
                                                variant="body2"
                                                component="pre"
                                                sx={{
                                                    maxWidth: 300,
                                                    overflow: 'auto',
                                                    whiteSpace: 'pre-wrap',
                                                    fontSize: '0.75rem'
                                                }}
                                            >
                                                {formatConfigValue(config.config_value, config.config_type)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={config.config_type}
                                                color={getTypeChipColor(config.config_type) as 'default' | 'primary' | 'secondary' | 'success' | 'warning'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2" sx={{ maxWidth: 200 }}>
                                                {config.description}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={config.is_active ?
                                                    intl.formatMessage({
                                                        id: "dashboard.loan_parameter_details.status.active",
                                                        defaultMessage: "Active"
                                                    }) :
                                                    intl.formatMessage({
                                                        id: "dashboard.loan_parameter_details.status.inactive",
                                                        defaultMessage: "Inactive"
                                                    })
                                                }
                                                color={config.is_active ? 'success' : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Box>
                                                <Tooltip title={
                                                    intl.formatMessage({
                                                        id: "dashboard.loan_parameter_details.actions.edit",
                                                        defaultMessage: "Edit"
                                                    })
                                                }>
                                                    <IconButton
                                                        onClick={() => handleEdit(config)}
                                                        size="small"
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title={
                                                    intl.formatMessage({
                                                        id: "dashboard.loan_parameter_details.actions.delete",
                                                        defaultMessage: "Delete"
                                                    })
                                                }>
                                                    <IconButton
                                                        onClick={() => handleDelete(config.id)}
                                                        size="small"
                                                        color="error"
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>

            {/* Edit Configuration Dialog */}
            <ConfigEditDialog
                open={openEditDialog}
                config={editingConfig}
                onClose={handleCloseEditDialog}
                onSave={handleSaveEdit}
            />

            {/* Add Configuration Dialog */}
            <ConfigAddDialog
                open={openAddDialog}
                onClose={() => setOpenAddDialog(false)}
                onSave={handleAddNew}
            />

            {/* Snackbar for notifications */}
            <Snackbar
                open={snackbar.open}
                autoHideDuration={6000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
}
