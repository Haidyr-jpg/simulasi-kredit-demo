import { loadSimulationConfig, getCachedSimulationConfigForLoanParameter, type DynamicSimulationConfig } from '@/utils/simulation-config';
import { createClient } from '@/utils/supabase/server';
import { formulaEngine, CustomFormulaBreakdown } from '@/utils/formula-engine';
import { isEmpty } from 'lodash';
import { NextRequest, NextResponse } from 'next/server';

// Improved SimulationInputDTO based on VehicleForm
interface SimulationInputDTO {
    vehicleType: string;
    vehicleYear: string;
    vehiclePrice: number;
    downPayment: number;
    area: string;
    insuranceType: "All Risk" | "TLO" | "Kombinasi";
    tenor: number;
    installmentType: 'FLAT' | 'EFFECTIVE' | 'BALLOON' | 'SEASONAL';
    insuranceMultiplier?: number; // Optional custom insurance multiplier (for agents)
    agent_id?: string; // Optional agent ID (UUID) for agent-specific loan parameters
    formula_id?: string; // Optional custom formula ID for custom calculations
}

interface LoanParameters {
    /**
     * Decimals for flat rate
     */
    flat_rate: number;
    /**
     * Decimals for effective rate
     */
    eff_rate: number;
    /**
     * Amount of admin fee
     */
    admin_fee: number;
    /**
     * Amount of fiducia fee
     */
    fiducia_fee: number;
    /**
     * Amount of insurance fee
     */
    insurance_fee: number;
    /**
     * Provision rate for the loan
     */
    provision_rate: number;
}

interface InstallmentResult {
    monthlyInstallment: number;
    totalPayment: number;
}

interface FlatInstallmentBreakdown {
    month: number;
    principal: number;
    interest: number;
    monthlyPayment: number;
    remainingPrincipal: number;
}

/**
 * Calculates the monthly installment and total payment for a flat-rate loan.
 *
 * @param input - The simulation input data, including vehicle price, down payment, and tenor (in months).
 * @param params - The loan parameters, including the flat interest rate.
 * @param config - Dynamic simulation configuration for insurance calculation.
 * @returns An object containing the rounded monthly installment and total payment.
 */
function calculateFlatInstallment(input: SimulationInputDTO, params: LoanParameters, config: DynamicSimulationConfig): InstallmentResult {
    const principal = input.vehiclePrice - input.downPayment;

    // Calculate additional fees
    const insuranceMultiplier = input.insuranceMultiplier ?? config.insuranceTypeFeeMultiplier[input.insuranceType] ?? 1;
    const insuranceFee = params.insurance_fee * (insuranceMultiplier ?? 1);

    // Total loan amount including fees
    const totalLoanAmount = principal + insuranceFee + params.admin_fee + params.fiducia_fee;

    const interest = totalLoanAmount * params.flat_rate * (input.tenor / 12);
    const total = totalLoanAmount + interest;
    const monthly = total / input.tenor;
    return {
        monthlyInstallment: Math.round(monthly),
        totalPayment: Math.round(total)
    };
}/**
 * Calculates the first payment using dynamic configuration
 */
function calculateFirstPayment(input: SimulationInputDTO): number {
    // First payment is simply the down payment amount that the user wants to pay
    return input.downPayment;
}

/**
 * Calculates the monthly installment and total payment for an effective-rate loan, including a breakdown by month.
 * Uses amortization schedule for effective interest.
 */
