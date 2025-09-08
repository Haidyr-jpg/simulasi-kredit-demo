import { Grid, TextField, Typography } from "@mui/material";
import { isEmpty } from "lodash";
import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import PriceField from "./PriceField";

interface DownpaymentPriceProps {
    vehiclePrice: number | "";
    value: number | "";
    onChange: (value: number) => void;
    error?: boolean;
    helperText?: string;
}

export default function DownpaymentPrice({ vehiclePrice, value, onChange, error, helperText }: DownpaymentPriceProps) {
    const intl = useIntl();
    const [percent, setPercent] = useState<number | string>('0');
    const [preview, setPreview] = useState<number | string>(value);

    useEffect(() => {
        if (vehiclePrice && Number(percent) > 0) {
            const calc = Math.round((Number(vehiclePrice) * Number(percent)) / 100);
            setPreview(calc);
            onChange(calc);
        } else {
            setPreview(0);
            onChange(0);
        }
    }, [percent, vehiclePrice, onChange]);

    return (
        <Grid container columnSpacing={1} alignItems="center">
            <Grid size={3}>
                <TextField
                    label={intl.formatMessage({ id: "downpayment.percent.label", defaultMessage: "Uang Muka (%)" })}
                    type="number"
                    value={percent.toString()}
                    onChange={e => setPercent(e.target.value)}
                    fullWidth
                    error={error}
                    onFocus={e => e.target.select()}
                    slotProps={{
                        htmlInput: {
                            min: 0,
                            max: 100,
                        },
                        input: {
                            readOnly: isEmpty(vehiclePrice),
                            endAdornment: <Typography sx={{ ml: 1 }}>%</Typography>,
                        }
                    }}
                />
            </Grid>
            <Grid size={9}>
                <PriceField
                    label={intl.formatMessage({ id: "downpayment.nominal.label", defaultMessage: "Nominal Uang Muka" })}
                    value={vehiclePrice ? preview.toString() : ""}
                    onChange={() => { }} // Read-only field, no onChange needed
                    fullWidth
                    error={error}
                    slotProps={{
                        input: {
                            readOnly: true,
                        }
                    }}
                />
            </Grid>
            {helperText && (
                <Grid size={12}>
                    <Typography variant="caption" color="error">{helperText}</Typography>
                </Grid>
            )}
        </Grid>
    );
}
