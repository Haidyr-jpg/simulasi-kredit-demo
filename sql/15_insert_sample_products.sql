-- Insert Sample Product Data
-- This script inserts sample loan products for testing and demonstration

-- Note: Replace 'YOUR_USER_ID_HERE' with the actual user ID from your auth.users table
-- You can get your user ID by running: SELECT id FROM auth.users WHERE email = 'your-email@example.com';

-- Sample Vehicle Loan Template
INSERT INTO products (
    id,
    name,
    description,
    parameters,
    is_active,
    created_by,
    created_at,
    updated_at
) VALUES (
    gen_random_uuid(),
    'Vehicle Loan Template',
    'Comprehensive vehicle loan calculation with insurance, fees, and multiple tenor options',
    '[
        {
            "id": "vehiclePrice",
            "name": "vehiclePrice",
            "label": "Vehicle Price (OTR)",
            "type": "input",
            "format": "currency",
            "value": 467500000,
            "order": 1,
            "required": true,
            "description": "On The Road price of the vehicle"
        },
        {
            "id": "downPaymentPercent",
            "name": "downPaymentPercent",
            "label": "Down Payment (%)",
            "type": "input",
            "format": "percentage",
            "value": 0.10,
            "order": 2,
            "required": true,
            "description": "Down payment percentage (10% = 0.10)"
        },
        {
            "id": "vehicleYear",
            "name": "vehicleYear",
            "label": "Vehicle Year",
            "type": "input",
            "format": "integer",
            "value": 2025,
            "order": 3,
            "required": true,
            "description": "Year of the vehicle"
        },
        {
            "id": "creditScore",
            "name": "creditScore",
            "label": "Credit Score",
            "type": "input",
            "format": "integer",
            "value": 720,
            "order": 4,
            "required": true,
            "description": "Borrower credit score (300-850)"
        },
        {
            "id": "income",
            "name": "income",
            "label": "Monthly Income",
            "type": "input",
            "format": "currency",
            "value": 15000000,
            "order": 5,
            "required": true,
            "description": "Monthly income of the borrower"
        },
        {
            "id": "baseInterestRate",
            "name": "baseInterestRate",
            "label": "Base Interest Rate",
            "type": "variable",
            "format": "percentage",
            "value": 0.09,
            "order": 6,
            "description": "Base annual interest rate"
        },
        {
            "id": "riskAdjustmentFactor",
            "name": "riskAdjustmentFactor",
            "label": "Risk Adjustment Factor",
            "type": "variable",
            "format": "decimal",
            "value": 0.0001,
            "order": 7,
            "description": "Risk adjustment per credit score point"
        },
        {
            "id": "administrationFee",
            "name": "administrationFee",
            "label": "Administration Fee",
            "type": "variable",
            "format": "currency",
            "value": 4000000,
            "order": 8,
            "description": "Fixed administration fee"
        },
        {
            "id": "fiduciaFee",
            "name": "fiduciaFee",
            "label": "Fiducia Fee",
            "type": "variable",
            "format": "currency",
            "value": 550000,
            "order": 9,
            "description": "Fiducia registration fee"
        },
        {
            "id": "bpkbBlockingFee",
            "name": "bpkbBlockingFee",
            "label": "BPKB Blocking Fee",
            "type": "variable",
            "format": "currency",
            "value": 500000,
            "order": 10,
            "description": "BPKB blocking fee"
        },
        {
            "id": "policyFee",
            "name": "policyFee",
            "label": "Policy Fee",
            "type": "variable",
            "format": "currency",
            "value": 60000,
            "order": 11,
            "description": "Insurance policy fee"
        },
        {
            "id": "insuranceRate",
            "name": "insuranceRate",
            "label": "Insurance Rate",
            "type": "datasource",
            "format": "percentage",
            "value": 0.0137,
            "order": 12,
            "description": "Vehicle insurance rate based on tenor and vehicle type",
            "dataSource": {
                "type": "calculation",
                "calculation": "tenor12 ? 0.0137 : tenor24 ? 0.0181 : 0.0217",
                "refreshInterval": 300,
                "cacheDuration": 60
            }
        },
        {
            "id": "provisionRate",
            "name": "provisionRate",
            "label": "Provision Rate",
            "type": "datasource",
            "format": "percentage",
            "value": 0.005,
            "order": 13,
            "description": "Provision rate based on tenor",
            "dataSource": {
                "type": "calculation",
                "calculation": "tenor12 ? 0.005 : tenor24 ? 0.0125 : 0.015",
                "refreshInterval": 300,
                "cacheDuration": 60
            }
        },
        {
            "id": "flatRate",
            "name": "flatRate",
            "label": "Flat Interest Rate",
            "type": "datasource",
            "format": "percentage",
            "value": 0.0298,
            "order": 14,
            "description": "Flat interest rate based on tenor and credit score",
            "dataSource": {
                "type": "calculation",
                "calculation": "baseInterestRate + ((850 - creditScore) * riskAdjustmentFactor) + (tenor12 ? 0.02 : tenor24 ? 0.04 : 0.05)",
                "refreshInterval": 300,
                "cacheDuration": 60
            }
        },
        {
            "id": "downPaymentAmount",
            "name": "downPaymentAmount",
            "label": "Down Payment Amount",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "vehiclePrice * downPaymentPercent",
            "order": 15,
            "description": "Down payment amount in currency"
        },
        {
            "id": "loanAmount",
            "name": "loanAmount",
            "label": "Loan Amount",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "vehiclePrice - downPaymentAmount",
            "order": 16,
            "description": "Total loan amount"
        },
        {
            "id": "tenor12",
            "name": "tenor12",
            "label": "12 Months Tenor",
            "type": "formula",
            "format": "integer",
            "value": 12,
            "formula": "12",
            "order": 17,
            "description": "12-month loan term"
        },
        {
            "id": "tenor24",
            "name": "tenor24",
            "label": "24 Months Tenor",
            "type": "formula",
            "format": "integer",
            "value": 24,
            "formula": "24",
            "order": 18,
            "description": "24-month loan term"
        },
        {
            "id": "tenor36",
            "name": "tenor36",
            "label": "36 Months Tenor",
            "type": "formula",
            "format": "integer",
            "value": 36,
            "formula": "36",
            "order": 19,
            "description": "36-month loan term"
        },
        {
            "id": "vehicleInsurance12",
            "name": "vehicleInsurance12",
            "label": "Vehicle Insurance (12m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "vehiclePrice * 0.0137",
            "order": 20,
            "description": "Vehicle insurance for 12-month tenor"
        },
        {
            "id": "vehicleInsurance24",
            "name": "vehicleInsurance24",
            "label": "Vehicle Insurance (24m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "vehiclePrice * 0.0181",
            "order": 21,
            "description": "Vehicle insurance for 24-month tenor"
        },
        {
            "id": "vehicleInsurance36",
            "name": "vehicleInsurance36",
            "label": "Vehicle Insurance (36m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "vehiclePrice * 0.0217",
            "order": 22,
            "description": "Vehicle insurance for 36-month tenor"
        },
        {
            "id": "provision12",
            "name": "provision12",
            "label": "Provision (12m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "loanAmount * 0.005",
            "order": 23,
            "description": "Provision fee for 12-month tenor"
        },
        {
            "id": "provision24",
            "name": "provision24",
            "label": "Provision (24m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "loanAmount * 0.0125",
            "order": 24,
            "description": "Provision fee for 24-month tenor"
        },
        {
            "id": "provision36",
            "name": "provision36",
            "label": "Provision (36m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "loanAmount * 0.015",
            "order": 25,
            "description": "Provision fee for 36-month tenor"
        },
        {
            "id": "monthlyPayment12",
            "name": "monthlyPayment12",
            "label": "Monthly Payment (12m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "PMT(monthlyInterestRate, 12, loanAmount)",
            "order": 26,
            "description": "Monthly payment for 12-month tenor"
        },
        {
            "id": "roundPMT",
            "name": "roundPMT",
            "label": "Round UP PMT",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "ROUNDUP(monthlyPayment12, -3)",
            "order": 27,
            "description": "Monthly payment rounded up to nearest 1000"
        },
        {
            "id": "monthlyPayment24",
            "name": "monthlyPayment24",
            "label": "Monthly Payment (24m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "PMT(monthlyInterestRate, 24, loanAmount)",
            "order": 28,
            "description": "Monthly payment for 24-month tenor"
        },
        {
            "id": "monthlyPayment36",
            "name": "monthlyPayment36",
            "label": "Monthly Payment (36m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "PMT(monthlyInterestRate, 36, loanAmount)",
            "order": 29,
            "description": "Monthly payment for 36-month tenor"
        },
        {
            "id": "totalFirstPayment12",
            "name": "totalFirstPayment12",
            "label": "Total First Payment (12m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "downPaymentAmount + vehicleInsurance12 + provision12 + fiduciaFee + bpkbBlockingFee + administrationFee + policyFee",
            "order": 30,
            "description": "Total first payment for 12-month tenor"
        },
        {
            "id": "totalFirstPayment24",
            "name": "totalFirstPayment24",
            "label": "Total First Payment (24m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "downPaymentAmount + vehicleInsurance24 + provision24 + fiduciaFee + bpkbBlockingFee + administrationFee + policyFee",
            "order": 31,
            "description": "Total first payment for 24-month tenor"
        },
        {
            "id": "totalFirstPayment36",
            "name": "totalFirstPayment36",
            "label": "Total First Payment (36m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "downPaymentAmount + vehicleInsurance36 + provision36 + fiduciaFee + bpkbBlockingFee + administrationFee + policyFee",
            "order": 32,
            "description": "Total first payment for 36-month tenor"
        },
        {
            "id": "subDisbursement12",
            "name": "subDisbursement12",
            "label": "Sub-disbursement to Dealer (12m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "vehiclePrice - totalFirstPayment12",
            "order": 33,
            "description": "Amount disbursed to dealer for 12-month tenor"
        },
        {
            "id": "subDisbursement24",
            "name": "subDisbursement24",
            "label": "Sub-disbursement to Dealer (24m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "vehiclePrice - totalFirstPayment24",
            "order": 34,
            "description": "Amount disbursed to dealer for 24-month tenor"
        },
        {
            "id": "subDisbursement36",
            "name": "subDisbursement36",
            "label": "Sub-disbursement to Dealer (36m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "vehiclePrice - totalFirstPayment36",
            "order": 35,
            "description": "Amount disbursed to dealer for 36-month tenor"
        },
        {
            "id": "ltv",
            "name": "ltv",
            "label": "Loan-to-Value (LTV)",
            "type": "formula",
            "format": "percentage",
            "value": 0,
            "formula": "(loanAmount / vehiclePrice) * 100",
            "order": 36,
            "description": "Loan-to-Value ratio"
        }
    ]'::jsonb,
    true,
    'YOUR_USER_ID_HERE', -- Replace with your actual user ID
    NOW(),
    NOW()
);