function calculateEffectiveInstallmentWithBreakdown(
    input: SimulationInputDTO,
    params: LoanParameters,
    config: DynamicSimulationConfig
): { summary: InstallmentResult, breakdown: FlatInstallmentBreakdown[] } {
    const principal = input.vehiclePrice - input.downPayment;

    // Calculate additional fees
    const insuranceMultiplier = !isEmpty(input.insuranceMultiplier) ? input.insuranceMultiplier : config.insuranceTypeFeeMultiplier[input.insuranceType] ?? 1;
    const insuranceFee = params.insurance_fee * (insuranceMultiplier ?? 1);

    // Total loan amount including fees
    const totalLoanAmount = principal + insuranceFee + params.admin_fee + params.fiducia_fee;

    const n = input.tenor;
    const monthlyRate = params.eff_rate / 12;
    const monthly = (totalLoanAmount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -n));
    let remainingPrincipal = totalLoanAmount;
    let totalPayment = 0;
    const breakdown: FlatInstallmentBreakdown[] = [];
    for (let i = 1; i <= n; i++) {
        const interest = remainingPrincipal * monthlyRate;
        const principalPortion = monthly - interest;
        const nextRemaining = remainingPrincipal - principalPortion;
        breakdown.push({
            month: i,
            principal: Math.round(principalPortion),
            interest: Math.round(interest),
            monthlyPayment: Math.round(monthly),
            remainingPrincipal: Math.round(nextRemaining > 0 ? nextRemaining : 0)
        });
        totalPayment += monthly;
        remainingPrincipal = nextRemaining;
    }
    const summary: InstallmentResult = {
        monthlyInstallment: Math.round(monthly),
        totalPayment: Math.round(totalPayment)
    };
    return { summary, breakdown };
}/**
 * Calculates the monthly installment and total payment for a balloon loan, including a breakdown by month.
 * Uses config.balloonPercentage for the balloon payment.
 */
function calculateBalloonInstallmentWithBreakdown(
    input: SimulationInputDTO,
    params: LoanParameters,
    config: DynamicSimulationConfig
): { summary: InstallmentResult, breakdown: FlatInstallmentBreakdown[] } {
    const principal = input.vehiclePrice - input.downPayment;

    // Calculate additional fees
    const insuranceMultiplier = input.insuranceMultiplier ?? config.insuranceTypeFeeMultiplier[input.insuranceType] ?? 1;
    const insuranceFee = params.insurance_fee * (insuranceMultiplier ?? 1);

    // Total loan amount including fees
    const totalLoanAmount = principal + insuranceFee + params.admin_fee + params.fiducia_fee;

    const balloon = totalLoanAmount * config.balloonPercentage;
    const financed = totalLoanAmount - balloon;
    const interest = financed * params.flat_rate * (input.tenor / 12);
    const total = financed + interest + balloon;
    const monthly = (financed + interest) / input.tenor;
    const breakdown: FlatInstallmentBreakdown[] = [];
    let remainingPrincipal = financed;
    for (let i = 1; i <= input.tenor; i++) {
        const principalPortion = financed / input.tenor;
        const interestPortion = interest / input.tenor;
        let monthlyPayment = Math.round(monthly);
        let nextRemaining = remainingPrincipal - principalPortion;
        // Add balloon payment to the last month and set remainingPrincipal to 0
        if (i === input.tenor) {
            monthlyPayment += Math.round(balloon);
            nextRemaining = 0;
        }
        breakdown.push({
            month: i,
            principal: Math.round(principalPortion),
            interest: Math.round(interestPortion),
            monthlyPayment,
            remainingPrincipal: Math.round(nextRemaining)
        });
        remainingPrincipal = nextRemaining;
    }
    const summary: InstallmentResult = {
        monthlyInstallment: Math.round(monthly),
        totalPayment: Math.round(total)
    };
    return { summary, breakdown };
}

/**
 * Calculates the monthly installment and total payment for a flat-rate loan, including a breakdown by month.
 *
 * @param input - The simulation input data, including vehicle price, down payment, and tenor (in months).
 * @param params - The loan parameters, including the flat interest rate.
 * @param config - Dynamic simulation configuration for insurance calculation.
 * @returns An object containing the summary (monthly installment and total payment) and a breakdown array.
 */
