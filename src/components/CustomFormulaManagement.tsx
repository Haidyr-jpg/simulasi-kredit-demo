'use client';

import React, { useState, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    // Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    IconButton,
    Chip,
    Alert,
    CircularProgress,
    Grid,
    Tooltip
} from '@mui/material';
import {
    // Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    PlayArrow as TestIcon
} from '@mui/icons-material';
import { useIntl } from 'react-intl';
import { CustomFormulaDialog } from './CustomFormulaDialog';
import { CustomFormulaTestDialog } from './CustomFormulaTestDialog';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';

interface CustomFormula {
    id: string;
    name: string;
    description?: string;
    installment_type: 'FLAT' | 'EFFECTIVE' | 'BALLOON' | 'SEASONAL';
    loan_parameter_id: number;
    formulas: {
        monthly_installment: string;
        total_payment: string;
        monthly_principal?: string;
        monthly_interest?: string;
        remaining_principal?: string;
    };
    variables: Record<string, number>;
    validation_rules: {
        min_value?: number;
        max_value?: number;
        required_variables: string[];
        max_tenor?: number;
        min_tenor?: number;
    };
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface LoanParameter {
    id: number;
    product_type: string;
    agent_id?: string;
}

export function CustomFormulaManagement() {
    const intl = useIntl();
    const [formulas, setFormulas] = useState<CustomFormula[]>([]);
    const [loanParameters, setLoanParameters] = useState<LoanParameter[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Dialog states
    const [dialogOpen, setDialogOpen] = useState(false);
    const [testDialogOpen, setTestDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedFormula, setSelectedFormula] = useState<CustomFormula | null>(null);
    const [editMode, setEditMode] = useState(false);

    useEffect(() => {
        loadFormulas();
        loadLoanParameters();
    }, []);

    const loadFormulas = async () => {
        try {
            setLoading(true);
            const response = await fetch('/api/simulation/custom-formula');
            if (!response.ok) {
                throw new Error('Failed to load custom formulas');
            }
            const data = await response.json();
            setFormulas(data);
        } catch (error) {
            setError((error as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const loadLoanParameters = async () => {
        try {
            const response = await fetch('/api/loan-parameters');
            if (response.ok) {
                const result = await response.json();
                // Handle the API response format { data, success }
                const data = result.data || result;
                // Ensure data is an array
                setLoanParameters(Array.isArray(data) ? data : []);
            } else {
                console.error('Failed to load loan parameters:', response.statusText);
                setLoanParameters([]);
            }
        } catch (error) {
            console.error('Failed to load loan parameters:', error);
            setLoanParameters([]);
        }
    };

    // const handleCreate = () => {
    //     setSelectedFormula(null);
    //     setEditMode(false);
    //     setDialogOpen(true);
    // };

    const handleEdit = (formula: CustomFormula) => {
        setSelectedFormula(formula);
        setEditMode(true);
        setDialogOpen(true);
    };

    const handleDelete = (formula: CustomFormula) => {
        setSelectedFormula(formula);
        setDeleteDialogOpen(true);
    };

    const handleTest = (formula: CustomFormula) => {
        setSelectedFormula(formula);
        setTestDialogOpen(true);
    };

    const handleSave = async (formulaData: Partial<CustomFormula>) => {
        try {
            const url = '/api/simulation/custom-formula';
            const method = editMode ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formulaData),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to save formula');
            }

            await loadFormulas();
            setDialogOpen(false);
            setSelectedFormula(null);
        } catch (error) {
            throw error; // Re-throw to be handled by the dialog
        }
    };

    const handleDeleteConfirm = async () => {
        if (!selectedFormula) return;

        try {
            const response = await fetch(`/api/simulation/custom-formula?id=${selectedFormula.id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete formula');
            }

            await loadFormulas();
            setDeleteDialogOpen(false);
            setSelectedFormula(null);
        } catch (error) {
            setError((error as Error).message);
        }
    };

    const getInstallmentTypeColor = (type: string): 'primary' | 'secondary' | 'warning' | 'info' | 'default' => {
        switch (type) {
            case 'FLAT': return 'primary';
            case 'EFFECTIVE': return 'secondary';
            case 'BALLOON': return 'warning';
            case 'SEASONAL': return 'info';
            default: return 'default';
        }
    };

    const getLoanParameterName = (id: number) => {
        const param = loanParameters.find(p => p.id === id);
        return param ? `${param.product_type}${param.agent_id ? ' (Agent)' : ''}` : `ID: ${id}`;
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                    <Box display="flex" justifyContent="between" alignItems="center" mb={3}>
                        <Typography variant="h4" component="h1">
                            {intl.formatMessage({ id: 'customFormula.title' })}
                        </Typography>
                        {/* <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={handleCreate}
                        >
                            {intl.formatMessage({ id: 'customFormula.create' })}
                        </Button> */}
                    </Box>
                </Grid>

                {error && (
                    <Grid size={{ xs: 12 }}>
                        <Alert severity="error" onClose={() => setError(null)}>
                            {error}
                        </Alert>
                    </Grid>
                )}

                <Grid size={{ xs: 12 }}>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>{intl.formatMessage({ id: 'customFormula.name' })}</TableCell>
                                    <TableCell>{intl.formatMessage({ id: 'customFormula.installmentType' })}</TableCell>
                                    <TableCell>Loan Parameter</TableCell>
                                    <TableCell>{intl.formatMessage({ id: 'customFormula.isActive' })}</TableCell>
                                    <TableCell>Has Breakdown</TableCell>
                                    <TableCell>Created</TableCell>
                                    <TableCell align="center">Actions</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {formulas.map((formula) => (
                                    <TableRow key={formula.id}>
                                        <TableCell>
                                            <Box>
                                                <Typography variant="subtitle2">{formula.name}</Typography>
                                                {formula.description && (
                                                    <Typography variant="caption" color="text.secondary">
                                                        {formula.description}
                                                    </Typography>
                                                )}
                                            </Box>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={formula.installment_type}
                                                color={getInstallmentTypeColor(formula.installment_type)}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {getLoanParameterName(formula.loan_parameter_id)}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={formula.is_active ? 'Active' : 'Inactive'}
                                                color={formula.is_active ? 'success' : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={formula.formulas.monthly_principal ? 'Yes' : 'No'}
                                                color={formula.formulas.monthly_principal ? 'info' : 'default'}
                                                size="small"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Typography variant="body2">
                                                {new Date(formula.created_at).toLocaleDateString()}
                                            </Typography>
                                        </TableCell>
                                        <TableCell align="center">
                                            <Box display="flex" justifyContent="center" gap={1}>
                                                <Tooltip title="Test Formula">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleTest(formula)}
                                                        color="info"
                                                    >
                                                        <TestIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title={intl.formatMessage({ id: 'customFormula.edit' })}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleEdit(formula)}
                                                        color="primary"
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title={intl.formatMessage({ id: 'customFormula.delete' })}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleDelete(formula)}
                                                        color="error"
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {formulas.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            <Typography color="text.secondary">
                                                No custom formulas found. Create your first formula to get started.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Grid>
            </Grid>

            {/* Create/Edit Dialog */}
            <CustomFormulaDialog
                open={dialogOpen}
                onClose={() => setDialogOpen(false)}
                onSave={handleSave}
                formula={selectedFormula}
                editMode={editMode}
                loanParameters={loanParameters}
            />

            {/* Test Dialog */}
            <CustomFormulaTestDialog
                open={testDialogOpen}
                onClose={() => setTestDialogOpen(false)}
                formula={selectedFormula}
            />

            {/* Delete Confirmation Dialog */}
            <DeleteConfirmDialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                onConfirm={handleDeleteConfirm}
                title="Delete Formula"
                message={`Are you sure you want to delete the formula "${selectedFormula?.name}"? This action cannot be undone.`}
            />
        </Box>
    );
}
