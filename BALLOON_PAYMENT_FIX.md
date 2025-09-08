# Balloon Payment & Seasonal Configuration Fix

## Issues Identified

### 1. Balloon Payment Calculation
The balloon payment calculation was showing different results between the existing decision-engine route and the custom formula calculation. The key difference was that:

**Before Fix:**
- **Decision-Engine Route**: Correctly added the balloon amount to the final month's payment in the breakdown
- **Formula Engine**: Calculated correct totals but did NOT add the balloon amount to the final month in the breakdown

### 2. Seasonal Payment Configuration
The seasonal payment in custom formulas was using hardcoded month definitions instead of the configurable seasonal settings from the simulation configuration.

**Before Fix:**
- **Decision-Engine Route**: Used `config.seasonal` with configurable `lowMonths`, `highMonths`, and adjustment factors
- **Formula Engine**: Used hardcoded `[1, 2, 3]` for low months and `[4, 5, 6, 7, 8, 9]` for high months

## Root Causes

### Balloon Payment Issue
In the `FormulaEngine.executeWithBreakdown()` method, the breakdown calculation was not handling the special case where balloon payments should have a significantly higher final month payment.

### Seasonal Configuration Issue
The custom formula engine was not receiving the simulation configuration data, so it couldn't use the same seasonal month definitions and adjustment factors as the decision-engine route.

## Solutions Implemented

### 1. Fixed Balloon Payment Breakdown
Modified `/src/utils/formula-engine.ts` in the `executeWithBreakdown()` method to add the balloon amount to the final month's payment:

```typescript
// For balloon payment type, add balloon amount to the final month
if (config.installment_type === 'BALLOON' && month === baseContext.tenor) {
    const balloonPercentage = config.variables.balloon_percentage || 0.3;
    const balloonAmount = Math.round(totalLoanAmount * balloonPercentage);
    monthlyPayment += balloonAmount;
}
```

### 2. Added Simulation Configuration Support
**Enhanced Formula Engine Interface:**
- Added `SimulationConfigForFormula` interface to pass seasonal configuration
- Updated `executeWithBreakdown()` method to accept optional simulation config parameter
- Modified seasonal adjustment logic to use configuration data

**Updated API Routes:**
- **Decision-Engine Route**: Now passes the simulation config to the formula engine
- **Formula Route**: Loads and passes simulation config for seasonal adjustments

### 3. Dynamic Seasonal Configuration
The seasonal payment logic now uses configuration data:

```typescript
// Use simulation config if available, otherwise fall back to defaults
const seasonal = simulationConfig?.seasonal;
const lowMonths = seasonal?.lowMonths || [1, 2, 3]; // Jan, Feb, Mar
const highMonths = seasonal?.highMonths || [4, 5, 6, 7, 8, 9]; // Apr-Sep

let adjustment = normalAdjustment;
if (lowMonths.includes(calendarMonth)) {
    adjustment = seasonal?.lowAdjustment || lowAdjustment;
} else if (highMonths.includes(calendarMonth)) {
    adjustment = seasonal?.highAdjustment || highAdjustment;
} else {
    adjustment = seasonal?.normalAdjustment || normalAdjustment;
}
```

## Expected Behavior After Fix

### Balloon Payment Breakdown:
- **Months 1 to (n-1)**: Uniform monthly payments for financed portion + interest
- **Month n (Final)**: Regular monthly payment + balloon amount
- **Total Payment**: Correctly matches the sum of all monthly payments in breakdown

### Seasonal Payment Configuration:
- **Low Months**: Uses `config.seasonal.lowMonths` (e.g., `[1, 2, 3]` for Jan-Mar)
- **High Months**: Uses `config.seasonal.highMonths` (e.g., `[4, 5, 6, 7, 8, 9]` for Apr-Sep)
- **Adjustments**: Uses `config.seasonal.lowAdjustment`, `highAdjustment`, and `normalAdjustment`
- **Fallback**: If simulation config is not available, uses formula variables or defaults

### Example Scenarios:
1. **Balloon Payment**: 30% balloon on Rp 100M loan shows final payment of ~Rp 36M (regular + balloon)
2. **Seasonal Payment**: January payment uses low adjustment (e.g., 75% of base), July uses high adjustment (e.g., 125% of base)

## Files Modified

- `/src/utils/formula-engine.ts` - Enhanced `executeWithBreakdown()` method and added interfaces
- `/src/app/api/simulation/decision-engine/route.ts` - Pass simulation config to formula engine
- `/src/app/api/simulation/custom-formula/route.ts` - Load and pass simulation config

## Testing

The fixes ensure that:
1. Custom formula balloon calculations now match decision-engine balloon calculations
2. Breakdown arrays correctly show the balloon payment in the final month
3. Seasonal payments use the same configuration as the decision-engine route
4. Total payments remain consistent between calculation methods
5. Both balloon and seasonal adjustments work properly together

## Compatibility

These fixes maintain backward compatibility and don't affect:
- Existing flat or effective calculations
- Custom formula validation
- API response structure
- Formula variables and configuration
