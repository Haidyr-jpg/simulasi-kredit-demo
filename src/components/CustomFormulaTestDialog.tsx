'use client';

import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Grid,
    Typography,
    Box,
    Alert,
    Paper,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    CircularProgress,
    Accordion,
    AccordionSummary,
    AccordionDetails
} from '@mui/material';
import { ExpandMore as ExpandMoreIcon } from '@mui/icons-material';

interface CustomFormula {
    id: string;
    name: string;
    formulas: {
        monthly_installment: string;
        total_payment: string;
        monthly_principal?: string;
        monthly_interest?: string;
        remaining_principal?: string;
    };
}

interface TestResult {
    monthly_installment: number;
    total_payment: number;
    breakdown?: Array<{
        month: number;
        principal: number;
        interest: number;
        monthlyPayment: number;
        remainingPrincipal: number;
    }>;
}

interface Props {
    open: boolean;
    onClose: () => void;
    formula: CustomFormula | null;
}

export function CustomFormulaTestDialog({ open, onClose, formula }: Props) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<TestResult | null>(null);

    // Test input state
    const [testInput, setTestInput] = useState({
        vehiclePrice: 300000000,
        downPayment: 60000000,
        tenor: 36,
        flat_rate: 0.065,
        eff_rate: 0.12,
        admin_fee: 2500000,
        fiducia_fee: 1500000,
        insurance_fee: 5000000,
        provision_rate: 0.015,
        insurance_multiplier: 1
    });

    const handleInputChange = (field: string, value: number) => {
        setTestInput(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleTest = async () => {
        if (!formula) return;

        try {
            setLoading(true);
            setError(null);
            setResult(null);

            const response = await fetch('/api/simulation/custom-formula', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...testInput,
                    formula_id: formula.id
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Test failed');
            }

            const data = await response.json();
            setResult(data);
        } catch (error) {
            setError((error as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const handleClose = () => {
        setResult(null);
        setError(null);
        onClose();
    };

    return (
        <Dialog open={open} onClose={handleClose} maxWidth="lg" fullWidth>
            <DialogTitle>
                Test Formula: {formula?.name}
            </DialogTitle>

            <DialogContent dividers>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Grid container spacing={3}>
                    {/* Test Input Section */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography variant="h6" gutterBottom>
                            Test Parameters
                        </Typography>

                        <TextField
                            fullWidth
                            type="number"
                            label="Vehicle Price (IDR)"
                            value={testInput.vehiclePrice}
                            onChange={(e) => handleInputChange('vehiclePrice', Number(e.target.value))}
                            margin="normal"
                        />

                        <TextField
                            fullWidth
                            type="number"
                            label="Down Payment (IDR)"
                            value={testInput.downPayment}
                            onChange={(e) => handleInputChange('downPayment', Number(e.target.value))}
                            margin="normal"
                        />

                        <TextField
                            fullWidth
                            type="number"
                            label="Tenor (months)"
                            value={testInput.tenor}
                            onChange={(e) => handleInputChange('tenor', Number(e.target.value))}
                            margin="normal"
                        />

                        <TextField
                            fullWidth
                            type="number"
                            label="Flat Rate (decimal)"
                            value={testInput.flat_rate}
                            onChange={(e) => handleInputChange('flat_rate', Number(e.target.value))}
                            inputProps={{ step: 0.001 }}
                            margin="normal"
                            helperText="e.g., 0.065 for 6.5%"
                        />

                        <TextField
                            fullWidth
                            type="number"
                            label="Effective Rate (decimal)"
                            value={testInput.eff_rate}
                            onChange={(e) => handleInputChange('eff_rate', Number(e.target.value))}
                            inputProps={{ step: 0.001 }}
                            margin="normal"
                            helperText="e.g., 0.12 for 12%"
                        />

                        <Grid container spacing={2} sx={{ mt: 1 }}>
                            <Grid size={{ xs: 6 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Admin Fee (IDR)"
                                    value={testInput.admin_fee}
                                    onChange={(e) => handleInputChange('admin_fee', Number(e.target.value))}
                                />
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Fiducia Fee (IDR)"
                                    value={testInput.fiducia_fee}
                                    onChange={(e) => handleInputChange('fiducia_fee', Number(e.target.value))}
                                />
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Insurance Fee (IDR)"
                                    value={testInput.insurance_fee}
                                    onChange={(e) => handleInputChange('insurance_fee', Number(e.target.value))}
                                />
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Insurance Multiplier"
                                    value={testInput.insurance_multiplier}
                                    onChange={(e) => handleInputChange('insurance_multiplier', Number(e.target.value))}
                                    inputProps={{ step: 0.1 }}
                                />
                            </Grid>
                        </Grid>

                        <Box sx={{ mt: 2 }}>
                            <Button
                                variant="contained"
                                onClick={handleTest}
                                disabled={loading || !formula}
                                fullWidth
                            >
                                {loading ? <CircularProgress size={24} /> : 'Test Formula'}
                            </Button>
                        </Box>
                    </Grid>

                    {/* Results Section */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <Typography variant="h6" gutterBottom>
                            Test Results
                        </Typography>

                        {result ? (
                            <Box>
                                <Paper sx={{ p: 2, mb: 2 }}>
                                    <Typography variant="subtitle1" gutterBottom>
                                        Summary
                                    </Typography>
                                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                                        <Typography>
                                            <strong>Monthly Installment:</strong> {formatCurrency(result.monthly_installment)}
                                        </Typography>
                                        <Typography>
                                            <strong>Total Payment:</strong> {formatCurrency(result.total_payment)}
                                        </Typography>
                                        <Typography>
                                            <strong>Principal:</strong> {formatCurrency(testInput.vehiclePrice - testInput.downPayment)}
                                        </Typography>
                                        <Typography>
                                            <strong>Total Interest:</strong> {formatCurrency(result.total_payment - (testInput.vehiclePrice - testInput.downPayment))}
                                        </Typography>
                                    </Box>
                                </Paper>

                                {result.breakdown && result.breakdown.length > 0 && (
                                    <Accordion>
                                        <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                            <Typography variant="subtitle1">
                                                Monthly Breakdown ({result.breakdown.length} months)
                                            </Typography>
                                        </AccordionSummary>
                                        <AccordionDetails>
                                            <Table size="small">
                                                <TableHead>
                                                    <TableRow>
                                                        <TableCell>Month</TableCell>
                                                        <TableCell align="right">Principal</TableCell>
                                                        <TableCell align="right">Interest</TableCell>
                                                        <TableCell align="right">Payment</TableCell>
                                                        <TableCell align="right">Remaining</TableCell>
                                                    </TableRow>
                                                </TableHead>
                                                <TableBody>
                                                    {result.breakdown.slice(0, 12).map((month) => (
                                                        <TableRow key={month.month}>
                                                            <TableCell>{month.month}</TableCell>
                                                            <TableCell align="right">
                                                                {formatCurrency(month.principal)}
                                                            </TableCell>
                                                            <TableCell align="right">
                                                                {formatCurrency(month.interest)}
                                                            </TableCell>
                                                            <TableCell align="right">
                                                                {formatCurrency(month.monthlyPayment)}
                                                            </TableCell>
                                                            <TableCell align="right">
                                                                {formatCurrency(month.remainingPrincipal)}
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                    {result.breakdown.length > 12 && (
                                                        <TableRow>
                                                            <TableCell colSpan={5} align="center">
                                                                <Typography variant="caption" color="text.secondary">
                                                                    ... and {result.breakdown.length - 12} more months
                                                                </Typography>
                                                            </TableCell>
                                                        </TableRow>
                                                    )}
                                                </TableBody>
                                            </Table>
                                        </AccordionDetails>
                                    </Accordion>
                                )}
                            </Box>
                        ) : (
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    minHeight: 200,
                                    border: '2px dashed',
                                    borderColor: 'divider',
                                    borderRadius: 1
                                }}
                            >
                                <Typography color="text.secondary">
                                    Click &quot;Test Formula&quot; to see results
                                </Typography>
                            </Box>
                        )}
                    </Grid>
                </Grid>

                {/* Formula Display */}
                {formula && (
                    <Box sx={{ mt: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Formula Details
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Monthly Installment:
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                                        {formula.formulas.monthly_installment}
                                    </Typography>
                                </Paper>
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Total Payment:
                                    </Typography>
                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                                        {formula.formulas.total_payment}
                                    </Typography>
                                </Paper>
                            </Grid>
                            {formula.formulas.monthly_principal && (
                                <Grid size={{ xs: 12, md: 6 }}>
                                    <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Monthly Principal:
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                                            {formula.formulas.monthly_principal}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            )}
                            {formula.formulas.monthly_interest && (
                                <Grid size={{ xs: 12, md: 6 }}>
                                    <Paper sx={{ p: 2, backgroundColor: 'grey.50' }}>
                                        <Typography variant="subtitle2" gutterBottom>
                                            Monthly Interest:
                                        </Typography>
                                        <Typography variant="body2" sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                                            {formula.formulas.monthly_interest}
                                        </Typography>
                                    </Paper>
                                </Grid>
                            )}
                        </Grid>
                    </Box>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={handleClose}>
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
}
