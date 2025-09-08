# Loan Simulation API - Calculation Guide

This document explains how the loan simulation calculations work in simple terms, so you can create Excel formulas to verify the results.

## Overview

The simulation API calculates loan payments based on different installment types. It takes vehicle information and returns monthly payment amounts, total costs, and payment schedules.

## Input Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `vehicleType` | Type of vehicle (New Vehicle, Used Vehicle, etc.) | "New Vehicle" |
| `vehicleYear` | Year of the vehicle | "2024" |
| `vehiclePrice` | Total price of the vehicle in IDR | 150000000 |
| `downPayment` | Down payment amount in IDR | 30000000 |
| `area` | Location/area for the loan | "Jakarta" |
| `insuranceType` | Insurance coverage type | "All Risk", "TLO", or "Kombinasi" |
| `tenor` | Loan duration in months | 36 |
| `installmentType` | Payment calculation method | "FLAT", "EFFECTIVE", "BALLOON", "SEASONAL" |
| `insuranceMultiplier` | Custom insurance fee multiplier (optional) | 1.2 |
| `agent_id` | Agent ID for agent-specific rates (optional) | UUID string |

## Basic Calculations

### Principal Amount
```
Principal = Vehicle Price - Down Payment
```
**Excel Formula:** `=B2-C2` (where B2 = Vehicle Price, C2 = Down Payment)

### Loan Parameters (Rates and Fees)

The system uses these standard rates and fees:
- **Flat Rate**: Interest rate for flat calculations (e.g., 12% per year)
- **Effective Rate**: Interest rate for effective calculations (e.g., 10% per year)
- **Admin Fee**: One-time administrative fee (e.g., 500,000 IDR)
- **Fiducia Fee**: Legal document fee (e.g., 1,000,000 IDR)
- **Insurance Fee**: Base insurance cost (e.g., 2,000,000 IDR)
- **Provision Rate**: Percentage of principal (e.g., 1%)

## Installment Type Calculations

### 1. FLAT Installment

**How it works:** Interest is calculated on the full principal amount for the entire loan period.

**Monthly Payment Calculation:**
```
Interest Amount = Principal × (Flat Rate ÷ 100) × (Tenor ÷ 12)
Total Payment = Principal + Interest Amount
Monthly Payment = Total Payment ÷ Tenor
```

**Excel Formulas:**
```excel
// Assuming: Principal=D2, Flat Rate=E2, Tenor=F2
Interest Amount: =D2*(E2/100)*(F2/12)
Total Payment: =D2+G2  (where G2 is Interest Amount)
Monthly Payment: =H2/F2  (where H2 is Total Payment)
```

**Example:**
- Principal: 120,000,000 IDR
- Flat Rate: 12% per year
- Tenor: 36 months
- Interest: 120,000,000 × 0.12 × 3 = 43,200,000 IDR
- Total: 120,000,000 + 43,200,000 = 163,200,000 IDR
- Monthly: 163,200,000 ÷ 36 = 4,533,333 IDR

### 2. EFFECTIVE Installment (Amortizing)

**How it works:** Interest is calculated on the remaining principal balance each month.

**Monthly Payment Calculation:**
```
Monthly Rate = Effective Rate ÷ 100 ÷ 12
Monthly Payment = (Principal × Monthly Rate) ÷ (1 - (1 + Monthly Rate)^(-Tenor))
```

**Excel Formula:**
```excel
// Assuming: Principal=D2, Effective Rate=E2, Tenor=F2
Monthly Rate: =E2/100/12
Monthly Payment: =(D2*G2)/(1-POWER(1+G2,-F2))
```

**Monthly Breakdown:**
```
Interest Portion = Remaining Principal × Monthly Rate
Principal Portion = Monthly Payment - Interest Portion
New Remaining Principal = Previous Remaining Principal - Principal Portion
```

### 3. BALLOON Installment

**How it works:** A large final payment (balloon) is set aside, and you pay installments on the remaining amount.

