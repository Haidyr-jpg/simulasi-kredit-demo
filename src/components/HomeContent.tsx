"use client";
import { createClient } from "@/utils/supabase/client";
import {
    Box,
    ButtonBase,
    Divider,
    Grid,
    List,
    ListItem,
    ListItemText,
    Paper,
    Typography
} from "@mui/material";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useIntl } from "react-intl";
import { ProductType } from "./forms/types";

export default function HomeContent() {
    const [data, setData] = useState<Record<string, unknown>[]>([]);
    const [loading, setLoading] = useState(true);
    const supabase = createClient();
    const intl = useIntl();

    useEffect(() => {
        const fetchData = async () => {
            const { data } = await supabase.from("test_table").select("*");
            setData(data || []);
            setLoading(false);
        };
        fetchData();
    }, [supabase]);

    return (
        <>
            <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
                <Typography variant="h5" gutterBottom textAlign={'center'}>
                    {intl.formatMessage({ id: "home.chooseSimulation" })}
                </Typography>
                <Divider sx={{ my: 2 }} />
                <SimulationMenu />
            </Paper>
            <Paper elevation={2} sx={{ p: 2 }}>
                {loading ? (
                    <Typography align="center">
                        {intl.formatMessage({ id: "home.loading" })}
                    </Typography>
                ) : data.length === 0 ? (
                    <Typography align="center">
                        {intl.formatMessage({ id: "home.noData" })}
                    </Typography>
                ) : (
                    <List>
                        {data.map((row, idx) => (
                            <ListItem key={idx} divider>
                                <ListItemText
                                    primary={Object.entries(row)
                                        .map(([k, v]) => `${k}: ${v}`)
                                        .join(", ")}
                                />
                            </ListItem>
                        ))}
                    </List>
                )}
            </Paper>
        </>
    );
}

function SimulationMenu() {
    const router = useRouter();
    const intl = useIntl();
    const menu = [
        {
            label: intl.formatMessage({ id: "home.simulation.newVehicle" }),
            path: `/app/simulasi?type=${ProductType.NEW_VEHICLE}`,
            img: "/images/new-vehicle.png",
        },
        {
            label: intl.formatMessage({ id: "home.simulation.usedVehicle" }),
            path: `/app/simulasi?type=${ProductType.USED_VEHICLE}`,
            img: "/images/used-vehicle.png",
        },
        {
            label: intl.formatMessage({ id: "home.simulation.newMotorcycle" }),
            path: `/app/simulasi?type=${ProductType.NEW_MOTORCYCLE}`,
            img: "/images/new-motorcycle.png",
        },
        {
            label: intl.formatMessage({ id: "home.simulation.multiFinance" }),
            path: `/app/simulasi?type=${ProductType.MULTI_FINANCE}`,
            img: "/images/multi-finance.png",
        },
        {
            label: intl.formatMessage({ id: "home.simulation.fleet" }),
            path: `/app/simulasi?type=${ProductType.FLEET}`,
            img: "/images/fleet.png",
        },
    ];
    return (
        <Grid container spacing={2} justifyContent="center">
            {menu.map((item) => (
                <Grid size={{ xs: 6, sm: 4 }} key={item.path} display="flex" justifyContent="center">
                    <ButtonBase
                        onClick={() => router.push(item.path)}
                        sx={{
                            width: 140,
                            height: 140,
                            borderRadius: 1,
                            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.2)",
                            bgcolor: "background.paper",
                            flexDirection: "column",
                            p: 2,
                            mb: 1,
                            transition: "box-shadow 0.2s",
                            '&:hover': { "boxShadow": "0 4px 8px rgba(0, 0, 0, 0.2)" },
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Box
                            component="img"
                            src={item.img}
                            alt={item.label}
                            sx={{ width: 56, height: 56, mb: 1, objectFit: 'contain', filter: 'grayscale(0.2)' }}
                        />
                        <Typography variant="body2" align="center" fontWeight={600} sx={{ mt: 1 }}>
                            {item.label}
                        </Typography>
                    </ButtonBase>
                </Grid>
            ))}
        </Grid>
    );
}