function calculateFlatInstallmentWithBreakdown(input: SimulationInputDTO, params: LoanParameters, config: DynamicSimulationConfig): { summary: InstallmentResult, breakdown: FlatInstallmentBreakdown[] } {
    const principal = input.vehiclePrice - input.downPayment;

    // Calculate additional fees
    const insuranceMultiplier = !isEmpty(input.insuranceMultiplier) ? input.insuranceMultiplier : config.insuranceTypeFeeMultiplier[input.insuranceType] ?? 1;
    const insuranceFee = params.insurance_fee * (insuranceMultiplier ?? 1);

    // Total loan amount including fees
    const totalLoanAmount = principal + insuranceFee + params.admin_fee + params.fiducia_fee;

    const interest = totalLoanAmount * params.flat_rate * (input.tenor / 12);
    const total = totalLoanAmount + interest;
    const monthly = total / input.tenor;
    const breakdown: FlatInstallmentBreakdown[] = [];
    let remainingPrincipal = totalLoanAmount;
    for (let i = 1; i <= input.tenor; i++) {
        const interestPortion = interest / input.tenor;
        const principalPortion = totalLoanAmount / input.tenor;
        breakdown.push({
            month: i,
            principal: Math.round(principalPortion),
            interest: Math.round(interestPortion),
            monthlyPayment: Math.round(monthly),
            remainingPrincipal: Math.round(remainingPrincipal - principalPortion)
        });
        remainingPrincipal -= principalPortion;
    }
    return {
        summary: {
            monthlyInstallment: Math.round(monthly),
            totalPayment: Math.round(total)
        },
        breakdown
    };
}

/**
 * Calculates the monthly installment and total payment for a seasonal loan, including a breakdown by month.
 * Uses config.seasonal for low/high months and adjustments.
 */
function calculateSeasonalInstallmentWithBreakdown(
    input: SimulationInputDTO,
    params: LoanParameters,
    config: DynamicSimulationConfig
): { summary: InstallmentResult, breakdown: FlatInstallmentBreakdown[] } {
    const principal = input.vehiclePrice - input.downPayment;

    // Calculate additional fees
    const insuranceMultiplier = input.insuranceMultiplier ?? config.insuranceTypeFeeMultiplier[input.insuranceType] ?? 1;
    const insuranceFee = params.insurance_fee * insuranceMultiplier;

    // Total loan amount including fees
    const totalLoanAmount = principal + insuranceFee + params.admin_fee + params.fiducia_fee;

    const interest = totalLoanAmount * params.flat_rate * (input.tenor / 12);
    const total = totalLoanAmount + interest;
    const { lowMonths, highMonths, lowAdjustment, highAdjustment, normalAdjustment } = config.seasonal;
    const baseMonthly = total / input.tenor;
    const breakdown: FlatInstallmentBreakdown[] = [];
    let remainingPrincipal = totalLoanAmount;
    let paid = 0;
    for (let i = 1; i <= input.tenor; i++) {
        const calendarMonth = ((i - 1) % 12) + 1;
        let adj = normalAdjustment; // default to normal
        if (lowMonths.includes(calendarMonth)) {
            adj = lowAdjustment;
        } else if (highMonths.includes(calendarMonth)) {
            adj = highAdjustment;
        }
        const monthlyPayment = Math.round(baseMonthly * adj);
        const interestPortion = interest / input.tenor;
        const principalPortion = totalLoanAmount / input.tenor;
        breakdown.push({
            month: i,
            principal: Math.round(principalPortion),
            interest: Math.round(interestPortion),
            monthlyPayment,
            remainingPrincipal: Math.round(remainingPrincipal - principalPortion)
        });
        remainingPrincipal -= principalPortion;
        paid += monthlyPayment;
    }
    // Adjust totalPayment to match sum of breakdown (in case of rounding)
    const summary: InstallmentResult = {
        monthlyInstallment: Math.round(baseMonthly),
        totalPayment: paid
    };
    return { summary, breakdown };
}

/**
 * Dispatches the installment calculation to the appropriate function based on the installment type.
 */
