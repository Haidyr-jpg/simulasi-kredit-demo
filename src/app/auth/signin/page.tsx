"use client";
import { TextField, Button, Typography, Box } from "@mui/material";
import { useForm } from "react-hook-form";
import { useSnackbar } from "@/components/SnackbarProvider";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useIntl } from "react-intl";
import { useState } from "react";

type FormData = {
    email: string;
    password: string;
};

export default function SigninPage() {
    const intl = useIntl();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>();
    const { showSnackbar } = useSnackbar();
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const onSubmit = async (data: FormData) => {
        try {
            const res = await fetch("/api/auth/signin", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });
            const result = await res.json();
            if (res.ok) {
                showSnackbar(result.message || intl.formatMessage({ id: "auth.signin.success", defaultMessage: "Signin successful!" }), "success");
                // Use the redirectPath from the API response or default to home
                const redirectPath = result.redirectPath || "/";
                router.push(redirectPath);
            } else {
                showSnackbar(result.error || intl.formatMessage({ id: "auth.signin.failed", defaultMessage: "Signin failed" }), "error");
            }
        } catch (err) {
            console.error("Signin error:", err);
            showSnackbar(intl.formatMessage({ id: "auth.signin.failed", defaultMessage: "Signin failed" }), "error");
        }
    };

    return (
        <Box maxWidth={400} mx="auto" mt={8}>
            <Typography variant="h4" gutterBottom>{intl.formatMessage({ id: "auth.signin.title", defaultMessage: "Sign In" })}</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
                {intl.formatMessage({ id: "auth.signin.noAccount", defaultMessage: "Don't have an account? " })}
                <Link href="/auth/signup" style={{ color: '#03519b', textDecoration: 'underline' }}>
                    {intl.formatMessage({ id: "auth.signin.signupLink", defaultMessage: "Sign up" })}
                </Link>
            </Typography>
            <form onSubmit={handleSubmit(onSubmit)}>
                <TextField
                    label={intl.formatMessage({ id: "auth.signin.email", defaultMessage: "Email" })}
                    type="email"
                    fullWidth
                    margin="normal"
                    required
                    {...register("email", { required: intl.formatMessage({ id: "auth.signin.emailRequired", defaultMessage: "Email is required" }) })}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                />
                <TextField
                    label={intl.formatMessage({ id: "auth.signin.password", defaultMessage: "Password" })}
                    type={showPassword ? "text" : "password"}
                    fullWidth
                    margin="normal"
                    required
                    {...register("password", { required: intl.formatMessage({ id: "auth.signin.passwordRequired", defaultMessage: "Password is required" }) })}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    slotProps={{
                        input: {
                            endAdornment: (
                                <Button
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    tabIndex={-1}
                                    sx={{ minWidth: 0, padding: 0, color: "#03519b" }}
                                >
                                    {showPassword
                                        ? intl.formatMessage({ id: "auth.signin.hidePassword", defaultMessage: "Hide" })
                                        : intl.formatMessage({ id: "auth.signin.showPassword", defaultMessage: "Show" })}
                                </Button>
                            ),
                        }
                    }}
                />
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    fullWidth
                    disabled={isSubmitting}
                    sx={{ mt: 2 }}
                >
                    {isSubmitting ? intl.formatMessage({ id: "auth.signin.signingIn", defaultMessage: "Signing in..." }) : intl.formatMessage({ id: "auth.signin.button", defaultMessage: "Sign In" })}
                </Button>
            </form>
        </Box>
    );
}
