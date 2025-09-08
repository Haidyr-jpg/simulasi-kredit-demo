import { CreditFormValues, useCreditForm } from "@/components/CreditFormContext";
import { Grid, Paper, Typography, Divider, Box, Checkbox, FormControlLabel, Button } from "@mui/material";
import numeral from "numeral";
import { useIntl } from "react-intl";

export default function PreviewForm({ onPrevious, onNext }: {
    onPrevious?: () => void;
    onNext?: (data: CreditFormValues) => void;
}) {
    // Use the CreditForm context to access form data and setFormData function
    const { formData, setFormData } = useCreditForm();
    const intl = useIntl();

    return (
        <>
            <Paper variant="outlined" sx={{ p: 3, maxWidth: 600, mx: "auto" }}>
                <Typography variant="h6" gutterBottom align="center">
                    {intl.formatMessage({ id: "preview.title", defaultMessage: "Pratinjau Data" })}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                {/* Biodata */}
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    {intl.formatMessage({ id: "preview.biodata", defaultMessage: "Biodata" })}
                </Typography>
                <Grid container spacing={1}>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.firstName.label", defaultMessage: "Nama Depan" })}</Typography>
                            <Typography>{formData.firstName || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.lastName.label", defaultMessage: "Nama Belakang" })}</Typography>
                            <Typography>{formData.lastName || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.phoneNumber.label", defaultMessage: "No. HP" })}</Typography>
                            <Typography>{formData.phoneNumber || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.email.label", defaultMessage: "Email" })}</Typography>
                            <Typography>{formData.email || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.idAddress.label", defaultMessage: "Alamat KTP" })}</Typography>
                            <Typography>{formData.idAddress || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.postalCode.label", defaultMessage: "Kode Pos KTP" })}</Typography>
                            <Typography>{formData.postalCode || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.province.label", defaultMessage: "Provinsi KTP" })}</Typography>
                            <Typography>{formData.province || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.city.label", defaultMessage: "Kota KTP" })}</Typography>
                            <Typography>{formData.city || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.district.label", defaultMessage: "Kecamatan KTP" })}</Typography>
                            <Typography>{formData.district || "-"}</Typography>
                        </Box>
                    </Grid>
                </Grid>
                <Divider sx={{ my: 3 }} />
                <Grid container spacing={1}>
                    <Grid size={12}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">
                                {intl.formatMessage({ id: "formSimulation.fields.isSameAddress.label", defaultMessage: "Alamat Domisili Sama" })}
                            </Typography>
                            <Typography>{formData.isSameAddress ? intl.formatMessage({ id: "common.yes", defaultMessage: "Ya" }) : intl.formatMessage({ id: "common.no", defaultMessage: "Tidak" })}</Typography>
                        </Box>
                    </Grid>
                    {!formData.isSameAddress && (
                        <>
                            <Grid size={6}>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.currentAddress.label", defaultMessage: "Alamat Domisili" })}</Typography>
                                    <Typography>{formData.currentAddress || "-"}</Typography>
                                </Box>
                            </Grid>
                            <Grid size={6}>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.currentPostalCode.label", defaultMessage: "Kode Pos Domisili" })}</Typography>
                                    <Typography>{formData.currentPostalCode || "-"}</Typography>
                                </Box>
                            </Grid>
                            <Grid size={6}>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.currentProvince.label", defaultMessage: "Provinsi Domisili" })}</Typography>
                                    <Typography>{formData.currentProvince || "-"}</Typography>
                                </Box>
                            </Grid>
                            <Grid size={6}>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.currentCity.label", defaultMessage: "Kota Domisili" })}</Typography>
                                    <Typography>{formData.currentCity || "-"}</Typography>
                                </Box>
                            </Grid>
                            <Grid size={6}>
                                <Box>
                                    <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.currentDistrict.label", defaultMessage: "Kecamatan Domisili" })}</Typography>
                                    <Typography>{formData.currentDistrict || "-"}</Typography>
                                </Box>
                            </Grid>
                        </>
                    )}
                </Grid>
                <Divider sx={{ my: 3 }} />
                <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1 }}>
                    {intl.formatMessage({ id: "preview.vehicle", defaultMessage: "Kendaraan" })}
                </Typography>
                <Grid container spacing={1}>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.vehiclePrice.label", defaultMessage: "Harga Kendaraan" })}</Typography><Typography>{formData.vehiclePrice ? `Rp ${numeral(formData.vehiclePrice).format('0,0')}` : "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.downPayment.label", defaultMessage: "Uang Muka" })}</Typography><Typography>{formData.downPayment ? `Rp ${numeral(formData.downPayment).format('0,0')}` : "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.area.label", defaultMessage: "Wilayah" })}</Typography>
                            <Typography>{formData.area || "-"}</Typography>
                        </Box>
                    </Grid>
                    <Grid size={6}>
                        <Box>
                            <Typography variant="caption" color="text.secondary">{intl.formatMessage({ id: "formSimulation.fields.insuranceType.label", defaultMessage: "Jenis Asuransi" })}</Typography>
                            <Typography>{formData.insuranceType || "-"}</Typography>
                        </Box>
                    </Grid>
                </Grid>
                <Divider sx={{ my: 3 }} />
            </Paper>
            <FormControlLabel
                control={<Checkbox checked={!!formData.consent} onChange={e => setFormData({ consent: e.target.checked })} color="primary" />}
                label={intl.formatMessage({ id: "formSimulation.fields.contactConsent.label", defaultMessage: "Saya bersedia dihubungi oleh pihak BRI Group untuk dilakukan verifikasi data" })}
                sx={{ mt: 2 }}
            />
            <Grid container spacing={1} sx={{ mt: 2 }}>
                <Grid size={6} textAlign="left">
                    <Button variant="outlined" onClick={onPrevious}>
                        {intl.formatMessage({ id: "formSimulation.actions.previous" })}
                    </Button>
                </Grid>
                <Grid size={6} textAlign="right">
                    <Button variant="contained" color="primary" onClick={() => onNext?.(formData)}>
                        {intl.formatMessage({ id: "formSimulation.actions.submit" })}
                    </Button>
                </Grid>
            </Grid >
        </>
    );
}
