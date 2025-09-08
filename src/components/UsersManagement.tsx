"use client";
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Email as EmailIcon,
    Refresh as RefreshIcon,
    Visibility as VisibilityIcon,
} from '@mui/icons-material';
import {
    Alert,
    Box,
    Button,
    Chip,
    CircularProgress,
    FormControl,
    IconButton,
    MenuItem,
    Paper,
    Select,
    SelectChangeEvent,
    Skeleton,
    Stack,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Tooltip,
    Typography
} from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useIntl } from 'react-intl';
import DeleteUserDialog from './DeleteUserDialog';
import UserFormDialog from './UserFormDialog';

interface User {
    id: string;
    email: string;
    role: 'super_admin' | 'agent';
    first_name: string;
    last_name: string;
    phone: string;
    created_at: string;
    email_confirmed_at?: string;
    last_sign_in_at?: string;
    // No need to add password here as it's only used in the form
}

export default function UsersManagement() {
    const intl = useIntl();
    const router = useRouter();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [updatingUser, setUpdatingUser] = useState<string | null>(null);

    // Dialog states
    const [createDialogOpen, setCreateDialogOpen] = useState(false);
    const [editDialogOpen, setEditDialogOpen] = useState(false);
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [sendingEmail, setSendingEmail] = useState<string | null>(null);

    const fetchUsers = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/users');

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to fetch users');
            }

            const data = await response.json();
            setUsers(data.users);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An error occurred';
            setError(errorMessage);
            console.error('Failed to fetch users:', errorMessage);
        } finally {
            setLoading(false);
        }
    }, []);

    const updateUserRole = async (userId: string, newRole: 'super_admin' | 'agent') => {
        try {
            setUpdatingUser(userId);
            const response = await fetch('/api/users', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId,
                    role: newRole,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update user role');
            }

            // Update local state
            setUsers(prevUsers =>
                prevUsers.map(user =>
                    user.id === userId ? { ...user, role: newRole } : user
                )
            );

            console.log('User role updated successfully');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to update user role';
            console.error('Error updating user role:', errorMessage);
        } finally {
            setUpdatingUser(null);
        }
    };

    const handleSendActivationEmail = async (userId: string) => {
        try {
            setSendingEmail(userId);
            const response = await fetch('/api/users/send-activation', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ userId }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to send activation email');
            }

            console.log('Activation email sent successfully');
        } catch (err) {
            console.error('Error sending activation email:', err);
        } finally {
            setSendingEmail(null);
        }
    };

    const handleCreateUser = () => {
        setSelectedUser(null);
        setCreateDialogOpen(true);
    };

    const handleEditUser = (user: User) => {
        setSelectedUser(user);
        setEditDialogOpen(true);
    };

    const handleDeleteUser = (user: User) => {
        setSelectedUser(user);
        setDeleteDialogOpen(true);
    };

    const handleDialogSuccess = () => {
        fetchUsers();
    };

    const handleRoleChange = (event: SelectChangeEvent<string>, userId: string) => {
        const newRole = event.target.value as 'super_admin' | 'agent';
        updateUserRole(userId, newRole);
    };

    // const getRoleColor = (role: string): 'error' | 'primary' | 'default' => {
    //     switch (role) {
    //         case 'super_admin':
    //             return 'error';
    //         case 'agent':
    //             return 'primary';
    //         default:
    //             return 'default';
    //     }
    // };

    // const getRoleLabel = (role: string) => {
    //     return intl.formatMessage({
    //         id: `users.role.${role}`,
    //         defaultMessage: role === 'super_admin' ? 'Super Admin' : 'Agent'
    //     });
    // };

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">
                    {intl.formatMessage({ id: 'users.management.title', defaultMessage: 'Users Management' })}
                </Typography>
                <Stack direction="row" spacing={2}>
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={fetchUsers}
                        disabled={loading}
                    >
                        {intl.formatMessage({ id: 'common.refresh', defaultMessage: 'Refresh' })}
                    </Button>
                    <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={handleCreateUser}
                    >
                        {intl.formatMessage({ id: 'users.create', defaultMessage: 'Create User' })}
                    </Button>
                </Stack>
            </Box>

            {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
            )}

            <TableContainer component={Paper} variant="outlined">
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>
                                {intl.formatMessage({ id: 'users.table.name', defaultMessage: 'Name' })}
                            </TableCell>
                            <TableCell>
                                {intl.formatMessage({ id: 'users.table.email', defaultMessage: 'Email' })}
                            </TableCell>
                            <TableCell>
                                {intl.formatMessage({ id: 'users.table.phone', defaultMessage: 'Phone' })}
                            </TableCell>
                            <TableCell>
                                {intl.formatMessage({ id: 'users.table.role', defaultMessage: 'Role' })}
                            </TableCell>
                            <TableCell>
                                {intl.formatMessage({ id: 'users.table.status', defaultMessage: 'Status' })}
                            </TableCell>
                            <TableCell>
                                {intl.formatMessage({ id: 'users.table.created', defaultMessage: 'Created At' })}
                            </TableCell>
                            <TableCell>
                                {intl.formatMessage({ id: 'users.table.actions', defaultMessage: 'Actions' })}
                            </TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                {[...Array(7)].map((_, idx) => (
                                    <TableCell key={idx}>
                                        <Box sx={{ width: '100%' }}>
                                            <Skeleton variant="text" width="80%" height={32} />
                                        </Box>
                                    </TableCell>
                                ))}
                            </TableRow>
                        ) : users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center">
                                    {intl.formatMessage({ id: 'users.table.empty', defaultMessage: 'No users found' })}
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        {`${user.first_name || ''} ${user.last_name || ''}`.trim() ||
                                            intl.formatMessage({ id: 'users.table.unnamed', defaultMessage: 'Unnamed User' })}
                                    </TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>{user.phone || '-'}</TableCell>
                                    <TableCell>
                                        <FormControl size="small" sx={{ minWidth: 120 }}>
                                            <Select
                                                value={user.role}
                                                onChange={(e) => handleRoleChange(e, user.id)}
                                                disabled={updatingUser === user.id}
                                            >
                                                <MenuItem value="agent">
                                                    {intl.formatMessage({ id: 'users.role.agent', defaultMessage: 'Agent' })}
                                                </MenuItem>
                                                <MenuItem value="super_admin">
                                                    {intl.formatMessage({ id: 'users.role.super_admin', defaultMessage: 'Super Admin' })}
                                                </MenuItem>
                                            </Select>
                                        </FormControl>
                                        {updatingUser === user.id && (
                                            <CircularProgress size={20} sx={{ ml: 1 }} />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {user.email_confirmed_at ? (
                                            <Chip
                                                label={intl.formatMessage({ id: 'users.status.active', defaultMessage: 'Active' })}
                                                color="success"
                                                size="small"
                                            />
                                        ) : (
                                            <Chip
                                                label={intl.formatMessage({ id: 'users.status.pending', defaultMessage: 'Pending' })}
                                                color="warning"
                                                size="small"
                                            />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </TableCell>
                                    <TableCell>
                                        <Stack direction="row" spacing={1}>
                                            <Tooltip title={intl.formatMessage({ id: 'users.action.view', defaultMessage: 'View Details' })}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => router.push(`/dashboard/users/${user.id}`)}
                                                >
                                                    <VisibilityIcon />
                                                </IconButton>
                                            </Tooltip>

                                            <Tooltip title={intl.formatMessage({ id: 'users.action.edit', defaultMessage: 'Edit User' })}>
                                                <IconButton
                                                    size="small"
                                                    onClick={() => handleEditUser(user)}
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>

                                            {!user.email_confirmed_at && (
                                                <Tooltip title={intl.formatMessage({ id: 'users.action.send_activation', defaultMessage: 'Send Activation Email' })}>
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleSendActivationEmail(user.id)}
                                                        disabled={sendingEmail === user.id}
                                                    >
                                                        {sendingEmail === user.id ? (
                                                            <CircularProgress size={16} />
                                                        ) : (
                                                            <EmailIcon />
                                                        )}
                                                    </IconButton>
                                                </Tooltip>
                                            )}

                                            <Tooltip title={intl.formatMessage({ id: 'users.action.delete', defaultMessage: 'Delete User' })}>
                                                <IconButton
                                                    size="small"
                                                    color="error"
                                                    onClick={() => handleDeleteUser(user)}
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Stack>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Dialogs */}
            <UserFormDialog
                open={createDialogOpen}
                onClose={() => setCreateDialogOpen(false)}
                onSuccess={handleDialogSuccess}
                mode="create"
            />

            <UserFormDialog
                open={editDialogOpen}
                onClose={() => setEditDialogOpen(false)}
                onSuccess={handleDialogSuccess}
                user={selectedUser ? {
                    id: selectedUser.id,
                    email: selectedUser.email,
                    first_name: selectedUser.first_name,
                    last_name: selectedUser.last_name,
                    phone: selectedUser.phone,
                    role: selectedUser.role,
                    // Password is not included when editing since we don't retrieve it from the API
                } : undefined}
                mode="edit"
            />

            <DeleteUserDialog
                open={deleteDialogOpen}
                onClose={() => setDeleteDialogOpen(false)}
                onSuccess={handleDialogSuccess}
                user={selectedUser ? {
                    id: selectedUser.id,
                    email: selectedUser.email,
                    first_name: selectedUser.first_name,
                    last_name: selectedUser.last_name,
                } : null}
            />
        </Box>
    );
}
