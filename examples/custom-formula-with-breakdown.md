# Formula with Monthly Breakdown Example

## Enhanced Formula System

The custom formula system now supports monthly breakdown calculations, allowing you to define:

1. **Monthly Installment Formula** - Overall monthly payment calculation
2. **Total Payment Formula** - Total amount to be paid over the loan term
3. **Monthly Principal Formula** - Principal payment for each month
4. **Monthly Interest Formula** - Interest payment for each month  
5. **Remaining Principal Formula** - Optional custom calculation for remaining balance

## Example: Custom Flat Rate Formula with Breakdown

```json
{
  "name": "Enhanced Flat Rate Formula",
  "description": "Flat rate formula with detailed monthly breakdown",
  "installment_type": "FLAT",
  "loan_parameter_id": 1,
  "formulas": {
    "monthly_installment": "(total_loan_amount * (1 + flat_rate * tenor / 12)) / tenor",
    "total_payment": "total_loan_amount * (1 + flat_rate * tenor / 12)",
    "monthly_principal": "total_loan_amount / tenor",
    "monthly_interest": "(total_loan_amount * flat_rate * tenor / 12) / tenor",
    "remaining_principal": "max(0, remaining_principal_prev - (total_loan_amount / tenor))"
  },
  "variables": {
    "processing_fee": 100000,
    "late_fee_rate": 0.02
  },
  "validation_rules": {
    "required_variables": ["total_loan_amount", "tenor", "flat_rate"],
    "min_value": 0,
    "max_value": 2000000000
  },
  "is_active": true
}
```

## Example: Custom Effective Rate Formula with Breakdown

```json
{
  "name": "Enhanced Effective Rate Formula",
  "description": "Effective rate formula with amortization breakdown",
  "installment_type": "EFFECTIVE",
  "loan_parameter_id": 1,
  "formulas": {
    "monthly_installment": "(total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + eff_rate / 12, -tenor))",
    "total_payment": "((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + eff_rate / 12, -tenor))) * tenor",
    "monthly_principal": "((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + eff_rate / 12, -tenor))) - (remaining_principal_prev * eff_rate / 12)",
    "monthly_interest": "remaining_principal_prev * eff_rate / 12",
    "remaining_principal": "max(0, remaining_principal_prev - (((total_loan_amount * (eff_rate / 12)) / (1 - pow(1 + eff_rate / 12, -tenor))) - (remaining_principal_prev * eff_rate / 12)))"
  },
  "variables": {
    "origination_fee": 500000
  },
  "validation_rules": {
    "required_variables": ["total_loan_amount", "tenor", "eff_rate", "remaining_principal_prev"],
    "min_value": 0,
    "max_value": 2000000000
  },
  "is_active": true
}
```

## Available Variables in Formulas

### Standard Variables:
- `principal` - Vehicle price minus down payment
- `vehicle_price` - Total vehicle price
- `down_payment` - Down payment amount
- `tenor` - Loan term in months
- `flat_rate` - Flat interest rate (decimal)
- `eff_rate` - Effective interest rate (decimal)
- `admin_fee` - Administrative fee amount
- `fiducia_fee` - Fiduciary fee amount
- `insurance_fee` - Insurance fee amount
- `provision_rate` - Provision rate (decimal)
- `insurance_multiplier` - Insurance multiplier factor

### Breakdown-Specific Variables:
- `month` - Current month number (1 to tenor)
- `remaining_principal_prev` - Remaining principal from previous month
- `total_loan_amount` - Principal + fees (calculated automatically)

### Mathematical Functions Available:
- `abs(x)` - Absolute value
- `ceil(x)` - Round up to nearest integer
- `floor(x)` - Round down to nearest integer
- `round(x)` - Round to nearest integer
- `max(a, b)` - Maximum of two values
- `min(a, b)` - Minimum of two values
- `pow(x, y)` - x raised to power y
- `sqrt(x)` - Square root
- `log(x)` - Natural logarithm
- `PI` - π constant (3.14159...)
- `E` - Euler's number (2.71828...)

## API Usage

### Create Formula with Breakdown:
```
POST /api/simulation/custom-formula
Content-Type: application/json

{
  "name": "My Formula",
  "installment_type": "FLAT",
  "loan_parameter_id": 1,
  "formulas": {
    "monthly_installment": "...",
    "total_payment": "...",
    "monthly_principal": "...",
    "monthly_interest": "..."
  },
  "variables": {},
  "validation_rules": {
    "required_variables": []
  },
  "is_active": true
}
```

### Execute Simulation with Breakdown:
```
POST /api/simulation/decision-engine
Content-Type: application/json

{
  "vehicleType": "new-vehicle",
  "vehiclePrice": 300000000,
  "downPayment": 60000000,
  "tenor": 36,
  "installmentType": "FLAT",
  "formula_id": "uuid-of-custom-formula",
  "insuranceType": "All Risk",
  "area": "Jakarta"
}
```

### Response with Breakdown:
```json
{
  "tenor": 36,
  "monthlyInstallment": 7500000,
  "totalPayment": 270000000,
  "breakdown": [
    {
      "month": 1,
      "principal": 6666667,
      "interest": 833333,
      "monthlyPayment": 7500000,
      "remainingPrincipal": 233333333
    },
    {
      "month": 2,
      "principal": 6666667,
      "interest": 833333,
      "monthlyPayment": 7500000,
      "remainingPrincipal": 226666666
    }
  ],
  "customFormulaUsed": true
}
```

## Benefits

1. **Flexible Calculation Logic** - Define any mathematical formula for payments
2. **Detailed Monthly Breakdown** - See how principal and interest are distributed each month
3. **Custom Variables** - Add your own parameters and fees
4. **Safe Execution** - Protected against dangerous operations
5. **Type Safety** - Full TypeScript support with validation
6. **Consistent API** - Works with existing simulation endpoints

This enhanced system gives you complete control over loan calculations while maintaining security and providing detailed insights into payment structures.
