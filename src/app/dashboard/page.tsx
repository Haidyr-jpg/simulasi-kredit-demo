"use client";
import {
    Box,
    Card,
    CardContent,
    Grid,
    Typography,
    Paper,
} from "@mui/material";
import { useIntl } from "react-intl";

export default function DashboardPage() {
    const intl = useIntl();

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                {intl.formatMessage({ id: "dashboard.overview.title", defaultMessage: "Dashboard Overview" })}
            </Typography>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                {intl.formatMessage({ id: "dashboard.overview.parameters", defaultMessage: "Loan Parameters" })}
                            </Typography>
                            <Typography variant="h3" color="primary">
                                5
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({ id: "dashboard.overview.parameters.desc", defaultMessage: "Total loan parameter types" })}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                {intl.formatMessage({ id: "dashboard.overview.simulations", defaultMessage: "Simulations" })}
                            </Typography>
                            <Typography variant="h3" color="primary">
                                0
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({ id: "dashboard.overview.simulations.desc", defaultMessage: "Total simulations today" })}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid size={{ xs: 12, md: 6, lg: 4 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                {intl.formatMessage({ id: "dashboard.overview.configurations", defaultMessage: "Configurations" })}
                            </Typography>
                            <Typography variant="h3" color="primary">
                                5
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                {intl.formatMessage({ id: "dashboard.overview.configurations.desc", defaultMessage: "Active loan parameter configurations" })}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Box sx={{ mt: 4 }}>
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        {intl.formatMessage({ id: "dashboard.overview.welcome", defaultMessage: "Welcome to Dashboard" })}
                    </Typography>
                    <Typography variant="body1">
                        {intl.formatMessage({
                            id: "dashboard.overview.welcome.desc",
                            defaultMessage: "Use the sidebar to navigate between different sections. You can manage loan parameters, configure simulation settings, and monitor system performance."
                        })}
                    </Typography>
                </Paper>
            </Box>
        </Box>
    );
}
