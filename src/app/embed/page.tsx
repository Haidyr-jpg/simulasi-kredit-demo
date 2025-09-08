"use client";

import CreditWizard from "@/components/CreditWizard";
import SnackbarProvider from "@/components/SnackbarProvider";
import { Box, Card, CardContent, Container, Typography } from "@mui/material";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useMemo } from "react";

interface PartnerConfig {
    name: string;
    domain: string;
    embed_settings: {
        theme?: 'light' | 'dark';
        primaryColor?: string;
        title?: string;
        showLogo?: boolean;
        hideSteps?: string[];
    };
}


// Memoize defaultValues for NewVehicleForm
type NewVehicleDefaultValues = {
    vehiclePrice?: number;
    vehicleType?: {
        brand: string;
        model: string;
    };
    vehicleYear?: string;
};

export default function EmbedPage() {
    const searchParams = useSearchParams();
    const apiKey = searchParams.get('api_key');
    const formType = searchParams.get('type') || 'new-vehicle';
    const price = searchParams.get('price');
    const vehicleBrand = searchParams.get('vehicleBrand');
    const vehicleModel = searchParams.get('vehicleModel');

    const year = searchParams.get('year');
    const [partnerConfig, setPartnerConfig] = useState<PartnerConfig | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const defaultValues: NewVehicleDefaultValues = useMemo(() => {
        const values: NewVehicleDefaultValues = {};
        if (price) values.vehiclePrice = parseInt(price, 10);
        if (year) values.vehicleYear = year;
        if (vehicleBrand && vehicleModel) {
            values.vehicleType = {
                brand: vehicleBrand,
                model: vehicleModel
            };
        }
        return values;
    }, [price, vehicleBrand, year, vehicleModel]);

    useEffect(() => {
        const validateAndFetchConfig = async () => {
            if (!apiKey) {
                setError('API key is required');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`/api/embed/validate?api_key=${apiKey}`);
                if (!response.ok) {
                    throw new Error('Invalid API key or unauthorized access');
                }

                const data = await response.json();
                setPartnerConfig(data.partner);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to validate API key');
            } finally {
                setLoading(false);
            }
        };

        validateAndFetchConfig();
    }, [apiKey]);

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
                <Typography>Loading...</Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
                <Card sx={{ maxWidth: 400, mx: 2 }}>
                    <CardContent>
                        <Typography color="error" gutterBottom>
                            Access Denied
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                            {error}
                        </Typography>
                    </CardContent>
                </Card>
            </Box>
        );
    }

    if (!partnerConfig) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
                <Typography>Configuration not found</Typography>
            </Box>
        );
    }

    return (
        <SnackbarProvider>
            {partnerConfig.embed_settings.title && (
                <Typography
                    variant="h4"
                    gutterBottom
                    textAlign="center"
                    sx={{ mb: 3 }}
                >
                    {partnerConfig.embed_settings.title}
                </Typography>
            )}
            <Container maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
                <CreditWizard
                    embedMode={true}
                    partnerConfig={partnerConfig}
                    initialFormType={formType}
                    defaultValues={defaultValues}
                />
            </Container>
        </SnackbarProvider>
    );
}
