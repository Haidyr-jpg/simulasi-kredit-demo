import { createClient } from '@/utils/supabase/server';

export interface DynamicSimulationConfig {
    tenors: number[];
    balloonPercentage: number;
    insuranceTypeFeeMultiplier: Record<string, number>;
    seasonal: {
        lowMonths: number[];
        highMonths: number[];
        normalMonths: number[];
        lowAdjustment: number;
        highAdjustment: number;
        normalAdjustment: number;
    };
    vehicleTypeMapping: Record<string, string>;
}

// Fallback static configuration
const FALLBACK_CONFIG: DynamicSimulationConfig = {
    tenors: [12, 24, 36, 48],
    balloonPercentage: 0.3,
    insuranceTypeFeeMultiplier: {
        "All Risk": 1,
        "Kombinasi": 1,
        "TLO": 0.5
    },
    seasonal: {
        lowMonths: [1, 2, 3], // example: Jan, Feb, Mar
        highMonths: [4, 5, 6, 7, 8, 9],
        normalMonths: [10, 11, 12],
        lowAdjustment: 0.75,
        highAdjustment: 1.25,
        normalAdjustment: 1.0
    },
    vehicleTypeMapping: {
        'new-vehicle': 'new-vehicle',
        'used-vehicle': 'used-vehicle',
        'new-motorcycle': 'new-motorcycle',
        'multi-finance': 'multi-finance',
        'fleet': 'fleet'
    }
};

/**
 * Loads simulation configuration from the database
 * Falls back to static configuration if database is unavailable
 */
export async function loadSimulationConfig(): Promise<DynamicSimulationConfig> {
    return loadSimulationConfigForLoanParameter(null);
}

/**
 * Loads simulation configuration for a specific loan parameter
 * Falls back to master configuration if parameter-specific config doesn't exist
 * Falls back to static configuration if database is unavailable
 */
