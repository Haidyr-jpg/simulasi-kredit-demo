import { Parser } from 'expr-eval';

export interface CustomFormulaConfig {
    id?: string;
    name: string;
    description?: string;
    installment_type: 'FLAT' | 'EFFECTIVE' | 'BALLOON' | 'SEASONAL';
    loan_parameter_id: number;
    formulas: {
        monthly_installment: string;
        total_payment: string;
        interest_calculation?: string;
        principal_calculation?: string;
        fee_calculation?: string;
        // New breakdown formulas
        monthly_principal?: string;
        monthly_interest?: string;
        remaining_principal?: string;
    };
    variables: Record<string, number>;
    validation_rules: {
        min_value?: number;
        max_value?: number;
        required_variables: string[];
        max_tenor?: number;
        min_tenor?: number;
    };
    is_active: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface FormulaExecutionContext {
    principal: number;
    vehicle_price: number;
    down_payment: number;
    tenor: number;
    flat_rate: number;
    eff_rate: number;
    admin_fee: number;
    fiducia_fee: number;
    insurance_fee: number;
    provision_rate: number;
    insurance_multiplier: number;
    // Dynamic variables for breakdown calculations
    month: number;
    remaining_principal_prev: number;
    total_loan_amount: number;
    [key: string]: number;
}

export interface CustomFormulaBreakdown {
    month: number;
    principal: number;
    interest: number;
    monthlyPayment: number;
    remainingPrincipal: number;
}

export interface CustomFormulaResult {
    monthlyInstallment: number;
    totalPayment: number;
    breakdown?: CustomFormulaBreakdown[];
}

export interface FormulaValidationError {
    field: string;
    message: string;
    code: string;
}

export interface SeasonalConfig {
    lowMonths: number[];
    highMonths: number[];
    normalMonths: number[];
    lowAdjustment: number;
    highAdjustment: number;
    normalAdjustment: number;
}

export interface SimulationConfigForFormula {
    seasonal?: SeasonalConfig;
}

export class FormulaEngine {
    private parser = new Parser();
    // Mathematical functions (lowercase for compatibility)
    private readonly SAFE_FUNCTIONS = ['abs', 'ceil', 'floor', 'round', 'max', 'min', 'pow', 'sqrt', 'log'];
    // Financial functions (UPPERCASE for distinction)
    private readonly FINANCIAL_FUNCTIONS = ['PMT', 'FV', 'PV', 'NPER', 'RATE', 'ROUNDUP', 'ROUNDDOWN', 'CEILING', 'FLOOR'];
    private readonly SAFE_CONSTANTS = ['PI', 'E'];

    constructor() {
        // Add mathematical functions (lowercase)
        this.parser.functions = this.SAFE_FUNCTIONS.reduce((acc, fn) => {
            acc[fn] = Math[fn as keyof Math] as (...args: number[]) => number;
            return acc;
        }, {} as Record<string, (...args: number[]) => number>);

        // Add financial functions (UPPERCASE)
        this.parser.functions.PMT = this.calculatePMT;
        this.parser.functions.FV = this.calculateFV;
        this.parser.functions.PV = this.calculatePV;
        this.parser.functions.NPER = this.calculateNPER;
        this.parser.functions.RATE = this.calculateRATE;
        
        // Add rounding functions (UPPERCASE)
        this.parser.functions.ROUNDUP = this.calculateROUNDUP;
        this.parser.functions.ROUNDDOWN = this.calculateROUNDDOWN;
        this.parser.functions.CEILING = this.calculateCEILING;
        this.parser.functions.FLOOR = this.calculateFLOOR;

        this.parser.consts = this.SAFE_CONSTANTS.reduce((acc, constant) => {
            acc[constant] = Math[constant as keyof Math] as number;
            return acc;
        }, {} as Record<string, number>);
    }

    // Financial Functions Implementation (UPPERCASE)
    private calculatePMT(rate: number, nper: number, pv: number, fv = 0, type = 0): number {
        if (rate === 0) return -(pv + fv) / nper;
        const pvif = Math.pow(1 + rate, nper);
        return -(rate * (pv * pvif + fv)) / (pvif - 1) * (1 + rate * type);
    }

    private calculateFV(rate: number, nper: number, pmt: number, pv = 0, type = 0): number {
        if (rate === 0) return -(pv + pmt * nper);
        const pvif = Math.pow(1 + rate, nper);
        return -((pv * pvif) + (pmt * (1 + rate * type) * (pvif - 1) / rate));
    }

