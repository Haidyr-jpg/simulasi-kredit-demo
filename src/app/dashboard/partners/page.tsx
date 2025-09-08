"use client";

import {
    Add as AddIcon,
    Close,
    Code as CodeIcon,
    ContentCopy as CopyIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Refresh as RefreshIcon,
    Visibility as VisibilityIcon,
    VisibilityOff as VisibilityOffIcon
} from "@mui/icons-material";
import {
    Alert,
    Box,
    Button,
    Chip,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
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
    TextField,
    Tooltip,
    Typography
} from "@mui/material";
import { useCallback, useEffect, useState } from "react";
import SyntaxHighlighter from "react-syntax-highlighter";

interface Partner {
    id: number;
    name: string;
    domain: string;
    api_key: string;
    is_active: boolean;
    allowed_origins: string[];
    embed_settings: Record<string, unknown>;
    implementation_code: string | null;
    created_at: string;
    updated_at: string;
}

export default function PartnersPage() {
    const [partners, setPartners] = useState<Partner[]>([]);
    const [loading, setLoading] = useState(true);
    const [openDialog, setOpenDialog] = useState(false);
    const [openCodeModal, setOpenCodeModal] = useState(false);
    const [selectedPartnerCode, setSelectedPartnerCode] = useState<string>('');
    const [selectedPartnerName, setSelectedPartnerName] = useState<string>('');
    const [editingPartner, setEditingPartner] = useState<Partner | null>(null);
    const [showApiKeys, setShowApiKeys] = useState<Record<number, boolean>>({});
    const [snackbar, setSnackbar] = useState<{
        open: boolean;
        message: string;
        severity: 'success' | 'error' | 'warning' | 'info';
    }>({ open: false, message: '', severity: 'info' });

    const [formData, setFormData] = useState({
        name: '',
        domain: '',
        allowed_origins: '',
        embed_settings: '{}',
        implementation_code: ''
    });

    const fetchPartners = useCallback(async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/partners');
            if (response.ok) {
                const result = await response.json();
                setPartners(result.data || []);
            } else {
                throw new Error('Failed to fetch partners');
            }
        } catch (error) {
            console.error('Error loading partners:', error);
            showSnackbar('Failed to load partners', 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    const showSnackbar = (message: string, severity: 'success' | 'error' | 'warning' | 'info') => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    const handleOpenDialog = (partner?: Partner) => {
        if (partner) {
            setEditingPartner(partner);
            setFormData({
                name: partner.name,
                domain: partner.domain,
                allowed_origins: partner.allowed_origins.join(', '),
                embed_settings: JSON.stringify(partner.embed_settings, null, 2),
                implementation_code: partner.implementation_code || ''
            });
        } else {
            setEditingPartner(null);
            setFormData({
                name: '',
                domain: '',
                allowed_origins: '',
                embed_settings: '{}',
                implementation_code: ''
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingPartner(null);
        setFormData({
            name: '',
            domain: '',
            allowed_origins: '',
            embed_settings: '{}',
            implementation_code: ''
        });
    };

    const handleSubmit = async () => {
        try {
            const payload = {
                name: formData.name,
                domain: formData.domain,
                allowed_origins: formData.allowed_origins.split(',').map(s => s.trim()).filter(Boolean),
                embed_settings: JSON.parse(formData.embed_settings),
                implementation_code: formData.implementation_code || null
            };

            const url = editingPartner ? `/api/partners?id=${editingPartner.id}` : '/api/partners';
            const method = editingPartner ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            if (response.ok) {
                showSnackbar(
                    editingPartner ? 'Partner updated successfully' : 'Partner created successfully',
                    'success'
                );
                handleCloseDialog();
                fetchPartners();
            } else {
                throw new Error('Failed to save partner');
            }
        } catch (error) {
            showSnackbar(`Error saving partner: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Are you sure you want to delete this partner?')) return;

        try {
            const response = await fetch(`/api/partners?id=${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                showSnackbar('Partner deleted successfully', 'success');
                fetchPartners();
            } else {
                throw new Error('Failed to delete partner');
            }
        } catch (error) {
            console.error('Error deleting partner:', error);
            showSnackbar('Error deleting partner', 'error');
        }
    };

    const handleCopyApiKey = (apiKey: string) => {
        navigator.clipboard.writeText(apiKey);
        showSnackbar('API key copied to clipboard', 'success');
    };

    const handleCopyEmbedCode = (partner: Partner) => {
        const embedCode = `<!-- Credit Simulation Widget -->
<div id="credit-simulation-widget" data-credit-simulation-widget data-api-key="${partner.api_key}"></div>
<script src="${window.location.origin}/api/embed/widget.js"></script>`;

        navigator.clipboard.writeText(embedCode);
        showSnackbar('Embed code copied to clipboard', 'success');
    };

    const handleOpenCodeModal = (partner: Partner) => {
        const implementationCode = partner.implementation_code || getDefaultImplementationCode(partner);
        setSelectedPartnerCode(implementationCode);
        setSelectedPartnerName(partner.name);
        setOpenCodeModal(true);
    };

    const handleCloseCodeModal = () => {
        setOpenCodeModal(false);
        setSelectedPartnerCode('');
        setSelectedPartnerName('');
    };

    const handleCopyCodeFromModal = () => {
        navigator.clipboard.writeText(selectedPartnerCode);
        showSnackbar('Implementation code copied to clipboard', 'success');
    };

    const getDefaultImplementationCode = (partner: Partner) => {
        return `<!-- Complete Implementation Example -->
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Simulasi Kredit - ${partner.name}</title>
    <style>
        .modal {
            display: none;
            position: fixed;
            z-index: 1000;
            left: 0;
            top: 0;
            width: 100%;
            height: 100vh;
            background-color: rgba(0, 0, 0, 0.4);
            backdrop-filter: blur(4px);
        }

        .modal-content {
            background-color: #ffffff;
            margin: 2% auto;
            padding: 0;
            border-radius: 16px;
            width: 90%;
            max-width: 900px;
            max-height: 90vh;
            overflow: hidden;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
            border: 1px solid #e5e7eb;
        }

        .modal-header {
            background: #ffffff;
            color: #111827;
            padding: 1rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid #e5e7eb;
        }

        .modal-body {
            padding: 0;
            height: calc(100vh - 150px);
        }

        .widget-container {
            width: 100%;
            height: 100%;
            border: none;
        }

        .status {
            padding: 1rem 1.5rem;
            margin: 1.5rem;
            border-radius: 8px;
            font-weight: 500;
            text-align: center;
            font-size: 0.875rem;
        }

        .btn-primary {
            background: #1f2937;
            color: white;
            border: 1px solid #1f2937;
            padding: 0.875rem 1.75rem;
            border-radius: 8px;
            cursor: pointer;
            font-size: 0.875rem;
            font-weight: 600;
        }

        .close {
            color: #6b7280;
            font-size: 1.5rem;
            cursor: pointer;
            padding: 0.25rem;
        }
    </style>
</head>
<body>
    <!-- Trigger Button -->
    <button class="btn-primary" onclick="openLoanModal()">
        Simulasi Kredit
    </button>

    <!-- Loan Simulation Modal -->
    <div id="loanModal" class="modal">
        <div class="modal-content">
            <div class="modal-header">
                <h2>Simulasi Kredit</h2>
                <span class="close" onclick="closeLoanModal()">&times;</span>
            </div>
            <div class="modal-body">
                <div id="status" class="status">
                    Memuat kalkulator kredit...
                </div>
                <div id="credit-simulation-widget" class="widget-container"></div>
            </div>
        </div>
    </div>

    <!-- Widget Script -->
    <script src="${window.location.origin}/api/embed/widget.js"></script>
    <script>
        let widget = null;
        const statusDiv = document.getElementById('status');

        function openLoanModal() {
            const modal = document.getElementById('loanModal');
            modal.style.display = 'block';

            // Initialize widget when modal opens
            if (!widget) {
                statusDiv.textContent = 'Memuat kalkulator kredit...';

                setTimeout(() => {
                    widget = new CreditSimulationWidget({
                        apiKey: '${partner.api_key}',
                        containerId: 'credit-simulation-widget',
                        width: '100%',
                        height: '100%',
                        theme: 'light',
                        formType: 'used-vehicle', // or 'new-vehicle', 'motor-cycle'
                        vehicleBrand: 'Honda',
                        vehicleModel: 'Civic',
                        price: '450000000',
                        year: '2024',
                        onLoad: function (data) {
                            console.log('Widget loaded:', data);
                            statusDiv.style.display = 'none';
                        },
                        onError: function (error) {
                            console.error('Widget error:', error);
                            statusDiv.textContent = 'Gagal memuat kalkulator: ' + error;
                        },
                        onComplete: function (data) {
                            console.log('Simulation completed:', data);
                            statusDiv.textContent = '✅ Simulasi kredit selesai!';
                            statusDiv.style.display = 'block';
                        }
                    });
                }, 500);
            } else {
                statusDiv.style.display = 'none';
            }
        }

        function closeLoanModal() {
            const modal = document.getElementById('loanModal');
            modal.style.display = 'none';
        }

        // Close modal when clicking outside
        window.onclick = function (event) {
            const modal = document.getElementById('loanModal');
            if (event.target === modal) {
                closeLoanModal();
            }
        }

        // Handle widget messages
        window.addEventListener('message', function (event) {
            if (event.origin !== '${window.location.origin}') return;

            console.log('Message from widget:', event.data);

            switch (event.data.type) {
                case 'STEP_CHANGE':
                    console.log(\`Langkah \${event.data.data.step} dari \${event.data.data.totalSteps}\`);
                    break;
                case 'SIMULATION_COMPLETE':
                    statusDiv.textContent = '🎉 Selamat! Simulasi kredit Anda berhasil dihitung.';
                    statusDiv.style.display = 'block';
                    setTimeout(() => {
                        statusDiv.scrollIntoView({ behavior: 'smooth' });
                    }, 500);
                    break;
            }
        });

        // Add keyboard support for modal
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape') {
                closeLoanModal();
            }
        });
    </script>
</body>
</html>`;
    };

    const toggleApiKeyVisibility = (id: number) => {
        setShowApiKeys(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    useEffect(() => {
        fetchPartners();
    }, [fetchPartners]);

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4" gutterBottom>
                    Partner Management
                </Typography>
                <Box>
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={fetchPartners}
                        sx={{ mr: 1 }}
                    >
                        Refresh
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => handleOpenDialog()}
                    >
                        Add Partner
                    </Button>
                </Box>
            </Box>

            <Alert severity="info" sx={{ mb: 3 }}>
                <Typography variant="body2">
                    Partners can embed the credit simulation widget on their websites using the provided API key and embed code.
                    Use the &quot;Implementation&quot; column to access complete integration code examples.
                </Typography>
            </Alert>

            <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CodeIcon color="primary" />
                    Third-Party API Integration Guide
                </Typography>
                <Typography variant="body2" color="textSecondary" paragraph>
                    Each partner gets a complete implementation template that includes:
                </Typography>
                <Box component="ul" sx={{ pl: 2, mb: 2 }}>
                    <Typography component="li" variant="body2">Complete HTML modal structure with responsive design</Typography>
                    <Typography component="li" variant="body2">JavaScript widget initialization with callbacks</Typography>
                    <Typography component="li" variant="body2">Event handling for widget communication</Typography>
                    <Typography component="li" variant="body2">Error handling and status management</Typography>
                    <Typography component="li" variant="body2">Keyboard accessibility (ESC to close)</Typography>
                </Box>
                <Typography variant="body2" color="textSecondary">
                    Partners can copy the implementation code and customize it according to their website design and requirements.
                    The code is based on the structure from your test-widget.html with their specific API key pre-configured.
                </Typography>
            </Paper>

            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Partner Name</TableCell>
                            <TableCell>Domain</TableCell>
                            <TableCell>API Key</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Implementation</TableCell>
                            <TableCell>Created</TableCell>
                            <TableCell>Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            Array.from({ length: 3 }).map((_, index) => (
                                <TableRow key={index}>
                                    <TableCell><Skeleton /></TableCell>
                                    <TableCell><Skeleton /></TableCell>
                                    <TableCell><Skeleton /></TableCell>
                                    <TableCell><Skeleton /></TableCell>
                                    <TableCell><Skeleton /></TableCell>
                                    <TableCell><Skeleton /></TableCell>
                                    <TableCell><Skeleton /></TableCell>
                                </TableRow>
                            ))
                        ) : (
                            partners.map((partner) => (
                                <TableRow key={partner.id}>
                                    <TableCell>
                                        <Typography variant="body2" fontWeight="bold">
                                            {partner.name}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {partner.domain}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Typography
                                                variant="body2"
                                                fontFamily="monospace"
                                                sx={{
                                                    maxWidth: 200,
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis'
                                                }}
                                            >
                                                {showApiKeys[partner.id] ? partner.api_key : '••••••••-••••-••••-••••-••••••••••••'}
                                            </Typography>
                                            <IconButton
                                                size="small"
                                                onClick={() => toggleApiKeyVisibility(partner.id)}
                                            >
                                                {showApiKeys[partner.id] ? <VisibilityOffIcon /> : <VisibilityIcon />}
                                            </IconButton>
                                            <IconButton
                                                size="small"
                                                onClick={() => handleCopyApiKey(partner.api_key)}
                                            >
                                                <CopyIcon />
                                            </IconButton>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Chip
                                            label={partner.is_active ? 'Active' : 'Inactive'}
                                            color={partner.is_active ? 'success' : 'default'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Chip
                                                label={partner.implementation_code ? 'Custom' : 'Default'}
                                                color={partner.implementation_code ? 'primary' : 'default'}
                                                size="small"
                                                variant="outlined"
                                            />
                                            <Tooltip title="View Implementation Code">
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleOpenCodeModal(partner)}
                                                >
                                                    <CodeIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {new Date(partner.created_at).toLocaleDateString()}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Box>
                                            <Tooltip title="Copy Embed Code">
                                                <IconButton
                                                    onClick={() => handleCopyEmbedCode(partner)}
                                                    size="small"
                                                    color="primary"
                                                >
                                                    <CopyIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Edit">
                                                <IconButton
                                                    onClick={() => handleOpenDialog(partner)}
                                                    size="small"
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete">
                                                <IconButton
                                                    onClick={() => handleDelete(partner.id)}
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

            {/* Partner Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editingPartner ? 'Edit Partner' : 'Add New Partner'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                        <TextField
                            label="Partner Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            fullWidth
                        />
                        <TextField
                            label="Domain"
                            value={formData.domain}
                            onChange={(e) => setFormData({ ...formData, domain: e.target.value })}
                            required
                            fullWidth
                            placeholder="example.com"
                        />
                        <TextField
                            label="Allowed Origins"
                            value={formData.allowed_origins}
                            onChange={(e) => setFormData({ ...formData, allowed_origins: e.target.value })}
                            fullWidth
                            multiline
                            rows={2}
                            placeholder="example.com, subdomain.example.com"
                            helperText="Comma-separated list of allowed origins (optional)"
                        />
                        <TextField
                            label="Embed Settings (JSON)"
                            value={formData.embed_settings}
                            onChange={(e) => setFormData({ ...formData, embed_settings: e.target.value })}
                            fullWidth
                            multiline
                            rows={4}
                            placeholder='{"theme": "light", "primaryColor": "#1976d2"}'
                            helperText="JSON configuration for widget appearance"
                        />
                        <Box>
                            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                                Custom Implementation Code
                            </Typography>
                            <Typography variant="body2" color="textSecondary" gutterBottom>
                                Optional: Provide custom HTML/JavaScript implementation code for third-party API integration.
                                Leave empty to use the default template.
                            </Typography>
                            <TextField
                                label="Implementation Code"
                                value={formData.implementation_code}
                                onChange={(e) => setFormData({ ...formData, implementation_code: e.target.value })}
                                fullWidth
                                multiline
                                rows={10}
                                placeholder="<!-- Your custom implementation code here -->"
                                helperText="Complete HTML/JavaScript code that partners can copy and customize"
                                sx={{ fontFamily: 'monospace' }}
                            />
                            <Box display="flex" gap={1} mt={1}>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => {
                                        const defaultCode = getDefaultImplementationCode({
                                            api_key: 'YOUR_API_KEY',
                                            name: formData.name || 'Partner Name'
                                        } as Partner);
                                        setFormData({ ...formData, implementation_code: defaultCode });
                                    }}
                                >
                                    Load Default Template
                                </Button>
                                <Button
                                    size="small"
                                    variant="outlined"
                                    onClick={() => setFormData({ ...formData, implementation_code: '' })}
                                >
                                    Clear
                                </Button>
                            </Box>
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {editingPartner ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Code Implementation Modal */}
            <Dialog open={openCodeModal} onClose={handleCloseCodeModal} maxWidth="lg" fullWidth>
                <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CodeIcon color="primary" />
                        <Typography variant="h6">
                            Implementation Code - {selectedPartnerName}
                        </Typography>
                    </Box>
                    <IconButton
                        onClick={handleCloseCodeModal}
                        size="small"
                        color="default"
                    >
                        <Close />
                    </IconButton>
                </DialogTitle>
                <DialogContent sx={{ p: 0, height: '70vh', display: 'flex', flexDirection: 'column' }}>
                    <Grid container sx={{ height: '100%' }}>
                        <Grid size={{ xs: 12, md: 6 }} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{
                                flexGrow: 1,
                                overflow: 'auto',
                                position: "relative",
                                '& pre': {
                                    margin: 0,
                                    height: '100%'
                                }
                            }}>
                                <SyntaxHighlighter
                                    language="html"
                                    customStyle={{
                                        margin: 0,
                                        height: '100%',
                                        borderRadius: 0,
                                        fontSize: '12px'
                                    }}
                                >
                                    {selectedPartnerCode}
                                </SyntaxHighlighter>
                                <Box sx={{
                                    position: "absolute",
                                    top: 8,
                                    right: 8
                                }}>
                                    <Tooltip title="Copy Implementation Code">
                                        <IconButton
                                            color="primary"
                                            onClick={handleCopyCodeFromModal}
                                            size="large"
                                        >
                                            <CopyIcon />
                                        </IconButton>
                                    </Tooltip>
                                </Box>
                            </Box>
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                            <Box sx={{
                                p: 2,
                                backgroundColor: '#f8f9fa',
                                height: '100%',
                                overflow: 'auto'
                            }}>
                                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                    Implementation Guide
                                </Typography>

                                {/* Quick Start */}
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mt: 2, mb: 1 }}>
                                    Quick Start
                                </Typography>
                                <Typography variant="body2" paragraph>
                                    Copy the HTML code and save as <code>test-widget.html</code>, then open in your browser to test.
                                </Typography>

                                {/* Widget Configuration */}
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mt: 2, mb: 1 }}>
                                    Widget Configuration
                                </Typography>
                                <Box sx={{ pl: 1, mb: 2 }}>
                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>Key Properties:</Typography>
                                    <Box component="ul" sx={{ pl: 2, mt: 1, mb: 0 }}>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>apiKey</code>: Your unique partner API key for authentication
                                        </Typography>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>containerId</code>: DOM element ID where widget will be rendered
                                        </Typography>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>formType</code>: Product category - &apos;new-vehicle&apos;, &apos;used-vehicle&apos;, or &apos;motorcycle&apos;
                                        </Typography>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>vehicleBrand</code>: Vehicle manufacturer (e.g., &apos;Honda&apos;, &apos;Toyota&apos;)
                                        </Typography>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>vehicleModel</code>: Specific model name (e.g., &apos;Civic&apos;, &apos;Camry&apos;)
                                        </Typography>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>price</code>: Vehicle price in IDR (string format, e.g., &apos;450000000&apos;)
                                        </Typography>
                                        <Typography component="li" variant="body2">
                                            <code>year</code>: Manufacturing year (e.g., &apos;2024&apos;)
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Event Callbacks */}
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mt: 2, mb: 1 }}>
                                    Event Callbacks
                                </Typography>
                                <Box sx={{ pl: 1, mb: 2 }}>
                                    <Box component="ul" sx={{ pl: 2, mt: 1, mb: 0 }}>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>onLoad(data)</code>: Fired when widget successfully loads and initializes
                                        </Typography>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>onError(error)</code>: Handles loading errors and API failures
                                        </Typography>
                                        <Typography component="li" variant="body2">
                                            <code>onComplete(data)</code>: Triggered when user completes simulation
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Modal System */}
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mt: 2, mb: 1 }}>
                                    Modal System
                                </Typography>
                                <Box sx={{ pl: 1, mb: 2 }}>
                                    <Typography variant="body2" paragraph>
                                        The implementation includes a responsive modal with backdrop blur, ESC key support,
                                        and click-outside-to-close functionality.
                                    </Typography>
                                    <Box component="ul" sx={{ pl: 2, mt: 1, mb: 0 }}>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            Modal opens via <code>openLoanModal()</code> function
                                        </Typography>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            Widget initializes only when modal opens (performance optimization)
                                        </Typography>
                                        <Typography component="li" variant="body2">
                                            Status messages show loading, error, and completion states
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Message Handling */}
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mt: 2, mb: 1 }}>
                                    Message Handling
                                </Typography>
                                <Box sx={{ pl: 1, mb: 2 }}>
                                    <Typography variant="body2" paragraph>
                                        Widget communicates via <code>postMessage</code> API for security:
                                    </Typography>
                                    <Box component="ul" sx={{ pl: 2, mt: 1, mb: 0 }}>
                                        <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                            <code>STEP_CHANGE</code>: User navigation between simulation steps
                                        </Typography>
                                        <Typography component="li" variant="body2">
                                            <code>SIMULATION_COMPLETE</code>: Final results calculated and displayed
                                        </Typography>
                                    </Box>
                                </Box>

                                {/* Integration Steps */}
                                <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#1976d2', mt: 2, mb: 1 }}>
                                    Integration Steps
                                </Typography>
                                <Box component="ol" sx={{ pl: 2, mb: 0 }}>
                                    <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                        Replace placeholder values with your actual product data
                                    </Typography>
                                    <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                        Customize CSS styling to match your website theme
                                    </Typography>
                                    <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                        Add trigger buttons/links throughout your product pages
                                    </Typography>
                                    <Typography component="li" variant="body2" sx={{ mb: 0.5 }}>
                                        Test with different vehicle types and price ranges
                                    </Typography>
                                    <Typography component="li" variant="body2">
                                        Monitor console logs for debugging and analytics
                                    </Typography>
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseCodeModal}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar */}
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