-- Sample Motorcycle Loan Template
INSERT INTO products (
    id,
    name,
    description,
    parameters,
    is_active,
    created_by,
    created_at,
    updated_at
) VALUES (
    gen_random_uuid(),
    'Motorcycle Loan Template',
    'Motorcycle loan calculation with simplified insurance and fee structure',
    '[
        {
            "id": "motorcyclePrice",
            "name": "motorcyclePrice",
            "label": "Motorcycle Price (OTR)",
            "type": "input",
            "format": "currency",
            "value": 25000000,
            "order": 1,
            "required": true,
            "description": "On The Road price of the motorcycle"
        },
        {
            "id": "downPaymentPercent",
            "name": "downPaymentPercent",
            "label": "Down Payment (%)",
            "type": "input",
            "format": "percentage",
            "value": 0.15,
            "order": 2,
            "required": true,
            "description": "Down payment percentage (15% = 0.15)"
        },
        {
            "id": "creditScore",
            "name": "creditScore",
            "label": "Credit Score",
            "type": "input",
            "format": "integer",
            "value": 700,
            "order": 3,
            "required": true,
            "description": "Borrower credit score (300-850)"
        },
        {
            "id": "income",
            "name": "income",
            "label": "Monthly Income",
            "type": "input",
            "format": "currency",
            "value": 8000000,
            "order": 4,
            "required": true,
            "description": "Monthly income of the borrower"
        },
        {
            "id": "baseInterestRate",
            "name": "baseInterestRate",
            "label": "Base Interest Rate",
            "type": "variable",
            "format": "percentage",
            "value": 0.12,
            "order": 5,
            "description": "Base annual interest rate for motorcycles"
        },
        {
            "id": "administrationFee",
            "name": "administrationFee",
            "label": "Administration Fee",
            "type": "variable",
            "format": "currency",
            "value": 1500000,
            "order": 6,
            "description": "Fixed administration fee"
        },
        {
            "id": "insuranceRate",
            "name": "insuranceRate",
            "label": "Insurance Rate",
            "type": "variable",
            "format": "percentage",
            "value": 0.02,
            "order": 7,
            "description": "Motorcycle insurance rate"
        },
        {
            "id": "downPaymentAmount",
            "name": "downPaymentAmount",
            "label": "Down Payment Amount",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "motorcyclePrice * downPaymentPercent",
            "order": 8,
            "description": "Down payment amount in currency"
        },
        {
            "id": "loanAmount",
            "name": "loanAmount",
            "label": "Loan Amount",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "motorcyclePrice - downPaymentAmount",
            "order": 9,
            "description": "Total loan amount"
        },
        {
            "id": "tenor12",
            "name": "tenor12",
            "label": "12 Months Tenor",
            "type": "formula",
            "format": "integer",
            "value": 12,
            "formula": "12",
            "order": 10,
            "description": "12-month loan term"
        },
        {
            "id": "tenor24",
            "name": "tenor24",
            "label": "24 Months Tenor",
            "type": "formula",
            "format": "integer",
            "value": 24,
            "formula": "24",
            "order": 11,
            "description": "24-month loan term"
        },
        {
            "id": "monthlyInterestRate",
            "name": "monthlyInterestRate",
            "label": "Monthly Interest Rate",
            "type": "formula",
            "format": "percentage",
            "value": 0,
            "formula": "baseInterestRate / 12",
            "order": 12,
            "description": "Monthly interest rate"
        },
        {
            "id": "monthlyPayment12",
            "name": "monthlyPayment12",
            "label": "Monthly Payment (12m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "PMT(monthlyInterestRate, 12, loanAmount)",
            "order": 13,
            "description": "Monthly payment for 12-month tenor"
        },
        {
            "id": "monthlyPayment24",
            "name": "monthlyPayment24",
            "label": "Monthly Payment (24m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "PMT(monthlyInterestRate, 24, loanAmount)",
            "order": 14,
            "description": "Monthly payment for 24-month tenor"
        },
        {
            "id": "insuranceAmount",
            "name": "insuranceAmount",
            "label": "Insurance Amount",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "motorcyclePrice * insuranceRate",
            "order": 15,
            "description": "Insurance amount"
        },
        {
            "id": "totalFirstPayment",
            "name": "totalFirstPayment",
            "label": "Total First Payment",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "downPaymentAmount + insuranceAmount + administrationFee",
            "order": 16,
            "description": "Total first payment"
        },
        {
            "id": "ltv",
            "name": "ltv",
            "label": "Loan-to-Value (LTV)",
            "type": "formula",
            "format": "percentage",
            "value": 0,
            "formula": "(loanAmount / motorcyclePrice) * 100",
            "order": 17,
            "description": "Loan-to-Value ratio"
        }
    ]'::jsonb,
    true,
    'YOUR_USER_ID_HERE', -- Replace with your actual user ID
    NOW(),
    NOW()
);

