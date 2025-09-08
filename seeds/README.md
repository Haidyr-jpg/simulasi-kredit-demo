# Formulas Seeder

This directory contains seeders for creating default custom formulas in the `custom_formulas` table. The custom formulas system allows you to define mathematical calculations for different installment types using configurable formulas.

## Overview

The custom formulas system supports four installment types:

1. **FLAT** - Fixed monthly installments with interest calculated on full principal
2. **EFFECTIVE** - Amortization schedule with decreasing interest on remaining balance
3. **BALLOON** - Lower monthly payments with a large final payment
4. **SEASONAL** - Variable payments based on seasonal business patterns

## Files

### TypeScript Seeder
- **`seeds/seed-custom-formulas.ts`** - Main TypeScript seeder that creates formulas for all loan parameters
- **`scripts/seed-custom-formulas.sh`** - Bash script to execute the TypeScript seeder

### SQL Seeder
- **`sql/seed-custom-formulas.sql`** - Pure SQL version that can be executed directly in Supabase

## Prerequisites

Before running the custom formulas seeder, ensure:

1. ✅ `custom_formulas` table is created
2. ✅ `loan_parameters` table is populated with master loan parameters
3. ✅ Environment variables are configured in `.env.local`

## Usage

### Method 1: TypeScript Seeder (Recommended)

```bash
# Execute the bash script
./scripts/seed-custom-formulas.sh

# Or run directly with tsx
tsx seeds/seed-custom-formulas.ts
```

### Method 2: SQL Seeder

Execute the SQL file directly in your Supabase SQL editor:

```sql
-- Copy and paste the contents of sql/seed-custom-formulas.sql
-- into your Supabase SQL editor and execute
```

## Formula Structure

Each custom formula contains:

### Core Formulas
- `monthly_installment` - Monthly payment calculation
- `total_payment` - Total amount to be paid over the loan term
- `interest_calculation` - How interest is calculated
- `principal_calculation` - How principal payment is calculated
- `fee_calculation` - Additional fees calculation

### Breakdown Formulas (Optional)
- `monthly_principal` - Principal portion of monthly payment
- `monthly_interest` - Interest portion of monthly payment  
- `remaining_principal` - Remaining balance after payment

### Variables
Custom variables can be defined for each formula:
- `balloon_percentage` - Percentage of principal deferred (Balloon loans)
- `low_adjustment` - Payment multiplier for low season (Seasonal loans)
- `high_adjustment` - Payment multiplier for high season (Seasonal loans)
- `normal_adjustment` - Payment multiplier for normal months (Seasonal loans)

### Validation Rules
- `min_value` / `max_value` - Loan amount limits
- `min_tenor` / `max_tenor` - Tenor limits
- `required_variables` - Variables that must be available

## Default Formulas Created

### 1. Standard Flat Rate Formula
```javascript
monthly_installment: '(total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))) / tenor'
total_payment: 'total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))'
```

### 2. Standard Effective Rate Formula
```javascript
monthly_installment: '(total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))'
total_payment: '((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + (eff_rate / 12), -tenor))) * tenor'
```

### 3. Standard Balloon Payment Formula
```javascript
monthly_installment: '((total_loan_amount - (total_loan_amount * balloon_percentage)) + ((total_loan_amount - (total_loan_amount * balloon_percentage)) * flat_rate * (tenor / 12))) / tenor'
// With default balloon_percentage: 0.3 (30%)
```

### 4. Standard Seasonal Payment Formula
```javascript
monthly_installment: '(total_loan_amount + (total_loan_amount * flat_rate * (tenor / 12))) / tenor'
// With seasonal adjustments: low_adjustment: 0.8, high_adjustment: 1.3, normal_adjustment: 1.0
```

## Available Variables

Each formula has access to these context variables:

### Loan Details
- `principal` - Loan principal (vehicle_price - down_payment)
- `vehicle_price` - Total vehicle price
- `down_payment` - Down payment amount
- `tenor` - Loan term in months

### Interest Rates & Fees
- `flat_rate` - Flat interest rate (decimal)
- `eff_rate` - Effective interest rate (decimal)
- `admin_fee` - Administrative fee amount
- `fiducia_fee` - Fiducia fee amount
- `insurance_fee` - Insurance fee amount
- `provision_rate` - Provision rate (decimal)
- `insurance_multiplier` - Insurance type multiplier

### Calculation Context
- `total_loan_amount` - Principal + all fees
- `month` - Current month (for breakdown calculations)
- `remaining_principal_prev` - Previous remaining balance

### Mathematical Functions
- `max(a, b)` - Maximum of two values
- `min(a, b)` - Minimum of two values
- `pow(base, exponent)` - Power function
- `abs(x)` - Absolute value
- `ceil(x)` - Ceiling function
- `floor(x)` - Floor function
- `round(x)` - Round function
- `sqrt(x)` - Square root
- `log(x)` - Natural logarithm

## Testing Formulas

After seeding, test the formulas using the simulation API:

```javascript
// Example API request with custom formula
POST /api/simulation/decision-engine
{
  "vehicleType": "Mobil",
  "vehicleYear": "2024",
  "vehiclePrice": 300000000,
  "downPayment": 60000000,
  "area": "Jakarta",
  "insuranceType": "All Risk",
  "tenor": 36,
  "installmentType": "FLAT",
  "formula_id": "uuid-of-custom-formula"
}
```

## Customization

To customize formulas:

1. **Via Database**: Update formulas directly in the `custom_formulas` table
2. **Via Code**: Modify the seeder files and re-run
3. **Via Admin Panel**: Use the custom formula management interface

## Troubleshooting

### Common Issues

1. **"No loan parameters found"**
   - Run `tsx seeds/seed-loan-parameters.ts` first

2. **"Custom formula execution failed"**
   - Check formula syntax for mathematical errors
   - Ensure all required variables are available
   - Validate formula using the test interface

3. **"Unknown variables in formula"**
   - Check that all variables used in formulas are defined in the context
   - Add missing variables to the `variables` object

### Formula Validation

The system validates formulas for:
- ✅ Syntax correctness
- ✅ Security (prevents dangerous operations)
- ✅ Variable availability
- ✅ Mathematical validity

## Security

The formula engine includes security measures:
- 🛡️ Prevents `eval()` and dangerous function calls
- 🛡️ Restricts access to global objects
- 🛡️ Validates all mathematical expressions
- 🛡️ Sandboxed execution environment

## Performance

Formulas are:
- ⚡ Cached for performance
- ⚡ Pre-validated on creation
- ⚡ Optimized for mathematical operations
- ⚡ Executed in isolated context

## Support

For questions or issues:
1. Check the formula validation messages
2. Review the execution context variables
3. Test formulas with known values
4. Consult the formula engine documentation
