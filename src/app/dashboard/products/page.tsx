
'use client';

import React, { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Card,
    CardContent,
    Grid,
    IconButton,
    Chip,
    Alert,
    CircularProgress,
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    TextField,
    InputAdornment,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Avatar,
    Stack
} from '@mui/material';
import {
    Add as AddIcon,
    ContentCopy as CopyIcon,
    Delete as DeleteIcon,
    Assessment as StatsIcon,
    Search as SearchIcon,
    Schedule as ScheduleIcon,
    Code as CodeIcon,
    Functions as FunctionsIcon,
    Input as InputIcon,
    Storage as StorageIcon,
    Visibility as ViewIcon
} from '@mui/icons-material';
import { useRouter } from 'next/navigation';
import { useSnackbar } from '@/components/SnackbarProvider';
import { productService, Product } from '@/utils/product-service';

interface ProductStats {
    total_products: number;
    active_products: number;
    inactive_products: number;
    total_parameters: number;
    total_formulas: number;
    total_inputs: number;
    total_variables: number;
    total_datasources: number;
    avg_parameters_per_product: number;
    recent_activity: number;
    most_complex_product: string;
    newest_product: string;
}

interface ProductWithStats extends Product {
    parameter_count: number;
    formula_count: number;
    input_count: number;
    variable_count: number;
    datasource_count: number;
    complexity_score: number;
    last_modified_days: number;
}

