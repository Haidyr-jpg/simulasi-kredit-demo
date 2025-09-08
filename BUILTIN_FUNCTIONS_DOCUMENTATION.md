# Built-in Functions Documentation

This document provides comprehensive documentation for all built-in functions available in the formula evaluation engine. **All functions use CAPITAL LETTERS to distinguish them from variable references.**

## 🎯 **Function Naming Convention**

**IMPORTANT**: All built-in functions use **CAPITAL LETTERS** to clearly distinguish them from variable references in formulas.

- ✅ **Correct**: `PMT(rate, nper, pv)`, `ROUNDUP(value, -3)`, `ABS(number)`
- ❌ **Incorrect**: `pmt(rate, nper, pv)`, `roundup(value, -3)`, `abs(number)`

## 📊 **Financial Functions**

### **PMT** - Payment Function
**Excel Compatible**: ✅ 100% compatible with Microsoft Excel PMT function

**Syntax**: `PMT(rate, nper, pv, [fv], [type])`

**Parameters**:
- `rate` - Interest rate per period
- `nper` - Total number of payment periods
- `pv` - Present value (loan amount)
- `fv` - Future value (optional, default: 0)
- `type` - Payment timing (optional, default: 0 = end of period, 1 = beginning of period)

**Example**:
```javascript
PMT(0.05/12, 60, 100000)  // Monthly payment for 5-year loan at 5% annual rate
```

**Excel Compatibility**:
- ✅ Identical syntax and behavior to Excel PMT
- ✅ Handles edge cases (zero rate, negative values)
- ✅ Supports all optional parameters
- ✅ Returns negative values for payments (outflows)

### **FV** - Future Value
**Syntax**: `FV(rate, nper, pmt, [pv], [type])`

### **PV** - Present Value
**Syntax**: `PV(rate, nper, pmt, [fv], [type])`

### **NPER** - Number of Periods
**Syntax**: `NPER(rate, pmt, pv, [fv], [type])`

### **RATE** - Interest Rate
**Syntax**: `RATE(nper, pmt, pv, [fv], [type], [guess])`

### **COMPOUND** - Compound Interest
**Syntax**: `COMPOUND(principal, rate, time, [compoundsPerYear])`

### **SIMPLEINTEREST** - Simple Interest
**Syntax**: `SIMPLEINTEREST(principal, rate, time)`

### **EFFECTIVERATE** - Effective Annual Rate
**Syntax**: `EFFECTIVERATE(nominalRate, compoundsPerYear)`

### **NOMINALRATE** - Nominal Annual Rate
**Syntax**: `NOMINALRATE(effectiveRate, compoundsPerYear)`

## 🔢 **Mathematical Functions**

### **ABS** - Absolute Value
**Syntax**: `ABS(number)`

### **MAX** - Maximum Value
**Syntax**: `MAX(number1, number2, ...)`

### **MIN** - Minimum Value
**Syntax**: `MIN(number1, number2, ...)`

### **ROUND** - Round to Decimal Places
**Syntax**: `ROUND(number, [decimals])`

### **ROUNDUP** - Round Up (Excel Compatible)
**Excel Compatible**: ✅ 100% compatible with Microsoft Excel ROUNDUP function

**Syntax**: `ROUNDUP(number, numDigits)`

**Parameters**:
- `number` - Number to round
- `numDigits` - Number of digits to round to (negative = left of decimal)

**Examples**:
```javascript
ROUNDUP(3.14159, 2)    // Returns 3.15
ROUNDUP(1234.56, -2)   // Returns 1300
ROUNDUP(1234.56, -3)   // Returns 2000
ROUNDUP(-3.14159, 2)   // Returns -3.15
```

**Excel Compatibility**:
- ✅ Identical behavior to Excel ROUNDUP
- ✅ Rounds away from zero (up for positive, down for negative)
- ✅ Supports negative numDigits for rounding to powers of 10
- ✅ Handles edge cases correctly

### **ROUNDDOWN** - Round Down (Excel Compatible)
**Excel Compatible**: ✅ 100% compatible with Microsoft Excel ROUNDDOWN function

**Syntax**: `ROUNDDOWN(number, numDigits)`

**Parameters**:
- `number` - Number to round
- `numDigits` - Number of digits to round to (negative = left of decimal)

**Examples**:
```javascript
ROUNDDOWN(3.14159, 2)    // Returns 3.14
ROUNDDOWN(1234.56, -2)   // Returns 1200
ROUNDDOWN(1234.56, -3)   // Returns 1000
ROUNDDOWN(-3.14159, 2)   // Returns -3.14
```

**Excel Compatibility**:
- ✅ Identical behavior to Excel ROUNDDOWN
- ✅ Rounds toward zero (down for positive, up for negative)
- ✅ Supports negative numDigits for rounding to powers of 10
- ✅ Handles edge cases correctly

### **FLOOR** - Floor Function
**Syntax**: `FLOOR(number)`

### **CEIL** - Ceiling Function
**Syntax**: `CEIL(number)`

### **SQRT** - Square Root
**Syntax**: `SQRT(number)`

### **POW** - Power Function
**Syntax**: `POW(base, exponent)`

### **EXP** - Exponential Function
**Syntax**: `EXP(number)`

### **LOG** - Natural Logarithm
**Syntax**: `LOG(number)`

### **LOG10** - Base-10 Logarithm
**Syntax**: `LOG10(number)`

### **Trigonometric Functions**
- `SIN(number)` - Sine
- `COS(number)` - Cosine
- `TAN(number)` - Tangent
- `ASIN(number)` - Arcsine
- `ACOS(number)` - Arccosine
- `ATAN(number)` - Arctangent
- `ATAN2(y, x)` - Arctangent of y/x

