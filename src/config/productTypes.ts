export const PRODUCT_TYPES = {
    NEW_VEHICLE: 'new-vehicle',
    USED_VEHICLE: 'used-vehicle',
    NEW_MOTORCYCLE: 'new-motorcycle',
    MULTI_FINANCE: 'multi-finance',
    FLEET: 'fleet',
} as const;

export type ProductType = typeof PRODUCT_TYPES[keyof typeof PRODUCT_TYPES];

export const PRODUCT_TYPE_OPTIONS = [
    { value: PRODUCT_TYPES.NEW_VEHICLE, labelKey: 'dashboard.loan_parameters.productTypes.newVehicle' },
    { value: PRODUCT_TYPES.USED_VEHICLE, labelKey: 'dashboard.loan_parameters.productTypes.usedVehicle' },
    { value: PRODUCT_TYPES.NEW_MOTORCYCLE, labelKey: 'dashboard.loan_parameters.productTypes.newMotorcycle' },
    { value: PRODUCT_TYPES.MULTI_FINANCE, labelKey: 'dashboard.loan_parameters.productTypes.multiFinance' },
    { value: PRODUCT_TYPES.FLEET, labelKey: 'dashboard.loan_parameters.productTypes.fleet' },
];