    private calculatePV(rate: number, nper: number, pmt: number, fv = 0, type = 0): number {
        if (rate === 0) return -(fv + pmt * nper);
        const pvif = Math.pow(1 + rate, nper);
        return -((pmt * (1 + rate * type) * (pvif - 1) / rate) + fv) / pvif;
    }

    private calculateNPER(rate: number, pmt: number, pv: number, fv = 0, type = 0): number {
        if (rate === 0) return -(fv + pv) / pmt;
        const num = pmt * (1 + rate * type) - fv * rate;
        const den = pv * rate + pmt * (1 + rate * type);
        return Math.log(num / den) / Math.log(1 + rate);
    }

    private calculateRATE(nper: number, pmt: number, pv: number, fv = 0, type = 0, guess = 0.1): number {
        // Newton-Raphson method for rate calculation
        let rate = guess;
        const maxIterations = 100;
        const tolerance = 1e-6;

        for (let i = 0; i < maxIterations; i++) {
            const f = this.calculatePV(rate, nper, pmt, fv, type) - pv;
            const df = this.calculatePVDerivative(rate, nper, pmt, fv, type);
            
            if (Math.abs(df) < tolerance) break;
            
            const newRate = rate - f / df;
            
            if (Math.abs(newRate - rate) < tolerance) {
                return newRate;
            }
            
            rate = newRate;
        }
        
        return rate;
    }

    private calculatePVDerivative(rate: number, nper: number, pmt: number, fv = 0, type = 0): number {
        const h = 1e-8;
        const pv1 = this.calculatePV(rate + h, nper, pmt, fv, type);
        const pv2 = this.calculatePV(rate - h, nper, pmt, fv, type);
        return (pv1 - pv2) / (2 * h);
    }

    // Rounding Functions Implementation (UPPERCASE)
    private calculateROUNDUP(value: number, decimals: number = 0): number {
        const factor = Math.pow(10, decimals);
        return Math.ceil(value * factor) / factor;
    }

    private calculateROUNDDOWN(value: number, decimals: number = 0): number {
        const factor = Math.pow(10, decimals);
        return Math.floor(value * factor) / factor;
    }

    private calculateCEILING(value: number, significance: number = 1): number {
        return Math.ceil(value / significance) * significance;
    }

    private calculateFLOOR(value: number, significance: number = 1): number {
        return Math.floor(value / significance) * significance;
    }

