# Mortgage Loan Template

## Overview

The Mortgage Loan Template is a pre-configured loan product that demonstrates advanced loan calculation capabilities with credit score risk adjustment. This template serves as a starting point for creating mortgage loan products.

## Template Structure

### Input Parameters

These are user-provided values that can be modified for testing:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `loanAmount` | Currency | $100,000 | Total loan amount in currency |
| `creditScore` | Integer | 720 | Borrower credit score (300-850) |

### Variable Parameters

These are product-specific constants that define the loan product:

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `termYears` | Integer | 30 | Loan term in years |
| `baseInterestRate` | Percentage | 5.00% | Base annual interest rate |
| `riskAdjustmentFactor` | Decimal | 0.0001 | Risk adjustment per credit score point |

### Formula Parameters

These are calculated values using mathematical expressions:

| Parameter | Type | Formula | Description |
|-----------|------|---------|-------------|
| `termMonths` | Integer | `termYears * 12` | Loan term converted to months |
| `interestRate` | Percentage | `baseInterestRate + ((850 - creditScore) * riskAdjustmentFactor)` | Adjusted interest rate based on credit score |
| `monthlyInterestRate` | Percentage | `interestRate / 12` | Monthly interest rate for calculations |
| `monthlyPayment` | Currency | `PMT(monthlyInterestRate, termMonths, loanAmount)` | Monthly mortgage payment |
| `totalPayment` | Currency | `monthlyPayment * termMonths` | Total amount paid over loan term |
| `totalInterest` | Currency | `totalPayment - loanAmount` | Total interest paid over loan term |

## Credit Score Risk Adjustment

The template includes a sophisticated credit score risk adjustment mechanism:

- **Base Interest Rate**: The starting interest rate (5% in this template)
- **Risk Adjustment**: For each point below 850 (perfect credit), the interest rate increases by 0.01%
- **Formula**: `interestRate = baseInterestRate + ((850 - creditScore) * riskAdjustmentFactor)`

### Examples

| Credit Score | Interest Rate | Monthly Payment (30yr, $100k) |
|--------------|---------------|-------------------------------|
| 850 (Perfect) | 5.00% | $537 |
| 750 (Good) | 6.00% | $600 |
| 650 (Fair) | 7.00% | $665 |
| 550 (Poor) | 8.00% | $734 |

## Financial Functions Used

The template utilizes the following financial functions:

- **PMT**: Calculates the periodic payment for a loan
  - Syntax: `PMT(rate, nper, pv, [fv], [type])`
  - Example: `PMT(monthlyInterestRate, termMonths, loanAmount)`

## API Usage

### Creating a New Product

When you create a new product, it automatically uses this template:

```bash
POST /dashboard/products/new-product-id
```

### Calculating Loan Payments

```bash
POST /api/products/{productId}/calculate
Content-Type: application/json

{
  "loanAmount": 200000,
  "creditScore": 750
}
```

### Response Example

```json
{
  "success": true,
  "data": {
    "product_id": "mortgage-template",
    "inputs": {
      "loanAmount": 200000,
      "creditScore": 750
    },
    "results": {
      "termMonths": 360,
      "interestRate": 0.06,
      "monthlyInterestRate": 0.005,
      "monthlyPayment": 1199.10,
      "totalPayment": 431676.00,
      "totalInterest": 231676.00
    },
    "formatted_results": {
      "termMonths": "360",
      "interestRate": "6.00%",
      "monthlyInterestRate": "0.50%",
      "monthlyPayment": "Rp 1,199,100",
      "totalPayment": "Rp 431,676,000",
      "totalInterest": "Rp 231,676,000"
    },
    "calculation_time_ms": 5
  }
}
```

## Customization

You can customize this template by:

1. **Modifying Variable Parameters**: Adjust base interest rates, terms, or risk factors
2. **Adding New Parameters**: Include additional factors like property taxes, insurance, or PMI
3. **Creating New Formulas**: Add calculations for APR, effective interest rate, or payment breakdowns
4. **Changing Risk Models**: Implement different credit score adjustment algorithms

## Best Practices

1. **Credit Score Validation**: Ensure credit scores are within valid ranges (300-850)
2. **Interest Rate Caps**: Consider adding maximum interest rate limits
3. **Payment Affordability**: Add debt-to-income ratio calculations
4. **Amortization Schedule**: Consider adding detailed payment breakdowns
5. **Prepayment Penalties**: Include early payment fee calculations if applicable

## Template Benefits

- **Realistic Calculations**: Uses industry-standard financial formulas
- **Risk-Based Pricing**: Demonstrates credit score impact on rates
- **Educational Value**: Shows how different parameters affect loan costs
- **Extensible Design**: Easy to modify and extend for specific needs
- **API Ready**: Includes complete API integration for external systems