// function getInstallmentResult(input: SimulationInputDTO, params: LoanParameters, config: DynamicSimulationConfig): InstallmentResult {
//     switch (input.installmentType) {
//         case 'EFFECTIVE':
//             return calculateEffectiveInstallment(input, params);
//         case 'BALLOON':
//             return calculateBalloonInstallment(input, params, config);
//         case 'SEASONAL':
//             return calculateSeasonalInstallment(input, params);
//         case 'FLAT':
//         default:
//             return calculateFlatInstallment(input, params);
//     }
// }

/**
 * Executes a custom formula calculation
 */
async function executeCustomFormula(
    input: SimulationInputDTO,
    params: LoanParameters,
    config: DynamicSimulationConfig,
    supabaseClient: Awaited<ReturnType<typeof createClient>>
): Promise<InstallmentResult & { breakdown?: CustomFormulaBreakdown[] } | null> {
    if (!input.formula_id) return null;

    try {
        // Get the custom formula
        const { data: formula, error: formulaError } = await supabaseClient
            .from('custom_formulas')
            .select('*')
            .eq('id', input.formula_id)
            .eq('is_active', true)
            .single();

        if (formulaError || !formula) {
            throw new Error('Custom formula not found or inactive');
        }

        // Build base execution context
        const principal = input.vehiclePrice - input.downPayment;
        const insuranceMultiplier = input.insuranceMultiplier ?? config.insuranceTypeFeeMultiplier[input.insuranceType] ?? 1;

        const baseContext = {
            principal,
            vehicle_price: input.vehiclePrice,
            down_payment: input.downPayment,
            tenor: input.tenor,
            flat_rate: params.flat_rate,
            eff_rate: params.eff_rate,
            admin_fee: params.admin_fee,
            fiducia_fee: params.fiducia_fee,
            insurance_fee: params.insurance_fee,
            provision_rate: params.provision_rate,
            insurance_multiplier: insuranceMultiplier
        };

        // Execute formulas with breakdown
        const result = formulaEngine.executeWithBreakdown(formula, baseContext, config);

        return {
            monthlyInstallment: result.monthlyInstallment,
            totalPayment: result.totalPayment,
            breakdown: result.breakdown
        };
    } catch (error) {
        throw new Error(`Custom formula execution failed: ${(error as Error).message}`);
    }
}

/**
 * Dispatches the installment calculation to the appropriate function based on the installment type, with breakdown.
 */
function getInstallmentResultWithBreakdown(
    input: SimulationInputDTO,
    params: LoanParameters,
    config: DynamicSimulationConfig
): InstallmentResult & { breakdown?: FlatInstallmentBreakdown[], summary?: InstallmentResult } {
    switch (input.installmentType) {
        case 'FLAT': {
            const { summary, breakdown } = calculateFlatInstallmentWithBreakdown(input, params, config);
            return { ...summary, breakdown };
        }
        case 'EFFECTIVE': {
            const { summary, breakdown } = calculateEffectiveInstallmentWithBreakdown(input, params, config);
            return { ...summary, breakdown };
        }
        case 'BALLOON': {
            const { summary, breakdown } = calculateBalloonInstallmentWithBreakdown(input, params, config);
            return { ...summary, breakdown };
        }
        case 'SEASONAL': {
            const { summary, breakdown } = calculateSeasonalInstallmentWithBreakdown(input, params, config);
            return { ...summary, breakdown };
        }
        default:
            return calculateFlatInstallment(input, params, config);
    }
}

/**
 * Handles the POST request for loan simulation.
 *
 * @param req - The incoming request object, expected to contain JSON body with simulation parameters.
 * @returns A JSON response with the simulation results or an error message.
 */
