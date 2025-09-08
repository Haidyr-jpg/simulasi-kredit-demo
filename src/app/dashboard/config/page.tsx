"use client";
import ConfigAddDialog from "@/components/ConfigAddDialog";
import ConfigEditDialog from "@/components/ConfigEditDialog";
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Refresh as RefreshIcon,
} from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Chip,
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
import { startCase } from "lodash";
import { useCallback, useEffect, useState } from "react";
import { useIntl } from "react-intl";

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

export default function ConfigPage() {
    const intl = useIntl();
    const [configs, setConfigs] = useState<SimulationConfig[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingConfig, setEditingConfig] = useState<SimulationConfig | null>(null);
    const [openAddDialog, setOpenAddDialog] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: 'success' | 'error' | 'warning' | 'info';
    }>({ open: false, message: '', severity: 'info' });

    const fetchConfigs = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/simulation-config?loan_parameter_id=null');
            if (response.ok) {
                const result = await response.json();
                setConfigs(result.data || []);
            } else {
                throw new Error('Failed to fetch configurations');
            }
        } catch (error) {
            console.error('Error loading configs:', error);
            showSnackbar(intl.formatMessage({ id: "dashboard.config.error.fetch", defaultMessage: "Failed to load configurations" }), 'error');
        } finally {
            setLoading(false);
        }
    }, [intl]);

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
                showSnackbar(intl.formatMessage({ id: "dashboard.config.success.updated", defaultMessage: "Configuration updated successfully" }), 'success');
                setEditingConfig(null);
                setOpenEditDialog(false);
                fetchConfigs();
            } else {
                throw new Error('Failed to update configuration');
            }
        } catch (error) {
            showSnackbar(intl.formatMessage({ id: "dashboard.config.error.update", defaultMessage: "Error updating configuration" }) + `: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
        }
    };

    const handleCloseEditDialog = () => {
        setEditingConfig(null);
        setOpenEditDialog(false);
    };

    const handleAddNew = async (newConfig: Omit<SimulationConfig, 'id' | 'created_at' | 'updated_at'>) => {
        try {
            const response = await fetch('/api/simulation-config', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newConfig),
            });

            if (response.ok) {
                showSnackbar(intl.formatMessage({ id: "dashboard.config.success.added", defaultMessage: "Configuration added successfully" }), 'success');
                setOpenAddDialog(false);
                fetchConfigs();
            } else {
                throw new Error('Failed to add configuration');
            }
        } catch (error) {
            showSnackbar(intl.formatMessage({ id: "dashboard.config.error.add", defaultMessage: "Error adding configuration" }) + `: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
            throw error; // Re-throw to let the dialog handle it
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm(intl.formatMessage({ id: "dashboard.config.confirmDelete", defaultMessage: "Are you sure you want to delete this configuration?" }))) return;

        try {
            const response = await fetch(`/api/simulation-config?id=${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                showSnackbar(intl.formatMessage({ id: "dashboard.config.success.deleted", defaultMessage: "Configuration deleted successfully" }), 'success');
                fetchConfigs();
            } else {
                throw new Error('Failed to delete configuration');
            }
        } catch (error) {
            console.error('Error deleting config:', error);
            showSnackbar(intl.formatMessage({ id: "dashboard.config.error.delete", defaultMessage: "Error deleting configuration" }), 'error');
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

    useEffect(() => {
        fetchConfigs();
    }, [fetchConfigs]);

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" gutterBottom>
                    {intl.formatMessage({ id: "dashboard.config.title", defaultMessage: "Configuration Management" })}
                </Typography>
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={fetchConfigs}
                        sx={{ mr: 1 }}
                    >
                        {intl.formatMessage({ id: "dashboard.config.refresh", defaultMessage: "Refresh" })}
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setOpenAddDialog(true)}
                    >
                        {intl.formatMessage({ id: "dashboard.config.addConfiguration", defaultMessage: "Add Configuration" })}
                    </Button>
                </Box>
            </Box>

            <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                    {intl.formatMessage({ id: "dashboard.config.info", defaultMessage: "These configurations control the behavior of the credit simulation engine. Changes will take effect immediately but may require cache refresh." })}
                    <br />
                    <strong>Note:</strong> This page shows master configurations (applies to all loan parameters). Parameter-specific configurations can be managed from each loan parameter&apos;s detail page.
                </Typography>
            </Alert>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>{intl.formatMessage({ id: "dashboard.config.table.configKey", defaultMessage: "Configuration Key" })}</TableCell>
                            <TableCell>{intl.formatMessage({ id: "dashboard.config.table.value", defaultMessage: "Value" })}</TableCell>
                            <TableCell>{intl.formatMessage({ id: "dashboard.config.table.type", defaultMessage: "Type" })}</TableCell>
                            <TableCell>{intl.formatMessage({ id: "dashboard.config.table.description", defaultMessage: "Description" })}</TableCell>
                            <TableCell>{intl.formatMessage({ id: "dashboard.config.table.active", defaultMessage: "Active" })}</TableCell>
                            <TableCell>{intl.formatMessage({ id: "dashboard.config.table.actions", defaultMessage: "Actions" })}</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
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
                            configs.map((config) => (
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
                                            label={config.is_active ? intl.formatMessage({ id: "dashboard.config.status.active", defaultMessage: "Active" }) : intl.formatMessage({ id: "dashboard.config.status.inactive", defaultMessage: "Inactive" })}
                                            color={config.is_active ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Box>
                                            <Tooltip title={intl.formatMessage({ id: "dashboard.config.actions.edit", defaultMessage: "Edit" })}>
                                                <IconButton
                                                    onClick={() => handleEdit(config)}
                                                    size="small"
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title={intl.formatMessage({ id: "dashboard.config.actions.delete", defaultMessage: "Delete" })}>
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
