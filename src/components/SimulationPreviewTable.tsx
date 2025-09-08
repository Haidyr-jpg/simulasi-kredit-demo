"use client";
import {
    Box,
    Button,
    CircularProgress,
    Divider,
    Grid,
    Paper,
    Tab,
    Tabs,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography
} from "@mui/material";
import { useIntl } from "react-intl";
import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useFormContext } from "react-hook-form";
import { NewVehicleFormValues } from "./forms/types";
import { pdf } from '@react-pdf/renderer';
import SimulationPDFDocument from './SimulationPDFDocument';
import { Download as DownloadIcon } from '@mui/icons-material';
import { useUser } from "./AuthProvider";

export interface SimulationData {
    tenor: number;
    monthlyInstallment: number;
    totalFirstPayment: number;
    principal: number;
    breakdown?: Array<{
        month: number;
        principal: number;
        interest: number;
        monthlyPayment: number;
        remainingPrincipal: number;
    }>;
}

export interface SimulationPreviewTableProps {
    onNext: () => void;
    onSnackbar: (msg: string) => void;
}

export default function SimulationPreviewTable({
    // formData,
    onNext,
    onSnackbar
}: SimulationPreviewTableProps) {
    const { handleSubmit } = useFormContext<NewVehicleFormValues>();
    const intl = useIntl();

    const { user } = useUser();
    const [simulations, setSimulations] = useState<SimulationData[]>([]);
    const [loadingSim, setLoadingSim] = useState(false);
    const [simError, setSimError] = useState<string | null>(null);
    const [selectedTab, setSelectedTab] = useState(0);
    const [downloadingPDF, setDownloadingPDF] = useState(false);

    const searchParams = useSearchParams();
    const type = searchParams.get("type") || "new-vehicle";

    // Watch form data for PDF generation
    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setSelectedTab(newValue);
    };

    const handleDownloadPDF = async (formData: NewVehicleFormValues) => {
        if (simulations.length === 0) return;

        setDownloadingPDF(true);
        try {
            const doc = <SimulationPDFDocument
                formData={formData}
                simulations={simulations}
                intl={intl}
            />;

            const asPdf = pdf(doc);
            const blob = await asPdf.toBlob();

            // Create download link
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `credit-simulation-${new Date().toISOString().split('T')[0]}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            onSnackbar(intl.formatMessage({ id: "formSimulation.snackbar.vehicleSaved" }));
        } catch (error) {
            console.error('PDF generation error:', error);
            onSnackbar('Error generating PDF');
        } finally {
            setDownloadingPDF(false);
        }
    };

    const handlePreview = async (formData: NewVehicleFormValues) => {
        setLoadingSim(true);
        setSimError(null);
        setSelectedTab(0); // Reset to first tab when new simulation is loaded
        try {
            const res = await fetch("/api/simulation/decision-engine", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    vehicleType: type,
                    agent_id: user?.profile_id || '',
                    // customTenor: formData.tenor || undefined
                })
            });
            const result = await res.json();
            if (res.ok) {
                setSimulations(result);
                onSnackbar(intl.formatMessage({ id: "formSimulation.snackbar.vehicleSaved" }));
            } else {
                setSimError(result.error || "Simulation failed");
            }
        } catch (e) {
            console.error("Simulation error:", e);
            setSimError("Simulation failed");
        } finally {
            setLoadingSim(false);
        }
    };

    const renderSimulationTable = (simulation: SimulationData) => (
        <TableContainer component={Paper}>
            <Table size="small" sx={{
                '& .MuiTableCell-root': { padding: '4px 8px', whiteSpace: 'nowrap', fontSize: '0.75rem' },
                '& .MuiTableRow-root': { height: '40px' },
            }}>
                <TableHead>
                    <TableRow>
                        <TableCell>{intl.formatMessage({ id: "formSimulation.table.tenor" })}</TableCell>
                        <TableCell>{intl.formatMessage({ id: "formSimulation.table.installment" })}</TableCell>
                        <TableCell>{intl.formatMessage({ id: "formSimulation.table.firstPayment" })}</TableCell>
                        <TableCell>{intl.formatMessage({ id: "formSimulation.table.principal" })}</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    <TableRow>
                        <TableCell>{simulation.tenor} {intl.formatMessage({ id: "formSimulation.fields.tenor.label" }).split(' ')[1]}</TableCell>
                        <TableCell>
                            Rp {simulation.monthlyInstallment ?
                                simulation.monthlyInstallment.toLocaleString('id-ID') :
                                '-'
                            }
                        </TableCell>
                        <TableCell>
                            Rp {simulation.totalFirstPayment ?
                                simulation.totalFirstPayment.toLocaleString('id-ID') :
                                '-'
                            }
                        </TableCell>
                        <TableCell>
                            Rp {simulation.principal.toLocaleString('id-ID')}
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>

            {/* Show breakdown if available */}
            {simulation.breakdown && simulation.breakdown.length > 0 && (
                <Box mt={2}>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                        {intl.formatMessage({ id: "formSimulation.table.breakdown" })}
                    </Typography>
                    <Table size="small" sx={{
                        '& .MuiTableCell-root': { padding: '4px 8px', whiteSpace: 'nowrap', fontSize: '0.75rem' },
                        '& .MuiTableRow-root': { height: '40px' },
                    }}>
                        <TableHead>
                            <TableRow>
                                <TableCell sx={{ textAlign: "center" }}>{intl.formatMessage({ id: "formSimulation.table.month" })}</TableCell>
                                <TableCell sx={{ textAlign: "center" }}>{intl.formatMessage({ id: "formSimulation.table.principalAmount" })}</TableCell>
                                <TableCell sx={{ textAlign: "center" }}>{intl.formatMessage({ id: "formSimulation.table.interest" })}</TableCell>
                                <TableCell sx={{ textAlign: "center" }}>{intl.formatMessage({ id: "formSimulation.table.totalInstallment" })}</TableCell>
                                <TableCell sx={{ textAlign: "center" }}>{intl.formatMessage({ id: "formSimulation.table.remainingPrincipal" })}</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {simulation.breakdown.map((row, bidx) => (
                                <TableRow key={row.month} sx={{ backgroundColor: bidx % 2 === 0 ? 'action.hover' : 'background.paper' }}>
                                    <TableCell sx={{ textAlign: "center" }}>{row.month}</TableCell>
                                    <TableCell sx={{ textAlign: "right" }}>Rp {row.principal.toLocaleString('id-ID')}</TableCell>
                                    <TableCell sx={{ textAlign: "right" }}>Rp {row.interest.toLocaleString('id-ID')}</TableCell>
                                    <TableCell sx={{ textAlign: "right" }}>Rp {row.monthlyPayment.toLocaleString('id-ID')}</TableCell>
                                    <TableCell sx={{ textAlign: "right" }}>Rp {row.remainingPrincipal.toLocaleString('id-ID')}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Box>
            )}
        </TableContainer>
    );

    return (
        <>
            <Grid size={12}>
                <Button
                    type="button"
                    variant="contained"
                    color="primary"
                    fullWidth
                    onClick={handleSubmit(handlePreview)}
                    disabled={loadingSim}
                >
                    {loadingSim ? (
                        <CircularProgress size={20} color="inherit" />
                    ) : (
                        intl.formatMessage({ id: "formSimulation.actions.preview" })
                    )}
                </Button>
                <Box mt={2}>
                    {loadingSim ? (
                        <Box display="flex" justifyContent="center" p={2}>
                            <CircularProgress />
                        </Box>
                    ) : simError ? (
                        <Typography color="error" align="center">
                            {simError}
                        </Typography>
                    ) : simulations.length > 0 ? (
                        <>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                                <Typography variant="h6">
                                    {intl.formatMessage({ id: "formSimulation.table.title" })}
                                </Typography>
                                <Button
                                    variant="outlined"
                                    startIcon={<DownloadIcon />}
                                    onClick={handleSubmit(handleDownloadPDF)}
                                    disabled={downloadingPDF}
                                    size="small"
                                >
                                    {downloadingPDF ? (
                                        <CircularProgress size={16} />
                                    ) : (
                                        intl.formatMessage({ id: "formSimulation.actions.downloadPDF" })
                                    )}
                                </Button>
                            </Box>
                            <Divider sx={{ mb: 2 }} />

                            {/* Tabs for different tenors */}
                            <Tabs
                                value={selectedTab}
                                onChange={handleTabChange}
                                variant="scrollable"
                                scrollButtons="auto"
                                sx={{ mb: 2 }}
                            >
                                {simulations.map((simulation, idx) => (
                                    <Tab
                                        key={`tab-${idx}`}
                                        label={`${simulation.tenor} ${intl.formatMessage({ id: "formSimulation.fields.tenor.label" }).split(' ')[1]}`}
                                    />
                                ))}
                            </Tabs>

                            {/* Display selected simulation */}
                            {renderSimulationTable(simulations[selectedTab])}
                        </>
                    ) : (
                        <Typography variant="body2" color="text.secondary" align="center">
                            {intl.formatMessage({ id: "formSimulation.table.noPreview" })}
                        </Typography>
                    )}
                </Box>
            </Grid>
            <Grid size={12} textAlign={"right"}>
                <Button
                    type="button"
                    variant="contained"
                    color="primary"
                    onClick={onNext}
                    disabled={simulations.length === 0}
                >
                    {intl.formatMessage({ id: "formSimulation.actions.next" })}
                </Button>
            </Grid>
        </>
    );
}
