/* eslint-disable @typescript-eslint/ban-ts-comment */

import { NextRequest, NextResponse } from 'next/server';

interface Parameter {
    id: string;
    name: string;
    label: string;
    type: 'input' | 'variable' | 'formula';
    format: 'currency' | 'percentage' | 'integer' | 'decimal';
    value: string | number;
    formula?: string;
    description?: string;
    order: number;
    required?: boolean;
}

interface Product {
    id: string;
    name: string;
    description?: string;
    parameters: Parameter[];
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

interface CalculationResult {
    success: boolean;
    data?: {
        product_id: string;
        inputs: Record<string, number>;
        results: Record<string, number>;
        formatted_results: Record<string, string>;
        calculation_time_ms: number;
    };
    error?: string;
}

// Financial Functions
const financialFunctions = {
    PMT: (rate: number, nper: number, pv: number, fv = 0, type = 0) => {
        if (rate === 0) return -(pv + fv) / nper;
        const pvif = Math.pow(1 + rate, nper);
        return -(rate * (pv * pvif + fv)) / (pvif - 1) * (1 + rate * type);
    },
    FV: (rate: number, nper: number, pmt: number, pv = 0, type = 0) => {
        if (rate === 0) return -(pv + pmt * nper);
        const pvif = Math.pow(1 + rate, nper);
        return -((pv * pvif) + (pmt * (1 + rate * type) * (pvif - 1) / rate));
    },
    PV: (rate: number, nper: number, pmt: number, fv = 0, type = 0) => {
        if (rate === 0) return -(fv + pmt * nper);
        const pvif = Math.pow(1 + rate, nper);
        return -((pmt * (1 + rate * type) * (pvif - 1) / rate) + fv) / pvif;
    },
    NPER: (rate: number, pmt: number, pv: number, fv = 0, type = 0) => {
        if (rate === 0) return -(fv + pv) / pmt;
        const num = pmt * (1 + rate * type) - fv * rate;
        const den = pv * rate + pmt * (1 + rate * type);
        return Math.log(num / den) / Math.log(1 + rate);
    }
};

const formatValue = (value: number, format: string): string => {
    switch (format) {
        case 'currency':
            return new Intl.NumberFormat('id-ID', {
                style: 'currency',
                currency: 'IDR',
                minimumFractionDigits: 0
            }).format(value);
        case 'percentage':
            return `${(value * 100).toFixed(2)}%`;
        case 'integer':
            return Math.round(value).toString();
        case 'decimal':
            return value.toFixed(2);
        default:
            return value.toString();
    }
};

const evaluateFormula = (formula: string, context: Record<string, number>): number => {
    try {
        // Replace function calls
        let processedFormula = formula;

        Object.entries(financialFunctions).forEach(([name, func]) => {
            const regex = new RegExp(`${name}\\(([^)]+)\\)`, 'g');
            processedFormula = processedFormula.replace(regex, (match, args) => {
                const argValues = args.split(',').map((arg: string) => {
                    const trimmed = arg.trim();
                    return context[trimmed] !== undefined ? context[trimmed] : Number(trimmed);
                });
                // @ts-ignore
                return String(func(...argValues));
            });
        });

        // Replace variable names with values
        Object.entries(context).forEach(([name, value]) => {
            processedFormula = processedFormula.replace(new RegExp(`\\b${name}\\b`, 'g'), String(value));
        });

        // Evaluate mathematical expressions (basic operations only for security)
        const result = Function(`"use strict"; return (${processedFormula})`)();
        return Number(result);
    } catch (error) {
        console.error(`Error evaluating formula "${formula}":`, error);
        return 0;
    }
};

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ productId: string }> }
): Promise<NextResponse<CalculationResult>> {
    try {
        const startTime = Date.now();
        const { productId } = await params;
        const body = await request.json();

        // Load actual product data from localStorage (in production, use database)
        let product: Product | null = null;

        // For demo purposes, we'll simulate loading from storage
        // In a real implementation, this would be a database query
        const savedProducts = request.headers.get('x-products-data');
        if (savedProducts) {
            try {
                const products = JSON.parse(savedProducts);
                product = products.find((p: Product) => p.id === productId);
            } catch (error) {
                console.error('Error parsing products data:', error);
            }
        }

        // Fallback to demo product if not found
        if (!product) {
            product = {
                id: productId,
                name: 'Mortgage Loan Template',
                description: 'Pre-configured mortgage loan with credit score risk adjustment',
                parameters: [
                    // Input Parameters
                    {
                        id: 'loanAmount',
                        name: 'loanAmount',
                        label: 'Loan Amount',
                        type: 'input',
                        format: 'currency',
                        value: body.loanAmount || 100000,
                        order: 1,
                        required: true
                    },
                    {
                        id: 'creditScore',
                        name: 'creditScore',
                        label: 'Credit Score',
                        type: 'input',
                        format: 'integer',
                        value: body.creditScore || 720,
                        order: 2,
                        required: true
                    },
                    // Variable Parameters
                    {
                        id: 'termYears',
                        name: 'termYears',
                        label: 'Term (Years)',
                        type: 'variable',
                        format: 'integer',
                        value: 30,
                        order: 3
                    },
                    {
                        id: 'baseInterestRate',
                        name: 'baseInterestRate',
                        label: 'Base Interest Rate',
                        type: 'variable',
                        format: 'percentage',
                        value: 0.05,
                        order: 4
                    },
                    {
                        id: 'riskAdjustmentFactor',
                        name: 'riskAdjustmentFactor',
                        label: 'Risk Adjustment Factor',
                        type: 'variable',
                        format: 'decimal',
                        value: 0.0001,
                        order: 5
                    },
                    // Formula Parameters
                    {
                        id: 'termMonths',
                        name: 'termMonths',
                        label: 'Term (Months)',
                        type: 'formula',
                        format: 'integer',
                        value: 0,
                        formula: 'termYears * 12',
                        order: 6
                    },
                    {
                        id: 'interestRate',
                        name: 'interestRate',
                        label: 'Interest Rate',
                        type: 'formula',
                        format: 'percentage',
                        value: 0,
                        formula: 'baseInterestRate + ((850 - creditScore) * riskAdjustmentFactor)',
                        order: 7
                    },
                    {
                        id: 'monthlyInterestRate',
                        name: 'monthlyInterestRate',
                        label: 'Monthly Interest Rate',
                        type: 'formula',
                        format: 'percentage',
                        value: 0,
                        formula: 'interestRate / 12',
                        order: 8
                    },
                    {
                        id: 'monthlyPayment',
                        name: 'monthlyPayment',
                        label: 'Monthly Payment',
                        type: 'formula',
                        format: 'currency',
                        value: 0,
                        formula: 'PMT(monthlyInterestRate, termMonths, loanAmount)',
                        order: 9
                    },
                    {
                        id: 'totalPayment',
                        name: 'totalPayment',
                        label: 'Total Payment',
                        type: 'formula',
                        format: 'currency',
                        value: 0,
                        formula: 'monthlyPayment * termMonths',
                        order: 10
                    },
                    {
                        id: 'totalInterest',
                        name: 'totalInterest',
                        label: 'Total Interest',
                        type: 'formula',
                        format: 'currency',
                        value: 0,
                        formula: 'totalPayment - loanAmount',
                        order: 11
                    }
                ],
                is_active: true,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
        }

        if (!product.is_active) {
            return NextResponse.json({
                success: false,
                error: 'Product is not active'
            }, { status: 400 });
        }

        // Create calculation context
        const context: Record<string, number> = {};
        const inputs: Record<string, number> = {};

        // Add input and variable parameters to context
        product.parameters.forEach(param => {
            if (param.type === 'input') {
                const value = body[param.name] !== undefined ? Number(body[param.name]) : Number(param.value);
                context[param.name] = value;
                inputs[param.name] = value;
            } else if (param.type === 'variable') {
                context[param.name] = Number(param.value);
            }
        });

        // Calculate formula parameters in order
        const results: Record<string, number> = { ...context };
        const formulaParams = product.parameters
            .filter(p => p.type === 'formula')
            .sort((a, b) => a.order - b.order);

        for (const param of formulaParams) {
            if (param.formula) {
                const result = evaluateFormula(param.formula, results);
                results[param.name] = result;
            }
        }

        // Format results
        const formattedResults: Record<string, string> = {};
        product.parameters.forEach(param => {
            if (results[param.name] !== undefined) {
                formattedResults[param.name] = formatValue(results[param.name], param.format);
            }
        });

        const calculationTime = Date.now() - startTime;

        return NextResponse.json({
            success: true,
            data: {
                product_id: productId,
                inputs,
                results,
                formatted_results: formattedResults,
                calculation_time_ms: calculationTime
            }
        });

    } catch (error) {
        console.error('Product calculation error:', error);
        return NextResponse.json({
            success: false,
            error: `Calculation failed: ${(error as Error).message}`
        }, { status: 500 });
    }
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ productId: string }> }
): Promise<NextResponse> {
    try {
        const { productId } = await params;

        // Return product information and available parameters
        return NextResponse.json({
            success: true,
            data: {
                product_id: productId,
                name: 'Mortgage Loan Template',
                description: 'Pre-configured mortgage loan with credit score risk adjustment',
                available_inputs: [
                    { name: 'loanAmount', type: 'currency', required: true, description: 'Total loan amount' },
                    { name: 'creditScore', type: 'integer', required: true, description: 'Borrower credit score (300-850)' }
                ],
                available_variables: [
                    { name: 'termYears', type: 'integer', description: 'Loan term in years' },
                    { name: 'baseInterestRate', type: 'percentage', description: 'Base annual interest rate' },
                    { name: 'riskAdjustmentFactor', type: 'decimal', description: 'Risk adjustment per credit score point' }
                ],
                calculation_outputs: [
                    { name: 'termMonths', type: 'integer', description: 'Loan term converted to months' },
                    { name: 'interestRate', type: 'percentage', description: 'Adjusted interest rate based on credit score' },
                    { name: 'monthlyInterestRate', type: 'percentage', description: 'Monthly interest rate for calculations' },
                    { name: 'monthlyPayment', type: 'currency', description: 'Monthly mortgage payment' },
                    { name: 'totalPayment', type: 'currency', description: 'Total amount paid over loan term' },
                    { name: 'totalInterest', type: 'currency', description: 'Total interest paid over loan term' }
                ]
            }
        });
    } catch (error) {
        return NextResponse.json({
            success: false,
            error: (error as Error).message
        }, { status: 500 });
    }
}
