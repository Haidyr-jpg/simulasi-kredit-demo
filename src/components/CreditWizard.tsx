/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { CreditFormProvider } from "@/components/CreditFormContext";
import PreviewForm from "@/components/steps/PreviewForm";
import SimulationForm from "@/components/steps/SimulationForm";
import { Box, Paper, Snackbar, Step, StepLabel, Stepper } from "@mui/material";
import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { useIntl } from "react-intl";
import BioDataFormWithContext from "./steps/BioDataFormWithContext";
import { NewVehicleFormValues } from "./forms/types";

const stepLabelsByType: Record<string, (intl: ReturnType<typeof useIntl>) => string[]> = {
    "new-vehicle": (intl) => [
        intl.formatMessage({ id: "wizard.step.vehicle", defaultMessage: "Mobil Baru" }),
        intl.formatMessage({ id: "wizard.step.biodata", defaultMessage: "Biodata" }),
        intl.formatMessage({ id: "wizard.step.preview", defaultMessage: "Pratinjau" })
    ],
    "used-vehicle": (intl) => [
        intl.formatMessage({ id: "wizard.step.usedVehicle", defaultMessage: "Mobil Bekas" }),
        intl.formatMessage({ id: "wizard.step.biodata", defaultMessage: "Biodata" }),
        intl.formatMessage({ id: "wizard.step.preview", defaultMessage: "Pratinjau" })
    ],
    "new-motorcycle": (intl) => [
        intl.formatMessage({ id: "wizard.step.newMotorcycle", defaultMessage: "Motor Baru" }),
        intl.formatMessage({ id: "wizard.step.biodata", defaultMessage: "Biodata" }),
        intl.formatMessage({ id: "wizard.step.preview", defaultMessage: "Pratinjau" })
    ],
    "multi-finance": (intl) => [
        intl.formatMessage({ id: "wizard.step.multiFinance", defaultMessage: "Multi Finance" }),
        intl.formatMessage({ id: "wizard.step.biodata", defaultMessage: "Biodata" }),
        intl.formatMessage({ id: "wizard.step.preview", defaultMessage: "Pratinjau" })
    ],
    "fleet": (intl) => [
        intl.formatMessage({ id: "wizard.step.fleet", defaultMessage: "Fleet" }),
        intl.formatMessage({ id: "wizard.step.biodata", defaultMessage: "Biodata" }),
        intl.formatMessage({ id: "wizard.step.preview", defaultMessage: "Pratinjau" })
    ],
};

export default function CreditWizard({
    embedMode = false,
    partnerConfig = null,
    initialFormType = null,
    defaultValues = { vehiclePrice: "", vehicleType: "", vehicleYear: "" } as Partial<NewVehicleFormValues>
}: {
    embedMode?: boolean;
    partnerConfig?: any;
    initialFormType?: string | null;
    defaultValues?: Partial<NewVehicleFormValues>;
}) {
    const intl = useIntl();
    const searchParams = useSearchParams();
    const type = initialFormType || searchParams.get("type") || "new-vehicle";
    const steps = (stepLabelsByType[type] || stepLabelsByType["new-vehicle"])(intl);

    const [activeStep, setActiveStep] = useState(0);
    const [formData, setFormData] = useState<any>(defaultValues);
    const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: "" });

    const handleNext = (data?: any) => {
        if (data) setFormData((prev: any) => ({ ...prev, ...data }));
        setActiveStep((prev) => prev + 1);

        // Send message to parent window if in embed mode
        if (embedMode && window.parent !== window) {
            window.parent.postMessage({
                type: 'STEP_CHANGE',
                data: { step: activeStep + 1, totalSteps: steps.length }
            }, '*');
        }
    };

    const handlePrevious = () => {
        if (activeStep > 0) {
            setActiveStep((prev) => prev - 1);

            // Send message to parent window if in embed mode
            if (embedMode && window.parent !== window) {
                window.parent.postMessage({
                    type: 'STEP_CHANGE',
                    data: { step: activeStep - 1, totalSteps: steps.length }
                }, '*');
            }
        }
    };

    const handleSnackbar = (message: string) => setSnackbar({ open: true, message });

    const handleComplete = (data: any) => {
        setFormData((prev: any) => ({ ...prev, ...data }));

        // Send completion message to parent window if in embed mode
        if (embedMode && window.parent !== window) {
            window.parent.postMessage({
                type: 'SIMULATION_COMPLETE',
                data: { ...formData, ...data }
            }, '*');
        }
    };

    // Send loaded message to parent window if in embed mode
    useEffect(() => {
        if (embedMode && window.parent !== window) {
            window.parent.postMessage({
                type: 'WIDGET_LOADED',
                data: {
                    partner: partnerConfig?.name,
                    totalSteps: steps.length
                }
            }, '*');
        }
    }, [embedMode, partnerConfig, steps.length]);

    return (
        <CreditFormProvider>
            <Snackbar
                open={snackbar.open}
                autoHideDuration={3000}
                onClose={() => setSnackbar({ open: false, message: "" })}
                message={snackbar.message}
            />
            <Paper sx={{ p: 2, mx: "auto", mt: embedMode ? 2 : 0 }}>
                <Stepper activeStep={activeStep} alternativeLabel
                    sx={{
                        "& .MuiStepLabel-label": { fontSize: "1rem", marginTop: "0.5rem" },
                        "& .MuiSvgIcon-root": { fontSize: "2rem" }
                    }}
                >
                    {steps.map((label) => (
                        <Step key={label}>
                            <StepLabel>{label}</StepLabel>
                        </Step>
                    ))}
                </Stepper>
            </Paper>
            <Paper sx={{ p: 2, mx: "auto", mt: 2 }}>
                <Box mt={4}>
                    {activeStep === 0 && (
                        <SimulationForm onNext={handleNext} onSnackbar={handleSnackbar} defaultValues={formData} />
                    )}
                    {activeStep === 1 && (
                        <BioDataFormWithContext onNext={handleNext} onSnackbar={handleSnackbar} defaultValues={formData} onPrevious={handlePrevious} />
                    )}
                    {activeStep === 2 && (
                        <PreviewForm onPrevious={handlePrevious} onNext={handleComplete} />
                    )}
                </Box>
            </Paper>
        </CreditFormProvider>
    );
}