export async function POST(req: NextRequest) {
    try {
        const input: SimulationInputDTO & { customTenor?: number } = await req.json();

        const supabase = await createClient();

        // Load default configuration to get vehicle type mapping
        const defaultConfig = await loadSimulationConfig();

        // Determine product type based on vehicleType, fallback to default
        const productType = defaultConfig.vehicleTypeMapping[input.vehicleType as keyof typeof defaultConfig.vehicleTypeMapping];

        // Get loan parameters with agent-specific logic
        let paramData;
        let loanParameterId;

        if (input.agent_id) {
            // Validate UUID format
            const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
            if (!uuidRegex.test(input.agent_id)) {
                return NextResponse.json({ error: 'Invalid agent_id format (must be UUID)' }, { status: 400 });
            }

            // First try to get agent-specific loan parameters
            const { data: agentParams, error: agentError } = await supabase
                .from('loan_parameters')
                .select('*')
                .eq('product_type', productType)
                .eq('agent_id', input.agent_id)
                .maybeSingle();

            if (!agentError && agentParams) {
                paramData = agentParams;
                loanParameterId = agentParams.id;
            } else {
                // Fallback to master loan parameters (agent_id = null)
                const { data: masterParams, error: masterError } = await supabase
                    .from('loan_parameters')
                    .select('*')
                    .eq('product_type', productType)
                    .is('agent_id', null)
                    .single();

                if (masterError || !masterParams) {
                    return NextResponse.json({
                        error: `No loan parameters found for product type: ${productType}. Please configure master loan parameters first.`
                    }, { status: 404 });
                }

                paramData = masterParams;
                loanParameterId = masterParams.id;
            }
        } else {
            // No agent specified, use master loan parameters
            const { data: masterParams, error: masterError } = await supabase
                .from('loan_parameters')
                .select('*')
                .eq('product_type', productType)
                .is('agent_id', null)
                .single();

            if (masterError || !masterParams) {
                return NextResponse.json({
                    error: `No master loan parameters found for product type: ${productType}. Please configure master loan parameters first.`
                }, { status: 404 });
            }

            paramData = masterParams;
            loanParameterId = masterParams.id;
        }

        // Load configuration specific to this loan parameter (will fallback to master config if no parameter-specific config exists)
        const config = await getCachedSimulationConfigForLoanParameter(loanParameterId);

        const params: LoanParameters = {
            flat_rate: paramData.flat_rate,
            eff_rate: paramData.eff_rate,
            admin_fee: paramData.admin_fee,
            fiducia_fee: paramData.fiducia_fee,
            insurance_fee: paramData.insurance_fee,
            provision_rate: paramData.provision_rate,
        };

        // Use custom tenor if provided, otherwise use config.tenors
        const tenors = input.customTenor ? [input.customTenor] : config.tenors;
        const results = tenors.map(async (tenor) => {
            const inputWithTenor = { ...input, tenor };
            const principal = inputWithTenor.vehiclePrice - inputWithTenor.downPayment;

            let result: InstallmentResult;

            // Check if custom formula should be used
            if (input.formula_id) {
                const customResult = await executeCustomFormula(inputWithTenor, params, config, supabase);
                if (customResult) {
                    result = customResult;
                } else {
                    // Fallback to standard calculation if custom formula fails
                    result = getInstallmentResultWithBreakdown(inputWithTenor, params, config);
                }
            } else {
                // Use standard calculation
                result = getInstallmentResultWithBreakdown(inputWithTenor, params, config);
            }

            const firstPayment = calculateFirstPayment(inputWithTenor);
            return {
                tenor,
                monthlyInstallment: result.monthlyInstallment,
                totalPayment: result.totalPayment,
                totalFirstPayment: firstPayment,
                principal,
                breakdown: 'breakdown' in result ? result.breakdown || null : null,
                loanParameterId: loanParameterId,
                agentSpecific: !!input.agent_id && paramData.agent_id === input.agent_id,
                customFormulaUsed: !!input.formula_id
            };
        });

        // Wait for all results since we now have async operations
        const resolvedResults = await Promise.all(results);
        return NextResponse.json(resolvedResults);
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 400 });
    }
}
