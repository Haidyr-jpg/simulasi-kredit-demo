"use client";

export enum ProductType {
    NEW_VEHICLE = "new-vehicle",
    USED_VEHICLE = "used-vehicle",
    NEW_MOTORCYCLE = "new-motorcycle",
    MULTI_FINANCE = "multi-finance",
    FLEET = "fleet"
}

export interface BaseFormValues {
    vehicleType: string | {
        brand: string;
        model: string;
    };
    vehicleYear: string;
    vehiclePrice: number | "";
    downPayment: number | "";
    area: string;
    insuranceType: string;
    installmentType: string;
    tenor: number; // changed from number | ""
    type: ProductType;
    insuranceMultiplier?: number | ""; // Optional insurance multiplier override for agents
}

export interface NewVehicleFormValues extends BaseFormValues {
    type: ProductType.NEW_VEHICLE;
}

export interface UsedVehicleFormValues extends BaseFormValues {
    type: ProductType.USED_VEHICLE;
}

export interface NewMotorcycleFormValues extends BaseFormValues {
    type: ProductType.NEW_MOTORCYCLE;
}

export interface MultiFinanceFormValues extends BaseFormValues {
    type: ProductType.MULTI_FINANCE;
}

export interface FleetFormValues extends BaseFormValues {
    type: ProductType.FLEET;
}

export type VehicleFormValues = UsedVehicleFormValues | NewVehicleFormValues | NewMotorcycleFormValues | MultiFinanceFormValues | FleetFormValues;