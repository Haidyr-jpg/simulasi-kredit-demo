'use client';

import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Typography,
    Box,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Switch,
    FormControlLabel,
    IconButton,
    Chip,
    Alert,
    Grid,
    Tooltip,
    Divider
} from '@mui/material';
import {
    ExpandMore as ExpandMoreIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Help as HelpIcon
} from '@mui/icons-material';
import { useIntl } from 'react-intl';
import { formulaEngine } from '@/utils/formula-engine';

interface ValidationError {
    field: string;
    message: string;
}

interface CustomFormula {
    id?: string;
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
}

interface LoanParameter {
    id: number;
    product_type: string;
    agent_id?: string;
}

interface Props {
    open: boolean;
    onClose: () => void;
    onSave: (formula: Partial<CustomFormula>) => Promise<void>;
    formula: CustomFormula | null;
    editMode: boolean;
    loanParameters: LoanParameter[];
}

export function CustomFormulaDialog({ open, onClose, onSave, formula, editMode, loanParameters }: Props) {
    const intl = useIntl();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);

    // Form state
    const [formData, setFormData] = useState<Partial<CustomFormula>>({
        name: '',
        description: '',
        installment_type: 'FLAT',
        loan_parameter_id: 0,
        formulas: {
            monthly_installment: '',
            total_payment: '',
            monthly_principal: '',
            monthly_interest: '',
            remaining_principal: ''
        },
        variables: {},
        validation_rules: {
            required_variables: [],
            min_value: 0,
            max_value: 10000000000
        },
        is_active: true
    });

    // Variable management
    const [newVariableName, setNewVariableName] = useState('');
    const [newVariableValue, setNewVariableValue] = useState<number>(0);

    // Get available functions and documentation
    const availableFunctions = formulaEngine.getAvailableFunctions();
    const functionDocs = formulaEngine.getFunctionDocumentation();

    useEffect(() => {
        if (formula && editMode) {
            setFormData(formula);
        } else {
            // Reset form for new formula
            setFormData({
                name: '',
                description: '',
                installment_type: 'FLAT',
                loan_parameter_id: (loanParameters && loanParameters[0]) ? loanParameters[0].id : 0,
                formulas: {
                    monthly_installment: '',
                    total_payment: '',
                    monthly_principal: '',
                    monthly_interest: '',
                    remaining_principal: ''
                },
                variables: {},
                validation_rules: {
                    required_variables: ['principal', 'tenor'],
                    min_value: 0,
                    max_value: 10000000000
                },
                is_active: true
            });
        }
        setError(null);
        setValidationErrors([]);
    }, [formula, editMode, open, loanParameters]);

    const handleInputChange = (field: string, value: string | number | boolean | Record<string, number>) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleFormulaChange = (formulaType: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            formulas: {
                ...prev.formulas!,
                [formulaType]: value
            }
        }));
    };

    const handleValidationRuleChange = (field: string, value: string | number) => {
        setFormData(prev => ({
            ...prev,
            validation_rules: {
                ...prev.validation_rules!,
                [field]: value
            }
        }));
    };

    const addVariable = () => {
        if (newVariableName.trim() && !formData.variables![newVariableName]) {
            setFormData(prev => ({
                ...prev,
                variables: {
                    ...prev.variables!,
                    [newVariableName.trim()]: newVariableValue
                }
            }));
            setNewVariableName('');
            setNewVariableValue(0);
        }
    };

    const removeVariable = (name: string) => {
        setFormData(prev => {
            const newVariables = { ...prev.variables! };
            delete newVariables[name];
            return {
                ...prev,
                variables: newVariables
            };
        });
    };

    const handleSave = async () => {
        try {
            setLoading(true);
            setError(null);
            setValidationErrors([]);

            await onSave(formData);
        } catch (error: unknown) {
            const errorObj = error as { validation_errors?: ValidationError[], message?: string };
            if (errorObj.validation_errors) {
                setValidationErrors(errorObj.validation_errors);
            } else {
                setError(errorObj.message || 'Failed to save formula');
            }
        } finally {
            setLoading(false);
        }
    };

    const availableVariables = [
        'principal', 'vehicle_price', 'down_payment', 'tenor',
        'flat_rate', 'eff_rate', 'admin_fee', 'fiducia_fee',
        'insurance_fee', 'provision_rate', 'insurance_multiplier',
        'month', 'remaining_principal_prev', 'total_loan_amount'
    ];

    const formulaExamples = {
        FLAT: {
            monthly_installment: 'ROUNDUP((total_loan_amount * (1 + flat_rate * tenor / 12)) / tenor, -3)',
            total_payment: 'ROUNDUP(total_loan_amount * (1 + flat_rate * tenor / 12), -3)',
            monthly_principal: 'ROUNDUP(total_loan_amount / tenor, -3)',
            monthly_interest: 'ROUNDUP((total_loan_amount * flat_rate * tenor / 12) / tenor, -3)'
        },
        EFFECTIVE: {
            monthly_installment: 'ROUNDUP(PMT(eff_rate / 12, tenor, total_loan_amount), -3)',
            total_payment: 'ROUNDUP(PMT(eff_rate / 12, tenor, total_loan_amount) * tenor, -3)',
            monthly_principal: 'ROUNDUP(PMT(eff_rate / 12, tenor, total_loan_amount) - (remaining_principal_prev * eff_rate / 12), -3)',
            monthly_interest: 'ROUNDUP(remaining_principal_prev * eff_rate / 12, -3)'
        },
        BALLOON: {
            monthly_installment: 'ROUNDUP(PMT(eff_rate / 12, tenor, total_loan_amount * (1 - 0.3)), -3)',
            total_payment: 'ROUNDUP(PMT(eff_rate / 12, tenor, total_loan_amount * (1 - 0.3)) * tenor + (total_loan_amount * 0.3), -3)',
            monthly_principal: 'ROUNDUP(PMT(eff_rate / 12, tenor, total_loan_amount * (1 - 0.3)) - (remaining_principal_prev * eff_rate / 12), -3)',
            monthly_interest: 'ROUNDUP(remaining_principal_prev * eff_rate / 12, -3)'
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
            <DialogTitle>
                {editMode ? intl.formatMessage({ id: 'customFormula.edit' }) : intl.formatMessage({ id: 'customFormula.create' })}
            </DialogTitle>

            <DialogContent dividers>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                {validationErrors.length > 0 && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                        <Typography variant="subtitle2">Validation Errors:</Typography>
                        <ul>
                            {validationErrors.map((err, index) => (
                                <li key={index}>{err.field}: {err.message}</li>
                            ))}
                        </ul>
                    </Alert>
                )}

                <Grid container spacing={3}>
                    {/* Basic Information */}
                    <Grid size={{ xs: 12, md: 6 }}>
                        <TextField
                            fullWidth
                            label={intl.formatMessage({ id: 'customFormula.name' })}
                            value={formData.name}
                            onChange={(e) => handleInputChange('name', e.target.value)}
                            required
                            margin="normal"
                        />
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <FormControl fullWidth margin="normal">
                            <InputLabel>{intl.formatMessage({ id: 'customFormula.installmentType' })}</InputLabel>
                            <Select
                                value={formData.installment_type}
                                onChange={(e) => handleInputChange('installment_type', e.target.value)}
                                label={intl.formatMessage({ id: 'customFormula.installmentType' })}
                            >
                                <MenuItem value="FLAT">Flat Rate</MenuItem>
                                <MenuItem value="EFFECTIVE">Effective Rate</MenuItem>
                                <MenuItem value="BALLOON">Balloon</MenuItem>
                                <MenuItem value="SEASONAL">Seasonal</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <FormControl fullWidth margin="normal">
                            <InputLabel>Loan Parameter</InputLabel>
                            <Select
                                value={formData.loan_parameter_id}
                                onChange={(e) => handleInputChange('loan_parameter_id', e.target.value)}
                                label="Loan Parameter"
                            >
                                {(loanParameters && Array.isArray(loanParameters)) ? loanParameters.map((param) => (
                                    <MenuItem key={param.id} value={param.id}>
                                        {param.product_type}{param.agent_id ? ' (Agent)' : ''}
                                    </MenuItem>
                                )) : (
                                    <MenuItem value="">No loan parameters available</MenuItem>
                                )}
                            </Select>
                        </FormControl>
                    </Grid>

                    <Grid size={{ xs: 12, md: 6 }}>
                        <FormControlLabel
                            control={
                                <Switch
                                    checked={formData.is_active}
                                    onChange={(e) => handleInputChange('is_active', e.target.checked)}
                                />
                            }
                            label={intl.formatMessage({ id: 'customFormula.isActive' })}
                            sx={{ mt: 2 }}
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label={intl.formatMessage({ id: 'customFormula.description' })}
                            value={formData.description}
                            onChange={(e) => handleInputChange('description', e.target.value)}
                            margin="normal"
                        />
                    </Grid>
                </Grid>

                {/* Available Functions Section */}
                <Accordion sx={{ mt: 3 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="h6">
                            Available Built-in Functions
                            <Tooltip title="Built-in functions use UPPERCASE for distinction from variables">
                                <IconButton size="small" sx={{ ml: 1 }}>
                                    <HelpIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container spacing={2}>
                            {availableFunctions.map((category) => (
                                <Grid size={{ xs: 12, md: 6 }} key={category.category}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>
                                        {category.category}
                                    </Typography>
                                    <Box display="flex" flexWrap="wrap" gap={0.5} mb={2}>
                                        {category.functions.map((func) => (
                                            <Tooltip 
                                                key={func} 
                                                title={functionDocs[func] ? 
                                                    `${functionDocs[func].syntax}\n${functionDocs[func].description}\nExample: ${functionDocs[func].example}` : 
                                                    func
                                                }
                                                arrow
                                            >
                                                <Chip 
                                                    label={func} 
                                                    size="small" 
                                                    variant="outlined" 
                                                    color={category.category.includes('UPPERCASE') ? 'primary' : 'default'}
                                                />
                                            </Tooltip>
                                        ))}
                                    </Box>
                                </Grid>
                            ))}
                            
                            <Grid size={{ xs: 12 }}>
                                <Divider sx={{ my: 2 }} />
                                <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1 }}>
                                    Nested Function Examples:
                                </Typography>
                                <Box display="flex" flexDirection="column" gap={1}>
                                    <Chip 
                                        label="ROUNDUP(PMT(eff_rate/12, tenor, principal), -3)" 
                                        size="small" 
                                        variant="outlined" 
                                        color="success"
                                    />
                                    <Chip 
                                        label="CEILING(PMT(rate, nper, pv), 1000)" 
                                        size="small" 
                                        variant="outlined" 
                                        color="success"
                                    />
                                    <Chip 
                                        label="FLOOR(ROUNDUP(value, -2), 5000)" 
                                        size="small" 
                                        variant="outlined" 
                                        color="success"
                                    />
                                </Box>
                            </Grid>
                        </Grid>
                    </AccordionDetails>
                </Accordion>

                {/* Formulas Section */}
                <Accordion defaultExpanded sx={{ mt: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="h6">Formulas</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12 }}>
                                <Box display="flex" alignItems="center" gap={1} mb={2}>
                                    <Typography variant="subtitle2">Available Variables:</Typography>
                                    <Box display="flex" flexWrap="wrap" gap={0.5}>
                                        {availableVariables.map((variable) => (
                                            <Chip key={variable} label={variable} size="small" variant="outlined" />
                                        ))}
                                    </Box>
                                </Box>
                            </Grid>

                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label={intl.formatMessage({ id: 'customFormula.monthlyInstallmentFormula' })}
                                    value={formData.formulas?.monthly_installment || ''}
                                    onChange={(e) => handleFormulaChange('monthly_installment', e.target.value)}
                                    required
                                    helperText={`Example: ${formulaExamples[formData.installment_type as keyof typeof formulaExamples]?.monthly_installment || ''}`}
                                    margin="normal"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label={intl.formatMessage({ id: 'customFormula.totalPaymentFormula' })}
                                    value={formData.formulas?.total_payment || ''}
                                    onChange={(e) => handleFormulaChange('total_payment', e.target.value)}
                                    required
                                    helperText={`Example: ${formulaExamples[formData.installment_type as keyof typeof formulaExamples]?.total_payment || ''}`}
                                    margin="normal"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label={intl.formatMessage({ id: 'customFormula.monthlyPrincipalFormula' })}
                                    value={formData.formulas?.monthly_principal || ''}
                                    onChange={(e) => handleFormulaChange('monthly_principal', e.target.value)}
                                    helperText="Optional: For monthly breakdown calculation"
                                    margin="normal"
                                />
                            </Grid>

                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={3}
                                    label={intl.formatMessage({ id: 'customFormula.monthlyInterestFormula' })}
                                    value={formData.formulas?.monthly_interest || ''}
                                    onChange={(e) => handleFormulaChange('monthly_interest', e.target.value)}
                                    helperText="Optional: For monthly breakdown calculation"
                                    margin="normal"
                                />
                            </Grid>

                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    multiline
                                    rows={2}
                                    label={intl.formatMessage({ id: 'customFormula.remainingPrincipalFormula' })}
                                    value={formData.formulas?.remaining_principal || ''}
                                    onChange={(e) => handleFormulaChange('remaining_principal', e.target.value)}
                                    helperText="Optional: Custom remaining principal calculation"
                                    margin="normal"
                                />
                            </Grid>
                        </Grid>
                    </AccordionDetails>
                </Accordion>

                {/* Custom Variables Section */}
                <Accordion sx={{ mt: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="h6">Custom Variables</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <TextField
                                    fullWidth
                                    label="Variable Name"
                                    value={newVariableName}
                                    onChange={(e) => setNewVariableName(e.target.value)}
                                    placeholder="e.g., processing_fee"
                                />
                            </Grid>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label="Default Value"
                                    value={newVariableValue}
                                    onChange={(e) => setNewVariableValue(Number(e.target.value))}
                                />
                            </Grid>
                            <Grid size={{ xs: 12, md: 4 }}>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    startIcon={<AddIcon />}
                                    onClick={addVariable}
                                    disabled={!newVariableName.trim()}
                                    sx={{ height: '56px' }}
                                >
                                    Add Variable
                                </Button>
                            </Grid>

                            {Object.entries(formData.variables || {}).map(([name, value]) => (
                                <Grid size={{ xs: 12, md: 6 }} key={name}>
                                    <Box display="flex" alignItems="center" gap={1}>
                                        <TextField
                                            fullWidth
                                            label={name}
                                            type="number"
                                            value={value}
                                            onChange={(e) => {
                                                const newVariables = { ...formData.variables! };
                                                newVariables[name] = Number(e.target.value);
                                                handleInputChange('variables', newVariables);
                                            }}
                                        />
                                        <IconButton onClick={() => removeVariable(name)} color="error">
                                            <DeleteIcon />
                                        </IconButton>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </AccordionDetails>
                </Accordion>

                {/* Validation Rules Section */}
                <Accordion sx={{ mt: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="h6">Validation Rules</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label={intl.formatMessage({ id: 'customFormula.minValue' })}
                                    value={formData.validation_rules?.min_value || 0}
                                    onChange={(e) => handleValidationRuleChange('min_value', Number(e.target.value))}
                                    margin="normal"
                                />
                            </Grid>
                            <Grid size={{ xs: 12, md: 6 }}>
                                <TextField
                                    fullWidth
                                    type="number"
                                    label={intl.formatMessage({ id: 'customFormula.maxValue' })}
                                    value={formData.validation_rules?.max_value || 10000000000}
                                    onChange={(e) => handleValidationRuleChange('max_value', Number(e.target.value))}
                                    margin="normal"
                                />
                            </Grid>
                        </Grid>
                    </AccordionDetails>
                </Accordion>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} disabled={loading}>
                    Cancel
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={loading || !formData.name || !formData.formulas?.monthly_installment || !formData.formulas?.total_payment}
                >
                    {loading ? 'Saving...' : 'Save'}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
