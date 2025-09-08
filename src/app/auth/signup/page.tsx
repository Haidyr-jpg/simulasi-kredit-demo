"use client";
import { TextField, Button, Typography, Box } from "@mui/material";
import { useForm } from "react-hook-form";
import { useSnackbar } from "@/components/SnackbarProvider";
import Link from "next/link";
import { useIntl } from "react-intl";

type FormData = {
    email: string;
    password: string;
};

export default function SignupPage() {
    const intl = useIntl();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>();
    const { showSnackbar } = useSnackbar();

const onSubmit = async (data: FormData) => {
    try {
        const res = await fetch("/api/auth/signup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
        });

        let result: { message?: string; error?: string } = {};
        try {
            result = await res.json();
        } catch (e) {
            console.warn("Response is not JSON or empty:", e);
        }

        if (res.ok) {
            showSnackbar(result.message || "Signup successful! Check your email for confirmation.", "success");
        } else {
            showSnackbar(result.error || "Signup failed", "error");
        }
    } catch (err) {
        console.error("Signup error:", err);
        showSnackbar("Signup failed", "error");
    }
};


    return (
        <Box maxWidth={400} mx="auto" mt={8}>
            <Typography variant="h4" gutterBottom>{intl.formatMessage({ id: "auth.signup.title", defaultMessage: "Sign Up" })}</Typography>
            <Typography variant="body2" sx={{ mb: 2 }}>
                {intl.formatMessage({ id: "auth.signup.haveAccount", defaultMessage: "If you already have an account, please " })}
                <Link href="/auth/signin" style={{ color: '#03519b', textDecoration: 'underline' }}>
                    {intl.formatMessage({ id: "auth.signup.signinLink", defaultMessage: "sign in" })}
                </Link>
            </Typography>
            <form onSubmit={handleSubmit(onSubmit)}>
                <TextField
                    label="Email"
                    type="email"
                    fullWidth
                    margin="normal"
                    required
                    {...register("email", { required: "Email is required" })}
                    error={!!errors.email}
                    helperText={errors.email?.message}
                />
                <TextField
                    label="Password"
                    type="password"
                    fullWidth
                    margin="normal"
                    required
                    {...register("password", { required: "Password is required" })}
                    error={!!errors.password}
                    helperText={errors.password?.message}
                />
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    fullWidth
                    disabled={isSubmitting}
                    sx={{ mt: 2 }}
                >
                    {isSubmitting ? "Signing up..." : "Sign Up"}
                </Button>
            </form>
        </Box>
    );
}