export async function loadSimulationConfigForLoanParameter(loanParameterId: number | null): Promise<DynamicSimulationConfig> {
    try {
        const supabase = await createClient();

        // First try to get parameter-specific configurations if loanParameterId is provided
        let { data: configs, error } = loanParameterId
            ? await supabase
                .from('simulation_configs')
                .select('config_key, config_value, config_type')
                .eq('loan_parameter_id', loanParameterId)
                .eq('is_active', true)
            : await supabase
                .from('simulation_configs')
                .select('config_key, config_value, config_type')
                .is('loan_parameter_id', null)
                .eq('is_active', true);

        // If no parameter-specific configs found and we were looking for parameter-specific ones,
        // fall back to master configurations
        if ((!configs || configs.length === 0) && loanParameterId) {
            console.log(`No configurations found for loan parameter ${loanParameterId}, falling back to master configurations`);
            const masterQuery = await supabase
                .from('simulation_configs')
                .select('config_key, config_value, config_type')
                .is('loan_parameter_id', null)
                .eq('is_active', true);

            configs = masterQuery.data;
            error = masterQuery.error;
        }

        if (error || !configs || configs.length === 0) {
            console.warn('Failed to load simulation configs from database, using fallback:', error?.message);
            return FALLBACK_CONFIG;
        }

        // Build dynamic configuration from database
        const dynamicConfig: Partial<DynamicSimulationConfig> = {};

        for (const config of configs) {
            const { config_key, config_value } = config;

            switch (config_key) {
                case 'tenors':
                    dynamicConfig.tenors = Array.isArray(config_value) ? config_value as number[] : FALLBACK_CONFIG.tenors;
                    break;
                case 'balloonPercentage':
                    dynamicConfig.balloonPercentage = typeof config_value === 'number' ? config_value : FALLBACK_CONFIG.balloonPercentage;
                    break;
                case 'insuranceTypeFeeMultiplier':
                    dynamicConfig.insuranceTypeFeeMultiplier = typeof config_value === 'object' && config_value !== null
                        ? config_value as Record<string, number>
                        : FALLBACK_CONFIG.insuranceTypeFeeMultiplier;
                    break;
                case 'seasonalLowMonths':
                    if (!dynamicConfig.seasonal) dynamicConfig.seasonal = { ...FALLBACK_CONFIG.seasonal };
                    dynamicConfig.seasonal.lowMonths = Array.isArray(config_value) ? config_value : FALLBACK_CONFIG.seasonal.lowMonths;
                    break;
                case 'seasonalHighMonths':
                    if (!dynamicConfig.seasonal) dynamicConfig.seasonal = { ...FALLBACK_CONFIG.seasonal };
                    dynamicConfig.seasonal.highMonths = Array.isArray(config_value) ? config_value : FALLBACK_CONFIG.seasonal.highMonths;
                    break;
                case 'seasonalNormalMonths':
                    if (!dynamicConfig.seasonal) dynamicConfig.seasonal = { ...FALLBACK_CONFIG.seasonal };
                    dynamicConfig.seasonal.normalMonths = Array.isArray(config_value) ? config_value : FALLBACK_CONFIG.seasonal.normalMonths;
                    break;
                case 'seasonalLowAdjustment':
                    if (!dynamicConfig.seasonal) dynamicConfig.seasonal = { ...FALLBACK_CONFIG.seasonal };
                    dynamicConfig.seasonal.lowAdjustment = typeof config_value === 'number' ? config_value : FALLBACK_CONFIG.seasonal.lowAdjustment;
                    break;
                case 'seasonalHighAdjustment':
                    if (!dynamicConfig.seasonal) dynamicConfig.seasonal = { ...FALLBACK_CONFIG.seasonal };
                    dynamicConfig.seasonal.highAdjustment = typeof config_value === 'number' ? config_value : FALLBACK_CONFIG.seasonal.highAdjustment;
                    break;
                case 'seasonalNormalAdjustment':
                    if (!dynamicConfig.seasonal) dynamicConfig.seasonal = { ...FALLBACK_CONFIG.seasonal };
                    dynamicConfig.seasonal.normalAdjustment = typeof config_value === 'number' ? config_value : FALLBACK_CONFIG.seasonal.normalAdjustment;
                    break;
            }
        }

        // Ensure all required fields are present
        const finalConfig: DynamicSimulationConfig = {
            tenors: dynamicConfig.tenors || FALLBACK_CONFIG.tenors,
            balloonPercentage: dynamicConfig.balloonPercentage ?? FALLBACK_CONFIG.balloonPercentage,
            insuranceTypeFeeMultiplier: dynamicConfig.insuranceTypeFeeMultiplier || FALLBACK_CONFIG.insuranceTypeFeeMultiplier,
            seasonal: dynamicConfig.seasonal || FALLBACK_CONFIG.seasonal,
            vehicleTypeMapping: FALLBACK_CONFIG.vehicleTypeMapping // This remains static for now
        };

        return finalConfig;
    } catch (error) {
        console.error('Error loading simulation config for loan parameter:', error);
        return FALLBACK_CONFIG;
    }
}

/**
 * Cached configuration loader with TTL
 */
let configCache: {
    config: DynamicSimulationConfig | null;
    timestamp: number;
    ttl: number;
} = {
    config: null,
    timestamp: 0,
    ttl: 2 * 60 * 1000 // 2 minutes cache
};

// Cache for parameter-specific configurations
const parameterConfigCache = new Map<string, {
    config: DynamicSimulationConfig;
    timestamp: number;
}>();

export async function getCachedSimulationConfig(): Promise<DynamicSimulationConfig> {
    return getCachedSimulationConfigForLoanParameter(null);
}

export async function getCachedSimulationConfigForLoanParameter(loanParameterId: number | null): Promise<DynamicSimulationConfig> {
    const now = Date.now();
    const cacheKey = loanParameterId ? `param_${loanParameterId}` : 'master';

    // Check parameter-specific cache
    if (loanParameterId) {
        const cached = parameterConfigCache.get(cacheKey);
        if (cached && (now - cached.timestamp) < configCache.ttl) {
            return cached.config;
        }
    } else {
        // Check master cache
        if (configCache.config && (now - configCache.timestamp) < configCache.ttl) {
            return configCache.config;
        }
    }

    // Load fresh config
    const config = await loadSimulationConfigForLoanParameter(loanParameterId);

    // Update appropriate cache
    if (loanParameterId) {
        parameterConfigCache.set(cacheKey, {
            config,
            timestamp: now
        });
    } else {
        configCache = {
            config,
            timestamp: now,
            ttl: configCache.ttl
        };
    }

    return config;
}
