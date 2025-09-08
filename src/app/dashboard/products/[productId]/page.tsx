'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Box,
    Typography,
    Button,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    TextField as MuiTextField,
    Card,
    CardContent,
    IconButton,
    Chip,
    Alert,
    Table,
    TableBody,
    TableCell,

    TableHead,
    TableRow,
    FormControl,
    InputLabel,
    Select as MuiSelect,
    MenuItem,
    styled
} from '@mui/material';
import {
    ExpandMore as ExpandMoreIcon,
    Add as AddIcon,
    Delete as DeleteIcon,
    DragIndicator as DragIcon,
    Save as SaveIcon,
    Calculate as CalculateIcon,
    Refresh as ResetIcon,
    ArrowBack as BackIcon
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useParams } from 'next/navigation';
import { useSnackbar } from '@/components/SnackbarProvider';
import { productService } from '@/utils/product-service';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragEndEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const TextField = styled(MuiTextField)(() => {
    return {
        background: "white"
    }
});
const Select = styled(MuiSelect)(() => {
    return {
        background: "white"
    }
});
interface Parameter {
    id: string;
    name: string;
    label: string;
    type: 'input' | 'variable' | 'formula' | 'datasource';
    format: 'currency' | 'percentage' | 'integer' | 'decimal';
    value: string | number;
    formula?: string;
    description?: string;
    order: number;
    required?: boolean;
    // Data source specific properties
    dataSource?: {
        type: 'api' | 'database' | 'file' | 'calculation';
        url?: string;
        method?: 'GET' | 'POST' | 'PUT';
        headers?: { [key: string]: string };
        body?: string;
        query?: string;
        mapping?: { [key: string]: string };
        calculation?: string;
        refreshInterval?: number; // in seconds
        cacheDuration?: number; // in seconds
    };
}

interface Product {
    id: string;
    name: string;
    description?: string;
    parameters: Parameter[];
    is_active: boolean;
    created_by?: string;
    created_at: string;
    updated_at: string;
}

interface CalculationResult {
    [key: string]: number;
}

/**
 * Sortable Parameter Component
 * 
 * This component provides drag and drop functionality for reordering parameters.
 * Users can drag the handle icon to reorder parameters within their respective sections.
 * 
 * Features:
 * - Visual feedback during dragging (rotation, shadow, opacity)
 * - Hover effects on drag handle
 * - Proper cursor states (grab/grabbing)
 * - Maintains all parameter editing functionality
 */
interface SortableParameterProps {
    param: Parameter;
    type: string;
    getSectionColor: (type: string) => string;
    handleParameterChange: (paramId: string, field: string, value: string | number) => void;
    handleDataSourceChange: (paramId: string, dataSource: Parameter['dataSource']) => void;
    removeParameter: (paramId: string) => void;
    fetchDataSourceValue?: (param: Parameter) => Promise<void>;
    validateDataSource?: (param: Parameter) => string[];
    dataSourceLoading?: { [key: string]: boolean };
    dataSourceErrors?: { [key: string]: string };
    setDataSourceErrors?: React.Dispatch<React.SetStateAction<{ [key: string]: string }>>;
    showSnackbar?: (message: string, severity: 'success' | 'error' | 'warning' | 'info') => void;
    isNewlyAdded?: boolean;
    availableParameters?: Parameter[];
}