-- Sample Personal Loan Template
INSERT INTO products (
    id,
    name,
    description,
    parameters,
    is_active,
    created_by,
    created_at,
    updated_at
) VALUES (
    gen_random_uuid(),
    'Personal Loan Template',
    'Personal loan calculation with flexible terms and simplified structure',
    '[
        {
            "id": "loanAmount",
            "name": "loanAmount",
            "label": "Loan Amount",
            "type": "input",
            "format": "currency",
            "value": 50000000,
            "order": 1,
            "required": true,
            "description": "Requested loan amount"
        },
        {
            "id": "creditScore",
            "name": "creditScore",
            "label": "Credit Score",
            "type": "input",
            "format": "integer",
            "value": 750,
            "order": 2,
            "required": true,
            "description": "Borrower credit score (300-850)"
        },
        {
            "id": "income",
            "name": "income",
            "label": "Monthly Income",
            "type": "input",
            "format": "currency",
            "value": 12000000,
            "order": 3,
            "required": true,
            "description": "Monthly income of the borrower"
        },
        {
            "id": "baseInterestRate",
            "name": "baseInterestRate",
            "label": "Base Interest Rate",
            "type": "variable",
            "format": "percentage",
            "value": 0.15,
            "order": 4,
            "description": "Base annual interest rate for personal loans"
        },
        {
            "id": "administrationFee",
            "name": "administrationFee",
            "label": "Administration Fee",
            "type": "variable",
            "format": "currency",
            "value": 2500000,
            "order": 5,
            "description": "Fixed administration fee"
        },
        {
            "id": "tenor12",
            "name": "tenor12",
            "label": "12 Months Tenor",
            "type": "formula",
            "format": "integer",
            "value": 12,
            "formula": "12",
            "order": 6,
            "description": "12-month loan term"
        },
        {
            "id": "tenor24",
            "name": "tenor24",
            "label": "24 Months Tenor",
            "type": "formula",
            "format": "integer",
            "value": 24,
            "formula": "24",
            "order": 7,
            "description": "24-month loan term"
        },
        {
            "id": "tenor36",
            "name": "tenor36",
            "label": "36 Months Tenor",
            "type": "formula",
            "format": "integer",
            "value": 36,
            "formula": "36",
            "order": 8,
            "description": "36-month loan term"
        },
        {
            "id": "monthlyInterestRate",
            "name": "monthlyInterestRate",
            "label": "Monthly Interest Rate",
            "type": "formula",
            "format": "percentage",
            "value": 0,
            "formula": "baseInterestRate / 12",
            "order": 9,
            "description": "Monthly interest rate"
        },
        {
            "id": "monthlyPayment12",
            "name": "monthlyPayment12",
            "label": "Monthly Payment (12m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "PMT(monthlyInterestRate, 12, loanAmount)",
            "order": 10,
            "description": "Monthly payment for 12-month tenor"
        },
        {
            "id": "monthlyPayment24",
            "name": "monthlyPayment24",
            "label": "Monthly Payment (24m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "PMT(monthlyInterestRate, 24, loanAmount)",
            "order": 11,
            "description": "Monthly payment for 24-month tenor"
        },
        {
            "id": "monthlyPayment36",
            "name": "monthlyPayment36",
            "label": "Monthly Payment (36m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "PMT(monthlyInterestRate, 36, loanAmount)",
            "order": 12,
            "description": "Monthly payment for 36-month tenor"
        },
        {
            "id": "totalInterest12",
            "name": "totalInterest12",
            "label": "Total Interest (12m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "(monthlyPayment12 * 12) - loanAmount",
            "order": 13,
            "description": "Total interest paid for 12-month tenor"
        },
        {
            "id": "totalInterest24",
            "name": "totalInterest24",
            "label": "Total Interest (24m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "(monthlyPayment24 * 24) - loanAmount",
            "order": 14,
            "description": "Total interest paid for 24-month tenor"
        },
        {
            "id": "totalInterest36",
            "name": "totalInterest36",
            "label": "Total Interest (36m)",
            "type": "formula",
            "format": "currency",
            "value": 0,
            "formula": "(monthlyPayment36 * 36) - loanAmount",
            "order": 15,
            "description": "Total interest paid for 36-month tenor"
        },
        {
            "id": "debtToIncomeRatio",
            "name": "debtToIncomeRatio",
            "label": "Debt-to-Income Ratio",
            "type": "formula",
            "format": "percentage",
            "value": 0,
            "formula": "(monthlyPayment24 / income) * 100",
            "order": 16,
            "description": "Debt-to-income ratio using 24-month payment"
        }
    ]'::jsonb,
    true,
    'YOUR_USER_ID_HERE', -- Replace with your actual user ID
    NOW(),
    NOW()
);

-- Verify the inserts
SELECT 
    id,
    name,
    description,
    is_active,
    created_at,
    updated_at
FROM products 
WHERE created_by = 'YOUR_USER_ID_HERE'
ORDER BY created_at DESC;