export default function ProductsPage() {
    const router = useRouter();
    const { showSnackbar } = useSnackbar();
    
    const [products, setProducts] = useState<ProductWithStats[]>([]);
    const [filteredProducts, setFilteredProducts] = useState<ProductWithStats[]>([]);
    const [stats, setStats] = useState<ProductStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
    const [sortBy, setSortBy] = useState<'name' | 'created_at' | 'updated_at' | 'complexity'>('updated_at');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    useEffect(() => {
        loadProducts();
    }, []);

    useEffect(() => {
        filterAndSortProducts();
    }, [products, searchTerm, statusFilter, sortBy, sortOrder]);

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const fetchedProducts = await productService.getProducts();
            
            // Enhance products with computed statistics
            const productsWithStats: ProductWithStats[] = fetchedProducts.map(product => {
                const parameterCount = product.parameters?.length || 0;
                const formulaCount = product.parameters?.filter(p => p.type === 'formula').length || 0;
                const inputCount = product.parameters?.filter(p => p.type === 'input').length || 0;
                const variableCount = product.parameters?.filter(p => p.type === 'variable').length || 0;
                const datasourceCount = product.parameters?.filter(p => p.type === 'datasource').length || 0;
                
                // Calculate complexity score based on parameters and formulas
                const complexityScore = (formulaCount * 2) + (datasourceCount * 1.5) + (parameterCount * 0.5);
                
                // Calculate days since last modification
                const lastModifiedDays = Math.floor((Date.now() - new Date(product.updated_at).getTime()) / (1000 * 60 * 60 * 24));
                
                return {
                    ...product,
                    parameter_count: parameterCount,
                    formula_count: formulaCount,
                    input_count: inputCount,
                    variable_count: variableCount,
                    datasource_count: datasourceCount,
                    complexity_score: complexityScore,
                    last_modified_days: lastModifiedDays
                };
            });
            
            setProducts(productsWithStats);
            calculateStats(productsWithStats);
            
        } catch (error) {
            const errorMessage = (error as Error).message;
            setError(errorMessage);
            
            if (errorMessage.includes('Database table not found')) {
                showSnackbar('Database not set up. Please run the migration first.', 'error');
            } else if (errorMessage.includes('Unauthorized')) {
                showSnackbar('Please sign in to access products.', 'error');
            } else {
                showSnackbar(`Failed to load products: ${errorMessage}`, 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    const calculateStats = (productsWithStats: ProductWithStats[]) => {
        if (productsWithStats.length === 0) {
            setStats({
                total_products: 0,
                active_products: 0,
                inactive_products: 0,
                total_parameters: 0,
                total_formulas: 0,
                total_inputs: 0,
                total_variables: 0,
                total_datasources: 0,
                avg_parameters_per_product: 0,
                recent_activity: 0,
                most_complex_product: '',
                newest_product: ''
            });
            return;
        }

        const totalParameters = productsWithStats.reduce((sum, p) => sum + p.parameter_count, 0);
        const totalFormulas = productsWithStats.reduce((sum, p) => sum + p.formula_count, 0);
        const totalInputs = productsWithStats.reduce((sum, p) => sum + p.input_count, 0);
        const totalVariables = productsWithStats.reduce((sum, p) => sum + p.variable_count, 0);
        const totalDatasources = productsWithStats.reduce((sum, p) => sum + p.datasource_count, 0);
        
        const activeProducts = productsWithStats.filter(p => p.is_active).length;
        const recentActivity = productsWithStats.filter(p => p.last_modified_days <= 7).length;
        
        const mostComplexProduct = productsWithStats.reduce((max, p) => 
            p.complexity_score > max.complexity_score ? p : max
        ).name;
        
        const newestProduct = productsWithStats.reduce((newest, p) => 
            new Date(p.created_at) > new Date(newest.created_at) ? p : newest
        ).name;

        setStats({
            total_products: productsWithStats.length,
            active_products: activeProducts,
            inactive_products: productsWithStats.length - activeProducts,
            total_parameters: totalParameters,
            total_formulas: totalFormulas,
            total_inputs: totalInputs,
            total_variables: totalVariables,
            total_datasources: totalDatasources,
            avg_parameters_per_product: totalParameters / productsWithStats.length,
            recent_activity: recentActivity,
            most_complex_product: mostComplexProduct,
            newest_product: newestProduct
        });
    };

    const filterAndSortProducts = () => {
        let filtered = products;

        // Apply search filter
        if (searchTerm) {
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product.id.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Apply status filter
        if (statusFilter !== 'all') {
            filtered = filtered.filter(product => 
                statusFilter === 'active' ? product.is_active : !product.is_active
            );
        }

        // Apply sorting
        filtered.sort((a, b) => {
            let aValue: string | number | Date, bValue: string | number | Date;
            
            switch (sortBy) {
                case 'name':
                    aValue = a.name.toLowerCase();
                    bValue = b.name.toLowerCase();
                    break;
                case 'created_at':
                    aValue = new Date(a.created_at);
                    bValue = new Date(b.created_at);
                    break;
                case 'updated_at':
                    aValue = new Date(a.updated_at);
                    bValue = new Date(b.updated_at);
                    break;
                case 'complexity':
                    aValue = a.complexity_score;
                    bValue = b.complexity_score;
                    break;
                default:
                    aValue = new Date(a.updated_at);
                    bValue = new Date(b.updated_at);
            }

            if (sortOrder === 'asc') {
                return aValue > bValue ? 1 : -1;
            } else {
                return aValue < bValue ? 1 : -1;
            }
        });

        setFilteredProducts(filtered);
    };

    const handleCreateProduct = () => {
        router.push('/dashboard/products/new');
    };

    const handleOpenProduct = (productId: string) => {
        router.push(`/dashboard/products/${productId}`);
    };

    const handleCopyApiUrl = async (productId: string) => {
        const apiUrl = `${window.location.origin}/api/products/${productId}/calculate`;
        try {
            await navigator.clipboard.writeText(apiUrl);
            showSnackbar('API URL copied to clipboard!', 'success');
        } catch {
            showSnackbar('Failed to copy API URL', 'error');
        }
    };

    const handleDeleteProduct = async (productId: string) => {
        if (confirm('Are you sure you want to delete this product? This action cannot be undone.')) {
            try {
                await productService.deleteProduct(productId);
                showSnackbar('Product deleted successfully!', 'success');
                loadProducts(); // Reload the list
            } catch (error) {
                const errorMessage = (error as Error).message;
                showSnackbar(`Failed to delete product: ${errorMessage}`, 'error');
            }
        }
    };

    const getComplexityColor = (score: number) => {
        if (score <= 5) return 'success';
        if (score <= 10) return 'warning';
        return 'error';
    };

    const getComplexityLabel = (score: number) => {
        if (score <= 5) return 'Simple';
        if (score <= 10) return 'Medium';
        return 'Complex';
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        return date.toLocaleDateString();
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
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4" component="h1" gutterBottom>
                        Loan Products
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Manage your loan calculation products and configurations
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleCreateProduct}
                    size="large"
                >
                    Create New Product
                </Button>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError(null)}>
                    <Typography variant="subtitle2" gutterBottom>
                        {error.includes('Database table not found') ? 'Database Setup Required' : 'Error'}
                    </Typography>
                    <Typography variant="body2">
                        {error}
                    </Typography>
                    {error.includes('Database table not found') && (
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

            {/* Statistics Cards */}
            {stats && (
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Card>
                            <CardContent>
                                <Box display="flex" alignItems="center">
                                    <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                                        <StatsIcon />
                                    </Avatar>
                                    <Box>
                                        <Typography color="text.secondary" gutterBottom>
                                            Total Products
                                        </Typography>
                                        <Typography variant="h4">
                                            {stats.total_products}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {stats.active_products} active, {stats.inactive_products} inactive
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Card>
                            <CardContent>
                                <Box display="flex" alignItems="center">
                                    <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                                        <FunctionsIcon />
                                    </Avatar>
                                    <Box>
                                        <Typography color="text.secondary" gutterBottom>
                                            Total Parameters
                                        </Typography>
                                        <Typography variant="h4">
                                            {stats.total_parameters}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {stats.avg_parameters_per_product.toFixed(1)} avg per product
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Card>
                            <CardContent>
                                <Box display="flex" alignItems="center">
                                    <Avatar sx={{ bgcolor: 'info.main', mr: 2 }}>
                                        <CodeIcon />
                                    </Avatar>
                                    <Box>
                                        <Typography color="text.secondary" gutterBottom>
                                            Total Formulas
                                        </Typography>
                                        <Typography variant="h4">
                                            {stats.total_formulas}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {stats.total_formulas > 0 ? `${((stats.total_formulas / stats.total_parameters) * 100).toFixed(1)}%` : '0%'} of parameters
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Card>
                            <CardContent>
                                <Box display="flex" alignItems="center">
                                    <Avatar sx={{ bgcolor: 'warning.main', mr: 2 }}>
                                        <ScheduleIcon />
                                    </Avatar>
                                    <Box>
                                        <Typography color="text.secondary" gutterBottom>
                                            Recent Activity
                                        </Typography>
                                        <Typography variant="h4">
                                            {stats.recent_activity}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            Updated in last 7 days
                                        </Typography>
                                    </Box>
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* Search and Filter Controls */}
            <Card sx={{ mb: 3 }}>
                <CardContent>
                    <Grid container spacing={2} alignItems="center">
                        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                            <TextField
                                fullWidth
                                placeholder="Search products..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon />
                                        </InputAdornment>
                                    ),
                                }}
                                size="small"
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Status</InputLabel>
                                <Select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                                    label="Status"
                                >
                                    <MenuItem value="all">All Status</MenuItem>
                                    <MenuItem value="active">Active Only</MenuItem>
                                    <MenuItem value="inactive">Inactive Only</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                            <FormControl fullWidth size="small">
                                <InputLabel>Sort By</InputLabel>
                                <Select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value as 'name' | 'created_at' | 'updated_at' | 'complexity')}
                                    label="Sort By"
                                >
                                    <MenuItem value="updated_at">Last Updated</MenuItem>
                                    <MenuItem value="created_at">Created Date</MenuItem>
                                    <MenuItem value="name">Name</MenuItem>
                                    <MenuItem value="complexity">Complexity</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 2 }}>
                            <Button
                                fullWidth
                                variant="outlined"
                                onClick={() => {
                                    setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                                }}
                                size="small"
                            >
                                {sortOrder === 'asc' ? '↑' : '↓'} {sortBy === 'updated_at' ? 'Updated' : sortBy === 'created_at' ? 'Created' : sortBy === 'name' ? 'Name' : 'Complexity'}
                            </Button>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* Products Table */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                            <TableCell sx={{ fontWeight: 600 }}>Product</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Parameters</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Complexity</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>Last Updated</TableCell>
                            <TableCell sx={{ fontWeight: 600 }} align="center">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {filteredProducts.map((product) => (
                            <TableRow key={product.id} hover>
                                <TableCell>
                                    <Box>
                                        <Typography variant="subtitle2" gutterBottom>
                                            {product.name}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            {product.description || 'No description'}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            ID: {product.id}
                                        </Typography>
                                    </Box>
                                </TableCell>
                                <TableCell>
                                    <Stack direction="row" spacing={1} flexWrap="wrap">
                                        <Chip 
                                            icon={<InputIcon />}
                                            label={product.input_count} 
                                            size="small" 
                                            color="primary" 
                                            variant="outlined"
                                        />
                                        <Chip 
                                            icon={<StorageIcon />}
                                            label={product.variable_count} 
                                            size="small" 
                                            color="secondary" 
                                            variant="outlined"
                                        />
                                        <Chip 
                                            icon={<FunctionsIcon />}
                                            label={product.formula_count} 
                                            size="small" 
                                            color="success" 
                                            variant="outlined"
                                        />
                                        {product.datasource_count > 0 && (
                                            <Chip 
                                                icon={<CodeIcon />}
                                                label={product.datasource_count} 
                                                size="small" 
                                                color="warning" 
                                                variant="outlined"
                                            />
                                        )}
                                    </Stack>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={getComplexityLabel(product.complexity_score)}
                                        color={getComplexityColor(product.complexity_score) as 'success' | 'warning' | 'error'}
                                        size="small"
                                        variant="outlined"
                                    />
                                    <Typography variant="caption" display="block" color="text.secondary">
                                        Score: {product.complexity_score.toFixed(1)}
                                    </Typography>
                                </TableCell>
                                <TableCell>
                                    <Chip
                                        label={product.is_active ? 'Active' : 'Inactive'}
                                        color={product.is_active ? 'success' : 'default'}
                                        size="small"
                                        variant={product.is_active ? 'filled' : 'outlined'}
                                    />
                                </TableCell>
                                <TableCell>
                                    <Typography variant="body2">
                                        {formatDate(product.updated_at)}
                                    </Typography>
                                    <Typography variant="caption" color="text.secondary">
                                        {product.last_modified_days === 0 ? 'Today' : 
                                         product.last_modified_days === 1 ? 'Yesterday' : 
                                         `${product.last_modified_days} days ago`}
                                    </Typography>
                                </TableCell>
                                <TableCell align="center">
                                    <Box display="flex" justifyContent="center" gap={1}>
                                        <Tooltip title="View Product">
                                            <IconButton
                                                size="small"
                                                onClick={() => handleOpenProduct(product.id)}
                                                color="primary"
                                            >
                                                <ViewIcon />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Copy API URL">
                                            <IconButton
                                                size="small"
                                                onClick={() => handleCopyApiUrl(product.id)}
                                                color="info"
                                            >
                                                <CopyIcon />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete Product">
                                            <IconButton
                                                size="small"
                                                onClick={() => handleDeleteProduct(product.id)}
                                                color="error"
                                            >
                                                <DeleteIcon />
                                            </IconButton>
                                        </Tooltip>
                                    </Box>
                                </TableCell>
                            </TableRow>
                        ))}
                        {filteredProducts.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <Box textAlign="center">
                                        <Typography variant="h6" color="text.secondary" gutterBottom>
                                            {searchTerm || statusFilter !== 'all' ? 'No products found' : 'No products yet'}
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" gutterBottom>
                                            {searchTerm || statusFilter !== 'all' 
                                                ? 'Try adjusting your search or filter criteria'
                                                : 'Create your first product to get started with loan calculations'
                                            }
                                        </Typography>
                                        {!searchTerm && statusFilter === 'all' && (
                                            <Button
                                                variant="contained"
                                                startIcon={<AddIcon />}
                                                onClick={handleCreateProduct}
                                                sx={{ mt: 2 }}
                                            >
                                                Create Your First Product
                                            </Button>
                                        )}
                                    </Box>
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Results Summary */}
            {filteredProducts.length > 0 && (
                <Box mt={2} textAlign="center">
                    <Typography variant="body2" color="text.secondary">
                        Showing {filteredProducts.length} of {products.length} products
                        {searchTerm && ` matching "${searchTerm}"`}
                        {statusFilter !== 'all' && ` (${statusFilter} only)`}
                    </Typography>
                </Box>
            )}
        </Box>
    );
}