**Calculation:**
```
Balloon Amount = Principal × Balloon Percentage (e.g., 30%)
Financed Amount = Principal - Balloon Amount
Interest = Financed Amount × (Flat Rate ÷ 100) × (Tenor ÷ 12)
Monthly Payment = (Financed Amount + Interest) ÷ Tenor
Final Payment = Monthly Payment + Balloon Amount
```

**Excel Formulas:**
```excel
// Assuming: Principal=D2, Balloon %=30%, Flat Rate=E2, Tenor=F2
Balloon Amount: =D2*0.3
Financed Amount: =D2-G2
Interest: =H2*(E2/100)*(F2/12)
Monthly Payment: =(H2+I2)/F2
Final Payment: =J2+G2
```

### 4. SEASONAL Installment

**How it works:** Payment amounts vary by month based on seasonal patterns (low, normal, high months).

**Configuration Example:**
- Low Months: [6,7,8] (June, July, August) - 80% of base payment
- High Months: [11,12,1,2] (Nov, Dec, Jan, Feb) - 120% of base payment
- Normal Months: All others - 100% of base payment

**Calculation:**
```
Base Monthly Payment = (Principal + Total Interest) ÷ Tenor
Seasonal Payment = Base Monthly Payment × Seasonal Multiplier
```

## First Payment Calculation

The first payment includes additional fees:

```
Provision Fee = Principal × (Provision Rate ÷ 100)
Insurance Fee = Base Insurance Fee × Insurance Multiplier
First Payment = Down Payment + Insurance Fee + Admin Fee + Fiducia Fee + Provision Fee + First Monthly Payment
```

**Excel Formula:**
```excel
// Assuming values in respective cells
Provision Fee: =D2*(ProvisionRate/100)
Insurance Fee: =BaseInsurance*InsuranceMultiplier
First Payment: =DownPayment+InsuranceFee+AdminFee+FiduciaFee+ProvisionFee+MonthlyPayment
```

## Excel Template for Verification

Create a spreadsheet with these columns:

| A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|
| Vehicle Price | Down Payment | Principal | Flat Rate | Tenor | Monthly Payment | Total Payment | First Payment |

**Sample Formulas (Row 2):**
- C2: `=A2-B2` (Principal)
- F2: `=((C2*(D2/100)*(E2/12))+C2)/E2` (Flat Monthly Payment)
- G2: `=F2*E2` (Total Payment)
- H2: `=B2+AdminFee+FiduciaFee+InsuranceFee+ProvisionFee+F2` (First Payment)

## Insurance Type Multipliers

| Insurance Type | Typical Multiplier |
|----------------|-------------------|
| All Risk | 1.5 |
| TLO | 1.0 |
| Kombinasi | 1.2 |

## Example Verification

**Input:**
- Vehicle Price: 150,000,000 IDR
- Down Payment: 30,000,000 IDR
- Tenor: 36 months
- Flat Rate: 12%
- Insurance Type: All Risk

**Expected Results:**
- Principal: 120,000,000 IDR
- Monthly Payment: ~4,533,333 IDR
- Total Payment: ~163,200,000 IDR

Use the Excel formulas above to verify these calculations match the API results.

## Tips for Excel Comparison

1. **Round Numbers**: Use `ROUND(formula, 0)` to match API rounding
2. **Check Rates**: Ensure your rates match the loan parameters in the system
3. **Verify Fees**: Confirm admin, fiducia, and insurance fees are current
4. **Test Different Scenarios**: Try various vehicle types and tenors
5. **Account for Agent Rates**: Agent-specific parameters may differ from master rates

## Common Differences

If your Excel results don't match the API:
1. Check if agent-specific rates are being used
2. Verify the vehicle type mapping to product type
3. Ensure you're using the correct insurance multiplier
4. Confirm the balloon percentage or seasonal settings
5. Check for any custom configuration applied to the loan parameter

This documentation should help you create accurate Excel models to verify and understand the loan simulation calculations.
