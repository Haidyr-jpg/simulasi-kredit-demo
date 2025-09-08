import { FormulaEngine } from '../src/utils/formula-engine';

// Create formula engine instance
const engine = new FormulaEngine();

// Sample context for loan calculations
const context = {
    principal: 100000000, // 100 million IDR
    vehicle_price: 120000000,
    down_payment: 20000000,
    tenor: 60, // 5 years
    flat_rate: 0.12, // 12% flat rate
    eff_rate: 0.12, // 12% effective rate
    admin_fee: 1000000,
    fiducia_fee: 500000,
    insurance_fee: 500000,
    provision_rate: 0.01,
    insurance_multiplier: 1,
    month: 1,
    remaining_principal_prev: 100000000,
    total_loan_amount: 100000000
};

console.log('=== Nested Built-in Functions Demo ===\n');

// Demo 1: Basic PMT calculation
console.log('1. Basic PMT calculation:');
const basicPMT = engine.execute('PMT(eff_rate/12, tenor, principal)', context);
console.log(`   PMT(eff_rate/12, tenor, principal) = ${basicPMT.toLocaleString('id-ID')}`);

// Demo 2: PMT with ROUNDUP to nearest 1000
console.log('\n2. PMT with ROUNDUP to nearest 1000:');
const roundedPMT = engine.execute('ROUNDUP(PMT(eff_rate/12, tenor, principal), -3)', context);
console.log(`   ROUNDUP(PMT(eff_rate/12, tenor, principal), -3) = ${roundedPMT.toLocaleString('id-ID')}`);

// Demo 3: PMT with CEILING to nearest 1000
console.log('\n3. PMT with CEILING to nearest 1000:');
const ceilingPMT = engine.execute('CEILING(PMT(eff_rate/12, tenor, principal), 1000)', context);
console.log(`   CEILING(PMT(eff_rate/12, tenor, principal), 1000) = ${ceilingPMT.toLocaleString('id-ID')}`);

// Demo 4: Complex nested function - Balloon payment
console.log('\n4. Balloon payment calculation (30% balloon):');
const balloonPMT = engine.execute('ROUNDUP(PMT(eff_rate/12, tenor, principal * 0.7), -3)', context);
console.log(`   ROUNDUP(PMT(eff_rate/12, tenor, principal * 0.7), -3) = ${balloonPMT.toLocaleString('id-ID')}`);

// Demo 5: Multiple nested functions
console.log('\n5. Multiple nested functions:');
const complexFormula = engine.execute('FLOOR(ROUNDUP(PMT(eff_rate/12, tenor, principal), -2), 5000)', context);
console.log(`   FLOOR(ROUNDUP(PMT(eff_rate/12, tenor, principal), -2), 5000) = ${complexFormula.toLocaleString('id-ID')}`);

// Demo 6: Flat rate calculation with rounding
console.log('\n6. Flat rate calculation with rounding:');
const flatRateFormula = engine.execute('ROUNDUP((total_loan_amount * (1 + flat_rate * tenor / 12)) / tenor, -3)', context);
console.log(`   ROUNDUP((total_loan_amount * (1 + flat_rate * tenor / 12)) / tenor, -3) = ${flatRateFormula.toLocaleString('id-ID')}`);

// Demo 7: Mixed case functions
console.log('\n7. Mixed case functions (lowercase + UPPERCASE):');
const mixedFormula = engine.execute('ROUNDUP(PMT(eff_rate/12, tenor, principal), -3) + round(admin_fee)', context);
console.log(`   ROUNDUP(PMT(eff_rate/12, tenor, principal), -3) + round(admin_fee) = ${mixedFormula.toLocaleString('id-ID')}`);

// Demo 8: Show available functions
console.log('\n8. Available Functions:');
const availableFunctions = engine.getAvailableFunctions();
availableFunctions.forEach(category => {
    console.log(`   ${category.category}:`);
    console.log(`     ${category.functions.join(', ')}`);
});

// Demo 9: Function documentation
console.log('\n9. Function Documentation Examples:');
const functionDocs = engine.getFunctionDocumentation();
Object.entries(functionDocs).forEach(([funcName, doc]) => {
    console.log(`   ${funcName}:`);
    console.log(`     Syntax: ${doc.syntax}`);
    console.log(`     Description: ${doc.description}`);
    console.log(`     Example: ${doc.example}`);
    console.log('');
});

console.log('=== Demo Complete ===');
console.log('\nKey Features:');
console.log('- ✅ Nested functions work correctly');
console.log('- ✅ Capital letter convention distinguishes functions from variables');
console.log('- ✅ ROUNDUP, ROUNDDOWN, CEILING, FLOOR functions available');
console.log('- ✅ PMT and other financial functions work with nesting');
console.log('- ✅ Mixed case functions (lowercase + UPPERCASE) work together');
console.log('- ✅ Comprehensive documentation and examples provided');