function SortableParameter({
    param,
    handleParameterChange,
    handleDataSourceChange,
    removeParameter,
    fetchDataSourceValue,
    validateDataSource,
    dataSourceLoading,
    dataSourceErrors,
    setDataSourceErrors,
    isNewlyAdded = false,
    availableParameters = [],
}: SortableParameterProps) {
    const nameInputRef = React.useRef<HTMLInputElement>(null);
    const [isExpanded, setIsExpanded] = React.useState(true);
    
    // Focus on the name input when this is a newly added parameter
    React.useEffect(() => {
        if (isNewlyAdded && nameInputRef.current) {
            nameInputRef.current.focus();
            nameInputRef.current.select();
        }
    }, [isNewlyAdded]);
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: param.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <Box ref={setNodeRef} style={style} sx={{ mb: 1.5 }}>
            <Card
                variant="outlined"
                sx={{
                    borderRadius: 0.75,
                    border: '1px solid',
                    borderColor: isDragging ? '#3b82f6' : isNewlyAdded ? '#10b981' : '#e2e8f0',
                    '&:hover': {
                        borderColor: '#3b82f6',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                        transform: 'translateY(-1px)'
                    },
                    transition: 'all 0.2s ease-in-out',
                    cursor: isDragging ? 'grabbing' : 'default',
                    transform: isDragging ? 'rotate(1deg)' : 'none',
                    boxShadow: isDragging ? '0 8px 24px rgba(0,0,0,0.15)' : isNewlyAdded ? '0 0 0 3px rgba(16, 185, 129, 0.1)' : 'none',
                    zIndex: isDragging ? 1000 : 'auto',
                    animation: isNewlyAdded ? 'pulse 2s ease-in-out' : 'none',
                    '@keyframes pulse': {
                        '0%': { boxShadow: '0 0 0 0 rgba(16, 185, 129, 0.4)' },
                        '70%': { boxShadow: '0 0 0 10px rgba(16, 185, 129, 0)' },
                        '100%': { boxShadow: '0 0 0 0 rgba(16, 185, 129, 0)' }
                    }
                }}
            >
                <CardContent sx={{ p: 0 }}>
                    {/* Header with drag handle and type indicator */}
                    <Box sx={{
                        p: 2,
                        borderBottom: '1px solid #f1f5f9',
                        backgroundColor: '#fafbfc',
                        borderTopLeftRadius: 0.75,
                        borderTopRightRadius: 0.75,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <Box display="flex" alignItems="center" gap={1.5}>
                            {/* Drag Handle */}
                            <Box
                                {...attributes}
                                {...listeners}
                                sx={{
                                    cursor: 'grab',
                                    p: 0.5,
                                    borderRadius: 0.5,
                                    '&:hover': { backgroundColor: '#e2e8f0' },
                                    '&:active': { cursor: 'grabbing' }
                                }}
                            >
                                <DragIcon sx={{ color: '#64748b', fontSize: 18 }} />
                            </Box>
                            
                            {/* Parameter Type Badge */}
                            <Chip
                                label={param.type.toUpperCase()}
                                size="small"
                                sx={{
                                    height: '20px',
                                    fontSize: '0.7rem',
                                    fontWeight: 600,
                                    backgroundColor: param.type === 'input' ? '#dbeafe' :
                                        param.type === 'variable' ? '#fef3c7' :
                                        param.type === 'formula' ? '#dcfce7' : '#f3e8ff',
                                    color: param.type === 'input' ? '#1e40af' :
                                        param.type === 'variable' ? '#92400e' :
                                        param.type === 'formula' ? '#166534' : '#7c3aed'
                                }}
                            />
                            
                            {/* New Parameter Indicator */}
                            {isNewlyAdded && (
                                <Chip
                                    label="NEW"
                                    size="small"
                                    sx={{
                                        height: '18px',
                                        fontSize: '0.65rem',
                                        fontWeight: 700,
                                        backgroundColor: '#10b981',
                                        color: 'white',
                                        animation: 'pulse 2s ease-in-out'
                                    }}
                                />
                            )}
                        </Box>
                        
                        {/* Action Buttons */}
                        <Box display="flex" alignItems="center" gap={1}>
                            {/* Expand/Collapse Button */}
                            <IconButton
                                onClick={() => setIsExpanded(!isExpanded)}
                                size="small"
                                sx={{
                                    color: '#64748b',
                                    '&:hover': { backgroundColor: '#f1f5f9' }
                                }}
                            >
                                <ExpandMoreIcon 
                                    sx={{ 
                                        fontSize: 18,
                                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                                        transition: 'transform 0.2s ease-in-out'
                                    }} 
                                />
                            </IconButton>
                            
                            {param.type === 'datasource' && fetchDataSourceValue && (
                                <IconButton
                                    onClick={() => fetchDataSourceValue(param)}
                                    size="small"
                                    disabled={dataSourceLoading?.[param.id]}
                                    sx={{
                                        backgroundColor: '#dbeafe',
                                        color: '#1e40af',
                                        '&:hover': { backgroundColor: '#bfdbfe' },
                                        '&:disabled': {
                                            backgroundColor: '#f1f5f9',
                                            color: '#94a3b8'
                                        }
                                    }}
                                >
                                    <CalculateIcon sx={{ fontSize: 18 }} />
                                </IconButton>
                            )}
                            
                            {/* Delete Button */}
                            <IconButton
                                onClick={() => removeParameter(param.id)}
                                size="small"
                                sx={{
                                    color: '#ef4444',
                                    '&:hover': { backgroundColor: '#fef2f2' }
                                }}
                            >
                                <DeleteIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                        </Box>
                    </Box>

                    {/* Collapsed State Info */}
                    {!isExpanded && (
                        <Box sx={{ p: 2, backgroundColor: '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                            <Box display="flex" flexDirection="column" gap={1}>
                                {/* Parameter Name and Type */}
                                <Box display="flex" alignItems="center" gap={2}>
                                    <Typography variant="body2" sx={{ 
                                        fontWeight: 600, 
                                        color: '#1e293b',
                                        fontSize: '0.875rem',
                                        fontFamily: 'monospace'
                                    }}>
                                        {param.name}
                                    </Typography>
                                    <Chip
                                        label={param.type.toUpperCase()}
                                        size="small"
                                        sx={{
                                            height: '18px',
                                            fontSize: '0.65rem',
                                            fontWeight: 600,
                                            backgroundColor: param.type === 'input' ? '#dbeafe' :
                                                param.type === 'variable' ? '#fef3c7' :
                                                param.type === 'formula' ? '#dcfce7' : '#f3e8ff',
                                            color: param.type === 'input' ? '#1e40af' :
                                                param.type === 'variable' ? '#92400e' :
                                                param.type === 'formula' ? '#166534' : '#7c3aed'
                                        }}
                                    />
                                    {param.type === 'formula' && param.formula && (
                                        <Chip
                                            label="Formula"
                                            size="small"
                                            sx={{
                                                height: '18px',
                                                fontSize: '0.65rem',
                                                backgroundColor: '#dcfce7',
                                                color: '#166534'
                                            }}
                                        />
                                    )}
                                </Box>
                                
                                {/* Parameter Details */}
                                <Box display="flex" alignItems="center" gap={3}>
                                    {/* Label */}
                                    <Box display="flex" alignItems="center" gap={0.5}>
                                        <Typography variant="caption" sx={{ 
                                            color: '#64748b',
                                            fontSize: '0.7rem',
                                            fontWeight: 500
                                        }}>
                                            Label:
                                        </Typography>
                                        <Typography variant="caption" sx={{ 
                                            color: '#374151',
                                            fontSize: '0.75rem',
                                            fontWeight: 500
                                        }}>
                                            {param.label || 'Not set'}
                                        </Typography>
                                    </Box>
                                    
                                    {/* Format */}
                                    <Box display="flex" alignItems="center" gap={0.5}>
                                        <Typography variant="caption" sx={{ 
                                            color: '#64748b',
                                            fontSize: '0.7rem',
                                            fontWeight: 500
                                        }}>
                                            Format:
                                        </Typography>
                                        <Typography variant="caption" sx={{ 
                                            color: '#374151',
                                            fontSize: '0.75rem',
                                            fontWeight: 500,
                                            textTransform: 'capitalize'
                                        }}>
                                            {param.format}
                                        </Typography>
                                    </Box>
                                    
                                    {/* Value/Formula/DataSource */}
                                    {param.type === 'input' && (
                                        <Box display="flex" alignItems="center" gap={0.5}>
                                            <Typography variant="caption" sx={{ 
                                                color: '#64748b',
                                                fontSize: '0.7rem',
                                                fontWeight: 500
                                            }}>
                                                Value:
                                            </Typography>
                                            <Typography variant="caption" sx={{ 
                                                color: '#059669',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                fontFamily: 'monospace',
                                                backgroundColor: '#d1fae5',
                                                px: 0.5,
                                                borderRadius: 0.25
                                            }}>
                                                {param.value}
                                            </Typography>
                                        </Box>
                                    )}
                                    
                                    {param.type === 'variable' && (
                                        <Box display="flex" alignItems="center" gap={0.5}>
                                            <Typography variant="caption" sx={{ 
                                                color: '#64748b',
                                                fontSize: '0.7rem',
                                                fontWeight: 500
                                            }}>
                                                Value:
                                            </Typography>
                                            <Typography variant="caption" sx={{ 
                                                color: '#059669',
                                                fontSize: '0.75rem',
                                                fontWeight: 600,
                                                fontFamily: 'monospace',
                                                backgroundColor: '#d1fae5',
                                                px: 0.5,
                                                borderRadius: 0.25
                                            }}>
                                                {param.value}
                                            </Typography>
                                        </Box>
                                    )}
                                    
                                    {param.type === 'formula' && param.formula && (
                                        <Box display="flex" alignItems="center" gap={0.5}>
                                            <Typography variant="caption" sx={{ 
                                                color: '#64748b',
                                                fontSize: '0.7rem',
                                                fontWeight: 500
                                            }}>
                                                Formula:
                                            </Typography>
                                            <Typography variant="caption" sx={{ 
                                                color: '#7c3aed',
                                                fontSize: '0.7rem',
                                                fontWeight: 500,
                                                fontFamily: 'monospace',
                                                backgroundColor: '#f3e8ff',
                                                px: 0.5,
                                                borderRadius: 0.25,
                                                maxWidth: '200px',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                {param.formula.length > 30 ? param.formula.substring(0, 30) + '...' : param.formula}
                                            </Typography>
                                        </Box>
                                    )}
                                    
                                    {param.type === 'datasource' && param.dataSource && (
                                        <Box display="flex" alignItems="center" gap={0.5}>
                                            <Typography variant="caption" sx={{ 
                                                color: '#64748b',
                                                fontSize: '0.7rem',
                                                fontWeight: 500
                                            }}>
                                                Source:
                                            </Typography>
                                            <Typography variant="caption" sx={{ 
                                                color: '#7c3aed',
                                                fontSize: '0.7rem',
                                                fontWeight: 500,
                                                fontFamily: 'monospace',
                                                backgroundColor: '#f3e8ff',
                                                px: 0.5,
                                                borderRadius: 0.25,
                                                maxWidth: '200px',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                whiteSpace: 'nowrap'
                                            }}>
                                                {param.dataSource.url ? 
                                                    (param.dataSource.url.length > 25 ? param.dataSource.url.substring(0, 25) + '...' : param.dataSource.url) :
                                                    'Not configured'
                                                }
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                                
                                {/* Description (if available) */}
                                {param.description && (
                                    <Box display="flex" alignItems="flex-start" gap={0.5}>
                                        <Typography variant="caption" sx={{ 
                                            color: '#64748b',
                                            fontSize: '0.7rem',
                                            fontWeight: 500,
                                            mt: 0.1
                                        }}>
                                            Desc:
                                        </Typography>
                                        <Typography variant="caption" sx={{ 
                                            color: '#64748b',
                                            fontSize: '0.7rem',
                                            fontStyle: 'italic',
                                            maxWidth: '400px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {param.description}
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    )}

                    {/* Parameter Content */}
                    <Box sx={{ p: 2.5, display: isExpanded ? 'block' : 'none' }}>
                        {/* Basic Fields Row */}
                        <Box display="flex" alignItems="center" gap={2} mb={2.5}>
                            <TextField
                                inputRef={nameInputRef}
                                value={param.name}
                                onChange={(e) => handleParameterChange(param.id, 'name', e.target.value)}
                                placeholder="Parameter name"
                                variant="outlined"
                                size="small"
                                label="Name"
                                sx={{
                                    minWidth: 140,
                                    '& .MuiOutlinedInput-root': {
                                        fontSize: '0.875rem',
                                        fontWeight: 600
                                    }
                                }}
                            />
                            <TextField
                                value={param.label}
                                onChange={(e) => handleParameterChange(param.id, 'label', e.target.value)}
                                placeholder="Display label"
                                variant="outlined"
                                size="small"
                                label="Label"
                                sx={{
                                    flexGrow: 1,
                                    '& .MuiOutlinedInput-root': {
                                        fontSize: '0.875rem'
                                    }
                                }}
                            />
                            <FormControl size="small" sx={{ minWidth: 130 }}>
                                <InputLabel>Format</InputLabel>
                                <Select
                                    value={param.format}
                                    onChange={(e) => handleParameterChange(param.id, 'format', e.target.value as string)}
                                    label="Format"
                                    sx={{ fontSize: '0.875rem' }}
                                >
                                    <MenuItem value="currency">Currency</MenuItem>
                                    <MenuItem value="percentage">Percentage</MenuItem>
                                    <MenuItem value="integer">Integer</MenuItem>
                                    <MenuItem value="decimal">Decimal</MenuItem>
                                    <MenuItem value="text">Text</MenuItem>
                                </Select>
                            </FormControl>
                        </Box>

                        {/* Formula/Value Section */}
                        {(param.type === 'formula' || param.type === 'input' || param.type === 'variable') && (
                            <Box mb={2.5}>
                                <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                                    <Typography variant="subtitle2" sx={{ 
                                        fontWeight: 600, 
                                        color: '#374151', 
                                        fontSize: '0.875rem'
                                    }}>
                                        {param.type === 'formula' ? 'Formula' : 'Value'}
                                    </Typography>
                                    {param.type === 'formula' && availableParameters.length > 0 && (
                                        <Typography variant="caption" sx={{ 
                                            color: '#64748b',
                                            fontSize: '0.75rem',
                                            cursor: 'pointer',
                                            textDecoration: 'underline',
                                            '&:hover': { color: '#3b82f6' }
                                        }}>
                                            Available: {availableParameters.length} parameters
                                        </Typography>
                                    )}
                                </Box>
                                
                                {param.type === 'formula' ? (
                                    <Box>
                                        <TextField
                                            value={param.formula || ''}
                                            onChange={(e) => handleParameterChange(param.id, 'formula', e.target.value)}
                                            placeholder="Enter formula (e.g., PMT(rate, nper, pv))"
                                            multiline
                                            rows={3}
                                            fullWidth
                                            variant="outlined"
                                            size="small"
                                            sx={{
                                                '& .MuiOutlinedInput-root': {
                                                    fontSize: '0.875rem',
                                                    fontFamily: '"SF Mono", Monaco, "Cascadia Code", "Roboto Mono", Consolas, "Courier New", monospace',
                                                    backgroundColor: '#f8fafc'
                                                }
                                            }}
                                        />
                                        {availableParameters.length > 0 && (
                                            <Box mt={1}>
                                                <Typography variant="caption" sx={{ 
                                                    color: '#64748b',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 500
                                                }}>
                                                    Available parameters: {availableParameters.map(p => p.name).join(', ')}
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>
                                ) : (
                                    <TextField
                                        value={param.value}
                                        onChange={(e) => handleParameterChange(param.id, 'value', e.target.value)}
                                        placeholder="Enter value..."
                                        fullWidth
                                        variant="outlined"
                                        size="small"
                                        sx={{
                                            '& .MuiOutlinedInput-root': {
                                                fontSize: '0.875rem'
                                            }
                                        }}
                                    />
                                )}
                            </Box>
                        )}

                        {/* Data Source Section */}
                        {param.type === 'datasource' && param.dataSource && (
                            <Box mb={2.5}>
                                <Typography variant="subtitle2" sx={{ 
                                    fontWeight: 600, 
                                    color: '#374151', 
                                    mb: 1.5,
                                    fontSize: '0.875rem'
                                }}>
                                    Data Source Configuration
                                </Typography>
                                <Box display="flex" alignItems="flex-start" gap={2}>
                                    <FormControl size="small" sx={{ minWidth: 160 }}>
                                        <InputLabel>Source Type</InputLabel>
                                        <Select
                                            value={param.dataSource.type}
                                            onChange={(e) => handleDataSourceChange(param.id, {
                                                ...param.dataSource!,
                                                type: e.target.value as 'api' | 'calculation' | 'database' | 'file'
                                            })}
                                            label="Source Type"
                                            sx={{ fontSize: '0.875rem' }}
                                        >
                                            <MenuItem value="api">API Call</MenuItem>
                                            <MenuItem value="calculation">Internal Calculation</MenuItem>
                                            <MenuItem value="database">Database Lookup</MenuItem>
                                            <MenuItem value="file">File Read</MenuItem>
                                        </Select>
                                    </FormControl>
                                    <TextField
                                        value={param.dataSource.url || ''}
                                        onChange={(e) => handleDataSourceChange(param.id, {
                                            ...param.dataSource!,
                                            url: e.target.value
                                        })}
                                        placeholder="URL, query, or file path..."
                                        fullWidth
                                        variant="outlined"
                                        size="small"
                                        label="Source"
                                        sx={{ fontSize: '0.875rem' }}
                                    />
                                    <Button
                                        variant="outlined"
                                        size="small"
                                        onClick={() => validateDataSource && validateDataSource(param)}
                                        sx={{ 
                                            fontSize: '0.875rem',
                                            minWidth: 80
                                        }}
                                    >
                                        Test
                                    </Button>
                                </Box>
                            </Box>
                        )}

                        {/* Description Section */}
                        <Box>
                            <Typography variant="subtitle2" sx={{ 
                                fontWeight: 600, 
                                color: '#374151', 
                                mb: 1,
                                fontSize: '0.875rem'
                            }}>
                                Description
                            </Typography>
                            <TextField
                                value={param.description || ''}
                                onChange={(e) => handleParameterChange(param.id, 'description', e.target.value)}
                                placeholder="Describe what this parameter does..."
                                variant="outlined"
                                fullWidth
                                size="small"
                                multiline
                                rows={2}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        fontSize: '0.875rem'
                                    }
                                }}
                            />
                        </Box>

                        {/* Data Source Errors */}
                        {param.type === 'datasource' && dataSourceErrors?.[param.id] && (
                            <Alert
                                severity="error"
                                onClose={() => setDataSourceErrors && setDataSourceErrors(prev => ({ ...prev, [param.id]: '' }))}
                                sx={{ mt: 2, fontSize: '0.875rem' }}
                            >
                                {dataSourceErrors[param.id]}
                            </Alert>
                        )}
                    </Box>
                </CardContent>
            </Card>
        </Box>
    );
}

export default function ProductDetailPage() {
    const router = useRouter();
    const params = useParams();
    const productId = params.productId as string;
    const { showSnackbar } = useSnackbar();
    
    const [product, setProduct] = useState<Product | null>(null);
    const [results, setResults] = useState<CalculationResult>({});
    const [comparisonResults1, setComparisonResults1] = useState<CalculationResult>({});
    const [comparisonResults2, setComparisonResults2] = useState<CalculationResult>({});
    const [comparisonInputs1, setComparisonInputs1] = useState<{ [key: string]: number }>({});
    const [comparisonInputs2, setComparisonInputs2] = useState<{ [key: string]: number }>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [calculating, setCalculating] = useState(false);
    const [calculatingComparison1, setCalculatingComparison1] = useState(false);
    const [calculatingComparison2, setCalculatingComparison2] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [expandedSections, setExpandedSections] = useState<string[]>(['inputs', 'variables', 'formulas', 'datasources']);
    const [dataSourceLoading, setDataSourceLoading] = useState<{ [key: string]: boolean }>({});
    const [dataSourceErrors, setDataSourceErrors] = useState<{ [key: string]: string }>({});
    const [activeCard, setActiveCard] = useState(0);
    const [newlyAddedParamId, setNewlyAddedParamId] = useState<string | null>(null);

    // Drag and Drop Sensors
    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    // Comprehensive function library - shared across calculations
    const functionLibrary = useMemo(() => ({
        // Financial Functions - Microsoft Excel Compatible
        PMT: (rate: number, nper: number, pv: number, fv = 0, type = 0) => {
            // Microsoft Excel PMT function implementation
            // Reference: https://support.microsoft.com/id-id/office/pmt-fungsi-pmt-0214da64-9a63-4996-bc20-214433fa6441

            // Handle edge case when rate is 0
            if (rate === 0) {
                return -(pv + fv) / nper;
            }

            // Calculate present value interest factor
            const pvif = Math.pow(1 + rate, nper);

            // Calculate payment amount
            // Formula: PMT = -(rate * (pv * pvif + fv)) / (pvif - 1) * (1 + rate * type)
            const payment = -(rate * (pv * pvif + fv)) / (pvif - 1) * (1 + rate * type);

            return payment;
        },
        FV: (rate: number, nper: number, pmt: number, pv = 0, type = 0) => {
            if (rate === 0) return -(pv + pmt * nper);
            const pvif = Math.pow(1 + rate, nper);
            return -((pv * pvif) + (pmt * (1 + rate * type) * (pvif - 1) / rate));
        },
        PV: (rate: number, nper: number, pmt: number, fv = 0, type = 0) => {
            if (rate === 0) return -(fv + pmt * nper);
            const pvif = Math.pow(1 + rate, nper);
            return -((pmt * (1 + rate * type) * (pvif - 1) / rate) + fv) / pvif;
        },
        NPER: (rate: number, pmt: number, pv: number, fv = 0, type = 0) => {
            if (rate === 0) return -(pv + fv) / pmt;
            const pmtRate = pmt * (1 + rate * type);
            const pvif = Math.log((pmtRate - fv * rate) / (pmtRate + pv * rate));
            return pvif / Math.log(1 + rate);
        },
        RATE: (nper: number, pmt: number, pv: number, fv = 0, type = 0, guess = 0.1) => {
            // Newton-Raphson method for RATE calculation
            let rate = guess;
            for (let i = 0; i < 100; i++) {
                const pvif = Math.pow(1 + rate, nper);
                const fvif = Math.pow(1 + rate, nper - 1);
                const npv = pv + pmt * (1 + rate * type) * (pvif - 1) / rate + fv * pvif;
                const derivative = pmt * (1 + rate * type) * (nper * fvif - (pvif - 1) / rate) / rate + fv * nper * fvif;
                const newRate = rate - npv / derivative;
                if (Math.abs(newRate - rate) < 1e-10) break;
                rate = newRate;
            }
            return rate;
        },

        // Mathematical Functions - Excel Compatible
        ABS: Math.abs,
        MAX: Math.max,
        MIN: Math.min,
        ROUND: Math.round,
        ROUNDUP: (number: number, numDigits: number = 0) => {
            // Excel ROUNDUP function implementation
            // Rounds a number up, away from zero, to a specified number of digits
            const multiplier = Math.pow(10, numDigits);
            return Math.ceil(number * multiplier) / multiplier;
        },
        ROUNDDOWN: (number: number, numDigits: number = 0) => {
            // Excel ROUNDDOWN function implementation
            // Rounds a number down, toward zero, to a specified number of digits
            const multiplier = Math.pow(10, numDigits);
            return Math.floor(number * multiplier) / multiplier;
        },
        FLOOR: Math.floor,
        CEIL: Math.ceil,
        SQRT: Math.sqrt,
        POW: Math.pow,
        EXP: Math.exp,
        LOG: Math.log,
        LOG10: (x: number) => Math.log(x) / Math.LN10,
        SIN: Math.sin,
        COS: Math.cos,
        TAN: Math.tan,
        ASIN: Math.asin,
        ACOS: Math.acos,
        ATAN: Math.atan,
        ATAN2: Math.atan2,

        // Constants
        PI: Math.PI,
        E: Math.E,
        LN10: Math.LN10,
        LN2: Math.LN2,
        LOG10E: Math.LOG10E,
        LOG2E: Math.LOG2E,
        SQRT1_2: Math.SQRT1_2,
        SQRT2: Math.SQRT2,

        // Utility Functions
        SIGN: (x: number) => Math.sign(x),
        RANDOM: Math.random,
        ISFINITE: (x: number) => Number.isFinite(x),
        ISNAN: (x: number) => Number.isNaN(x),

        // Conditional Functions
        IF: (condition: boolean, trueValue: number, falseValue: number) => condition ? trueValue : falseValue,
        CHOOSE: (index: number, ...values: number[]) => values[Math.floor(index)] || 0,

        // Statistical Functions
        AVERAGE: (...values: number[]) => values.reduce((sum, val) => sum + val, 0) / values.length,
        SUM: (...values: number[]) => values.reduce((sum, val) => sum + val, 0),
        COUNT: (...values: number[]) => values.filter(val => !isNaN(val)).length,

        // Financial Utility Functions
        COMPOUND: (principal: number, rate: number, periods: number) => principal * Math.pow(1 + rate, periods),
        SIMPLEINTEREST: (principal: number, rate: number, time: number) => principal * rate * time,
        EFFECTIVERATE: (nominalRate: number, compoundingPeriods: number) => Math.pow(1 + nominalRate / compoundingPeriods, compoundingPeriods) - 1,
        NOMINALRATE: (effectiveRate: number, compoundingPeriods: number) => (Math.pow(1 + effectiveRate, 1 / compoundingPeriods) - 1) * compoundingPeriods
    }), []);

    // Helper function to check for missing variables in formulas
    const checkMissingVariables = useCallback((formula: string, context: { [key: string]: number }): string[] => {
        const missing: string[] = [];
        
        // Extract variable names from formula (simple regex approach)
        const variableRegex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
        const matches = formula.match(variableRegex) || [];

        // Get all function names from functionLibrary
        const functionNames = Object.keys(functionLibrary);
        
        // Filter out function names and numbers
        const variables = matches.filter(match => 
            !functionNames.includes(match) && 
            !/^\d+$/.test(match) && 
            !/^[0-9.]+$/.test(match)
        );
        
        // Check which variables are missing from context
        variables.forEach(variable => {
            if (context[variable] === undefined) {
                missing.push(variable);
            }
        });
        
        return [...new Set(missing)]; // Remove duplicates
    }, [functionLibrary]);

    // Helper function to evaluate formulas with comprehensive function support
    const evaluateFormula = useCallback((formula: string, context: { [key: string]: number }): number => {
        try {
            let processedFormula = formula;

            // First, replace variable names with values
            Object.entries(context).forEach(([name, value]) => {
                processedFormula = processedFormula.replace(new RegExp(`\\b${name}\\b`, 'g'), String(value));
            });

            // Then, replace function calls with comprehensive library
            Object.entries(functionLibrary).forEach(([name, func]) => {
                const regex = new RegExp(`${name}\\(([^)]+)\\)`, 'g');
                processedFormula = processedFormula.replace(regex, (match, args) => {
                    try {
                        const argValues = args.split(',').map((arg: string) => {
                            const trimmed = arg.trim();
                            // Try to evaluate the argument as a mathematical expression
                            try {
                                return Number(Function(`"use strict"; return (${trimmed})`)());
                            } catch {
                                // If it's not a valid expression, try to get from context
                                return context[trimmed] !== undefined ? context[trimmed] : Number(trimmed);
                            }
                        });
                        return String((func as (...args: number[]) => number)(...argValues));
                    } catch (error) {
                        console.error(`Error evaluating function ${name}:`, error);
                        return '0';
                    }
                });
            });

            // Evaluate the processed formula
            return Number(Function(`"use strict"; return (${processedFormula})`)());
        } catch (error) {
            console.error('Formula evaluation error:', error);
            return 0;
        }
    }, [functionLibrary]);

    const calculateResults = useCallback(async (parameters: Parameter[]) => {
        try {
            setCalculating(true);
            setError(null); // Clear previous errors
            
            // Validate parameters
            if (!parameters || !Array.isArray(parameters)) {
                setError('Invalid parameters: parameters must be an array');
                return;
            }
            
            // Create context with all parameter values
            const context: { [key: string]: number } = {};
            parameters.forEach(param => {
                if (param.type === 'input' || param.type === 'variable') {
                    context[param.name] = Number(param.value);
                }
            });

            // Add financial functions
            // const financialFunctions = {
            //     PMT: (rate: number, nper: number, pv: number, fv = 0, type = 0) => {
            //         if (rate === 0) return -(pv + fv) / nper;
            //         const pvif = Math.pow(1 + rate, nper);
            //         return -(rate * (pv * pvif + fv)) / (pvif - 1) * (1 + rate * type);
            //     },
            //     FV: (rate: number, nper: number, pmt: number, pv = 0, type = 0) => {
            //         if (rate === 0) return -(pv + pmt * nper);
            //         const pvif = Math.pow(1 + rate, nper);
            //         return -((pv * pvif) + (pmt * (1 + rate * type) * (pvif - 1) / rate));
            //     },
            //     PV: (rate: number, nper: number, pmt: number, fv = 0, type = 0) => {
            //         if (rate === 0) return -(fv + pmt * nper);
            //         const pvif = Math.pow(1 + rate, nper);
            //         return -((pmt * (1 + rate * type) * (pvif - 1) / rate) + fv) / pvif;
            //     }
            // };

            // Calculate formula parameters
            const newResults: CalculationResult = { ...context };
            const formulaParams = parameters.filter(p => p.type === 'formula').sort((a, b) => a.order - b.order);
            const calculationErrors: string[] = [];
            
            for (const param of formulaParams) {
                if (param.formula) {
                    try {
                        // Check for missing variables before calculation
                        const missingVars = checkMissingVariables(param.formula, newResults);
                        if (missingVars.length > 0) {
                            const errorMsg = `Formula "${param.label}" references missing variables: ${missingVars.join(', ')}`;
                            calculationErrors.push(errorMsg);
                            newResults[param.name] = 0;
                            continue;
                        }

                        // Use the enhanced formula evaluation with comprehensive function support
                        const result = evaluateFormula(param.formula, newResults);
                        newResults[param.name] = result;
                    } catch (err) {
                        const errorMsg = `Error calculating "${param.label}": ${(err as Error).message}`;
                        calculationErrors.push(errorMsg);
                        console.error(errorMsg, err);
                        newResults[param.name] = 0;
                    }
                }
            }
            
            setResults(newResults);
            
            // Show errors if any occurred
            if (calculationErrors.length > 0) {
                const errorMessage = calculationErrors.length === 1 
                    ? calculationErrors[0] 
                    : `Multiple calculation errors:\n${calculationErrors.join('\n')}`;
                setError(errorMessage);
                
                // Show toast notification for better UX
                const toastMessage = calculationErrors.length === 1 
                    ? calculationErrors[0]
                    : `${calculationErrors.length} calculation errors occurred`;
                showSnackbar(toastMessage, 'error');
            }
        } catch (error) {
            const errorMessage = `Calculation error: ${(error as Error).message}`;
            setError(errorMessage);
            showSnackbar(errorMessage, 'error');
        } finally {
            setCalculating(false);
        }
    }, [evaluateFormula, showSnackbar, checkMissingVariables]);

    const calculateComparison = useCallback(async (parameters: Parameter[], inputOverrides: { [key: string]: number }, setResults: (results: CalculationResult) => void, setCalculating: (loading: boolean) => void) => {
        try {
            setCalculating(true);

            // Create context with overridden input values
            const context: { [key: string]: number } = {};
            parameters.forEach(param => {
                if (param.type === 'input' || param.type === 'variable') {
                    // Use override value if available, otherwise use original value
                    context[param.name] = inputOverrides[param.name] !== undefined
                        ? inputOverrides[param.name]
                        : Number(param.value);
                }
            });

            // Add financial functions
            // const financialFunctions = {
            //     PMT: (rate: number, nper: number, pv: number, fv = 0, type = 0) => {
            //         if (rate === 0) return -(pv + fv) / nper;
            //         const pvif = Math.pow(1 + rate, nper);
            //         return -(rate * (pv * pvif + fv)) / (pvif - 1) * (1 + rate * type);
            //     },
            //     FV: (rate: number, nper: number, pmt: number, pv = 0, type = 0) => {
            //         if (rate === 0) return -(pv + pmt * nper);
            //         const pvif = Math.pow(1 + rate, nper);
            //         return -((pv * pvif) + (pmt * (1 + rate * type) * (pvif - 1) / rate));
            //     },
            //     PV: (rate: number, nper: number, pmt: number, fv = 0, type = 0) => {
            //         if (rate === 0) return -(fv + pmt * nper);
            //         const pvif = Math.pow(1 + rate, nper);
            //         return -((pmt * (1 + rate * type) * (pvif - 1) / rate) + fv) / pvif;
            //     }
            // };

            // Calculate formula parameters
            const newResults: CalculationResult = { ...context };
            const formulaParams = parameters.filter(p => p.type === 'formula').sort((a, b) => a.order - b.order);

            for (const param of formulaParams) {
                if (param.formula) {
                    try {
                        // Check for missing variables before calculation
                        const missingVars = checkMissingVariables(param.formula, newResults);
                        if (missingVars.length > 0) {
                            newResults[param.name] = 0;
                            continue;
                        }

                        // Use the enhanced formula evaluation with comprehensive function support
                        const result = evaluateFormula(param.formula, newResults);
                        newResults[param.name] = result;
                    } catch {
                        newResults[param.name] = 0;
                    }
                }
            }

            setResults(newResults);
        } catch (error) {
            console.error('Comparison calculation error:', error);
        } finally {
            setCalculating(false);
        }
    }, [evaluateFormula, checkMissingVariables]);

    const loadProduct = useCallback(async () => {
        try {
            setLoading(true);
            
            if (productId === 'new') {
                // Create new product with empty parameters
                const product = createEmptyProduct(productId);
                setProduct(product);
                if (product.parameters) {
                    calculateResults(product.parameters);
                }
            } else {
                // Fetch existing product from database
                try {
                    const product = await productService.getProduct(productId);
                    setProduct(product);
                    if (product.parameters) {
                        calculateResults(product.parameters);
                    }
                } catch (error) {
                    const errorMessage = (error as Error).message;
                    
                    if (errorMessage === 'Product not found') {
                        setError('Product not found');
                        return;
                    }
                    
                    if (errorMessage.includes('Database table not found') || errorMessage.includes('relation "products" does not exist')) {
                        setError('Database not set up. Please run the migration first. Check MIGRATION_INSTRUCTIONS.md for details.');
                        return;
                    }
                    
                    if (errorMessage.includes('User not authenticated')) {
                        setError('Please sign in to access products');
                        return;
                    }
                    
                    throw error;
                }
            }
        } catch (error) {
            setError((error as Error).message);
        } finally {
            setLoading(false);
        }
    }, [productId, calculateResults]);

    // Template creation functions
    const createEmptyProduct = (id: string): Product => {
        return {
            id,
            name: 'New Product',
            description: 'Create your custom loan product configuration',
            parameters: [],
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
    };

    const createVehicleLoanTemplate = (id: string): Product => {
        return {
            id,
            name: 'Vehicle Loan Template',
            description: 'Comprehensive vehicle loan calculation with insurance, fees, and multiple tenor options',
                    parameters: [
                        // Input Parameters
                        {
                    id: 'vehiclePrice',
                    name: 'vehiclePrice',
                    label: 'Vehicle Price (OTR)',
                            type: 'input',
                            format: 'currency',
                    value: 467500000,
                            order: 1,
                            required: true,
                    description: 'On The Road price of the vehicle'
                },
                {
                    id: 'downPaymentPercent',
                    name: 'downPaymentPercent',
                    label: 'Down Payment (%)',
                    type: 'input',
                    format: 'percentage',
                    value: 0.10,
                    order: 2,
                    required: true,
                    description: 'Down payment percentage (10% = 0.10)'
                },
                {
                    id: 'vehicleYear',
                    name: 'vehicleYear',
                    label: 'Vehicle Year',
                    type: 'input',
                    format: 'integer',
                    value: 2025,
                    order: 3,
                    required: true,
                    description: 'Year of the vehicle'
                        },
                        {
                            id: 'creditScore',
                            name: 'creditScore',
                            label: 'Credit Score',
                            type: 'input',
                            format: 'integer',
                            value: 720,
                    order: 4,
                            required: true,
                            description: 'Borrower credit score (300-850)'
                        },
                {
                    id: 'income',
                    name: 'income',
                    label: 'Monthly Income',
                    type: 'input',
                    format: 'currency',
                    value: 15000000,
                    order: 5,
                    required: true,
                    description: 'Monthly income of the borrower'
                },
                // Fixed Variables
                        {
                            id: 'baseInterestRate',
                            name: 'baseInterestRate',
                            label: 'Base Interest Rate',
                            type: 'variable',
                            format: 'percentage',
                    value: 0.09,
                    order: 6,
                            description: 'Base annual interest rate'
                        },
                        {
                            id: 'riskAdjustmentFactor',
                            name: 'riskAdjustmentFactor',
                            label: 'Risk Adjustment Factor',
                            type: 'variable',
                            format: 'decimal',
                            value: 0.0001,
                    order: 7,
                            description: 'Risk adjustment per credit score point'
                        },
                {
                    id: 'administrationFee',
                    name: 'administrationFee',
                    label: 'Administration Fee',
                    type: 'variable',
                    format: 'currency',
                    value: 4000000,
                    order: 8,
                    description: 'Fixed administration fee'
                },
                {
                    id: 'fiduciaFee',
                    name: 'fiduciaFee',
                    label: 'Fiducia Fee',
                    type: 'variable',
                    format: 'currency',
                    value: 550000,
                    order: 9,
                    description: 'Fiducia registration fee'
                },
                {
                    id: 'bpkbBlockingFee',
                    name: 'bpkbBlockingFee',
                    label: 'BPKB Blocking Fee',
                    type: 'variable',
                    format: 'currency',
                    value: 500000,
                    order: 10,
                    description: 'BPKB blocking fee'
                },
                {
                    id: 'policyFee',
                    name: 'policyFee',
                    label: 'Policy Fee',
                    type: 'variable',
                    format: 'currency',
                    value: 60000,
                    order: 11,
                    description: 'Insurance policy fee'
                },
                // Data Source Parameters
                {
                    id: 'insuranceRate',
                    name: 'insuranceRate',
                    label: 'Insurance Rate',
                    type: 'datasource',
                    format: 'percentage',
                    value: 0.0137,
                    order: 12,
                    description: 'Vehicle insurance rate based on tenor and vehicle type',
                    dataSource: {
                        type: 'calculation',
                        calculation: 'tenor12 ? 0.0137 : tenor24 ? 0.0181 : 0.0217',
                        refreshInterval: 300,
                        cacheDuration: 60
                    }
                },
                {
                    id: 'provisionRate',
                    name: 'provisionRate',
                    label: 'Provision Rate',
                    type: 'datasource',
                    format: 'percentage',
                    value: 0.005,
                    order: 13,
                    description: 'Provision rate based on tenor',
                    dataSource: {
                        type: 'calculation',
                        calculation: 'tenor12 ? 0.005 : tenor24 ? 0.0125 : 0.015',
                        refreshInterval: 300,
                        cacheDuration: 60
                    }
                },
                {
                    id: 'flatRate',
                    name: 'flatRate',
                    label: 'Flat Interest Rate',
                    type: 'datasource',
                    format: 'percentage',
                    value: 0.0298,
                    order: 14,
                    description: 'Flat interest rate based on tenor and credit score',
                    dataSource: {
                        type: 'calculation',
                        calculation: 'baseInterestRate + ((850 - creditScore) * riskAdjustmentFactor) + (tenor12 ? 0.02 : tenor24 ? 0.04 : 0.05)',
                        refreshInterval: 300,
                        cacheDuration: 60
                    }
                },
                // Calculation Formulas
                {
                    id: 'downPaymentAmount',
                    name: 'downPaymentAmount',
                    label: 'Down Payment Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'vehiclePrice * downPaymentPercent',
                    order: 15,
                    description: 'Down payment amount in currency'
                },
                {
                    id: 'loanAmount',
                    name: 'loanAmount',
                    label: 'Loan Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'vehiclePrice - downPaymentAmount',
                    order: 16,
                    description: 'Total loan amount'
                },
                {
                    id: 'interestRate',
                    name: 'interestRate',
                    label: 'Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'baseInterestRate + ((850 - creditScore) * riskAdjustmentFactor)',
                    order: 17,
                    description: 'Adjusted interest rate based on credit score'
                },
                {
                    id: 'monthlyInterestRate',
                    name: 'monthlyInterestRate',
                    label: 'Monthly Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'interestRate / 12',
                    order: 18,
                    description: 'Monthly interest rate for calculations'
                },
                {
                    id: 'tenor12',
                    name: 'tenor12',
                    label: '12 Months Tenor',
                            type: 'formula',
                            format: 'integer',
                    value: 12,
                    formula: '12',
                    order: 19,
                    description: '12-month loan term'
                },
                {
                    id: 'tenor24',
                    name: 'tenor24',
                    label: '24 Months Tenor',
                    type: 'formula',
                    format: 'integer',
                    value: 24,
                    formula: '24',
                    order: 20,
                    description: '24-month loan term'
                },
                {
                    id: 'tenor36',
                    name: 'tenor36',
                    label: '36 Months Tenor',
                    type: 'formula',
                    format: 'integer',
                    value: 36,
                    formula: '36',
                    order: 21,
                    description: '36-month loan term'
                },
                {
                    id: 'vehicleInsurance12',
                    name: 'vehicleInsurance12',
                    label: 'Vehicle Insurance (12m)',
                    type: 'formula',
                    format: 'currency',
                            value: 0,
                    formula: 'vehiclePrice * 0.0137',
                    order: 22,
                    description: 'Vehicle insurance for 12-month tenor'
                },
                {
                    id: 'vehicleInsurance24',
                    name: 'vehicleInsurance24',
                    label: 'Vehicle Insurance (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'vehiclePrice * 0.0181',
                    order: 23,
                    description: 'Vehicle insurance for 24-month tenor'
                },
                {
                    id: 'vehicleInsurance36',
                    name: 'vehicleInsurance36',
                    label: 'Vehicle Insurance (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'vehiclePrice * 0.0217',
                    order: 24,
                    description: 'Vehicle insurance for 36-month tenor'
                },
                {
                    id: 'provision12',
                    name: 'provision12',
                    label: 'Provision (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'loanAmount * 0.005',
                    order: 25,
                    description: 'Provision fee for 12-month tenor'
                },
                {
                    id: 'provision24',
                    name: 'provision24',
                    label: 'Provision (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'loanAmount * 0.0125',
                    order: 26,
                    description: 'Provision fee for 24-month tenor'
                },
                {
                    id: 'provision36',
                    name: 'provision36',
                    label: 'Provision (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'loanAmount * 0.015',
                    order: 27,
                    description: 'Provision fee for 36-month tenor'
                },
                {
                    id: 'monthlyPayment12',
                    name: 'monthlyPayment12',
                    label: 'Monthly Payment (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 12, loanAmount)',
                    order: 28,
                    description: 'Monthly payment for 12-month tenor'
                },
                {
                    id: 'roundPMT',
                    name: 'roundPMT',
                    label: 'Round UP PMT',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'ROUNDUP(monthlyPayment12, -3)',
                    order: 29,
                    description: 'Monthly payment rounded up to nearest 1000'
                },
                {
                    id: 'monthlyPayment24',
                    name: 'monthlyPayment24',
                    label: 'Monthly Payment (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 24, loanAmount)',
                    order: 30,
                    description: 'Monthly payment for 24-month tenor'
                },
                {
                    id: 'monthlyPayment36',
                    name: 'monthlyPayment36',
                    label: 'Monthly Payment (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 36, loanAmount)',
                    order: 31,
                    description: 'Monthly payment for 36-month tenor'
                },
                {
                    id: 'totalFirstPayment12',
                    name: 'totalFirstPayment12',
                    label: 'Total First Payment (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + vehicleInsurance12 + provision12 + fiduciaFee + bpkbBlockingFee + administrationFee + policyFee',
                    order: 32,
                    description: 'Total first payment for 12-month tenor'
                },
                {
                    id: 'totalFirstPayment24',
                    name: 'totalFirstPayment24',
                    label: 'Total First Payment (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + vehicleInsurance24 + provision24 + fiduciaFee + bpkbBlockingFee + administrationFee + policyFee',
                    order: 33,
                    description: 'Total first payment for 24-month tenor'
                },
                {
                    id: 'totalFirstPayment36',
                    name: 'totalFirstPayment36',
                    label: 'Total First Payment (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + vehicleInsurance36 + provision36 + fiduciaFee + bpkbBlockingFee + administrationFee + policyFee',
                    order: 34,
                    description: 'Total first payment for 36-month tenor'
                },
                {
                    id: 'subDisbursement12',
                    name: 'subDisbursement12',
                    label: 'Sub-disbursement to Dealer (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'vehiclePrice - totalFirstPayment12',
                    order: 35,
                    description: 'Amount disbursed to dealer for 12-month tenor'
                },
                {
                    id: 'subDisbursement24',
                    name: 'subDisbursement24',
                    label: 'Sub-disbursement to Dealer (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'vehiclePrice - totalFirstPayment24',
                    order: 36,
                    description: 'Amount disbursed to dealer for 24-month tenor'
                },
                {
                    id: 'subDisbursement36',
                    name: 'subDisbursement36',
                    label: 'Sub-disbursement to Dealer (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'vehiclePrice - totalFirstPayment36',
                    order: 37,
                    description: 'Amount disbursed to dealer for 36-month tenor'
                },
                {
                    id: 'ltv',
                    name: 'ltv',
                    label: 'Loan-to-Value (LTV)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(loanAmount / vehiclePrice) * 100',
                    order: 38,
                    description: 'Loan-to-Value ratio'
                }
            ],
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
    };

    const createMotorcycleLoanTemplate = (id: string): Product => {
        return {
            id,
            name: 'Motorcycle Loan Template',
            description: 'Motorcycle loan calculation with simplified insurance and fee structure',
            parameters: [
                // Input Parameters
                {
                    id: 'motorcyclePrice',
                    name: 'motorcyclePrice',
                    label: 'Motorcycle Price (OTR)',
                    type: 'input',
                    format: 'currency',
                    value: 25000000,
                    order: 1,
                    required: true,
                    description: 'On The Road price of the motorcycle'
                },
                {
                    id: 'downPaymentPercent',
                    name: 'downPaymentPercent',
                    label: 'Down Payment (%)',
                    type: 'input',
                    format: 'percentage',
                    value: 0.15,
                    order: 2,
                    required: true,
                    description: 'Down payment percentage (15% = 0.15)'
                },
                {
                    id: 'creditScore',
                    name: 'creditScore',
                    label: 'Credit Score',
                    type: 'input',
                    format: 'integer',
                    value: 700,
                    order: 3,
                    required: true,
                    description: 'Borrower credit score (300-850)'
                },
                // Fixed Variables
                {
                    id: 'baseInterestRate',
                    name: 'baseInterestRate',
                    label: 'Base Interest Rate',
                    type: 'variable',
                    format: 'percentage',
                    value: 0.12,
                    order: 4,
                    description: 'Base annual interest rate for motorcycles'
                },
                {
                    id: 'insuranceRate',
                    name: 'insuranceRate',
                    label: 'Insurance Rate',
                    type: 'variable',
                    format: 'percentage',
                    value: 0.02,
                    order: 5,
                    description: 'Motorcycle insurance rate'
                },
                {
                    id: 'administrationFee',
                    name: 'administrationFee',
                    label: 'Administration Fee',
                    type: 'variable',
                    format: 'currency',
                    value: 1000000,
                            order: 6,
                    description: 'Fixed administration fee'
                },
                // Calculation Formulas
                {
                    id: 'downPaymentAmount',
                    name: 'downPaymentAmount',
                    label: 'Down Payment Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'motorcyclePrice * downPaymentPercent',
                    order: 7,
                    description: 'Down payment amount in currency'
                },
                {
                    id: 'loanAmount',
                    name: 'loanAmount',
                    label: 'Loan Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'motorcyclePrice - downPaymentAmount',
                    order: 8,
                    description: 'Total loan amount'
                        },
                        {
                            id: 'interestRate',
                            name: 'interestRate',
                            label: 'Interest Rate',
                            type: 'formula',
                            format: 'percentage',
                            value: 0,
                    formula: 'baseInterestRate + ((850 - creditScore) * 0.0002)',
                    order: 9,
                            description: 'Adjusted interest rate based on credit score'
                        },
                        {
                            id: 'monthlyInterestRate',
                            name: 'monthlyInterestRate',
                            label: 'Monthly Interest Rate',
                            type: 'formula',
                            format: 'percentage',
                            value: 0,
                            formula: 'interestRate / 12',
                    order: 10,
                            description: 'Monthly interest rate for calculations'
                        },
                        {
                    id: 'monthlyPayment12',
                    name: 'monthlyPayment12',
                    label: 'Monthly Payment (12m)',
                            type: 'formula',
                            format: 'currency',
                            value: 0,
                    formula: 'PMT(monthlyInterestRate, 12, loanAmount)',
                    order: 11,
                    description: 'Monthly payment for 12-month tenor'
                },
                {
                    id: 'monthlyPayment24',
                    name: 'monthlyPayment24',
                    label: 'Monthly Payment (24m)',
                            type: 'formula',
                            format: 'currency',
                            value: 0,
                    formula: 'PMT(monthlyInterestRate, 24, loanAmount)',
                    order: 12,
                    description: 'Monthly payment for 24-month tenor'
                },
                {
                    id: 'monthlyPayment36',
                    name: 'monthlyPayment36',
                    label: 'Monthly Payment (36m)',
                            type: 'formula',
                            format: 'currency',
                            value: 0,
                    formula: 'PMT(monthlyInterestRate, 36, loanAmount)',
                    order: 13,
                    description: 'Monthly payment for 36-month tenor'
                },
                {
                    id: 'insuranceAmount',
                    name: 'insuranceAmount',
                    label: 'Insurance Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'motorcyclePrice * insuranceRate',
                    order: 14,
                    description: 'Total insurance amount'
                },
                {
                    id: 'totalFirstPayment',
                    name: 'totalFirstPayment',
                    label: 'Total First Payment',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + insuranceAmount + administrationFee',
                    order: 15,
                    description: 'Total first payment including all fees'
                },
                {
                    id: 'ltv',
                    name: 'ltv',
                    label: 'Loan-to-Value (LTV)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(loanAmount / motorcyclePrice) * 100',
                    order: 16,
                    description: 'Loan-to-Value ratio'
                        }
                    ],
                    is_active: true,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
        };
    };

    const createPersonalLoanTemplate = (id: string): Product => {
        return {
            id,
            name: 'Personal Loan Template',
            description: 'Personal loan calculation with income-based approval and flexible terms',
            parameters: [
                // Input Parameters
                {
                    id: 'loanAmount',
                    name: 'loanAmount',
                    label: 'Loan Amount',
                    type: 'input',
                    format: 'currency',
                    value: 50000000,
                    order: 1,
                    required: true,
                    description: 'Requested loan amount'
                },
                {
                    id: 'monthlyIncome',
                    name: 'monthlyIncome',
                    label: 'Monthly Income',
                    type: 'input',
                    format: 'currency',
                    value: 10000000,
                    order: 2,
                    required: true,
                    description: 'Monthly income of the borrower'
                },
                {
                    id: 'creditScore',
                    name: 'creditScore',
                    label: 'Credit Score',
                    type: 'input',
                    format: 'integer',
                    value: 750,
                    order: 3,
                    required: true,
                    description: 'Borrower credit score (300-850)'
                },
                {
                    id: 'existingDebt',
                    name: 'existingDebt',
                    label: 'Existing Monthly Debt',
                    type: 'input',
                    format: 'currency',
                    value: 2000000,
                    order: 4,
                    required: true,
                    description: 'Existing monthly debt payments'
                },
                // Fixed Variables
                {
                    id: 'baseInterestRate',
                    name: 'baseInterestRate',
                    label: 'Base Interest Rate',
                    type: 'variable',
                    format: 'percentage',
                    value: 0.15,
                    order: 5,
                    description: 'Base annual interest rate for personal loans'
                },
                {
                    id: 'maxDebtRatio',
                    name: 'maxDebtRatio',
                    label: 'Maximum Debt Ratio',
                    type: 'variable',
                    format: 'percentage',
                    value: 0.40,
                    order: 6,
                    description: 'Maximum debt-to-income ratio allowed'
                },
                {
                    id: 'processingFee',
                    name: 'processingFee',
                    label: 'Processing Fee',
                    type: 'variable',
                    format: 'currency',
                    value: 500000,
                    order: 7,
                    description: 'Loan processing fee'
                },
                // Data Source Parameters
                {
                    id: 'approvalProbability',
                    name: 'approvalProbability',
                    label: 'Approval Probability',
                    type: 'datasource',
                    format: 'decimal',
                    value: 0.8,
                    order: 8,
                    description: 'Probability of loan approval based on credit score and income',
                    dataSource: {
                        type: 'calculation',
                        calculation: 'Math.max(0, Math.min(1, 0.8 + (creditScore - 650) * 0.001 - (existingDebt / monthlyIncome) * 0.5))',
                        refreshInterval: 300,
                        cacheDuration: 60
                    }
                },
                // Calculation Formulas
                {
                    id: 'debtRatio',
                    name: 'debtRatio',
                    label: 'Current Debt Ratio',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(existingDebt / monthlyIncome) * 100',
                    order: 9,
                    description: 'Current debt-to-income ratio'
                },
                {
                    id: 'interestRate',
                    name: 'interestRate',
                    label: 'Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'baseInterestRate + ((850 - creditScore) * 0.0003)',
                    order: 10,
                    description: 'Adjusted interest rate based on credit score'
                },
                {
                    id: 'monthlyInterestRate',
                    name: 'monthlyInterestRate',
                    label: 'Monthly Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'interestRate / 12',
                    order: 11,
                    description: 'Monthly interest rate for calculations'
                },
                {
                    id: 'monthlyPayment12',
                    name: 'monthlyPayment12',
                    label: 'Monthly Payment (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 12, loanAmount)',
                    order: 12,
                    description: 'Monthly payment for 12-month tenor'
                },
                {
                    id: 'monthlyPayment24',
                    name: 'monthlyPayment24',
                    label: 'Monthly Payment (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 24, loanAmount)',
                    order: 13,
                    description: 'Monthly payment for 24-month tenor'
                },
                {
                    id: 'monthlyPayment36',
                    name: 'monthlyPayment36',
                    label: 'Monthly Payment (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 36, loanAmount)',
                    order: 14,
                    description: 'Monthly payment for 36-month tenor'
                },
                {
                    id: 'totalDebtRatio12',
                    name: 'totalDebtRatio12',
                    label: 'Total Debt Ratio (12m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '((existingDebt + monthlyPayment12) / monthlyIncome) * 100',
                    order: 15,
                    description: 'Total debt ratio including new loan payment'
                },
                {
                    id: 'totalDebtRatio24',
                    name: 'totalDebtRatio24',
                    label: 'Total Debt Ratio (24m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '((existingDebt + monthlyPayment24) / monthlyIncome) * 100',
                    order: 16,
                    description: 'Total debt ratio including new loan payment'
                },
                {
                    id: 'totalDebtRatio36',
                    name: 'totalDebtRatio36',
                    label: 'Total Debt Ratio (36m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '((existingDebt + monthlyPayment36) / monthlyIncome) * 100',
                    order: 17,
                    description: 'Total debt ratio including new loan payment'
                },
                {
                    id: 'isApproved12',
                    name: 'isApproved12',
                    label: 'Approved (12m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'totalDebtRatio12 <= maxDebtRatio * 100 ? 1 : 0',
                    order: 18,
                    description: 'Loan approval status for 12-month tenor'
                },
                {
                    id: 'isApproved24',
                    name: 'isApproved24',
                    label: 'Approved (24m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'totalDebtRatio24 <= maxDebtRatio * 100 ? 1 : 0',
                    order: 19,
                    description: 'Loan approval status for 24-month tenor'
                },
                {
                    id: 'isApproved36',
                    name: 'isApproved36',
                    label: 'Approved (36m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'totalDebtRatio36 <= maxDebtRatio * 100 ? 1 : 0',
                    order: 20,
                    description: 'Loan approval status for 36-month tenor'
                },
                {
                    id: 'totalCost',
                    name: 'totalCost',
                    label: 'Total Cost',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'loanAmount + processingFee',
                    order: 21,
                    description: 'Total cost including processing fee'
                }
            ],
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
    };

    const createBalloonPaymentTemplate = (id: string): Product => {
        return {
            id,
            name: 'Balloon Payment Loan Template',
            description: 'Balloon payment loan calculation with lower monthly payments and large final payment',
            parameters: [
                // Input Parameters
                {
                    id: 'loanAmount',
                    name: 'loanAmount',
                    label: 'Loan Amount',
                    type: 'input',
                    format: 'currency',
                    value: 500000000,
                    order: 1,
                    required: true,
                    description: 'Total loan amount to be financed'
                },
                {
                    id: 'downPaymentPercent',
                    name: 'downPaymentPercent',
                    label: 'Down Payment (%)',
                    type: 'input',
                    format: 'percentage',
                    value: 0.20,
                    order: 2,
                    required: true,
                    description: 'Down payment percentage (20% = 0.20)'
                },
                {
                    id: 'creditScore',
                    name: 'creditScore',
                    label: 'Credit Score',
                    type: 'input',
                    format: 'integer',
                    value: 750,
                    order: 3,
                    required: true,
                    description: 'Borrower credit score (300-850)'
                },
                {
                    id: 'monthlyIncome',
                    name: 'monthlyIncome',
                    label: 'Monthly Income',
                    type: 'input',
                    format: 'currency',
                    value: 20000000,
                    order: 4,
                    required: true,
                    description: 'Monthly income of the borrower'
                },
                {
                    id: 'balloonPercent',
                    name: 'balloonPercent',
                    label: 'Balloon Payment (%)',
                    type: 'input',
                    format: 'percentage',
                    value: 0.30,
                    order: 5,
                    required: true,
                    description: 'Balloon payment percentage of loan amount (30% = 0.30)'
                },
                // Fixed Variables
                {
                    id: 'baseInterestRate',
                    name: 'baseInterestRate',
                    label: 'Base Interest Rate',
                    type: 'variable',
                    format: 'percentage',
                    value: 0.085,
                    order: 6,
                    description: 'Base annual interest rate for balloon payment loans'
                },
                {
                    id: 'riskAdjustmentFactor',
                    name: 'riskAdjustmentFactor',
                    label: 'Risk Adjustment Factor',
                    type: 'variable',
                    format: 'decimal',
                    value: 0.00015,
                    order: 7,
                    description: 'Risk adjustment per credit score point'
                },
                {
                    id: 'processingFee',
                    name: 'processingFee',
                    label: 'Processing Fee',
                    type: 'variable',
                    format: 'currency',
                    value: 2500000,
                    order: 8,
                    description: 'Loan processing fee'
                },
                {
                    id: 'insuranceRate',
                    name: 'insuranceRate',
                    label: 'Insurance Rate',
                    type: 'variable',
                    format: 'percentage',
                    value: 0.015,
                    order: 9,
                    description: 'Insurance rate for balloon payment loans'
                },
                // Calculation Formulas
                {
                    id: 'downPaymentAmount',
                    name: 'downPaymentAmount',
                    label: 'Down Payment Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'loanAmount * downPaymentPercent',
                    order: 10,
                    description: 'Down payment amount in currency'
                },
                {
                    id: 'financedAmount',
                    name: 'financedAmount',
                    label: 'Financed Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'loanAmount - downPaymentAmount',
                    order: 11,
                    description: 'Amount to be financed'
                },
                {
                    id: 'interestRate',
                    name: 'interestRate',
                    label: 'Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'baseInterestRate + ((850 - creditScore) * riskAdjustmentFactor)',
                    order: 12,
                    description: 'Adjusted interest rate based on credit score'
                },
                {
                    id: 'monthlyInterestRate',
                    name: 'monthlyInterestRate',
                    label: 'Monthly Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'interestRate / 12',
                    order: 13,
                    description: 'Monthly interest rate for calculations'
                },
                {
                    id: 'balloonAmount',
                    name: 'balloonAmount',
                    label: 'Balloon Payment Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'financedAmount * balloonPercent',
                    order: 14,
                    description: 'Balloon payment amount at end of term'
                },
                {
                    id: 'amortizedAmount',
                    name: 'amortizedAmount',
                    label: 'Amortized Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'financedAmount - balloonAmount',
                    order: 15,
                    description: 'Amount to be amortized over the loan term'
                },
                {
                    id: 'tenor12',
                    name: 'tenor12',
                    label: '12 Months Tenor',
                    type: 'formula',
                    format: 'integer',
                    value: 12,
                    formula: '12',
                    order: 16,
                    description: '12-month loan term'
                },
                {
                    id: 'tenor24',
                    name: 'tenor24',
                    label: '24 Months Tenor',
                    type: 'formula',
                    format: 'integer',
                    value: 24,
                    formula: '24',
                    order: 17,
                    description: '24-month loan term'
                },
                {
                    id: 'tenor36',
                    name: 'tenor36',
                    label: '36 Months Tenor',
                    type: 'formula',
                    format: 'integer',
                    value: 36,
                    formula: '36',
                    order: 18,
                    description: '36-month loan term'
                },
                {
                    id: 'monthlyPayment12',
                    name: 'monthlyPayment12',
                    label: 'Monthly Payment (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 12, -amortizedAmount)',
                    order: 19,
                    description: 'Monthly payment for 12-month tenor (amortized portion only)'
                },
                {
                    id: 'monthlyPayment24',
                    name: 'monthlyPayment24',
                    label: 'Monthly Payment (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 24, -amortizedAmount)',
                    order: 20,
                    description: 'Monthly payment for 24-month tenor (amortized portion only)'
                },
                {
                    id: 'monthlyPayment36',
                    name: 'monthlyPayment36',
                    label: 'Monthly Payment (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 36, -amortizedAmount)',
                    order: 21,
                    description: 'Monthly payment for 36-month tenor (amortized portion only)'
                },
                {
                    id: 'totalInterest12',
                    name: 'totalInterest12',
                    label: 'Total Interest (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: '(monthlyPayment12 * 12) - amortizedAmount',
                    order: 22,
                    description: 'Total interest paid over 12 months'
                },
                {
                    id: 'totalInterest24',
                    name: 'totalInterest24',
                    label: 'Total Interest (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: '(monthlyPayment24 * 24) - amortizedAmount',
                    order: 23,
                    description: 'Total interest paid over 24 months'
                },
                {
                    id: 'totalInterest36',
                    name: 'totalInterest36',
                    label: 'Total Interest (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: '(monthlyPayment36 * 36) - amortizedAmount',
                    order: 24,
                    description: 'Total interest paid over 36 months'
                },
                {
                    id: 'totalPayment12',
                    name: 'totalPayment12',
                    label: 'Total Payment (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + (monthlyPayment12 * 12) + balloonAmount + processingFee',
                    order: 25,
                    description: 'Total payment including down payment, monthly payments, balloon, and fees'
                },
                {
                    id: 'totalPayment24',
                    name: 'totalPayment24',
                    label: 'Total Payment (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + (monthlyPayment24 * 24) + balloonAmount + processingFee',
                    order: 26,
                    description: 'Total payment including down payment, monthly payments, balloon, and fees'
                },
                {
                    id: 'totalPayment36',
                    name: 'totalPayment36',
                    label: 'Total Payment (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + (monthlyPayment36 * 36) + balloonAmount + processingFee',
                    order: 27,
                    description: 'Total payment including down payment, monthly payments, balloon, and fees'
                },
                {
                    id: 'insuranceAmount',
                    name: 'insuranceAmount',
                    label: 'Insurance Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'financedAmount * insuranceRate',
                    order: 28,
                    description: 'Insurance amount for the loan'
                },
                {
                    id: 'debtRatio12',
                    name: 'debtRatio12',
                    label: 'Debt Ratio (12m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(monthlyPayment12 / monthlyIncome) * 100',
                    order: 29,
                    description: 'Debt-to-income ratio for 12-month tenor'
                },
                {
                    id: 'debtRatio24',
                    name: 'debtRatio24',
                    label: 'Debt Ratio (24m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(monthlyPayment24 / monthlyIncome) * 100',
                    order: 30,
                    description: 'Debt-to-income ratio for 24-month tenor'
                },
                {
                    id: 'debtRatio36',
                    name: 'debtRatio36',
                    label: 'Debt Ratio (36m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(monthlyPayment36 / monthlyIncome) * 100',
                    order: 31,
                    description: 'Debt-to-income ratio for 36-month tenor'
                },
                {
                    id: 'balloonToIncomeRatio',
                    name: 'balloonToIncomeRatio',
                    label: 'Balloon to Income Ratio',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(balloonAmount / monthlyIncome) * 100',
                    order: 32,
                    description: 'Balloon payment as percentage of monthly income'
                },
                {
                    id: 'isApproved12',
                    name: 'isApproved12',
                    label: 'Approved (12m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'debtRatio12 <= 40 ? 1 : 0',
                    order: 33,
                    description: 'Loan approval status for 12-month tenor (40% DTI max)'
                },
                {
                    id: 'isApproved24',
                    name: 'isApproved24',
                    label: 'Approved (24m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'debtRatio24 <= 40 ? 1 : 0',
                    order: 34,
                    description: 'Loan approval status for 24-month tenor (40% DTI max)'
                },
                {
                    id: 'isApproved36',
                    name: 'isApproved36',
                    label: 'Approved (36m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'debtRatio36 <= 40 ? 1 : 0',
                    order: 35,
                    description: 'Loan approval status for 36-month tenor (40% DTI max)'
                },
                {
                    id: 'effectiveInterestRate12',
                    name: 'effectiveInterestRate12',
                    label: 'Effective Interest Rate (12m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'RATE(12, monthlyPayment12, -amortizedAmount, balloonAmount) * 12',
                    order: 36,
                    description: 'Effective annual interest rate for 12-month tenor'
                },
                {
                    id: 'effectiveInterestRate24',
                    name: 'effectiveInterestRate24',
                    label: 'Effective Interest Rate (24m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'RATE(24, monthlyPayment24, -amortizedAmount, balloonAmount) * 12',
                    order: 37,
                    description: 'Effective annual interest rate for 24-month tenor'
                },
                {
                    id: 'effectiveInterestRate36',
                    name: 'effectiveInterestRate36',
                    label: 'Effective Interest Rate (36m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'RATE(36, monthlyPayment36, -amortizedAmount, balloonAmount) * 12',
                    order: 38,
                    description: 'Effective annual interest rate for 36-month tenor'
                }
            ],
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
    };

    const createDynamicInterestRateTemplate = (id: string): Product => {
        return {
            id,
            name: 'Dynamic Interest Rate Template',
            description: 'Loan calculation with real-time interest rates from external data sources and market-based adjustments',
            parameters: [
                // Input Parameters
                {
                    id: 'loanAmount',
                    name: 'loanAmount',
                    label: 'Loan Amount',
                    type: 'input',
                    format: 'currency',
                    value: 300000000,
                    order: 1,
                    required: true,
                    description: 'Total loan amount to be financed'
                },
                {
                    id: 'downPaymentPercent',
                    name: 'downPaymentPercent',
                    label: 'Down Payment (%)',
                    type: 'input',
                    format: 'percentage',
                    value: 0.15,
                    order: 2,
                    required: true,
                    description: 'Down payment percentage (15% = 0.15)'
                },
                {
                    id: 'creditScore',
                    name: 'creditScore',
                    label: 'Credit Score',
                    type: 'input',
                    format: 'integer',
                    value: 750,
                    order: 3,
                    required: true,
                    description: 'Borrower credit score (300-850)'
                },
                {
                    id: 'monthlyIncome',
                    name: 'monthlyIncome',
                    label: 'Monthly Income',
                    type: 'input',
                    format: 'currency',
                    value: 15000000,
                    order: 4,
                    required: true,
                    description: 'Monthly income of the borrower'
                },
                {
                    id: 'loanType',
                    name: 'loanType',
                    label: 'Loan Type',
                    type: 'input',
                    format: 'decimal',
                    value: 1,
                    order: 5,
                    required: true,
                    description: 'Loan type: 1=prime, 2=subprime, 3=government'
                },
                // External Data Source Parameters
                {
                    id: 'marketPrimeRate',
                    name: 'marketPrimeRate',
                    label: 'Market Prime Rate',
                    type: 'datasource',
                    format: 'percentage',
                    value: 0.0825,
                    order: 6,
                    description: 'Real-time prime rate from central bank or financial institution',
                    dataSource: {
                        type: 'api',
                        url: 'https://api.example.com/rates/prime',
                        method: 'GET',
                        headers: { 'Authorization': 'Bearer ${API_KEY}' },
                        refreshInterval: 3600, // 1 hour
                        cacheDuration: 1800, // 30 minutes
                        mapping: { 'prime_rate': 'value' }
                    }
                },
                {
                    id: 'marketLiborRate',
                    name: 'marketLiborRate',
                    label: 'Market LIBOR Rate',
                    type: 'datasource',
                    format: 'percentage',
                    value: 0.055,
                    order: 7,
                    description: 'Real-time LIBOR rate for international benchmark',
                    dataSource: {
                        type: 'api',
                        url: 'https://api.example.com/rates/libor',
                        method: 'GET',
                        headers: { 'Authorization': 'Bearer ${API_KEY}' },
                        refreshInterval: 3600,
                        cacheDuration: 1800,
                        mapping: { 'libor_rate': 'value' }
                    }
                },
                {
                    id: 'marketTreasuryRate',
                    name: 'marketTreasuryRate',
                    label: 'Treasury Rate (10Y)',
                    type: 'datasource',
                    format: 'percentage',
                    value: 0.045,
                    order: 8,
                    description: '10-year Treasury rate for risk-free benchmark',
                    dataSource: {
                        type: 'api',
                        url: 'https://api.example.com/rates/treasury/10y',
                        method: 'GET',
                        headers: { 'Authorization': 'Bearer ${API_KEY}' },
                        refreshInterval: 3600,
                        cacheDuration: 1800,
                        mapping: { 'treasury_rate': 'value' }
                    }
                },
                {
                    id: 'marketInflationRate',
                    name: 'marketInflationRate',
                    label: 'Inflation Rate',
                    type: 'datasource',
                    format: 'percentage',
                    value: 0.032,
                    order: 9,
                    description: 'Current inflation rate for real interest rate calculation',
                    dataSource: {
                        type: 'api',
                        url: 'https://api.example.com/economic/inflation',
                        method: 'GET',
                        headers: { 'Authorization': 'Bearer ${API_KEY}' },
                        refreshInterval: 86400, // 24 hours
                        cacheDuration: 43200, // 12 hours
                        mapping: { 'inflation_rate': 'value' }
                    }
                },
                // Fixed Variables
                {
                    id: 'riskAdjustmentFactor',
                    name: 'riskAdjustmentFactor',
                    label: 'Risk Adjustment Factor',
                    type: 'variable',
                    format: 'decimal',
                    value: 0.0002,
                    order: 10,
                    description: 'Risk adjustment per credit score point'
                },
                {
                    id: 'processingFee',
                    name: 'processingFee',
                    label: 'Processing Fee',
                    type: 'variable',
                    format: 'currency',
                    value: 2000000,
                    order: 11,
                    description: 'Loan processing fee'
                },
                {
                    id: 'insuranceRate',
                    name: 'insuranceRate',
                    label: 'Insurance Rate',
                    type: 'variable',
                    format: 'percentage',
                    value: 0.012,
                    order: 12,
                    description: 'Insurance rate for the loan'
                },
                // Calculation Formulas
                {
                    id: 'downPaymentAmount',
                    name: 'downPaymentAmount',
                    label: 'Down Payment Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'loanAmount * downPaymentPercent',
                    order: 13,
                    description: 'Down payment amount in currency'
                },
                {
                    id: 'financedAmount',
                    name: 'financedAmount',
                    label: 'Financed Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'loanAmount - downPaymentAmount',
                    order: 14,
                    description: 'Amount to be financed'
                },
                {
                    id: 'baseInterestRate',
                    name: 'baseInterestRate',
                    label: 'Base Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'loanType === 1 ? marketPrimeRate : loanType === 2 ? marketPrimeRate + 0.03 : marketTreasuryRate + 0.015',
                    order: 15,
                    description: 'Base interest rate based on loan type and market rates'
                },
                {
                    id: 'creditRiskAdjustment',
                    name: 'creditRiskAdjustment',
                    label: 'Credit Risk Adjustment',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(850 - creditScore) * riskAdjustmentFactor',
                    order: 16,
                    description: 'Interest rate adjustment based on credit score'
                },
                {
                    id: 'marketRiskPremium',
                    name: 'marketRiskPremium',
                    label: 'Market Risk Premium',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'marketPrimeRate - marketTreasuryRate',
                    order: 17,
                    description: 'Market risk premium (prime rate - treasury rate)'
                },
                {
                    id: 'realInterestRate',
                    name: 'realInterestRate',
                    label: 'Real Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'baseInterestRate - marketInflationRate',
                    order: 18,
                    description: 'Real interest rate (nominal - inflation)'
                },
                {
                    id: 'finalInterestRate',
                    name: 'finalInterestRate',
                    label: 'Final Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'baseInterestRate + creditRiskAdjustment',
                    order: 19,
                    description: 'Final interest rate including all adjustments'
                },
                {
                    id: 'monthlyInterestRate',
                    name: 'monthlyInterestRate',
                    label: 'Monthly Interest Rate',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'finalInterestRate / 12',
                    order: 20,
                    description: 'Monthly interest rate for calculations'
                },
                {
                    id: 'tenor12',
                    name: 'tenor12',
                    label: '12 Months Tenor',
                    type: 'formula',
                    format: 'integer',
                    value: 12,
                    formula: '12',
                    order: 21,
                    description: '12-month loan term'
                },
                {
                    id: 'tenor24',
                    name: 'tenor24',
                    label: '24 Months Tenor',
                    type: 'formula',
                    format: 'integer',
                    value: 24,
                    formula: '24',
                    order: 22,
                    description: '24-month loan term'
                },
                {
                    id: 'tenor36',
                    name: 'tenor36',
                    label: '36 Months Tenor',
                    type: 'formula',
                    format: 'integer',
                    value: 36,
                    formula: '36',
                    order: 23,
                    description: '36-month loan term'
                },
                {
                    id: 'monthlyPayment12',
                    name: 'monthlyPayment12',
                    label: 'Monthly Payment (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 12, -financedAmount)',
                    order: 24,
                    description: 'Monthly payment for 12-month tenor'
                },
                {
                    id: 'monthlyPayment24',
                    name: 'monthlyPayment24',
                    label: 'Monthly Payment (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 24, -financedAmount)',
                    order: 25,
                    description: 'Monthly payment for 24-month tenor'
                },
                {
                    id: 'monthlyPayment36',
                    name: 'monthlyPayment36',
                    label: 'Monthly Payment (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'PMT(monthlyInterestRate, 36, -financedAmount)',
                    order: 26,
                    description: 'Monthly payment for 36-month tenor'
                },
                {
                    id: 'totalInterest12',
                    name: 'totalInterest12',
                    label: 'Total Interest (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: '(monthlyPayment12 * 12) - financedAmount',
                    order: 27,
                    description: 'Total interest paid over 12 months'
                },
                {
                    id: 'totalInterest24',
                    name: 'totalInterest24',
                    label: 'Total Interest (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: '(monthlyPayment24 * 24) - financedAmount',
                    order: 28,
                    description: 'Total interest paid over 24 months'
                },
                {
                    id: 'totalInterest36',
                    name: 'totalInterest36',
                    label: 'Total Interest (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: '(monthlyPayment36 * 36) - financedAmount',
                    order: 29,
                    description: 'Total interest paid over 36 months'
                },
                {
                    id: 'totalPayment12',
                    name: 'totalPayment12',
                    label: 'Total Payment (12m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + (monthlyPayment12 * 12) + processingFee',
                    order: 30,
                    description: 'Total payment including down payment, monthly payments, and fees'
                },
                {
                    id: 'totalPayment24',
                    name: 'totalPayment24',
                    label: 'Total Payment (24m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + (monthlyPayment24 * 24) + processingFee',
                    order: 31,
                    description: 'Total payment including down payment, monthly payments, and fees'
                },
                {
                    id: 'totalPayment36',
                    name: 'totalPayment36',
                    label: 'Total Payment (36m)',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'downPaymentAmount + (monthlyPayment36 * 36) + processingFee',
                    order: 32,
                    description: 'Total payment including down payment, monthly payments, and fees'
                },
                {
                    id: 'insuranceAmount',
                    name: 'insuranceAmount',
                    label: 'Insurance Amount',
                    type: 'formula',
                    format: 'currency',
                    value: 0,
                    formula: 'financedAmount * insuranceRate',
                    order: 33,
                    description: 'Insurance amount for the loan'
                },
                {
                    id: 'debtRatio12',
                    name: 'debtRatio12',
                    label: 'Debt Ratio (12m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(monthlyPayment12 / monthlyIncome) * 100',
                    order: 34,
                    description: 'Debt-to-income ratio for 12-month tenor'
                },
                {
                    id: 'debtRatio24',
                    name: 'debtRatio24',
                    label: 'Debt Ratio (24m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(monthlyPayment24 / monthlyIncome) * 100',
                    order: 35,
                    description: 'Debt-to-income ratio for 24-month tenor'
                },
                {
                    id: 'debtRatio36',
                    name: 'debtRatio36',
                    label: 'Debt Ratio (36m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: '(monthlyPayment36 / monthlyIncome) * 100',
                    order: 36,
                    description: 'Debt-to-income ratio for 36-month tenor'
                },
                {
                    id: 'isApproved12',
                    name: 'isApproved12',
                    label: 'Approved (12m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'debtRatio12 <= 40 ? 1 : 0',
                    order: 37,
                    description: 'Loan approval status for 12-month tenor (40% DTI max)'
                },
                {
                    id: 'isApproved24',
                    name: 'isApproved24',
                    label: 'Approved (24m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'debtRatio24 <= 40 ? 1 : 0',
                    order: 38,
                    description: 'Loan approval status for 24-month tenor (40% DTI max)'
                },
                {
                    id: 'isApproved36',
                    name: 'isApproved36',
                    label: 'Approved (36m)',
                    type: 'formula',
                    format: 'decimal',
                    value: 0,
                    formula: 'debtRatio36 <= 40 ? 1 : 0',
                    order: 39,
                    description: 'Loan approval status for 36-month tenor (40% DTI max)'
                },
                {
                    id: 'effectiveInterestRate12',
                    name: 'effectiveInterestRate12',
                    label: 'Effective Interest Rate (12m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'RATE(12, monthlyPayment12, -financedAmount) * 12',
                    order: 40,
                    description: 'Effective annual interest rate for 12-month tenor'
                },
                {
                    id: 'effectiveInterestRate24',
                    name: 'effectiveInterestRate24',
                    label: 'Effective Interest Rate (24m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'RATE(24, monthlyPayment24, -financedAmount) * 12',
                    order: 41,
                    description: 'Effective annual interest rate for 24-month tenor'
                },
                {
                    id: 'effectiveInterestRate36',
                    name: 'effectiveInterestRate36',
                    label: 'Effective Interest Rate (36m)',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'RATE(36, monthlyPayment36, -financedAmount) * 12',
                    order: 42,
                    description: 'Effective annual interest rate for 36-month tenor'
                },
                {
                    id: 'rateSpread',
                    name: 'rateSpread',
                    label: 'Rate Spread vs Treasury',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'finalInterestRate - marketTreasuryRate',
                    order: 43,
                    description: 'Spread between loan rate and risk-free rate'
                },
                {
                    id: 'realCostOfBorrowing',
                    name: 'realCostOfBorrowing',
                    label: 'Real Cost of Borrowing',
                    type: 'formula',
                    format: 'percentage',
                    value: 0,
                    formula: 'finalInterestRate - marketInflationRate',
                    order: 44,
                    description: 'Real cost of borrowing (nominal rate - inflation)'
                }
            ],
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };
    };

    useEffect(() => {
        loadProduct();
    }, [loadProduct]);



    const handleSave = async () => {
        if (!product) return;
        
        try {
            setSaving(true);
            
            const productData = {
                name: product.name,
                description: product.description,
                parameters: product.parameters,
                is_active: product.is_active
            };
            
            let savedProduct;
            
            if (productId === 'new') {
                // Create new product
                savedProduct = await productService.createProduct(productData);
            } else {
                // Update existing product
                savedProduct = await productService.updateProduct(productId, productData);
            }
            
            setProduct(savedProduct);
            
            // Update URL if this was a new product
            if (productId === 'new' && savedProduct.id) {
                router.replace(`/dashboard/products/${savedProduct.id}`);
            }
            
            showSnackbar('Product saved successfully!', 'success');
        } catch (error) {
            const errorMessage = (error as Error).message;
            setError(errorMessage);
            showSnackbar(`Save failed: ${errorMessage}`, 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleParameterChange = useCallback((paramId: string, field: string, value: string | number) => {
        if (!product || !product.parameters) return;
        
        const updatedParameters = product.parameters.map(param => 
            param.id === paramId ? { ...param, [field]: value } : param
        );
        
        setProduct({ ...product, parameters: updatedParameters });
        
        // Recalculate if it's a value change
        if (field === 'value') {
            calculateResults(updatedParameters);
        }
    }, [calculateResults, product]);

    const handleDataSourceChange = (paramId: string, dataSource: Parameter['dataSource']) => {
        if (!product || !product.parameters) return;

        const updatedParameters = product.parameters.map(param =>
            param.id === paramId ? { ...param, dataSource } : param
        );

        setProduct({ ...product, parameters: updatedParameters });
    };

    const handleDragEnd = useCallback((event: DragEndEvent) => {
        const { active, over } = event;

        if (!product || !product.parameters || !over || active.id === over.id) {
            return;
        }

        const oldIndex = product.parameters.findIndex(param => param.id === active.id);
        const newIndex = product.parameters.findIndex(param => param.id === over.id);

        if (oldIndex !== -1 && newIndex !== -1) {
            const newParameters = arrayMove(product.parameters, oldIndex, newIndex);

            // Update order property for all parameters
            const updatedParameters = newParameters.map((param, index) => ({
                ...param,
                order: index + 1
            }));

            setProduct({
                ...product,
                parameters: updatedParameters
            });

            // Show feedback to user
            showSnackbar('Parameters reordered successfully!', 'success');
        }
    }, [product, showSnackbar]);

    // Data Source Functions
    const fetchDataSourceValue = useCallback(async (param: Parameter) => {
        if (!param.dataSource) return;

        setDataSourceLoading(prev => ({ ...prev, [param.id]: true }));
        setDataSourceErrors(prev => ({ ...prev, [param.id]: '' }));

        try {
            let result: number | null = null;

            // Create comprehensive context with all parameter values
            const context: { [key: string]: number } = {};
            if (product?.parameters) {
                product.parameters.forEach(p => {
                    if (p.type === 'input' || p.type === 'variable' || p.type === 'datasource') {
                        context[p.name] = Number(p.value);
                    }
                });
            }

            switch (param.dataSource.type) {
                case 'api':
                    if (param.dataSource.url) {
                        // Replace variables in URL with actual values
                        let url = param.dataSource.url;
                        Object.entries(context).forEach(([name, value]) => {
                            const regex = new RegExp(`\\{${name}\\}`, 'g');
                            url = url.replace(regex, String(value));
                        });

                        const response = await fetch(url, {
                            method: param.dataSource.method || 'GET',
                            headers: param.dataSource.headers || {},
                            body: param.dataSource.body || undefined,
                        });

                        if (!response.ok) {
                            throw new Error(`API Error: ${response.status} ${response.statusText}`);
                        }

                        const responseData = await response.json();

                        // Apply mapping if provided
                        if (param.dataSource.mapping) {
                            let mappedValue = responseData;
                            for (const [path] of Object.entries(param.dataSource.mapping)) {
                                const keys = path.split('.');
                                let current: unknown = mappedValue;
                                for (const key of keys) {
                                    if (current && typeof current === 'object') {
                                        current = (current as Record<string, unknown>)[key];
                                    } else {
                                        current = undefined;
                                        break;
                                    }
                                }
                                mappedValue = current;
                            }
                            result = Number(mappedValue);
                        } else {
                            result = Number(responseData);
                        }
                    }
                    break;

                case 'calculation':
                    if (param.dataSource.calculation) {
                        // Add mathematical functions to context
                        const mathFunctions = {
                            Math: Math,
                            max: Math.max,
                            min: Math.min,
                            round: Math.round,
                            floor: Math.floor,
                            ceil: Math.ceil,
                            abs: Math.abs,
                            pow: Math.pow,
                            sqrt: Math.sqrt,
                            log: Math.log,
                            exp: Math.exp,
                            sin: Math.sin,
                            cos: Math.cos,
                            tan: Math.tan,
                            PI: Math.PI,
                            E: Math.E
                        };

                        // Enhanced calculation evaluation with mathematical functions
                        let calculation = param.dataSource.calculation;

                        // Replace variable names with values
                        Object.entries(context).forEach(([name, value]) => {
                            const regex = new RegExp(`\\b${name}\\b`, 'g');
                            calculation = calculation.replace(regex, String(value));
                        });

                        // Evaluate with mathematical functions available
                        result = Function(...Object.keys(mathFunctions), `"use strict"; return (${calculation})`)(...Object.values(mathFunctions));
                    }
                    break;

                case 'database':
                    if (param.dataSource.query) {
                        try {
                            // Replace variables in query with actual values
                            let query = param.dataSource.query;
                            Object.entries(context).forEach(([name, value]) => {
                                const regex = new RegExp(`\\{${name}\\}`, 'g');
                                query = query.replace(regex, String(value));
                            });

                            // Simulate database lookup with realistic scenarios
                            if (query.includes('interest_rate') || query.includes('rate')) {
                                // Interest rate lookup based on credit score and loan type
                                const creditScore = context['creditScore'] || 720;
                                const loanAmount = context['loanAmount'] || 100000;
                                const baseRate = 0.05;
                                const riskAdjustment = Math.max(0, (850 - creditScore) * 0.0001);
                                const amountAdjustment = loanAmount > 500000 ? 0.001 : 0;
                                result = baseRate + riskAdjustment + amountAdjustment;
                            } else if (query.includes('loan_limit') || query.includes('max_amount')) {
                                // Loan limit lookup based on income and credit score
                                const income = context['income'] || 50000;
                                const creditScore = context['creditScore'] || 720;
                                const multiplier = creditScore >= 750 ? 5 : creditScore >= 700 ? 4 : 3;
                                result = income * multiplier;
                            } else if (query.includes('risk_score') || query.includes('risk')) {
                                // Risk score calculation
                                const creditScore = context['creditScore'] || 720;
                                const income = context['income'] || 50000;
                                const debtRatio = context['debtRatio'] || 0.3;

                                let riskScore = 100;
                                riskScore -= (creditScore - 300) / 5.5; // Credit score impact
                                riskScore += (debtRatio * 50); // Debt ratio impact
                                riskScore += Math.max(0, (50000 - income) / 1000); // Income impact

                                result = Math.max(0, Math.min(100, riskScore));
                            } else if (query.includes('approval_probability') || query.includes('approval')) {
                                // Approval probability calculation
                                const creditScore = context['creditScore'] || 720;
                                const income = context['income'] || 50000;
                                const debtRatio = context['debtRatio'] || 0.3;

                                let probability = 0.8; // Base probability
                                probability += (creditScore - 650) * 0.001; // Credit score bonus
                                probability -= debtRatio * 0.3; // Debt ratio penalty
                                probability += Math.min(0.1, (income - 30000) / 200000); // Income bonus

                                result = Math.max(0, Math.min(1, probability));
                            } else {
                                // Default database lookup simulation
                                result = Math.random() * 0.1 + 0.02; // Random rate between 2-12%
                            }
                        } catch (dbError) {
                            throw new Error(`Database query error: ${(dbError as Error).message}`);
                        }
                    }
                    break;

                case 'file':
                    if (param.dataSource.url) {
                        // Replace variables in file path
                        let filePath = param.dataSource.url;
                        Object.entries(context).forEach(([name, value]) => {
                            const regex = new RegExp(`\\{${name}\\}`, 'g');
                            filePath = filePath.replace(regex, String(value));
                        });

                        // Simulate file reading with realistic scenarios
                        if (filePath.includes('rates.json') || filePath.includes('interest')) {
                            // Interest rate from file
                            const creditScore = context['creditScore'] || 720;
                            const baseRate = 0.045;
                            const adjustment = Math.max(0, (850 - creditScore) * 0.0001);
                            result = baseRate + adjustment;
                        } else if (filePath.includes('limits.json') || filePath.includes('limit')) {
                            // Loan limits from file
                            const income = context['income'] || 50000;
                            const creditScore = context['creditScore'] || 720;
                            const multiplier = creditScore >= 750 ? 5 : creditScore >= 700 ? 4 : 3;
                            result = income * multiplier;
                        } else if (filePath.includes('fees.json') || filePath.includes('fee')) {
                            // Processing fees from file
                            const loanAmount = context['loanAmount'] || 100000;
                            result = Math.min(loanAmount * 0.01, 5000); // 1% up to $5000
                        } else {
                            // Default file value
                            result = Math.random() * 1000;
                        }
                    }
                    break;
            }

            if (result !== null && result !== undefined) {
                handleParameterChange(param.id, 'value', Number(result));
                showSnackbar(`Data source updated for ${param.label}`, 'success');

                // Trigger recalculation of formulas that depend on this parameter
                if (product?.parameters) {
                    calculateResults(product.parameters);
                }
            }

        } catch (error) {
            const errorMessage = `Failed to fetch data for ${param.label}: ${(error as Error).message}`;
            setDataSourceErrors(prev => ({ ...prev, [param.id]: errorMessage }));
            showSnackbar(errorMessage, 'error');
        } finally {
            setDataSourceLoading(prev => ({ ...prev, [param.id]: false }));
        }
    }, [product?.parameters, handleParameterChange, showSnackbar, calculateResults]);

    // Helper function to validate data source configuration
    const validateDataSource = (param: Parameter): string[] => {
        const errors: string[] = [];

        if (!param.dataSource) {
            errors.push('Data source configuration is required');
            return errors;
        }

        switch (param.dataSource.type) {
            case 'api':
                if (!param.dataSource.url) {
                    errors.push('API URL is required');
                }
                break;
            case 'calculation':
                if (!param.dataSource.calculation) {
                    errors.push('Calculation formula is required');
                } else {
                    // Check for missing variables in calculation
                    const missingVars = checkMissingVariables(param.dataSource.calculation, {});
                    if (missingVars.length > 0) {
                        errors.push(`Missing variables in calculation: ${missingVars.join(', ')}`);
                    }
                }
                break;
            case 'database':
                if (!param.dataSource.query) {
                    errors.push('Database query is required');
                } else {
                    // Check for missing variables in query
                    const queryVars = param.dataSource.query.match(/\{([^}]+)\}/g) || [];
                    const requiredVars = queryVars.map(v => v.slice(1, -1));
                    if (product?.parameters) {
                        const availableVars = product.parameters
                            .filter(p => p.type === 'input' || p.type === 'variable')
                            .map(p => p.name);
                        const missingVars = requiredVars.filter(v => !availableVars.includes(v));
                        if (missingVars.length > 0) {
                            errors.push(`Missing variables in query: ${missingVars.join(', ')}`);
                        }
                    }
                }
                break;
            case 'file':
                if (!param.dataSource.url) {
                    errors.push('File path is required');
                }
                break;
        }

        return errors;
    };

    const addParameter = (type: 'input' | 'variable' | 'formula' | 'datasource') => {
        if (!product || !product.parameters) return;
        
        // Find the minimum order for this type to place new parameter at the top
        const existingParamsOfType = product.parameters.filter(p => p.type === type);
        const minOrder = existingParamsOfType.length > 0 
            ? Math.min(...existingParamsOfType.map(p => p.order))
            : 1;
        
        // Shift existing parameters of this type down by 1
        const updatedParameters = product.parameters.map(param => {
            if (param.type === type) {
                return { ...param, order: param.order + 1 };
            }
            return param;
        });
        
        const newParam: Parameter = {
            id: `param_${Date.now()}`,
            name: `new_${type}`,
            label: `New ${type}`,
            type,
            format: 'decimal',
            value: type === 'formula' ? 0 : 1,
            formula: type === 'formula' ? '1' : undefined,
            dataSource: type === 'datasource' ? {
                type: 'api',
                url: '',
                method: 'GET',
                headers: {},
                refreshInterval: 3600,
                cacheDuration: 1800,
                mapping: {}
            } : undefined,
            order: minOrder
        };
        
        setProduct({
            ...product,
            parameters: [...updatedParameters, newParam]
        });
        
        // Set the newly added parameter for focus
        setNewlyAddedParamId(newParam.id);
        
        // Clear the focus after a delay
        setTimeout(() => {
            setNewlyAddedParamId(null);
        }, 3000);
    };

    const removeParameter = (paramId: string) => {
        if (!product || !product.parameters) return;
        
        const updatedParameters = product.parameters.filter(param => param.id !== paramId);
        setProduct({ ...product, parameters: updatedParameters });
        calculateResults(updatedParameters);
    };

    const formatValue = (value: number | string, format: string) => {
        const numValue = Number(value);
        switch (format) {
            case 'currency':
                return new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: 'IDR',
                    minimumFractionDigits: 0
                }).format(numValue);
            case 'percentage':
                return `${(numValue * 100).toFixed(2)}%`;
            case 'integer':
                return Math.round(numValue).toString();
            case 'decimal':
                return numValue.toFixed(2);
            default:
                return value.toString();
        }
    };

    const renderParameterSection = (type: 'input' | 'variable' | 'formula' | 'datasource', title: string, description: string) => {
        const parameters = product?.parameters?.filter(p => p.type === type).sort((a, b) => a.order - b.order) || [];

        const getSectionColor = (type: string) => {
            switch (type) {
                case 'input': return 'primary';
                case 'variable': return 'secondary';
                case 'formula': return 'success';
                case 'datasource': return 'warning';
                default: return 'default';
            }
        };
        
        return (
            <Accordion 
                expanded={expandedSections.includes(type)}
                onChange={(_, isExpanded) => {
                    setExpandedSections(prev => 
                        isExpanded 
                            ? [...prev, type]
                            : prev.filter(section => section !== type)
                    );
                }}
                sx={{
                    '&:before': { display: 'none' },
                    boxShadow: 'none',
                    border: '1px solid #e2e8f0',
                    borderRadius: 0.5,
                    mb: 1,
                    '&.Mui-expanded': {
                        margin: '0 0 8px 0'
                    },
                    '&:not(:last-child)': {
                        mb: 1
                    }
                }}
            >
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    sx={{
                        backgroundColor: '#f8fafc',
                        borderRadius: 0.5,
                        minHeight: '48px',
                        '&.Mui-expanded': {
                            minHeight: '48px'
                        },
                        '& .MuiAccordionSummary-content': {
                            margin: '8px 0'
                        },
                        '&:hover': {
                            backgroundColor: '#f1f5f9'
                        }
                    }}
                >
                    <Box display="flex" alignItems="center" gap={1.5}>
                        <Typography variant="subtitle2" sx={{
                            fontWeight: 600,
                            color: '#334155',
                            fontSize: '0.9rem'
                        }}>
                            {title}
                        </Typography>
                        <Chip
                            label={parameters.length}
                            size="small"
                            sx={{
                                height: '20px',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                backgroundColor: getSectionColor(type) === 'primary' ? '#dbeafe' :
                                    getSectionColor(type) === 'secondary' ? '#f3e8ff' :
                                        getSectionColor(type) === 'success' ? '#dcfce7' : '#fef3c7',
                                color: getSectionColor(type) === 'primary' ? '#1e40af' :
                                    getSectionColor(type) === 'secondary' ? '#7c3aed' :
                                        getSectionColor(type) === 'success' ? '#166534' : '#92400e'
                            }}
                        />
                    </Box>
                </AccordionSummary>
                <AccordionDetails sx={{ pt: 2, pb: 2.5, px: 2.5 }}>
                    <Box>
                        <Typography variant="body2" sx={{
                            color: '#64748b',
                            mb: 2,
                            fontSize: '0.875rem',
                            lineHeight: 1.5
                        }}>
                            {description}
                        </Typography>
                        
                        <Button
                            variant="outlined"
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={() => addParameter(type)}
                            sx={{
                                mb: 2,
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                borderColor: '#cbd5e1',
                                color: '#475569',
                                '&:hover': {
                                    backgroundColor: '#f8fafc',
                                    borderColor: '#94a3b8'
                                }
                            }}
                        >
                            Add {title.slice(0, -1)}
                        </Button>
                        
                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={parameters.map(p => p.id)}
                                strategy={verticalListSortingStrategy}
                            >
                                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                    {parameters.map((param) => (
                                        <SortableParameter
                                            key={param.id}
                                            param={param}
                                            type={type}
                                            getSectionColor={getSectionColor}
                                            handleParameterChange={handleParameterChange}
                                            handleDataSourceChange={handleDataSourceChange}
                                            removeParameter={removeParameter}
                                            fetchDataSourceValue={fetchDataSourceValue}
                                            validateDataSource={validateDataSource}
                                            dataSourceLoading={dataSourceLoading}
                                            dataSourceErrors={dataSourceErrors}
                                            setDataSourceErrors={setDataSourceErrors}
                                            showSnackbar={showSnackbar}
                                            isNewlyAdded={param.id === newlyAddedParamId}
                                            availableParameters={product?.parameters?.filter(p => p.id !== param.id) || []}
                                        />
                            ))}
                        </Box>
                            </SortableContext>
                        </DndContext>
                    </Box>
                </AccordionDetails>
            </Accordion>
        );
    };

    if (loading) {
        return <Box>Loading...</Box>;
    }

    if (!product) {
        return <Box>Product not found</Box>;
    }

    return (
        <Box>
            {/* Clean Header */}
            <Box sx={{
                mb: 2.5,
                backgroundColor: 'white',
                borderRadius: 0.5,
                p: 2.5,
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                border: '1px solid #e2e8f0'
            }}>
                {/* Breadcrumb Navigation */}
                <Box display="flex" alignItems="center" mb={1.5} sx={{ color: 'text.secondary' }}>
                    <Button
                        startIcon={<BackIcon />}
                        onClick={() => router.back()}
                        size="small"
                        sx={{
                            textTransform: 'none',
                            color: '#64748b',
                            fontSize: '0.875rem',
                            fontWeight: 500,
                            '&:hover': { backgroundColor: '#f1f5f9' }
                        }}
                    >
                        Products
                    </Button>
                    <Typography sx={{ mx: 1, color: '#cbd5e1' }}>/</Typography>
                    <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.875rem' }}>
                        Configuration
                    </Typography>
                </Box>

                {/* Product Title & Description */}
                <Box display="flex" alignItems="flex-start" justifyContent="space-between" flexWrap="wrap" gap={2}>
                    <Box flexGrow={1} minWidth={0}>
                    <TextField
                        value={product.name}
                        onChange={(e) => setProduct({ ...product, name: e.target.value })}
                        variant="standard"
                            placeholder="Enter product name..."
                        sx={{ 
                            '& .MuiInput-input': { 
                                    fontSize: '1.875rem',
                                    fontWeight: 700,
                                    color: '#1e293b',
                                    pb: 0.5
                                },
                                '& .MuiInput-underline:before': { borderBottom: 'none' },
                                '& .MuiInput-underline:after': { borderBottom: '2px solid #3b82f6' }
                        }}
                    />
                    <TextField
                        value={product.description || ''}
                        onChange={(e) => setProduct({ ...product, description: e.target.value })}
                        placeholder="Add description..."
                        variant="standard"
                        fullWidth
                            sx={{
                                mt: 0.5,
                                '& .MuiInput-input': {
                                    fontSize: '0.95rem',
                                    color: '#64748b'
                                },
                                '& .MuiInput-underline:before': { borderBottom: 'none' },
                                '& .MuiInput-underline:after': { borderBottom: '1px solid #cbd5e1' }
                            }}
                    />
                </Box>

                    {/* Action Buttons */}
                <Box display="flex" gap={1}>
                    <Button
                        variant="outlined"
                            size="small"
                        startIcon={<CalculateIcon />}
                        onClick={() => product?.parameters && calculateResults(product.parameters)}
                        disabled={calculating}
                            sx={{
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                px: 2
                            }}
                        >
                            {calculating ? 'Computing...' : 'Compute'}
                    </Button>
                    <Button
                        variant="outlined"
                            size="small"
                        startIcon={<ResetIcon />}
                        onClick={() => loadProduct()}
                            sx={{
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem'
                            }}
                    >
                        Reset
                    </Button>
                    <Button
                        variant="contained"
                            size="small"
                        startIcon={<SaveIcon />}
                        onClick={handleSave}
                        disabled={saving}
                            sx={{
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                px: 2.5,
                                backgroundColor: '#3b82f6',
                                '&:hover': { backgroundColor: '#2563eb' }
                            }}
                        >
                            {saving ? 'Saving...' : 'Save'}
                    </Button>
                    </Box>
                </Box>
            </Box>

            {/* Template Selector */}
            <Card sx={{
                mb: 2.5,
                backgroundColor: 'white',
                borderRadius: 0.5,
                border: '1px solid #e2e8f0',
                boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
            }}>
                <CardContent sx={{ p: 2.5 }}>
                    <Typography variant="h6" gutterBottom sx={{
                        fontWeight: 600,
                        color: '#1e293b',
                        fontSize: '1.125rem',
                        mb: 1
                    }}>
                        Quick Templates
                    </Typography>
                    <Typography variant="body2" sx={{
                        color: '#64748b',
                        mb: 2,
                        fontSize: '0.875rem'
                    }}>
                        Choose a pre-configured template to get started
                    </Typography>
                    <Box display="flex" gap={1.5} flexWrap="wrap">
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => {
                                if (product) {
                                    const newProduct = createVehicleLoanTemplate(product.id);
                                    setProduct(newProduct);
                                    if (newProduct.parameters) {
                                        calculateResults(newProduct.parameters);
                                    }
                                    showSnackbar('Vehicle Loan Template loaded!', 'success');
                                }
                            }}
                            sx={{
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                px: 2
                            }}
                        >
                            Vehicle Loan
                        </Button>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => {
                                if (product) {
                                    const newProduct = createMotorcycleLoanTemplate(product.id);
                                    setProduct(newProduct);
                                    if (newProduct.parameters) {
                                        calculateResults(newProduct.parameters);
                                    }
                                    showSnackbar('Motorcycle Loan Template loaded!', 'success');
                                }
                            }}
                            sx={{
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                px: 2
                            }}
                        >
                            Motorcycle Loan
                        </Button>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => {
                                if (product) {
                                    const newProduct = createPersonalLoanTemplate(product.id);
                                    setProduct(newProduct);
                                    if (newProduct.parameters) {
                                        calculateResults(newProduct.parameters);
                                    }
                                    showSnackbar('Personal Loan Template loaded!', 'success');
                                }
                            }}
                            sx={{
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                px: 2
                            }}
                        >
                            Personal Loan
                        </Button>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => {
                                if (product) {
                                    const newProduct = createBalloonPaymentTemplate(product.id);
                                    setProduct(newProduct);
                                    if (newProduct.parameters) {
                                        calculateResults(newProduct.parameters);
                                    }
                                    showSnackbar('Balloon Payment Template loaded!', 'success');
                                }
                            }}
                            sx={{
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                px: 2
                            }}
                        >
                            Balloon Payment
                        </Button>
                        <Button
                            variant="outlined"
                            size="small"
                            onClick={() => {
                                if (product) {
                                    const newProduct = createDynamicInterestRateTemplate(product.id);
                                    setProduct(newProduct);
                                    if (newProduct.parameters) {
                                        calculateResults(newProduct.parameters);
                                    }
                                    showSnackbar('Dynamic Interest Rate Template loaded!', 'success');
                                }
                            }}
                            sx={{
                                borderRadius: 0.5,
                                textTransform: 'none',
                                fontWeight: 500,
                                fontSize: '0.875rem',
                                px: 2
                            }}
                        >
                            Dynamic Interest Rate
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            {error && (
                <Alert
                    severity="error"
                    sx={{
                        mb: 2.5,
                        borderRadius: 0.5,
                        backgroundColor: '#fef2f2',
                        border: '1px solid #fecaca',
                        '& .MuiAlert-icon': { color: '#dc2626' },
                        '& .MuiAlert-message': { fontSize: '0.875rem', color: '#991b1b' }
                    }}
                    onClose={() => setError(null)}
                >
                    <Typography variant="subtitle2" gutterBottom sx={{ color: '#991b1b', fontWeight: 600 }}>
                        {error.includes('Database not set up') ? 'Database Setup Required' : 'Error'}
                    </Typography>
                    <Typography variant="body1" gutterBottom>
                        {error}
                    </Typography>
                    {error.includes('Database not set up') && (
                        <Box mt={1}>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                To fix this issue:
                            </Typography>
                            <Typography variant="body2" component="ol" sx={{ pl: 2, mt: 1 }}>
                                <li>Go to your Supabase dashboard</li>
                                <li>Navigate to SQL Editor</li>
                                <li>Run the migration SQL from MIGRATION_INSTRUCTIONS.md</li>
                                <li>Refresh this page</li>
                            </Typography>
                        </Box>
                    )}
                </Alert>
            )}

            <Box sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', lg: '1.4fr 1fr' },
                gap: 2.5,
                alignItems: 'start'
            }}>
                {/* Parameters Section */}
                <Box sx={{
                    backgroundColor: 'white',
                    borderRadius: 0.5,
                    p: 2.5,
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
                }}>
                    <Typography variant="h6" gutterBottom sx={{
                        fontWeight: 600,
                        color: '#1e293b',
                        mb: 2,
                        fontSize: '1.125rem'
                    }}>
                        Configuration
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                        {renderParameterSection('input', 'Input Parameters', 'User-provided values that can be modified for testing')}
                        {renderParameterSection('variable', 'Fixed Variables', 'Product-specific constants that define the loan product')}
                        {renderParameterSection('datasource', 'Data Source Parameters', 'Parameters populated from external sources or calculated from other parameters')}
                        {renderParameterSection('formula', 'Calculation Formulas', 'Mathematical expressions using available parameters')}
                    </Box>
                </Box>

                {/* Results Section */}
                <Box sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    position: 'sticky',
                    top: 20
                }}>
                    {/* Compute Button */}
                    <Card sx={{
                        borderRadius: 0.5,
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                        background: 'linear-gradient(135deg, #3b82f6 0%, #1e40af 100%)',
                        color: 'white'
                    }}>
                        <CardContent sx={{ p: 2.5 }}>
                            <Box display="flex" alignItems="center" justifyContent="space-between">
                                <Box display="flex" alignItems="center" gap={2}>
                                    <Box sx={{
                                        p: 1,
                                        borderRadius: 0.5,
                                        backgroundColor: 'rgba(255,255,255,0.2)',
                                        color: 'white'
                                    }}>
                                        <CalculateIcon sx={{ fontSize: 20 }} />
                                    </Box>
                <Box>
                                        <Typography variant="subtitle1" sx={{
                                            fontWeight: 600,
                                            color: 'white',
                                            mb: 0.25,
                                            fontSize: '1rem'
                                        }}>
                                            Global Compute
                            </Typography>
                                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.875rem' }}>
                                            Calculate all scenarios
                                        </Typography>
                                    </Box>
                                </Box>
                                <Button
                                    variant="contained"
                                    size="small"
                                    startIcon={<CalculateIcon />}
                                    onClick={() => {
                                        if (product?.parameters) {
                                            // Calculate main results
                                            calculateResults(product.parameters);

                                            // Calculate comparison scenarios
                                            calculateComparison(
                                                product.parameters,
                                                comparisonInputs1,
                                                setComparisonResults1,
                                                setCalculatingComparison1
                                            );

                                            calculateComparison(
                                                product.parameters,
                                                comparisonInputs2,
                                                setComparisonResults2,
                                                setCalculatingComparison2
                                            );

                                            showSnackbar('All scenarios calculated!', 'success');
                                        }
                                    }}
                                    disabled={calculating || calculatingComparison1 || calculatingComparison2}
                                    sx={{
                                        background: 'rgba(255,255,255,0.2)',
                                        color: 'white',
                                        border: '1px solid rgba(255,255,255,0.3)',
                                        borderRadius: 0.5,
                                        textTransform: 'none',
                                        fontWeight: 500,
                                        px: 2.5,
                                        py: 1,
                                        fontSize: '0.875rem',
                                        '&:hover': {
                                            background: 'rgba(255,255,255,0.3)',
                                            borderColor: 'rgba(255,255,255,0.5)'
                                        },
                                        '&:disabled': {
                                            background: 'rgba(255,255,255,0.1)',
                                            color: 'rgba(255,255,255,0.5)'
                                        }
                                    }}
                                >
                                    {calculating || calculatingComparison1 || calculatingComparison2
                                        ? 'Computing...'
                                        : 'Compute All'
                                    }
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>

                    {/* Results Tabs */}
                    <Card sx={{
                        borderRadius: 0.5,
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                        background: 'white',
                        overflow: 'hidden'
                    }}>
                        <CardContent sx={{ p: 0 }}>
                            {/* Tabs Header */}
                            <Box sx={{
                                display: 'flex',
                                borderBottom: '1px solid #e2e8f0',
                                backgroundColor: '#f8fafc'
                            }}>
                                {[
                                    { label: 'Main Results', icon: '📊', color: '#3b82f6' },
                                    { label: 'Scenario A', icon: '🔄', color: '#9333ea' },
                                    { label: 'Scenario B', icon: '⚡', color: '#059669' }
                                ].map((tab, index) => (
                                    <Button
                                        key={index}
                                        onClick={() => setActiveCard(index)}
                                        sx={{
                                            flex: 1,
                                            py: 1.5,
                                            px: 2,
                                            borderRadius: 0,
                                            textTransform: 'none',
                                            fontWeight: 500,
                                            fontSize: '0.875rem',
                                            color: activeCard === index ? 'white' : '#64748b',
                                            backgroundColor: activeCard === index
                                                ? tab.color
                                                : 'transparent',
                                            borderBottom: activeCard === index
                                                ? `2px solid ${tab.color}`
                                                : '2px solid transparent',
                                            '&:hover': {
                                                backgroundColor: activeCard === index
                                                    ? tab.color
                                                    : '#f1f5f9'
                                            }
                                        }}
                                    >
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Typography variant="body2">{tab.icon}</Typography>
                                            <Typography variant="body2">{tab.label}</Typography>
                                        </Box>
                                    </Button>
                                ))}
                            </Box>

                            {/* Tab Content */}
                            <Box sx={{ p: 2.5, minHeight: 400 }}>
                                {activeCard === 0 && (
                                    <Box>
                                        {/* Main Results Content */}
                                        <Box display="flex" alignItems="center" gap={2} mb={3}>
                                            <Box sx={{
                                                p: 1.5,
                                                borderRadius: 0.5,
                                                backgroundColor: '#dbeafe',
                                                color: '#1e40af'
                                            }}>
                                                <CalculateIcon sx={{ fontSize: 20 }} />
                                            </Box>
                                            <Box>
                                                <Typography variant="subtitle1" sx={{
                                                    fontWeight: 600,
                                                    color: '#1e293b',
                                                    mb: 0.25,
                                                    fontSize: '1.125rem'
                                                }}>
                                                    Loan Summary
                                                </Typography>
                                                <Typography variant="body2" sx={{ color: '#64748b', fontSize: '0.875rem' }}>
                                                    Your calculated loan details
                                                </Typography>
                                            </Box>
                                        </Box>

                                        {/* Key Results Grid */}
                                        <Box sx={{
                                            display: 'grid',
                                            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                            gap: 2,
                                            mb: 3
                                        }}>
                                            {product?.parameters
                                                ?.filter(p => p.type === 'formula' && (
                                                    p.name.includes('monthlyPayment') ||
                                                    p.name.includes('totalFirstPayment') ||
                                                    p.name.includes('loanAmount') ||
                                                    p.name.includes('ltv') ||
                                                    p.name.includes('downPaymentAmount')
                                                ))
                                                .sort((a, b) => a.order - b.order)
                                                .slice(0, 6)
                                                .map((param) => (
                                                    <Box key={param.id} sx={{
                                                        p: 2,
                                                        borderRadius: 0.5,
                                                        backgroundColor: 'white',
                                                        border: '1px solid #f1f5f9',
                                                        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
                                                        transition: 'all 0.2s ease',
                                                        '&:hover': {
                                                            transform: 'translateY(-1px)',
                                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                                                            borderColor: '#cbd5e1'
                                                        }
                                                    }}>
                                                        <Typography variant="caption" sx={{
                                                            color: '#64748b',
                                                            fontWeight: 500,
                                                            textTransform: 'uppercase',
                                                            letterSpacing: 0.5,
                                                            fontSize: '0.75rem'
                                                        }}>
                                                            {param.label}
                                                        </Typography>
                                                        <Typography
                                                            variant="h6"
                                                            sx={{
                                                                fontWeight: 600,
                                                                color: '#1e293b',
                                                                mt: 0.5,
                                                                fontSize: '1rem'
                                                            }}
                                                        >
                                                            {formatValue(results[param.name] || 0, param.format)}
                                                        </Typography>
                                                    </Box>
                                                )) || []
                                            }
                                        </Box>

                                        {/* Detailed Results */}
                                        <Box sx={{ mb: 3 }}>
                                            <Typography variant="subtitle2" gutterBottom sx={{
                                                fontWeight: 600,
                                                color: '#334155',
                                                mb: 1.5,
                                                fontSize: '0.875rem'
                                            }}>
                                                All Calculations
                                            </Typography>
                                            <Box sx={{
                                                borderRadius: 0.5,
                                                border: '1px solid #e2e8f0',
                                                backgroundColor: 'white'
                                            }}>
                                <Table size="small">
                                    <TableHead>
                                                        <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                                                            <TableCell sx={{ fontWeight: 600, color: '#334155', fontSize: '0.875rem', py: 1.5 }}>
                                                                Calculation
                                                            </TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 600, color: '#334155', fontSize: '0.875rem', py: 1.5 }}>
                                                                Result
                                                            </TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {product?.parameters
                                            ?.filter(p => p.type === 'formula')
                                            .sort((a, b) => a.order - b.order)
                                            .map((param) => (
                                                                <TableRow key={param.id} sx={{
                                                                    '&:hover': { backgroundColor: '#f8fafc' },
                                                                    '&:last-child td': { border: 0 }
                                                                }}>
                                                                    <TableCell sx={{ fontWeight: 500, fontSize: '0.875rem', py: 1.25 }}>
                                                                        {param.label}
                                                                    </TableCell>
                                                    <TableCell align="right">
                                                                        <Typography
                                                                            variant="body2"
                                                                            sx={{
                                                                                fontWeight: 600,
                                                                                color: '#1e293b',
                                                                                fontSize: '0.875rem'
                                                                            }}
                                                                        >
                                                            {formatValue(results[param.name] || 0, param.format)}
                                                        </Typography>
                                                    </TableCell>
                                                </TableRow>
                                            )) || []
                                        }
                                    </TableBody>
                                </Table>
                                            </Box>
                                        </Box>

                                        {/* API Endpoint */}
                                        <Box sx={{
                                            p: 2,
                                            backgroundColor: '#f8fafc',
                                            borderRadius: 0.5,
                                            border: '1px solid #e2e8f0'
                                        }}>
                                            <Box display="flex" alignItems="center" gap={1.5} mb={1.5}>
                                                <Box sx={{
                                                    py: 0.5,
                                                    px: 1,
                                                    borderRadius: 0.5,
                                                    backgroundColor: '#dbeafe',
                                                    color: '#1e40af'
                                                }}>
                                                    <Typography variant="caption" sx={{ fontWeight: 600, fontSize: '0.75rem' }}>
                                                        API
                            </Typography>
                                                </Box>
                                                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: '#334155', fontSize: '0.875rem' }}>
                                                    Integration Endpoint
                                                </Typography>
                                            </Box>
                                            <Typography
                                                variant="body2"
                                                sx={{
                                                    wordBreak: 'break-all',
                                                    fontFamily: 'monospace',
                                                    backgroundColor: 'white',
                                                    p: 1.5,
                                                    borderRadius: 0.5,
                                                    display: 'block',
                                                    border: '1px solid #e2e8f0',
                                                    fontSize: '0.8rem',
                                                    color: '#64748b'
                                                }}
                                            >
                                /api/products/{productId}/calculate
                            </Typography>
                                        </Box>
                                    </Box>
                                )}

                                {activeCard === 1 && (
                                    <Box>
                                        {/* Scenario A Content */}
                                        <Box display="flex" alignItems="center" gap={3} mb={4}>
                                            <Box sx={{
                                                p: 2,
                                                borderRadius: 3,
                                                background: 'linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%)',
                                                color: 'white',
                                                boxShadow: '0 4px 12px rgba(156, 39, 176, 0.3)'
                                            }}>
                                                <CalculateIcon sx={{ fontSize: 28 }} />
                                            </Box>
                                            <Box>
                                                <Typography variant="h5" sx={{
                                                    fontWeight: 700,
                                                    color: 'secondary.main',
                                                    mb: 0.5
                                                }}>
                                                    Scenario A
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Alternative loan scenario with modified parameters
                                                </Typography>
                                            </Box>
                                        </Box>

                                        {/* Input Overrides for Scenario A */}
                                        <Box sx={{
                                            mb: 4,
                                            p: 3,
                                            backgroundColor: 'white',
                                            borderRadius: 1,
                                            border: '1px solid',
                                            borderColor: 'secondary.200',
                                            boxShadow: '0 2px 8px rgba(156, 39, 176, 0.1)'
                                        }}>
                                            <Box display="flex" alignItems="center" gap={2} mb={3}>
                                                <Box sx={{
                                                    p: 1,
                                                    borderRadius: 0.5,
                                                    backgroundColor: 'secondary.100',
                                                    color: 'secondary.main'
                                                }}>
                                                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                                        A
                                                    </Typography>
                                                </Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                                                    Scenario Parameters
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                                                Adjust these values to explore different loan scenarios
                                            </Typography>
                                            <Box sx={{
                                                display: 'grid',
                                                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                                gap: 2
                                            }}>
                                                {product?.parameters
                                                    ?.filter(p => p.type === 'input')
                                                    .map((param) => (
                                                        <TextField
                                                            key={param.id}
                                                            label={param.label}
                                                            type="number"
                                                            size="small"
                                                            value={comparisonInputs1[param.name] || param.value}
                                                            onChange={(e) => setComparisonInputs1(prev => ({
                                                                ...prev,
                                                                [param.name]: Number(e.target.value)
                                                            }))}
                                                            fullWidth
                                                            sx={{
                                                                '& .MuiOutlinedInput-root': {
                                                                    borderRadius: 1,
                                                                    backgroundColor: 'grey.50',
                                                                    transition: 'all 0.2s ease',
                                                                    '&:hover': {
                                                                        backgroundColor: 'white',
                                                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                                                    },
                                                                    '&.Mui-focused': {
                                                                        backgroundColor: 'white',
                                                                        boxShadow: '0 2px 8px rgba(156, 39, 176, 0.2)'
                                                                    }
                                                                },
                                                                '& .MuiInputLabel-root': {
                                                                    fontSize: '0.85rem',
                                                                    fontWeight: 500
                                                                }
                                                            }}
                                                        />
                                                    )) || []
                                                }
                                            </Box>
                                        </Box>

                                        {/* Scenario A Results */}
                                        <Box sx={{ mb: 4 }}>
                                            <Typography variant="subtitle1" gutterBottom sx={{
                                                fontWeight: 600,
                                                color: 'text.primary',
                                                mb: 2
                                            }}>
                                                Scenario Results
                                            </Typography>
                                            <Box sx={{
                                                borderRadius: 0.5,
                                                border: '1px solid',
                                                borderColor: 'secondary.200',
                                                backgroundColor: 'white',
                                                boxShadow: '0 2px 8px rgba(156, 39, 176, 0.1)'
                                            }}>
                                                <Table size="small">
                                                    <TableHead>
                                                        <TableRow sx={{ backgroundColor: 'secondary.50' }}>
                                                            <TableCell sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem' }}>
                                                                Calculation
                                                            </TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem' }}>
                                                                Result
                                                            </TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {product?.parameters
                                                            ?.filter(p => p.type === 'formula')
                                                            .sort((a, b) => a.order - b.order)
                                                            .map((param) => (
                                                                <TableRow key={`comp1-${param.id}`} sx={{
                                                                    '&:hover': { backgroundColor: 'secondary.50' },
                                                                    '&:last-child td': { border: 0 }
                                                                }}>
                                                                    <TableCell sx={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                                                        {param.label}
                                                                    </TableCell>
                                                                    <TableCell align="right">
                                                                        <Typography
                                                                            variant="body2"
                                                                            sx={{
                                                                                fontWeight: 600,
                                                                                color: 'secondary.main',
                                                                                fontSize: '0.9rem'
                                                                            }}
                                                                        >
                                                                            {formatValue(comparisonResults1[param.name] || 0, param.format)}
                                                                        </Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                            )) || []
                                                        }
                                                    </TableBody>
                                                </Table>
                                            </Box>
                                        </Box>
                                    </Box>
                                )}

                                {activeCard === 2 && (
                                    <Box>
                                        {/* Scenario B Content */}
                                        <Box display="flex" alignItems="center" gap={3} mb={4}>
                                            <Box sx={{
                                                p: 2,
                                                borderRadius: 3,
                                                background: 'linear-gradient(135deg, #2e7d32 0%, #1b5e20 100%)',
                                                color: 'white',
                                                boxShadow: '0 4px 12px rgba(46, 125, 50, 0.3)'
                                            }}>
                                                <CalculateIcon sx={{ fontSize: 28 }} />
                                            </Box>
                                            <Box>
                                                <Typography variant="h5" sx={{
                                                    fontWeight: 700,
                                                    color: 'success.main',
                                                    mb: 0.5
                                                }}>
                                                    Scenario B
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Another loan scenario with different parameters
                                                </Typography>
                                            </Box>
                                        </Box>

                                        {/* Input Overrides for Scenario B */}
                                        <Box sx={{
                                            mb: 4,
                                            p: 3,
                                            backgroundColor: 'white',
                                            borderRadius: 1,
                                            border: '1px solid',
                                            borderColor: 'success.200',
                                            boxShadow: '0 2px 8px rgba(46, 125, 50, 0.1)'
                                        }}>
                                            <Box display="flex" alignItems="center" gap={2} mb={3}>
                                                <Box sx={{
                                                    p: 1,
                                                    borderRadius: 0.5,
                                                    backgroundColor: 'success.100',
                                                    color: 'success.main'
                                                }}>
                                                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                                        B
                                                    </Typography>
                                                </Box>
                                                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                                                    Scenario Parameters
                                                </Typography>
                                            </Box>
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 3, lineHeight: 1.6 }}>
                                                Modify these values to see different calculation outcomes
                                            </Typography>
                                            <Box sx={{
                                                display: 'grid',
                                                gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                                                gap: 2
                                            }}>
                                                {product?.parameters
                                                    ?.filter(p => p.type === 'input')
                                                    .map((param) => (
                                                        <TextField
                                                            key={param.id}
                                                            label={param.label}
                                                            type="number"
                                                            size="small"
                                                            value={comparisonInputs2[param.name] || param.value}
                                                            onChange={(e) => setComparisonInputs2(prev => ({
                                                                ...prev,
                                                                [param.name]: Number(e.target.value)
                                                            }))}
                                                            fullWidth
                                                            sx={{
                                                                '& .MuiOutlinedInput-root': {
                                                                    borderRadius: 1,
                                                                    backgroundColor: 'grey.50',
                                                                    transition: 'all 0.2s ease',
                                                                    '&:hover': {
                                                                        backgroundColor: 'white',
                                                                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                                                                    },
                                                                    '&.Mui-focused': {
                                                                        backgroundColor: 'white',
                                                                        boxShadow: '0 2px 8px rgba(46, 125, 50, 0.2)'
                                                                    }
                                                                },
                                                                '& .MuiInputLabel-root': {
                                                                    fontSize: '0.85rem',
                                                                    fontWeight: 500
                                                                }
                                                            }}
                                                        />
                                                    )) || []
                                                }
                                            </Box>
                                        </Box>

                                        {/* Scenario B Results */}
                                        <Box sx={{ mb: 4 }}>
                                            <Typography variant="subtitle1" gutterBottom sx={{
                                                fontWeight: 600,
                                                color: 'text.primary',
                                                mb: 2
                                            }}>
                                                Scenario Results
                                            </Typography>
                                            <Box sx={{
                                                borderRadius: 1,
                                                border: '1px solid',
                                                borderColor: 'success.200',
                                                backgroundColor: 'white',
                                                boxShadow: '0 2px 8px rgba(46, 125, 50, 0.1)'
                                            }}>
                                                <Table size="small">
                                                    <TableHead>
                                                        <TableRow sx={{ backgroundColor: 'success.50' }}>
                                                            <TableCell sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem' }}>
                                                                Calculation
                                                            </TableCell>
                                                            <TableCell align="right" sx={{ fontWeight: 600, color: 'text.primary', fontSize: '0.9rem' }}>
                                                                Result
                                                            </TableCell>
                                                        </TableRow>
                                                    </TableHead>
                                                    <TableBody>
                                                        {product?.parameters
                                                            ?.filter(p => p.type === 'formula')
                                                            .sort((a, b) => a.order - b.order)
                                                            .map((param) => (
                                                                <TableRow key={`comp2-${param.id}`} sx={{
                                                                    '&:hover': { backgroundColor: 'success.50' },
                                                                    '&:last-child td': { border: 0 }
                                                                }}>
                                                                    <TableCell sx={{ fontWeight: 500, fontSize: '0.9rem' }}>
                                                                        {param.label}
                                                                    </TableCell>
                                                                    <TableCell align="right">
                                                                        <Typography
                                                                            variant="body2"
                                                                            sx={{
                                                                                fontWeight: 600,
                                                                                color: 'success.main',
                                                                                fontSize: '0.9rem'
                                                                            }}
                                                                        >
                                                                            {formatValue(comparisonResults2[param.name] || 0, param.format)}
                                                                        </Typography>
                                                                    </TableCell>
                                                                </TableRow>
                                                            )) || []
                                                        }
                                                    </TableBody>
                                                </Table>
                                            </Box>
                                        </Box>
                                    </Box>
                                )}
                            </Box>
                        </CardContent>
                    </Card>
                </Box>
            </Box>
        </Box>
    );
}
