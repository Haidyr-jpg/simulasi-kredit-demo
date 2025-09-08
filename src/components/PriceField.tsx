"use client";
import { TextField, TextFieldProps, Typography } from "@mui/material";
import { forwardRef, useCallback } from "react";
import { useIntl } from "react-intl";

interface PriceFieldProps extends Omit<TextFieldProps, 'type' | 'value' | 'onChange'> {
    value: string | number;
    onChange: (value: string) => void;
}

const PriceField = forwardRef<HTMLDivElement, PriceFieldProps>(({
    value,
    onChange,
    ...props
}, ref) => {
    const intl = useIntl();

    // Format number with Indonesian number formatting
    const formatPrice = useCallback((val: string | number): string => {
        // Remove all non-digit characters
        const numericValue = val.toString().replace(/\D/g, '');

        if (!numericValue) return '';

        // Format with Indonesian thousand separators (dots)
        return new Intl.NumberFormat('id-ID').format(parseInt(numericValue));
    }, []);

    // Get raw numeric value without formatting
    const getRawValue = useCallback((formattedValue: string): string => {
        return formattedValue.replace(/\D/g, '');
    }, []);

    const handleChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = event.target.value;
        const rawValue = getRawValue(inputValue);
        onChange(rawValue);
    }, [onChange, getRawValue]);

    const formattedValue = formatPrice(value);

    return (
        <TextField
            {...props}
            ref={ref}
            value={formattedValue}
            onChange={handleChange}
            slotProps={{
                input: {
                    startAdornment: <Typography sx={{ mr: 1 }}>{intl.formatMessage({ id: "priceField.currency" })}</Typography>,
                    ...props.slotProps?.input,
                }
            }}
        />
    );
});

PriceField.displayName = 'PriceField';

export default PriceField;
