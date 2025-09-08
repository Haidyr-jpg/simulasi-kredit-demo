"use client";
import NewVehicleForm from "../forms/NewVehicleForm";
import {
    BaseFormValues,
    NewVehicleFormValues,
    VehicleFormValues
} from "../forms/types";

export type SimulationFormProps = {
    onNext: (data: BaseFormValues) => void;
    onSnackbar: (msg: string) => void;
    defaultValues?: VehicleFormValues;
};

export default function SimulationForm(props: SimulationFormProps) {
    return <NewVehicleForm onNext={props.onNext} onSnackbar={props.onSnackbar} defaultValues={props.defaultValues as NewVehicleFormValues} />;
}