    validateFormula(formula: string, requiredVariables: string[] = []): FormulaValidationError[] {
        const errors: FormulaValidationError[] = [];
        try {
            const dangerousPatterns = [
                { pattern: /eval\s*\(/i, message: 'eval() function is not allowed' },
                { pattern: /Function\s*\(/i, message: 'Function constructor is not allowed' },
                { pattern: /setTimeout|setInterval/i, message: 'Timer functions are not allowed' },
                { pattern: /import\s|require\s*\(/i, message: 'Module imports are not allowed' },
                { pattern: /process\.|global\.|window\./i, message: 'Global object access is not allowed' },
                { pattern: /\.\s*constructor/i, message: 'Constructor access is not allowed' },
                { pattern: /__proto__|prototype/i, message: 'Prototype manipulation is not allowed' }
            ];
            for (const { pattern, message } of dangerousPatterns) {
                if (pattern.test(formula)) {
                    errors.push({
                        field: 'formula',
                        message,
                        code: 'DANGEROUS_OPERATION'
                    });
                }
            }
            const expr = this.parser.parse(formula);
            const usedVariables = expr.variables();
            
            // Get all available built-in functions (both lowercase and uppercase)
            const allBuiltInFunctions = [...this.SAFE_FUNCTIONS, ...this.FINANCIAL_FUNCTIONS];
            
            // Filter out built-in functions from used variables
            const actualVariables = usedVariables.filter(v => !allBuiltInFunctions.includes(v));
            
            const missingVariables = requiredVariables.filter(v => !actualVariables.includes(v));
            if (missingVariables.length > 0) {
                errors.push({
                    field: 'formula',
                    message: `Missing required variables: ${missingVariables.join(', ')}`,
                    code: 'MISSING_VARIABLES'
                });
            }
            const unknownVariables = actualVariables.filter(v =>
                !requiredVariables.includes(v) &&
                !this.SAFE_CONSTANTS.includes(v)
            );
            if (unknownVariables.length > 0) {
                errors.push({
                    field: 'formula',
                    message: `Unknown variables: ${unknownVariables.join(', ')}`,
                    code: 'UNKNOWN_VARIABLES'
                });
            }
        } catch (error) {
            errors.push({
                field: 'formula',
                message: `Syntax error: ${(error as Error).message}`,
                code: 'SYNTAX_ERROR'
            });
        }
        return errors;
    }

    execute(formula: string, context: FormulaExecutionContext): number {
        try {
            const expr = this.parser.parse(formula);
            const result = expr.evaluate(context);
            const numericResult = Number(result);
            if (!isFinite(numericResult)) {
                throw new Error('Formula result is not a valid number');
            }
            // Don't round the result as it may override custom rounding functions
            return numericResult;
        } catch (error) {
            throw new Error(`Formula execution failed: ${(error as Error).message}`);
        }
    }

    /**
     * Executes custom formula with monthly breakdown
     * Handles special cases for balloon payments (adds balloon amount to final month)
     * and seasonal payments (applies adjustments based on calendar month)
     */
    executeWithBreakdown(
        config: CustomFormulaConfig,
        baseContext: Omit<FormulaExecutionContext, 'month' | 'remaining_principal_prev' | 'total_loan_amount'>,
        simulationConfig?: SimulationConfigForFormula
    ): CustomFormulaResult {
        try {
            // Calculate total loan amount (principal + fees)
            const insuranceFee = baseContext.insurance_fee * baseContext.insurance_multiplier;
            const totalLoanAmount = baseContext.principal + insuranceFee + baseContext.admin_fee + baseContext.fiducia_fee;

            // Calculate overall monthly installment and total payment
            const context = {
                ...baseContext,
                ...config.variables,
                month: 0,
                remaining_principal_prev: totalLoanAmount,
                total_loan_amount: totalLoanAmount
            } as FormulaExecutionContext;

            const monthlyInstallment = this.execute(config.formulas.monthly_installment, context);
            const totalPayment = this.execute(config.formulas.total_payment, context);

            // Generate breakdown if breakdown formulas are provided
            let breakdown: CustomFormulaBreakdown[] | undefined;
            if (config.formulas.monthly_principal && config.formulas.monthly_interest) {
                breakdown = [];
                let remainingPrincipal = totalLoanAmount;

                for (let month = 1; month <= baseContext.tenor; month++) {
                    const monthContext = {
                        ...baseContext,
                        ...config.variables,
                        month,
                        remaining_principal_prev: remainingPrincipal,
                        total_loan_amount: totalLoanAmount
                    } as FormulaExecutionContext;

                    const principalPayment = this.execute(config.formulas.monthly_principal, monthContext);
                    const interestPayment = this.execute(config.formulas.monthly_interest, monthContext);

                    // Calculate base monthly payment
                    let monthlyPayment = principalPayment + interestPayment;

                    // Apply seasonal adjustments if this is a seasonal payment type
                    if (config.installment_type === 'SEASONAL') {
                        const calendarMonth = ((month - 1) % 12) + 1;
                        const lowAdjustment = config.variables.low_adjustment || 0.75;
                        const highAdjustment = config.variables.high_adjustment || 1.25;
                        const normalAdjustment = config.variables.normal_adjustment || 1.0;

                        // Use simulation config if available, otherwise fall back to defaults
                        const seasonal = simulationConfig?.seasonal;
                        const lowMonths = seasonal?.lowMonths || [1, 2, 3]; // Jan, Feb, Mar
                        const highMonths = seasonal?.highMonths || [4, 5, 6, 7, 8, 9]; // Apr-Sep

                        let adjustment = normalAdjustment;
                        if (lowMonths.includes(calendarMonth)) {
                            adjustment = seasonal?.lowAdjustment || lowAdjustment;
                        } else if (highMonths.includes(calendarMonth)) {
                            adjustment = seasonal?.highAdjustment || highAdjustment;
                        } else {
                            adjustment = seasonal?.normalAdjustment || normalAdjustment;
                        }

                        monthlyPayment = Math.round(monthlyPayment * adjustment);
                    }                    // Update remaining principal
                    const newRemainingPrincipal = config.formulas.remaining_principal
                        ? this.execute(config.formulas.remaining_principal, monthContext)
                        : Math.max(0, remainingPrincipal - principalPayment);

                    // For balloon payment type, add balloon amount to the final month
                    if (config.installment_type === 'BALLOON' && month === baseContext.tenor) {
                        const balloonPercentage = config.variables.balloon_percentage || 0.3;
                        const balloonAmount = Math.round(totalLoanAmount * balloonPercentage);
                        monthlyPayment += balloonAmount;
                    }

                    breakdown.push({
                        month,
                        principal: principalPayment,
                        interest: interestPayment,
                        monthlyPayment,
                        remainingPrincipal: newRemainingPrincipal
                    });

                    remainingPrincipal = newRemainingPrincipal;
                }
            }

            return {
                monthlyInstallment,
                totalPayment,
                breakdown
            };
        } catch (error) {
            throw new Error(`Custom formula execution with breakdown failed: ${(error as Error).message}`);
        }
    }

    validateFormulaConfig(config: CustomFormulaConfig): FormulaValidationError[] {
        const errors: FormulaValidationError[] = [];
        const standardVariables = [
            'principal', 'vehicle_price', 'down_payment', 'tenor',
            'flat_rate', 'eff_rate', 'admin_fee', 'fiducia_fee',
            'insurance_fee', 'provision_rate', 'insurance_multiplier',
            'month', 'remaining_principal_prev', 'total_loan_amount'
        ];
        const allVariables = [...standardVariables, ...Object.keys(config.variables)];
        Object.entries(config.formulas).forEach(([key, formula]) => {
            if (!formula || formula.trim() === '') {
                // Only require monthly_installment and total_payment, others are optional
                if (key === 'monthly_installment' || key === 'total_payment') {
                    errors.push({
                        field: `formulas.${key}`,
                        message: 'Formula cannot be empty',
                        code: 'EMPTY_FORMULA'
                    });
                }
                return;
            }
            const formulaErrors = this.validateFormula(formula, allVariables);
            errors.push(...formulaErrors.map(err => ({
                ...err,
                field: `formulas.${key}`
            })));
        });

        // Check that breakdown formulas are provided together
        const hasMonthlyPrincipal = config.formulas.monthly_principal && config.formulas.monthly_principal.trim() !== '';
        const hasMonthlyInterest = config.formulas.monthly_interest && config.formulas.monthly_interest.trim() !== '';

        if ((hasMonthlyPrincipal && !hasMonthlyInterest) || (!hasMonthlyPrincipal && hasMonthlyInterest)) {
            errors.push({
                field: 'formulas',
                message: 'Both monthly_principal and monthly_interest formulas must be provided for breakdown calculation',
                code: 'INCOMPLETE_BREAKDOWN_FORMULAS'
            });
        }

        if (!config.validation_rules.required_variables.every(v => allVariables.includes(v))) {
            errors.push({
                field: 'validation_rules.required_variables',
                message: 'Some required variables are not available',
                code: 'INVALID_REQUIRED_VARIABLES'
            });
        }
        return errors;
    }

    /**
     * Get list of available built-in functions for documentation
     */
    getAvailableFunctions(): { category: string; functions: string[] }[] {
        return [
            {
                category: 'Mathematical Functions (lowercase)',
                functions: this.SAFE_FUNCTIONS
            },
            {
                category: 'Financial Functions (UPPERCASE)',
                functions: this.FINANCIAL_FUNCTIONS
            }
        ];
    }

    /**
     * Get function documentation for help text
     */
    getFunctionDocumentation(): Record<string, { syntax: string; description: string; example: string }> {
        return {
            'PMT': {
                syntax: 'PMT(rate, nper, pv, [fv], [type])',
                description: 'Calculates the payment for a loan based on constant payments and a constant interest rate',
                example: 'PMT(0.05/12, 60, 100000)'
            },
            'ROUNDUP': {
                syntax: 'ROUNDUP(number, [decimals])',
                description: 'Rounds a number up to a specified number of decimal places',
                example: 'ROUNDUP(123.456, -2) = 200'
            },
            'ROUNDDOWN': {
                syntax: 'ROUNDDOWN(number, [decimals])',
                description: 'Rounds a number down to a specified number of decimal places',
                example: 'ROUNDDOWN(123.456, -2) = 100'
            },
            'CEILING': {
                syntax: 'CEILING(number, [significance])',
                description: 'Rounds a number up to the nearest multiple of significance',
                example: 'CEILING(123.456, 10) = 130'
            },
            'FLOOR': {
                syntax: 'FLOOR(number, [significance])',
                description: 'Rounds a number down to the nearest multiple of significance',
                example: 'FLOOR(123.456, 10) = 120'
            }
        };
    }
}

export const formulaEngine = new FormulaEngine();
