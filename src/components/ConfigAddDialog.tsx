"use client";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Switch,
    FormControlLabel,
    Box,
    Typography,
    Chip,
    IconButton,
    Alert,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Grid,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Tooltip,
} from "@mui/material";
import {
    ExpandMore as ExpandMoreIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    Help as HelpIcon,
} from "@mui/icons-material";
import { useState, useEffect } from "react";
import { useIntl } from "react-intl";

export interface SimulationConfig {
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

interface ConfigAddDialogProps {
    open: boolean;
    onClose: () => void;
    onSave: (newConfig: Omit<SimulationConfig, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
}

export default function ConfigAddDialog({ open, onClose, onSave }: ConfigAddDialogProps) {
    const intl = useIntl();
    const [newConfig, setNewConfig] = useState<Omit<SimulationConfig, 'id' | 'created_at' | 'updated_at'>>({
        config_key: '',
        config_value: '',
        config_type: 'string',
        description: '',
        is_active: true,
    });
    const [arrayItems, setArrayItems] = useState<string[]>([]);
    const [objectEntries, setObjectEntries] = useState<Array<{ key: string; value: string; type: string }>>([]);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            // Reset form when dialog opens
            setNewConfig({
                config_key: '',
                config_value: '',
                config_type: 'string',
                description: '',
                is_active: true,
            });
            setArrayItems([]);
            setObjectEntries([]);
            setError('');
        }
    }, [open]);

    const handleSave = async () => {
        setLoading(true);
        setError('');

        try {
            // Validate required fields
            if (!newConfig.config_key.trim()) {
                throw new Error(intl.formatMessage({ id: 'config.key.required', defaultMessage: 'Configuration key is required' }));
            }

            let processedValue: string | number | boolean | Array<unknown> | Record<string, unknown>;

            switch (newConfig.config_type) {
                case 'string':
                    processedValue = String(newConfig.config_value || '');
                    break;

                case 'number':
                    const numValue = Number(newConfig.config_value);
                    if (isNaN(numValue)) {
                        throw new Error(intl.formatMessage({ id: 'config.value.invalidNumber', defaultMessage: 'Invalid number format' }));
                    }
                    processedValue = numValue;
                    break;

                case 'boolean':
                    processedValue = Boolean(newConfig.config_value);
                    break;

                case 'array':
                    // Process array items based on their apparent type
                    processedValue = arrayItems.map(item => {
                        const trimmed = item.trim();
                        if (trimmed === 'true' || trimmed === 'false') {
                            return trimmed === 'true';
                        }
                        if (!isNaN(Number(trimmed)) && trimmed !== '') {
                            return Number(trimmed);
                        }
                        return trimmed;
                    });
                    break;

                case 'object':
                    processedValue = {};
                    for (const entry of objectEntries) {
                        if (entry.key.trim()) {
                            let value: unknown = entry.value;

                            // Auto-detect type based on value content
                            const trimmed = entry.value.trim();
                            if (trimmed === 'true' || trimmed === 'false') {
                                value = trimmed === 'true';
                            } else if (!isNaN(Number(trimmed)) && trimmed !== '') {
                                value = Number(trimmed);
                            } else {
                                value = entry.value;
                            }

                            processedValue[entry.key] = value;
                        }
                    }
                    break;

                default:
                    processedValue = newConfig.config_value as string;
            }

            await onSave({
                config_key: newConfig.config_key,
                config_value: processedValue,
                config_type: newConfig.config_type,
                description: newConfig.description || '',
                is_active: newConfig.is_active,
            });

            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Unknown error occurred');
        } finally {
            setLoading(false);
        }
    };

    const addArrayItem = () => {
        setArrayItems([...arrayItems, '']);
    };

    const removeArrayItem = (index: number) => {
        setArrayItems(arrayItems.filter((_, i) => i !== index));
    };

    const updateArrayItem = (index: number, value: string) => {
        const newItems = [...arrayItems];
        newItems[index] = value;
        setArrayItems(newItems);
    };

    const addObjectEntry = () => {
        setObjectEntries([...objectEntries, { key: '', value: '', type: 'string' }]);
    };

    const removeObjectEntry = (index: number) => {
        setObjectEntries(objectEntries.filter((_, i) => i !== index));
    };

    const updateObjectEntry = (index: number, field: 'key' | 'value' | 'type', value: string) => {
        const newEntries = [...objectEntries];
        newEntries[index][field] = value;
        setObjectEntries(newEntries);
    };

    const renderValueEditor = () => {
        switch (newConfig.config_type) {
            case 'string':
                return (
                    <TextField
                        fullWidth
                        label="Value"
                        value={newConfig.config_value || ''}
                        onChange={(e) => setNewConfig({ ...newConfig, config_value: e.target.value })}
                        multiline
                        rows={3}
                        placeholder="Enter string value"
                    />
                );

            case 'number':
                return (
                    <TextField
                        fullWidth
                        label="Value"
                        type="number"
                        value={newConfig.config_value || ''}
                        onChange={(e) => setNewConfig({ ...newConfig, config_value: e.target.value })}
                        placeholder="Enter number value"
                        inputProps={{ step: 'any' }}
                    />
                );

            case 'boolean':
                return (
                    <FormControlLabel
                        control={
                            <Switch
                                checked={Boolean(newConfig.config_value)}
                                onChange={(e) => setNewConfig({ ...newConfig, config_value: e.target.checked })}
                            />
                        }
                        label={`Value: ${Boolean(newConfig.config_value) ? 'True' : 'False'}`}
                    />
                );

            case 'array':
                return (
                    <Box>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="subtitle1">Array Items</Typography>
                            <Button
                                startIcon={<AddIcon />}
                                onClick={addArrayItem}
                                size="small"
                                variant="outlined"
                            >
                                Add Item
                            </Button>
                        </Box>

                        {arrayItems.map((item, index) => (
                            <Box key={index} display="flex" gap={1} mb={1}>
                                <TextField
                                    fullWidth
                                    label={`Item ${index + 1}`}
                                    value={item}
                                    onChange={(e) => updateArrayItem(index, e.target.value)}
                                    placeholder="Enter item value"
                                    size="small"
                                />
                                <IconButton
                                    onClick={() => removeArrayItem(index)}
                                    color="error"
                                    size="small"
                                >
                                    <DeleteIcon />
                                </IconButton>
                            </Box>
                        ))}

                        {arrayItems.length === 0 && (
                            <Alert severity="info">
                                No items in array. Click &quot;Add Item&quot; to add values.
                            </Alert>
                        )}
                    </Box>
                );

            case 'object':
                return (
                    <Box>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                            <Typography variant="subtitle1">Object Properties</Typography>
                            <Button
                                startIcon={<AddIcon />}
                                onClick={addObjectEntry}
                                size="small"
                                variant="outlined"
                            >
                                Add Property
                            </Button>
                        </Box>

                        {objectEntries.map((entry, index) => (
                            <Box key={index} mb={2}>
                                <Grid container spacing={1} alignItems="center">
                                    <Grid size={{ xs: 12, sm: 4 }}>
                                        <TextField
                                            fullWidth
                                            label="Key"
                                            value={entry.key}
                                            onChange={(e) => updateObjectEntry(index, 'key', e.target.value)}
                                            placeholder="Property name"
                                            size="small"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 6 }}>
                                        <TextField
                                            fullWidth
                                            label="Value"
                                            value={entry.value}
                                            onChange={(e) => updateObjectEntry(index, 'value', e.target.value)}
                                            placeholder="Property value"
                                            size="small"
                                        />
                                    </Grid>
                                    <Grid size={{ xs: 12, sm: 2 }}>
                                        <IconButton
                                            onClick={() => removeObjectEntry(index)}
                                            color="error"
                                            size="small"
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </Grid>
                                </Grid>
                            </Box>
                        ))}

                        {objectEntries.length === 0 && (
                            <Alert severity="info">
                                No properties in object. Click &quot;Add Property&quot; to add key-value pairs.
                            </Alert>
                        )}
                    </Box>
                );

            default:
                return null;
        }
    };

    const getTypeHelpText = () => {
        switch (newConfig.config_type) {
            case 'string':
                return 'Enter any text value. This will be stored as a string.';
            case 'number':
                return 'Enter a numeric value. Decimals are supported.';
            case 'boolean':
                return 'Toggle switch to set true or false value.';
            case 'array':
                return 'Add multiple items to create an array. Items will be automatically typed based on their content.';
            case 'object':
                return 'Add key-value pairs to create an object. Values will be automatically typed.';
            default:
                return '';
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Box display="flex" alignItems="center" gap={1}>
                    {intl.formatMessage({ id: "dashboard.config.dialog.add.title", defaultMessage: "Add New Configuration" })}
                    <Chip
                        label={newConfig.config_type}
                        color={
                            newConfig.config_type === 'string' ? 'default' :
                                newConfig.config_type === 'number' ? 'primary' :
                                    newConfig.config_type === 'boolean' ? 'secondary' :
                                        newConfig.config_type === 'array' ? 'success' :
                                            'warning'
                        }
                        size="small"
                    />
                </Box>
            </DialogTitle>

            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Accordion defaultExpanded sx={{ mb: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Typography variant="subtitle1">Configuration Details</Typography>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <TextField
                                    fullWidth
                                    label="Configuration Key"
                                    value={newConfig.config_key}
                                    onChange={(e) => setNewConfig({ ...newConfig, config_key: e.target.value })}
                                    placeholder="e.g., newFeatureEnabled"
                                    required
                                />
                            </Grid>
                            <Grid size={{ xs: 12, sm: 6 }}>
                                <FormControl fullWidth>
                                    <InputLabel>Data Type</InputLabel>
                                    <Select
                                        value={newConfig.config_type}
                                        onChange={(e) => setNewConfig({ ...newConfig, config_type: e.target.value as 'string' | 'number' | 'boolean' | 'array' | 'object' })}
                                        label="Data Type"
                                    >
                                        <MenuItem value="string">String</MenuItem>
                                        <MenuItem value="number">Number</MenuItem>
                                        <MenuItem value="boolean">Boolean</MenuItem>
                                        <MenuItem value="array">Array</MenuItem>
                                        <MenuItem value="object">Object</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <TextField
                                    fullWidth
                                    label="Description"
                                    value={newConfig.description}
                                    onChange={(e) => setNewConfig({ ...newConfig, description: e.target.value })}
                                    multiline
                                    rows={2}
                                    placeholder="Describe what this configuration controls"
                                />
                            </Grid>
                            <Grid size={{ xs: 12 }}>
                                <FormControlLabel
                                    control={
                                        <Switch
                                            checked={newConfig.is_active}
                                            onChange={(e) => setNewConfig({ ...newConfig, is_active: e.target.checked })}
                                        />
                                    }
                                    label="Active Configuration"
                                />
                            </Grid>
                        </Grid>
                    </AccordionDetails>
                </Accordion>

                <Accordion defaultExpanded>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="subtitle1">Value Editor</Typography>
                            <Tooltip title={getTypeHelpText()} arrow>
                                <IconButton size="small">
                                    <HelpIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                        <Alert severity="info" sx={{ mb: 2 }}>
                            <Typography variant="body2">
                                {getTypeHelpText()}
                            </Typography>
                        </Alert>

                        {renderValueEditor()}
                    </AccordionDetails>
                </Accordion>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} disabled={loading}>
                    {intl.formatMessage({ id: "dashboard.config.dialog.actions.cancel", defaultMessage: "Cancel" })}
                </Button>
                <Button
                    onClick={handleSave}
                    variant="contained"
                    disabled={loading || !newConfig.config_key.trim()}
                >
                    {loading ? intl.formatMessage({ id: "dashboard.config.dialog.actions.creating", defaultMessage: "Creating..." }) : intl.formatMessage({ id: "dashboard.config.dialog.actions.create", defaultMessage: "Create Configuration" })}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
