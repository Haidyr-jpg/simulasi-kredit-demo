# Decision Engine API

This API endpoint provides credit simulation calculations for vehicle loans, supporting multiple installment types and insurance options.

## Endpoint

```
POST /api/simulation/decision-engine
```

## Request Body
Send a JSON object with the following fields:

| Field            | Type    | Description                                                      |
|------------------|---------|------------------------------------------------------------------|
| vehicleType      | string  | Vehicle type (e.g., "SUV", "Sedan")                             |
| vehicleYear      | string  | Year of the vehicle                                              |
| vehiclePrice     | number  | On-the-road price of the vehicle                                 |
| downPayment      | number  | Down payment amount                                              |
| area             | string  | Area/location                                                    |
| insuranceType    | string  | One of: "All Risk", "TLO", "Kombinasi"                         |
| tenor            | number  | Loan tenor (months)                                              |
| installmentType  | string  | One of: "FLAT", "EFFECTIVE", "BALLOON", "SEASONAL"             |

## Response
Returns an array of simulation results for each configured tenor:

```
[
  {
    "tenor": 12,
    "monthlyInstallment": 1234567,
    "totalPayment": 14814804,
    "totalFirstPayment": 20000000,
    "principal": 120000000
  },
  ...
]
```

**Note**: All monetary values are in Indonesian Rupiah (IDR) without decimal places.

- `tenor`: The loan tenor in months
- `monthlyInstallment`: The calculated monthly installment
- `totalPayment`: The total payment over the tenor
- `totalFirstPayment`: The total amount required for the first payment
- `principal`: The principal amount (vehicle price minus down payment)

## How the Calculations Work

This section explains how the loan calculations work in simple terms:

### Basic Loan Components
- **Principal**: The amount you need to borrow (Vehicle Price - Down Payment)
- **Interest**: The cost of borrowing money, calculated as a percentage of the principal
- **Monthly Installment**: The fixed amount you pay each month
- **Total Payment**: The total amount you'll pay over the entire loan period

### Installment Types

#### 1. FLAT Rate
- **How it works**: Interest is calculated on the original loan amount for the entire period
- **Example**: If you borrow Rp 100,000,000 at 10% for 2 years:
  - Total interest = Rp 100,000,000 × 10% × 2 years = Rp 20,000,000
  - Monthly payment = (Rp 100,000,000 + Rp 20,000,000) ÷ 24 months = Rp 5,000,000
- **Pros**: Simple to understand, fixed payments
- **Cons**: Higher total interest compared to effective rate

#### 2. EFFECTIVE Rate (Reducing Balance)
- **How it works**: Interest is calculated only on the remaining balance each month
- **Example**: As you pay each month, the remaining balance decreases, so interest also decreases
- **Pros**: Lower total interest cost
- **Cons**: More complex calculation

#### 3. BALLOON Payment
- **How it works**: Lower monthly payments with a large final payment
- **Example**: Instead of paying the full amount monthly, you pay smaller amounts and make a big payment at the end
- **Pros**: Lower monthly burden
- **Cons**: Need to prepare for large final payment

#### 4. SEASONAL Payment
- **How it works**: Payment amounts vary based on seasons (e.g., lower during off-season, higher during peak season)
- **Example**: Farmers might pay less during planting season and more during harvest
- **Pros**: Matches income patterns
- **Cons**: Variable payment amounts

### First Payment Components
Your first payment includes:
- **Down Payment**: Initial payment to reduce the loan amount
- **Insurance Fee**: Protection for the vehicle (varies by coverage type)
- **Administrative Fee**: Processing costs
- **Fiducia Fee**: Legal documentation costs
- **Provision Fee**: Percentage of the loan amount
- **First Monthly Installment**: Your first regular payment

### Insurance Types
- **All Risk**: Comprehensive coverage (highest cost, best protection)
- **TLO (Total Loss Only)**: Covers total loss/theft only (moderate cost)
- **Kombinasi**: Combination coverage (balanced cost and protection)

---

## Configuration

The simulation logic is controlled by the `SIMULATION_CONFIG` constant in `route.ts`:

- `tenors`: Array of available tenors (months)
- `balloonPercentage`: Percentage of principal for balloon payment
- `insuranceTypeFeeMultiplier`: Multiplier for insurance fee by insurance type
- `seasonal`: Settings for seasonal installment preview

## Notes
- Loan parameters (rates, fees) are fetched from the `loan_parameters` table in Supabase.
- The calculation logic for each installment type is documented in the code.
- Adjust the config or logic as needed for your business rules.

---

For more details, see the code and comments in `route.ts`.
