# Sample Product Data Insert Instructions

## Overview
This guide will help you insert sample loan product data into your database for testing and demonstration purposes.

## Prerequisites
1. ✅ Database migration completed (products table exists)
2. ✅ User authentication working
3. ✅ Application running and accessible

## Step-by-Step Instructions

### Step 1: Get Your User ID
Run the helper script to get your user ID:

```bash
node scripts/get-user-id.mjs
```

This will output your user ID and provide instructions for the next steps.

### Step 2: Update the SQL File
Replace `YOUR_USER_ID_HERE` in the SQL file with your actual user ID:

**Option A: Manual Replacement**
1. Open `sql/15_insert_sample_products.sql`
2. Replace all instances of `YOUR_USER_ID_HERE` with your user ID
3. Save the file

**Option B: Automated Replacement (macOS/Linux)**
```bash
# Replace YOUR_USER_ID_HERE with your actual user ID
sed -i '' 's/YOUR_USER_ID_HERE/YOUR_ACTUAL_USER_ID/g' sql/15_insert_sample_products.sql
```

### Step 3: Run the SQL in Supabase
1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Copy the contents of `sql/15_insert_sample_products.sql`
4. Paste into the SQL Editor
5. Click **Run**

### Step 4: Verify the Insert
After running the SQL, you should see:
- ✅ 3 products inserted successfully
- ✅ No errors in the output
- ✅ Verification query shows the inserted products

## Sample Products Included

### 1. Vehicle Loan Template
- **Description**: Comprehensive vehicle loan calculation with insurance, fees, and multiple tenor options
- **Features**:
  - 36 parameters including input, variable, datasource, and formula types
  - Multiple tenor options (12, 24, 36 months)
  - Insurance calculations
  - Provision fees
  - PMT calculations with ROUNDUP function
  - LTV calculations

### 2. Motorcycle Loan Template
- **Description**: Motorcycle loan calculation with simplified insurance and fee structure
- **Features**:
  - 17 parameters
  - Simplified fee structure
  - Basic insurance calculations
  - 12 and 24-month tenor options

### 3. Personal Loan Template
- **Description**: Personal loan calculation with flexible terms and simplified structure
- **Features**:
  - 16 parameters
  - Multiple tenor options
  - Interest calculations
  - Debt-to-income ratio
  - Total interest calculations

## Parameter Types Included

### Input Parameters
- Vehicle/Motorcycle price
- Down payment percentage
- Credit score
- Monthly income
- Vehicle year

### Fixed Variables
- Base interest rates
- Administration fees
- Insurance rates
- Risk adjustment factors
- Various fees (fiducia, BPKB, policy)

### Data Source Parameters
- Dynamic insurance rates based on tenor
- Provision rates based on tenor
- Flat interest rates with credit score adjustments

### Calculation Formulas
- Down payment amounts
- Loan amounts
- Monthly payments using PMT function
- Insurance calculations
- Total first payments
- Sub-disbursement amounts
- LTV ratios
- Debt-to-income ratios

## Built-in Functions Used
- `PMT()` - Monthly payment calculation
- `ROUNDUP()` - Round up to nearest thousand
- Mathematical operations (+, -, *, /)
- Conditional calculations

## Testing the Data

### 1. Check Products List
Navigate to `/dashboard/products` to see the inserted products.

### 2. Test Product Details
Click on any product to view and test the calculations.

### 3. Verify Calculations
- Test different input values
- Verify formula calculations
- Check data source parameter updates
- Test the global compute functionality

## Troubleshooting

### If you get permission errors:
- Make sure you're using the correct user ID
- Verify the user exists in auth.users table
- Check that RLS policies are working correctly

### If products don't appear:
- Refresh the page
- Check browser console for errors
- Verify the user ID in the SQL matches your authenticated user

### If calculations don't work:
- Check that all required parameters are present
- Verify formula syntax
- Test built-in functions individually

## Customization

You can modify the sample data by:
1. Editing the parameter values in the SQL
2. Adding new parameters
3. Modifying formulas
4. Changing fee structures
5. Adding new product types

## Next Steps

After inserting the sample data:
1. Test all product calculations
2. Customize parameters for your needs
3. Create additional products
4. Set up user permissions and access controls
5. Configure production settings

## Files Created
- `sql/15_insert_sample_products.sql` - SQL insert statements
- `scripts/get-user-id.mjs` - Helper script to get user ID
- `SAMPLE_DATA_INSERT_INSTRUCTIONS.md` - This instruction file
