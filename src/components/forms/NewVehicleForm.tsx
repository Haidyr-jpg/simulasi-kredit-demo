"use client";
import { useCreditForm } from "@/components/CreditFormContext";
import DownpaymentPrice from "@/components/DownpaymentPrice";
import { useIsAgent } from "@/components/AuthProvider";
import SimulationPreviewTable from "@/components/SimulationPreviewTable";
import VehicleTypeAutocomplete from "@/components/VehicleTypeAutocomplete";
import PriceField from "@/components/PriceField";
import { areaOptions, installmentTypeOptions, insuranceOptions } from "@/config/vehicleOptions";
import { Grid, MenuItem, Snackbar, TextField } from "@mui/material";
import { DatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useState } from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";
import { useIntl } from "react-intl";
import { NewVehicleFormValues } from "./types";

export default function NewVehicleForm({ onNext, onSnackbar, defaultValues }: {
    onNext: (data: NewVehicleFormValues) => void;
    onSnackbar: (msg: string) => void;
    defaultValues?: Partial<NewVehicleFormValues>;
}) {
    const isAgent = useIsAgent();
    const intl = useIntl();
    const { formData, setFormData } = useCreditForm();
    const [snackbar, setSnackbar] = useState(false);
    const methods = useForm<NewVehicleFormValues>({
        defaultValues: {
            vehiclePrice: formData?.vehiclePrice ?? defaultValues?.vehiclePrice ?? "",
            downPayment: formData?.downPayment ?? defaultValues?.downPayment ?? "",
            area: formData?.area ?? defaultValues?.area ?? "",
            insuranceType: formData?.insuranceType ?? defaultValues?.insuranceType ?? "All Risk",
            installmentType: formData?.installmentType ?? defaultValues?.installmentType ?? "FLAT",
            vehicleType: formData?.vehicleType ?? defaultValues?.vehicleType ?? "",
            vehicleYear: formData?.vehicleYear ?? defaultValues?.vehicleYear ?? "",
            tenor: Number(formData?.tenor ?? defaultValues?.tenor ?? 12), // default to 12 months
            insuranceMultiplier: formData?.insuranceMultiplier ?? defaultValues?.insuranceMultiplier ?? "",
        },
    });
    const { control, handleSubmit, watch, formState: { errors } } = methods;

    const onSubmit = (data: NewVehicleFormValues) => {
        setFormData(data);
        onNext(data);
    };

    const handleNext = () => {
        const formValues = watch();
        setFormData(formValues);
        onNext(formValues);
        setSnackbar(true);
    };

    return (
        <FormProvider {...methods}>
            <form onSubmit={handleSubmit(onSubmit)}>
                <Grid container spacing={2}>
                    <Grid size={12}>
                        <Controller
                            name="vehiclePrice"
                            control={control}
                            rules={{ required: intl.formatMessage({ id: "formSimulation.fields.vehiclePrice.label" }) + " wajib diisi" }}
                            render={({ field }) => (
                                <PriceField
                                    value={field.value}
                                    onChange={field.onChange}
                                    label={intl.formatMessage({ id: "formSimulation.fields.vehiclePrice.label" })}
                                    placeholder={intl.formatMessage({ id: "formSimulation.fields.vehiclePrice.placeholder" })}
                                    fullWidth
                                    error={!!errors.vehiclePrice}
                                    helperText={errors.vehiclePrice?.message}
                                />
                            )}
                        />
                    </Grid>
                    <Grid size={12}>
                        <Controller
                            name="downPayment"
                            control={control}
                            rules={{
                                required: intl.formatMessage({ id: "formSimulation.fields.downPayment.label" }) + " wajib diisi"
                            }}
                            render={({ field }) => (
                                <DownpaymentPrice
                                    vehiclePrice={watch('vehiclePrice')}
                                    value={field.value}
                                    onChange={val => {
                                        field.onChange(val);
                                    }}
                                    error={!!errors.downPayment}
                                    helperText={errors.downPayment?.message}
                                />
                            )}
                        />
                    </Grid>
                    <Grid size={7}>
                        <VehicleTypeAutocomplete
                            control={control}
                            name="vehicleType"
                            error={!!errors.vehicleType}
                            helperText={errors.vehicleType?.message}
                        />
                    </Grid>
                    <Grid size={5}>
                        <LocalizationProvider dateAdapter={AdapterDateFns}>
                            <Controller
                                name="vehicleYear"
                                control={control}
                                rules={{ required: intl.formatMessage({ id: "formSimulation.fields.vehicleYear.label" }) + " wajib diisi" }}
                                render={({ field }) => (
                                    <DatePicker
                                        {...field}
                                        views={["year"]}
                                        label={intl.formatMessage({ id: "formSimulation.fields.vehicleYear.label" })}
                                        value={field.value ? new Date(Number(field.value), 0) : null}
                                        onChange={(date: Date | null) => field.onChange(date ? date.getFullYear().toString() : "")}
                                        slotProps={{
                                            textField: {
                                                fullWidth: true,
                                                error: !!errors.vehicleYear,
                                                helperText: errors.vehicleYear?.message,
                                                placeholder: intl.formatMessage({ id: "formSimulation.fields.vehicleYear.placeholder" })
                                            }
                                        }}
                                        minDate={new Date(1980, 0)}
                                        maxDate={new Date()}
                                    />
                                )}
                            />
                        </LocalizationProvider>
                    </Grid>
                    <Grid size={12}>
                        <Controller
                            name="area"
                            control={control}
                            rules={{ required: intl.formatMessage({ id: "formSimulation.fields.area.label" }) + " wajib diisi" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    select
                                    label={intl.formatMessage({ id: "formSimulation.fields.area.label" })}
                                    placeholder={intl.formatMessage({ id: "formSimulation.fields.area.placeholder" })}
                                    fullWidth
                                    error={!!errors.area}
                                    helperText={errors.area?.message}
                                >
                                    {areaOptions.map((option) => (
                                        <MenuItem key={option} value={option}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                        />
                    </Grid>
                    <Grid size={7}>
                        <Controller
                            name="installmentType"
                            control={control}
                            rules={{ required: intl.formatMessage({ id: "formSimulation.fields.installmentType.label" }) + " wajib diisi" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    select
                                    label={intl.formatMessage({ id: "formSimulation.fields.installmentType.label" })}
                                    placeholder={intl.formatMessage({ id: "formSimulation.fields.installmentType.placeholder" })}
                                    fullWidth
                                    error={!!errors.installmentType}
                                    helperText={errors.installmentType?.message}
                                >
                                    {installmentTypeOptions.map((option) => (
                                        <MenuItem key={option.value} value={option.value}>
                                            {intl.formatMessage({ id: option.labelKey })}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                        />                    </Grid>
                    <Grid size={5}>
                        <Controller
                            name="insuranceType"
                            control={control}
                            rules={{ required: intl.formatMessage({ id: "formSimulation.fields.insuranceType.label" }) + " wajib diisi" }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    select
                                    label={intl.formatMessage({ id: "formSimulation.fields.insuranceType.label" })}
                                    placeholder={intl.formatMessage({ id: "formSimulation.fields.insuranceType.placeholder" })}
                                    fullWidth
                                    error={!!errors.insuranceType}
                                    helperText={errors.insuranceType?.message}
                                >
                                    {insuranceOptions.map((option) => (
                                        <MenuItem key={option} value={option}>
                                            {option}
                                        </MenuItem>
                                    ))}
                                </TextField>
                            )}
                        />
                    </Grid>
                    {isAgent && (
                        <Grid size={12}>
                            <Controller
                                name="insuranceMultiplier"
                                control={control}
                                render={({ field }) => (
                                    <TextField
                                        {...field}
                                        label={intl.formatMessage({ id: "formSimulation.fields.insuranceMultiplier.label" })}
                                        placeholder={intl.formatMessage({ id: "formSimulation.fields.insuranceMultiplier.placeholder" })}
                                        fullWidth
                                        error={!!errors.insuranceMultiplier}
                                        helperText={errors.insuranceMultiplier?.message}
                                        type="number"
                                        inputProps={{
                                            step: 0.1,
                                            min: 0.1,
                                            max: 10
                                        }}
                                    />
                                )}
                            />
                        </Grid>
                    )}
                    <Grid size={12}>
                        <Controller
                            name="tenor"
                            control={control}
                            rules={{
                                required: intl.formatMessage({ id: "formSimulation.fields.tenor.label" }) + " wajib diisi",
                                min: { value: 1, message: intl.formatMessage({ id: "formSimulation.fields.tenor.label" }) + " minimal 1 bulan" }
                            }}
                            render={({ field }) => (
                                <TextField
                                    {...field}
                                    label={intl.formatMessage({ id: "formSimulation.fields.tenor.label" })}
                                    placeholder={intl.formatMessage({ id: "formSimulation.fields.tenor.placeholder" })}
                                    fullWidth
                                    error={!!errors.tenor}
                                    helperText={errors.tenor?.message}
                                    type="number"
                                    inputProps={{ min: 1 }}
                                />
                            )}
                        />
                    </Grid>
                    <SimulationPreviewTable
                        // formData={watch()}
                        onNext={handleNext}
                        onSnackbar={onSnackbar}
                    />
                </Grid>
                <Snackbar
                    open={snackbar}
                    autoHideDuration={3000}
                    onClose={() => setSnackbar(false)}
                    message={intl.formatMessage({ id: "formSimulation.snackbar.vehicleSaved" })}
                />
            </form>
        </FormProvider>
    );
}
