"use client";
import { Autocomplete, TextField } from "@mui/material";
import { Controller, Control } from "react-hook-form";
import { useIntl } from "react-intl";
import { vehicleOptions } from "@/config/vehicleOptions";

export type VehicleTypeOption = typeof vehicleOptions[number];

export default function VehicleTypeAutocomplete({ control, name, error, helperText }: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: Control<any>;
    name: string;
    error?: boolean;
    helperText?: string;
}) {
    const intl = useIntl();
    return (
        <Controller
            name={name}
            control={control}
            rules={{ required: intl.formatMessage({ id: "formSimulation.fields.vehicleType.label" }) + " wajib diisi" }}
            render={({ field }) => (
                <Autocomplete
                    {...field}
                    options={vehicleOptions}
                    getOptionLabel={(option) => option ? `${option.brand} ${option.model}` : ''}
                    isOptionEqualToValue={(option, value) => option.brand === value.brand && option.model === value.model}
                    onChange={(_, value) => field.onChange(value)}
                    groupBy={(option) => option.brand}
                    renderInput={(params) => (
                        <TextField
                            {...params}
                            label={intl.formatMessage({ id: "formSimulation.fields.vehicleType.label" })}
                            placeholder={intl.formatMessage({ id: "formSimulation.fields.vehicleType.placeholder" })}
                            error={error}
                            helperText={helperText}
                        />
                    )}
                />
            )}
        />
    );
}
