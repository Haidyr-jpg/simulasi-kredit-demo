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

interface SimulationConfig {
    id: number;
    config_key: string;
    config_value: string | number | boolean | Array<unknown> | Record<string, unknown>;
    config_type: 'string' | 'number' | 'boolean' | 'array' | 'object';
    description: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface ConfigEditDialogProps {
    open: boolean;
    config: SimulationConfig | null;
    onClose: () => void;
    onSave: (updatedConfig: Partial<SimulationConfig>) => Promise<void>;
}

export default function ConfigEditDialog({ open, config, onClose, onSave }: ConfigEditDialogProps) {
    const intl = useIntl();
    const [editedConfig, setEditedConfig] = useState<Partial<SimulationConfig>>({});
    const [arrayItems, setArrayItems] = useState<string[]>([]);
    const [objectEntries, setObjectEntries] = useState<Array<{ key: string; value: string; type: string }>>([]);
    const [error, setError] = useState<string>('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (config) {
            setEditedConfig({
                config_value: config.config_value,
                description: config.description,
                is_active: config.is_active,
            });

            // Initialize type-specific states
            if (config.config_type === 'array' && Array.isArray(config.config_value)) {
                setArrayItems(config.config_value.map(item => String(item)));
            }

            if (config.config_type === 'object' && typeof config.config_value === 'object' && config.config_value !== null) {
                const entries = Object.entries(config.config_value).map(([key, value]) => ({
                    key,
                    value: String(value),
                    type: typeof value
                }));
                setObjectEntries(entries);
            }
        }
    }, [config]);

    const handleSave = async () => {
        if (!config) return;

        setLoading(true);
        setError('');

        try {
            let processedValue: string | number | boolean | Array<unknown> | Record<string, unknown>;

            switch (config.config_type) {
                case 'string':
                    processedValue = String(editedConfig.config_value || '');
                    break;

                case 'number':
                    const numValue = Number(editedConfig.config_value);
                    if (isNaN(numValue)) {
                        throw new Error('Invalid number format');
                    }
                    processedValue = numValue;
                    break;

                case 'boolean':
                    processedValue = Boolean(editedConfig.config_value);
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

                            // Convert based on detected type
                            switch (entry.type) {
                                case 'number':
                                    const num = Number(entry.value);
                                    if (!isNaN(num)) value = num;
                                    break;
                                case 'boolean':
                                    value = entry.value === 'true';
                                    break;
                                default:
                                    value = entry.value;
                            }

                            processedValue[entry.key] = value;
                        }
                    }
                    break;

                default:
                    processedValue = editedConfig.config_value as string;
            }

            await onSave({
                config_value: processedValue,
                description: editedConfig.description,
                is_active: editedConfig.is_active,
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
        if (!config) return null;

        switch (config.config_type) {
            case 'string':
                return (
                    <TextField
                        fullWidth
                        label="Value"
                        value={editedConfig.config_value || ''}
                        onChange={(e) => setEditedConfig({ ...editedConfig, config_value: e.target.value })}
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
                        value={editedConfig.config_value || ''}
                        onChange={(e) => setEditedConfig({ ...editedConfig, config_value: e.target.value })}
                        placeholder="Enter number value"
                        inputProps={{ step: 'any' }}
                    />
                );

            case 'boolean':
                return (
                    <FormControlLabel
                        control={
                            <Switch
                                checked={Boolean(editedConfig.config_value)}
                                onChange={(e) => setEditedConfig({ ...editedConfig, config_value: e.target.checked })}
                            />
                        }
                        label={`Value: ${Boolean(editedConfig.config_value) ? 'True' : 'False'}`}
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
        switch (config?.config_type) {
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

    if (!config) return null;

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle>
                <Box display="flex" alignItems="center" gap={1}>
                    {intl.formatMessage({ id: "dashboard.config.dialog.edit.title", defaultMessage: "Edit Configuration" })}: {config.config_key}
                    <Chip
                        label={config.config_type}
                        color={
                            config.config_type === 'string' ? 'default' :
                                config.config_type === 'number' ? 'primary' :
                                    config.config_type === 'boolean' ? 'secondary' :
                                        config.config_type === 'array' ? 'success' :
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
                        <Box mb={2}>
                            <TextField
                                fullWidth
                                label="Description"
                                value={editedConfig.description || ''}
                                onChange={(e) => setEditedConfig({ ...editedConfig, description: e.target.value })}
                                multiline
                                rows={2}
                                placeholder="Describe what this configuration controls"
                            />
                        </Box>

                        <FormControlLabel
                            control={
                                <Switch
                                    checked={Boolean(editedConfig.is_active)}
                                    onChange={(e) => setEditedConfig({ ...editedConfig, is_active: e.target.checked })}
                                />
                            }
                            label="Active Configuration"
                        />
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
                    disabled={loading}
                >
                    {loading ? intl.formatMessage({ id: "dashboard.config.dialog.actions.saving", defaultMessage: "Saving..." }) : intl.formatMessage({ id: "dashboard.config.dialog.actions.save", defaultMessage: "Save Changes" })}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
