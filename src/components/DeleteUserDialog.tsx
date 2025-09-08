"use client";
import React, { useState } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Button,
    Alert,
    CircularProgress,
} from '@mui/material';
import { useIntl } from 'react-intl';

interface DeleteUserDialogProps {
    open: boolean;
    onClose: () => void;
    onSuccess: () => void;
    user: {
        id: string;
        email: string;
        first_name: string;
        last_name: string;
    } | null;
}

export default function DeleteUserDialog({
    open,
    onClose,
    onSuccess,
    user
}: DeleteUserDialogProps) {
    const intl = useIntl();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleDelete = async () => {
        if (!user) return;

        setError(null);
        setLoading(true);

        try {
            const response = await fetch(`/api/users?userId=${user.id}`, {
                method: 'DELETE',
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to delete user');
            }

            onSuccess();
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    const handleClose = () => {
        if (!loading) {
            setError(null);
            onClose();
        }
    };

    const userName = user ? `${user.first_name} ${user.last_name}`.trim() || user.email : '';

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            maxWidth="sm"
            fullWidth
        >
            <DialogTitle>
                {intl.formatMessage({ id: 'users.delete.title', defaultMessage: 'Delete User' })}
            </DialogTitle>

            <DialogContent>
                {error && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                        {error}
                    </Alert>
                )}

                <Typography variant="body1" sx={{ mb: 2 }}>
                    {intl.formatMessage(
                        {
                            id: 'users.delete.confirmation',
                            defaultMessage: 'Are you sure you want to delete the user "{userName}"?'
                        },
                        { userName }
                    )}
                </Typography>

                <Typography variant="body2" color="text.secondary">
                    {intl.formatMessage({
                        id: 'users.delete.warning',
                        defaultMessage: 'This action cannot be undone. All user data will be permanently removed.'
                    })}
                </Typography>
            </DialogContent>

            <DialogActions>
                <Button onClick={handleClose} disabled={loading}>
                    {intl.formatMessage({ id: 'common.cancel', defaultMessage: 'Cancel' })}
                </Button>
                <Button
                    onClick={handleDelete}
                    variant="contained"
                    color="error"
                    disabled={loading}
                    startIcon={loading ? <CircularProgress size={20} /> : undefined}
                >
                    {loading
                        ? intl.formatMessage({ id: 'common.deleting', defaultMessage: 'Deleting...' })
                        : intl.formatMessage({ id: 'users.delete.confirm', defaultMessage: 'Delete User' })
                    }
                </Button>
            </DialogActions>
        </Dialog>
    );
}
