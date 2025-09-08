import { FormulaEngine } from './formula-engine';

describe('FormulaEngine - Nested Built-in Functions', () => {
    let engine: FormulaEngine;

    beforeEach(() => {
        engine = new FormulaEngine();
    });

    describe('Nested Function Support', () => {
        it('should handle ROUNDUP(PMT(...), -3) correctly', () => {
            const context = {
                principal: 100000,
                vehicle_price: 120000,
                down_payment: 20000,
                tenor: 60,
                flat_rate: 0.12,
                eff_rate: 0.12,
                admin_fee: 1000000,
                fiducia_fee: 500000,
                insurance_fee: 500000,
                provision_rate: 0.01,
                insurance_multiplier: 1,
                month: 1,
                remaining_principal_prev: 100000,
                total_loan_amount: 100000
            };

            const formula = 'ROUNDUP(PMT(eff_rate/12, tenor, principal), -3)';
            const result = engine.execute(formula, context);
            
            // Should round up the PMT result to nearest 1000
            expect(result).toBeGreaterThan(0);
            expect(result % 1000).toBe(0); // Should be divisible by 1000
        });

        it('should handle CEILING(PMT(...), 1000) correctly', () => {
            const context = {
                principal: 100000,
                vehicle_price: 120000,
                down_payment: 20000,
                tenor: 60,
                flat_rate: 0.12,
                eff_rate: 0.12,
                admin_fee: 1000000,
                fiducia_fee: 500000,
                insurance_fee: 500000,
                provision_rate: 0.01,
                insurance_multiplier: 1,
                month: 1,
                remaining_principal_prev: 100000,
                total_loan_amount: 100000
            };

            const formula = 'CEILING(PMT(eff_rate/12, tenor, principal), 1000)';
            const result = engine.execute(formula, context);
            
            // Should round up to nearest 1000
            expect(result).toBeGreaterThan(0);
            expect(result % 1000).toBe(0); // Should be divisible by 1000
        });

        it('should handle FLOOR(ROUNDUP(...), 5000) correctly', () => {
            const context = {
                principal: 100000,
                vehicle_price: 120000,
                down_payment: 20000,
                tenor: 60,
                flat_rate: 0.12,
                eff_rate: 0.12,
                admin_fee: 1000000,
                fiducia_fee: 500000,
                insurance_fee: 500000,
                provision_rate: 0.01,
                insurance_multiplier: 1,
                month: 1,
                remaining_principal_prev: 100000,
                total_loan_amount: 100000
            };

            const formula = 'FLOOR(ROUNDUP(principal * 0.1, -2), 5000)';
            const result = engine.execute(formula, context);
            
            // Should round down to nearest 5000
            expect(result).toBeGreaterThan(0);
            expect(result % 5000).toBe(0); // Should be divisible by 5000
        });

        it('should handle complex nested functions', () => {
            const context = {
                principal: 100000,
                vehicle_price: 120000,
                down_payment: 20000,
                tenor: 60,
                flat_rate: 0.12,
                eff_rate: 0.12,
                admin_fee: 1000000,
                fiducia_fee: 500000,
                insurance_fee: 500000,
                provision_rate: 0.01,
                insurance_multiplier: 1,
                month: 1,
                remaining_principal_prev: 100000,
                total_loan_amount: 100000
            };

            const formula = 'ROUNDUP(PMT(eff_rate/12, tenor, principal * 0.7), -3)';
            const result = engine.execute(formula, context);
            
            // Should handle balloon payment calculation (70% of principal)
            expect(result).toBeGreaterThan(0);
            expect(result % 1000).toBe(0); // Should be divisible by 1000
        });
    });

    describe('Capital Letter Convention', () => {
        it('should distinguish between lowercase and uppercase functions', () => {
            const context = {
                principal: 100000,
                vehicle_price: 120000,
                down_payment: 20000,
                tenor: 60,
                flat_rate: 0.12,
                eff_rate: 0.12,
                admin_fee: 1000000,
                fiducia_fee: 500000,
                insurance_fee: 500000,
                provision_rate: 0.01,
                insurance_multiplier: 1,
                month: 1,
                remaining_principal_prev: 100000,
                total_loan_amount: 100000
            };

            // Test that both lowercase and uppercase functions work
            const lowercaseFormula = 'round(principal * 0.1)';
            const uppercaseFormula = 'ROUNDUP(principal * 0.1, -3)';
            
            const lowercaseResult = engine.execute(lowercaseFormula, context);
            const uppercaseResult = engine.execute(uppercaseFormula, context);
            
            expect(lowercaseResult).toBeGreaterThan(0);
            expect(uppercaseResult).toBeGreaterThan(0);
            expect(uppercaseResult % 1000).toBe(0); // ROUNDUP should round to 1000s
        });

        it('should validate formula with mixed case functions', () => {
            const formula = 'ROUNDUP(PMT(eff_rate/12, tenor, principal), -3) + round(admin_fee)';
            const requiredVariables = ['eff_rate', 'tenor', 'principal', 'admin_fee'];
            
            const errors = engine.validateFormula(formula, requiredVariables);
            expect(errors).toHaveLength(0); // Should be valid
        });
    });

    describe('Function Documentation', () => {
        it('should provide available functions', () => {
            const functions = engine.getAvailableFunctions();
            
            expect(functions).toHaveLength(2);
            expect(functions[0].category).toContain('Mathematical Functions');
            expect(functions[1].category).toContain('Financial Functions');
            
            // Check that UPPERCASE functions are in the financial category
            const financialFunctions = functions[1].functions;
            expect(financialFunctions).toContain('PMT');
            expect(financialFunctions).toContain('ROUNDUP');
            expect(financialFunctions).toContain('CEILING');
        });

        it('should provide function documentation', () => {
            const docs = engine.getFunctionDocumentation();
            
            expect(docs).toHaveProperty('PMT');
            expect(docs).toHaveProperty('ROUNDUP');
            expect(docs).toHaveProperty('CEILING');
            
            expect(docs.PMT).toHaveProperty('syntax');
            expect(docs.PMT).toHaveProperty('description');
            expect(docs.PMT).toHaveProperty('example');
        });
    });

    describe('Real-world Formula Examples', () => {
        it('should handle flat rate loan formula', () => {
            const context = {
                principal: 100000,
                vehicle_price: 120000,
                down_payment: 20000,
                tenor: 60,
                flat_rate: 0.12,
                eff_rate: 0.12,
                admin_fee: 1000000,
                fiducia_fee: 500000,
                insurance_fee: 500000,
                provision_rate: 0.01,
                insurance_multiplier: 1,
                month: 1,
                remaining_principal_prev: 100000,
                total_loan_amount: 100000
            };

            const formula = 'ROUNDUP((total_loan_amount * (1 + flat_rate * tenor / 12)) / tenor, -3)';
            const result = engine.execute(formula, context);
            
            expect(result).toBeGreaterThan(0);
            expect(result % 1000).toBe(0);
        });

        it('should handle effective rate loan formula', () => {
            const context = {
                principal: 100000,
                vehicle_price: 120000,
                down_payment: 20000,
                tenor: 60,
                flat_rate: 0.12,
                eff_rate: 0.12,
                admin_fee: 1000000,
                fiducia_fee: 500000,
                insurance_fee: 500000,
                provision_rate: 0.01,
                insurance_multiplier: 1,
                month: 1,
                remaining_principal_prev: 100000,
                total_loan_amount: 100000
            };

            const formula = 'ROUNDUP(PMT(eff_rate / 12, tenor, total_loan_amount), -3)';
            const result = engine.execute(formula, context);
            
            expect(result).toBeGreaterThan(0);
            expect(result % 1000).toBe(0);
        });
    });
});
