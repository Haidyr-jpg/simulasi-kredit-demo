"use client";
import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Grid,
    Typography,
    Divider,
} from '@mui/material';
import { useIntl } from 'react-intl';

interface UserFormData {
    id?: string;
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    role: 'super_admin' | 'agent';
    password?: string;
}

interface UserFormDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    user?: UserFormData;
    mode: 'create' | 'edit';
}

export default function UserFormDialog({
    open,
    onClose,
    onSuccess,
    user,
    mode
}: UserFormDialogProps) {
    const intl = useIntl();
    const [formData, setFormData] = useState<UserFormData>({
        email: '',
        first_name: '',
        last_name: '',
        phone: '',
        role: 'agent',
        password: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});

    useEffect(() => {
        if (user && mode === 'edit') {
            setFormData({
                ...user,
                password: '', // Clear password when editing
            });
        } else {
            // Default values for create mode
            setFormData({
                email: '',
                first_name: '',
                last_name: '',
                phone: '',
                role: 'agent',
                password: '',
            });
        }
        setError(null);
        setFormErrors({});
    }, [user, open, mode]);

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));

        // Clear field-specific error when user edits that field
        if (formErrors[field]) {
            setFormErrors((prev) => ({ ...prev, [field]: '' }));
        }
    };

    const validateForm = (): boolean => {
        const errors: Record<string, string> = {};
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!formData.email) {
            errors.email = intl.formatMessage({
                id: 'users.form.validation.email.required',
                defaultMessage: 'Email is required'
            });
        } else if (!emailRegex.test(formData.email)) {
            errors.email = intl.formatMessage({
                id: 'users.form.validation.email.invalid',
                defaultMessage: 'Please enter a valid email address'
            });
        }

        // Password validation
        if (mode === 'create' && !formData.password) {
            errors.password = intl.formatMessage({
                id: 'users.form.validation.password.required',
                defaultMessage: 'Password is required for new users'
            });
        } else if (formData.password && formData.password.length < 6) {
            errors.password = intl.formatMessage({
                id: 'users.form.validation.password.length',
                defaultMessage: 'Password must be at least 6 characters'
            });
        }

        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;

        setLoading(true);
        setError(null);

        try {
            const apiUrl = '/api/users';
            const method = mode === 'create' ? 'POST' : 'PUT';

            // Only include password in the request if it's provided
            const requestData = {
                ...formData,
                ...(mode === 'edit' && { userId: formData.id }),
                ...(formData.password ? { password: formData.password } : {})
            };

            const response = await fetch(apiUrl, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestData),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `Failed to ${mode === 'create' ? 'create' : 'update'} user`);
            }

            onSuccess();
            onClose();
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An error occurred';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>
                {mode === 'create'
                    ? intl.formatMessage({ id: 'users.form.title.create', defaultMessage: 'Create User' })
                    : intl.formatMessage({ id: 'users.form.title.edit', defaultMessage: 'Edit User' })
                }
            </DialogTitle>

            <DialogContent>
                {error && (
                    <Typography color="error" variant="body2" sx={{ mb: 2 }}>
                        {error}
                    </Typography>
                )}

                <Grid container sx={{ mt: 1 }} columnSpacing={2}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            label={intl.formatMessage({ id: 'users.form.firstName', defaultMessage: 'First Name' })}
                            value={formData.first_name}
                            onChange={(e) => handleChange('first_name', e.target.value)}
                            margin="normal"
                        />
                    </Grid>

                    <Grid size={{ xs: 12, sm: 6 }}>
                        <TextField
                            fullWidth
                            label={intl.formatMessage({ id: 'users.form.lastName', defaultMessage: 'Last Name' })}
                            value={formData.last_name}
                            onChange={(e) => handleChange('last_name', e.target.value)}
                            margin="normal"
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label={intl.formatMessage({ id: 'users.form.phone', defaultMessage: 'Phone Number' })}
                            value={formData.phone}
                            onChange={(e) => handleChange('phone', e.target.value)}
                            margin="normal"
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <FormControl fullWidth margin="normal">
                            <InputLabel>
                                {intl.formatMessage({ id: 'users.form.role', defaultMessage: 'Role' })}
                            </InputLabel>
                            <Select
                                value={formData.role}
                                onChange={(e) => handleChange('role', e.target.value)}
                                label={intl.formatMessage({ id: 'users.form.role', defaultMessage: 'Role' })}
                            >
                                <MenuItem value="agent">
                                    {intl.formatMessage({ id: 'users.role.agent', defaultMessage: 'Agent' })}
                                </MenuItem>
                                <MenuItem value="super_admin">
                                    {intl.formatMessage({ id: 'users.role.super_admin', defaultMessage: 'Super Admin' })}
                                </MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12 }}>
                        <Divider sx={{ my: 2 }} />
                        <TextField
                            fullWidth
                            label={intl.formatMessage({ id: 'users.form.email', defaultMessage: 'Email' })}
                            value={formData.email}
                            onChange={(e) => handleChange('email', e.target.value)}
                            disabled={mode === 'edit'}
                            error={!!formErrors.email}
                            helperText={formErrors.email || ''}
                            margin="normal"
                        />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                        <TextField
                            fullWidth
                            label={intl.formatMessage({
                                id: 'users.form.password',
                                defaultMessage: mode === 'create' ? 'Password' : 'New Password (leave blank to keep current)'
                            })}
                            type="password"
                            value={formData.password}
                            onChange={(e) => handleChange('password', e.target.value)}
                            error={!!formErrors.password}
                            helperText={formErrors.password || (
                                mode === 'edit'
                                    ? intl.formatMessage({ id: 'users.form.password.edit.helper', defaultMessage: 'Leave blank to keep current password' })
                                    : intl.formatMessage({ id: 'users.form.password.create.helper', defaultMessage: 'Minimum 6 characters' })
                            )}
                            margin="normal"
                        />
                    </Grid>
                </Grid>
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose} disabled={loading}>
                    {intl.formatMessage({ id: 'common.cancel', defaultMessage: 'Cancel' })}
                </Button>
                <Button
                    onClick={handleSubmit}
                    color="primary"
                    variant="contained"
                    disabled={loading}
                >
                    {loading
                        ? intl.formatMessage({ id: 'common.saving', defaultMessage: 'Saving...' })
                        : intl.formatMessage({ id: 'common.save', defaultMessage: 'Save' })
                    }
                </Button>
            </DialogActions>
        </Dialog>
    );
}