## 📐 **Constants**

- `PI` - π (3.14159...)
- `E` - Euler's number (2.71828...)
- `LN10` - Natural log of 10
- `LN2` - Natural log of 2
- `LOG10E` - Log base 10 of e
- `LOG2E` - Log base 2 of e
- `SQRT1_2` - Square root of 1/2
- `SQRT2` - Square root of 2

## 🛠️ **Utility Functions**

- `SIGN(number)` - Sign function (-1, 0, 1)
- `RANDOM()` - Random number between 0 and 1
- `ISFINITE(number)` - Check if number is finite
- `ISNAN(number)` - Check if number is NaN

## 🔀 **Conditional Functions**

- `IF(condition, trueValue, falseValue)` - Conditional statement
- `CHOOSE(index, value1, value2, ...)` - Choose value by index

## 📈 **Statistical Functions**

- `AVERAGE(number1, number2, ...)` - Arithmetic mean
- `SUM(number1, number2, ...)` - Sum of values
- `COUNT(value1, value2, ...)` - Count of non-null values

## 🎯 **Excel Compatibility Section**

### **PMT Function**
The PMT function is **100% compatible** with Microsoft Excel's PMT function:

**Key Features**:
- ✅ Identical parameter order and behavior
- ✅ Handles edge cases (zero rate, negative values)
- ✅ Returns negative values for payments (outflows)
- ✅ Supports all optional parameters (fv, type)
- ✅ Uses the same mathematical formula as Excel

**Test Cases**:
```javascript
// Excel: =PMT(0.05/12, 60, 100000) → -1,887.12
PMT(0.05/12, 60, 100000)  // Returns -1887.12

// Excel: =PMT(0.06/12, 360, 200000) → -1,199.10
PMT(0.06/12, 360, 200000)  // Returns -1199.10
```

### **ROUNDUP Function**
The ROUNDUP function is **100% compatible** with Microsoft Excel's ROUNDUP function:

**Key Features**:
- ✅ Identical parameter order and behavior
- ✅ Rounds away from zero (up for positive, down for negative)
- ✅ Supports negative numDigits for rounding to powers of 10
- ✅ Handles edge cases correctly

**Test Cases**:
```javascript
// Excel: =ROUNDUP(3.14159, 2) → 3.15
ROUNDUP(3.14159, 2)  // Returns 3.15

// Excel: =ROUNDUP(1234.56, -2) → 1300
ROUNDUP(1234.56, -2)  // Returns 1300

// Excel: =ROUNDUP(-3.14159, 2) → -3.15
ROUNDUP(-3.14159, 2)  // Returns -3.15
```

### **ROUNDDOWN Function**
The ROUNDDOWN function is **100% compatible** with Microsoft Excel's ROUNDDOWN function:

**Key Features**:
- ✅ Identical parameter order and behavior
- ✅ Rounds toward zero (down for positive, up for negative)
- ✅ Supports negative numDigits for rounding to powers of 10
- ✅ Handles edge cases correctly

**Test Cases**:
```javascript
// Excel: =ROUNDDOWN(3.14159, 2) → 3.14
ROUNDDOWN(3.14159, 2)  // Returns 3.14

// Excel: =ROUNDDOWN(1234.56, -2) → 1200
ROUNDDOWN(1234.56, -2)  // Returns 1200

// Excel: =ROUNDDOWN(-3.14159, 2) → -3.14
ROUNDDOWN(-3.14159, 2)  // Returns -3.14
```

## 🔧 **Troubleshooting**

### **Function Name Recognition**
**IMPORTANT**: All functions must be written in **CAPITAL LETTERS**:

- ✅ `PMT(rate, nper, pv)` - Works correctly
- ✅ `ROUNDUP(value, -3)` - Works correctly
- ✅ `ABS(number)` - Works correctly
- ❌ `pmt(rate, nper, pv)` - Will not be recognized
- ❌ `roundup(value, -3)` - Will not be recognized
- ❌ `abs(number)` - Will not be recognized

### **Common Issues**

1. **"Formula references missing variables"**
   - **Cause**: Function name in lowercase
   - **Solution**: Use CAPITAL LETTERS for all functions

2. **"Invalid function"**
   - **Cause**: Function not in functionLibrary
   - **Solution**: Check spelling and use documented functions

3. **"Division by zero"**
   - **Cause**: Rate parameter is 0 in PMT function
   - **Solution**: Function handles this automatically

### **Debugging Tips**

1. **Check Function Names**: Ensure all functions use CAPITAL LETTERS
2. **Verify Parameters**: Check parameter count and types
3. **Test Simple Cases**: Start with basic examples
4. **Check Variable Names**: Ensure variable names don't conflict with function names

## 📝 **Usage Examples**

### **Loan Calculations**
```javascript
// Monthly payment calculation
PMT(0.05/12, 60, 100000)

// Round up monthly payment to nearest 1000
ROUNDUP(PMT(0.05/12, 60, 100000), -3)

// Calculate total interest paid
SUM(PMT(0.05/12, 60, 100000) * 60) + 100000
```

### **Financial Analysis**
```javascript
// Compound interest
COMPOUND(10000, 0.05, 5)

// Effective annual rate
EFFECTIVERATE(0.05, 12)

// Present value of annuity
PV(0.05/12, 60, 1000)
```

### **Mathematical Operations**
```javascript
// Round up to nearest 100
ROUNDUP(1234.56, -2)

// Absolute value
ABS(-123.45)

// Maximum of values
MAX(10, 20, 30, 15)
```

This comprehensive function library provides Excel-compatible financial and mathematical functions with clear naming conventions for easy use in formulas.
