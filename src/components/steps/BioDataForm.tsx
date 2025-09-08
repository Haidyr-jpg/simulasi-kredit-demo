"use client";
import { Button, Checkbox, FormControlLabel, Grid, TextField } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { useIntl } from "react-intl";

export type BioDataFormValues = {
    firstName: string;
    lastName: string;
    phoneNumber: string;
    email: string;
    idAddress: string;
    postalCode: string;
    province: string;
    city: string;
    district: string;
    isSameAddress: boolean;
    currentAddress?: string;
    currentPostalCode?: string;
    currentProvince?: string;
    currentCity?: string;
    currentDistrict?: string;
};

export interface BioDataFormProps {
    onNext?: (data: BioDataFormValues) => void;
    onPrevious?: () => void;
    onSnackbar?: (msg: string) => void;
    defaultValues?: Partial<BioDataFormValues>;
    formData?: Partial<BioDataFormValues>;
}

export default function BioDataForm({ onNext, onPrevious, onSnackbar, defaultValues, formData }: BioDataFormProps) {
    const intl = useIntl();
    const { control, handleSubmit, watch, formState: { errors } } = useForm<BioDataFormValues>({
        defaultValues: {
            firstName: "",
            lastName: "",
            phoneNumber: "",
            email: "",
            idAddress: "",
            postalCode: "",
            province: "",
            city: "",
            district: "",
            isSameAddress: true,
            ...formData,
            ...defaultValues,
        },
    });
    const isSameAddress = watch("isSameAddress");

    const onSubmit = (data: BioDataFormValues) => {
        onSnackbar?.(intl.formatMessage({ id: "formSimulation.snackbar.saved" }));
        onNext?.(data);
    };

    return (
        <form onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                        name="firstName"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.firstName.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField {...field}
                                label={intl.formatMessage({ id: "formSimulation.fields.firstName.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.firstName.placeholder" })}
                                fullWidth error={!!errors.firstName} helperText={errors.firstName?.message} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                        name="lastName"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.lastName.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField {...field}
                                label={intl.formatMessage({ id: "formSimulation.fields.lastName.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.lastName.placeholder" })}
                                fullWidth error={!!errors.lastName} helperText={errors.lastName?.message} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                        name="phoneNumber"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.phoneNumber.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField {...field}
                                label={intl.formatMessage({ id: "formSimulation.fields.phoneNumber.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.phoneNumber.placeholder" })}
                                fullWidth error={!!errors.phoneNumber} helperText={errors.phoneNumber?.message} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                        name="email"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.email.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField
                                value={field.value ?? ""}
                                type="email"
                                onChange={field.onChange}
                                label={intl.formatMessage({ id: "formSimulation.fields.email.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.email.placeholder" })}
                                fullWidth error={!!errors.email} helperText={errors.email?.message} />
                        )}
                    />
                </Grid>
                <Grid size={12}>
                    <Controller
                        name="idAddress"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.idAddress.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField {...field}
                                label={intl.formatMessage({ id: "formSimulation.fields.idAddress.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.idAddress.placeholder" })}
                                fullWidth error={!!errors.idAddress} helperText={errors.idAddress?.message} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                        name="postalCode"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.postalCode.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField {...field}
                                label={intl.formatMessage({ id: "formSimulation.fields.postalCode.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.postalCode.placeholder" })}
                                fullWidth error={!!errors.postalCode} helperText={errors.postalCode?.message} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                        name="province"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.province.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField {...field}
                                label={intl.formatMessage({ id: "formSimulation.fields.province.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.province.placeholder" })}
                                fullWidth error={!!errors.province} helperText={errors.province?.message} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                        name="city"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.city.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField {...field}
                                label={intl.formatMessage({ id: "formSimulation.fields.city.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.city.placeholder" })}
                                fullWidth error={!!errors.city} helperText={errors.city?.message} />
                        )}
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                    <Controller
                        name="district"
                        control={control}
                        rules={{ required: intl.formatMessage({ id: "formSimulation.fields.district.label" }) + " wajib diisi" }}
                        render={({ field }) => (
                            <TextField {...field}
                                label={intl.formatMessage({ id: "formSimulation.fields.district.label" })}
                                placeholder={intl.formatMessage({ id: "formSimulation.fields.district.placeholder" })}
                                fullWidth error={!!errors.district} helperText={errors.district?.message} />
                        )}
                    />
                </Grid>
                <Grid size={12}>
                    <Controller
                        name="isSameAddress"
                        control={control}
                        render={({ field }) => (
                            <FormControlLabel
                                control={<Checkbox {...field} checked={field.value} />}
                                label={intl.formatMessage({ id: "formSimulation.fields.isSameAddress.label" })}
                            />
                        )}
                    />
                </Grid>
                {!isSameAddress && (
                    <>
                        <Grid size={12}>
                            <Controller
                                name="currentAddress"
                                control={control}
                                rules={{ required: intl.formatMessage({ id: "formSimulation.fields.currentAddress.label" }) + " wajib diisi" }}
                                render={({ field }) => (
                                    <TextField {...field}
                                        label={intl.formatMessage({ id: "formSimulation.fields.currentAddress.label" })}
                                        placeholder={intl.formatMessage({ id: "formSimulation.fields.currentAddress.placeholder" })}
                                        fullWidth error={!!errors.currentAddress} helperText={errors.currentAddress?.message} />
                                )}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Controller
                                name="currentPostalCode"
                                control={control}
                                rules={{ required: intl.formatMessage({ id: "formSimulation.fields.currentPostalCode.label" }) + " wajib diisi" }}
                                render={({ field }) => (
                                    <TextField {...field}
                                        label={intl.formatMessage({ id: "formSimulation.fields.currentPostalCode.label" })}
                                        placeholder={intl.formatMessage({ id: "formSimulation.fields.currentPostalCode.placeholder" })}
                                        fullWidth error={!!errors.currentPostalCode} helperText={errors.currentPostalCode?.message} />
                                )}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Controller
                                name="currentProvince"
                                control={control}
                                rules={{ required: intl.formatMessage({ id: "formSimulation.fields.currentProvince.label" }) + " wajib diisi" }}
                                render={({ field }) => (
                                    <TextField {...field}
                                        label={intl.formatMessage({ id: "formSimulation.fields.currentProvince.label" })}
                                        placeholder={intl.formatMessage({ id: "formSimulation.fields.currentProvince.placeholder" })}
                                        fullWidth error={!!errors.currentProvince} helperText={errors.currentProvince?.message} />
                                )}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Controller
                                name="currentCity"
                                control={control}
                                rules={{ required: intl.formatMessage({ id: "formSimulation.fields.currentCity.label" }) + " wajib diisi" }}
                                render={({ field }) => (
                                    <TextField {...field}
                                        label={intl.formatMessage({ id: "formSimulation.fields.currentCity.label" })}
                                        placeholder={intl.formatMessage({ id: "formSimulation.fields.currentCity.placeholder" })}
                                        fullWidth error={!!errors.currentCity} helperText={errors.currentCity?.message} />
                                )}
                            />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6 }}>
                            <Controller
                                name="currentDistrict"
                                control={control}
                                rules={{ required: intl.formatMessage({ id: "formSimulation.fields.currentDistrict.label" }) + " wajib diisi" }}
                                render={({ field }) => (
                                    <TextField {...field}
                                        label={intl.formatMessage({ id: "formSimulation.fields.currentDistrict.label" })}
                                        placeholder={intl.formatMessage({ id: "formSimulation.fields.currentDistrict.placeholder" })}
                                        fullWidth error={!!errors.currentDistrict} helperText={errors.currentDistrict?.message} />
                                )}
                            />
                        </Grid>
                    </>
                )}
                {onPrevious && (
                    <Grid size={6} textAlign={"left"}>
                        <Button type="button" variant="outlined" onClick={onPrevious}>
                            {intl.formatMessage({ id: "formSimulation.actions.previous" })}
                        </Button>
                    </Grid>
                )}
                {onNext && <Grid size={6} textAlign={"right"}>
                    <Button type="submit" variant="contained" color="primary">
                        {intl.formatMessage({ id: "formSimulation.actions.next" })}
                    </Button>
                </Grid>}
            </Grid>
        </form>
    );
}
