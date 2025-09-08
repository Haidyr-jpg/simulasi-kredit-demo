# Formula System - Implementation Summary

## Overview
A comprehensive custom formula system has been implemented that allows users to create, manage, and execute custom calculation formulas for credit simulations. The system provides a safe, expression-based formula engine with a complete CRUD interface.

## Implementation Level
**Level 2: Expression-Based Formulas with Safe Execution**
- Uses `expr-eval` library for safe mathematical expression parsing
- Provides variable substitution and validation
- Supports monthly breakdown calculations
- Includes comprehensive error handling and security measures

## Components Implemented

### 1. Database Schema (`sql/create_custom_formulas_table.sql`)
```sql
CREATE TABLE custom_formulas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  installment_type VARCHAR(20) DEFAULT 'FLAT',
  loan_parameter_id INTEGER REFERENCES loan_parameters(id),
  formulas JSONB NOT NULL,
  variables JSONB DEFAULT '{}',
  validation_rules JSONB DEFAULT '{}',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. Formula Engine (`src/utils/formula-engine.ts`)
**Core Features:**
- `FormulaEngine.validateFormula()` - Validates syntax and variables
- `FormulaEngine.execute()` - Executes formula with context
- `FormulaEngine.executeWithBreakdown()` - Provides monthly breakdown calculations
- Safe execution environment with restricted operations
- Comprehensive error handling and type safety

**Security Features:**
- Sandboxed execution environment
- Restricted function access (only mathematical operations)
- Variable validation against allowed context
- Syntax error detection and reporting

### 3. API Endpoints (`src/app/api/simulation/custom-formula/route.ts`)
**Endpoints:**
- `POST /api/simulation/custom-formula` - Create new custom formula
- `POST /api/simulation/custom-formula?action=execute` - Execute formula simulation

**Enhanced Decision Engine:**
- Modified `src/app/api/simulation/decision-engine/route.ts`
- Added support for `formula_id` parameter
- Integrated custom formula execution into existing simulation flow

### 4. User Interface Components

#### Main Management Interface (`src/components/CustomFormulaManagement.tsx`)
- Data table with formula listing
- Action buttons for Create, Edit, Delete, Test
- Search and filtering capabilities
- Integration with all dialog components

#### Create/Edit Dialog (`src/components/CustomFormulaDialog.tsx`)
**Features:**
- Accordion-based form layout with sections:
  - Basic Information (name, description, type)
  - Formula Configuration (installment calculations)
  - Custom Variables (dynamic variable management)
  - Validation Rules (min/max constraints)
  - Advanced Settings (activation status)
- Real-time formula validation
- Variable management with add/remove functionality
- Comprehensive error handling and user feedback

#### Test Dialog (`src/components/CustomFormulaTestDialog.tsx`)
**Features:**
- Input parameter form for testing formulas
- Real-time execution and results display
- Monthly breakdown visualization
- Error handling and validation feedback
- Performance metrics (execution time)

#### Delete Confirmation (`src/components/DeleteConfirmDialog.tsx`)
- Simple confirmation dialog for safe deletion
- Clear messaging and action buttons

### 5. Internationalization Support
**Localization Keys Added:**
- `customFormula.*` - Complete set of UI labels
- `customFormula.formulaValidation.*` - Error messages
- Support for both English (`en.json`) and Indonesian (`id.json`)

### 6. Dashboard Integration
**Route Created:**
- `/dashboard/custom-formulas` - Main management page
- Component: `src/app/dashboard/custom-formulas/page.tsx`

## Formula Structure

### Supported Formula Types
1. **Monthly Installment**: Main payment calculation
2. **Total Payment**: Total amount to be paid
3. **Monthly Principal**: Principal portion per month
4. **Monthly Interest**: Interest portion per month
5. **Remaining Principal**: Outstanding balance calculation

### Available Variables
- `principal` - Loan amount
- `rate` - Interest rate (annual)
- `tenor` - Loan period in months
- `vehiclePrice` - Vehicle price
- `downPayment` - Down payment amount
- Custom variables defined per formula

### Example Formulas
```javascript
// Flat Rate Monthly Installment
"(principal + (principal * rate * tenor / 12)) / tenor"

// Effective Rate Monthly Installment
"principal * (rate/12 * Math.pow(1 + rate/12, tenor)) / (Math.pow(1 + rate/12, tenor) - 1)"

// Total Payment
"monthlyInstallment * tenor"
```

## Security Features

### Input Validation
- Formula syntax validation using AST parsing
- Variable existence checking
- Dangerous operation detection
- Type safety enforcement

### Execution Safety
- Sandboxed expression evaluation
- Restricted function access
- Error boundary implementation
- SQL injection prevention via parameterized queries

### Access Control
- Role-based access (admin/agent specific)
- Row-level security policies
- Audit trail with timestamps

## Usage Instructions

### Creating a Formula
1. Navigate to `/dashboard/custom-formulas`
2. Click "Create Formula" button
3. Fill out basic information (name, description, type)
4. Define formula expressions for each calculation type
5. Add custom variables if needed
6. Set validation rules (optional)
7. Save and activate

### Testing Formulas
1. From the management table, click "Test" action
2. Enter test parameters (principal, rate, tenor, etc.)
3. Click "Execute Test"
4. Review results and monthly breakdown
5. Verify calculations meet expectations

### Integration with Simulations
- Add `formula_id` parameter to simulation requests
- System automatically uses custom formula if provided
- Falls back to default calculations if formula not found
- Monthly breakdown included in simulation results

## Technical Specifications

### Dependencies Added
- `expr-eval`: ^2.0.2 - Safe expression evaluation
- Existing Material-UI components for UI
- React Intl for internationalization

### Database Changes
- New `custom_formulas` table
- Foreign key relationship to `loan_parameters`
- JSONB fields for flexible formula storage
- RLS policies for security

### API Enhancements
- New custom formula endpoints
- Enhanced decision engine with formula support
- Comprehensive error handling
- Type-safe response formats

## Future Enhancements

### Potential Improvements
1. **Formula Versioning** - Track formula changes over time
2. **Formula Library** - Pre-built formula templates
3. **Advanced Validation** - Complex business rule validation
4. **Performance Optimization** - Caching for frequently used formulas
5. **Audit Logging** - Detailed usage tracking
6. **Import/Export** - Formula sharing between environments

### Scalability Considerations
- Formula compilation caching
- Background execution for complex calculations
- Rate limiting for formula testing
- Performance monitoring and alerting

## Conclusion
The custom formula system provides a robust, secure, and user-friendly solution for customizable loan calculations. The implementation balances flexibility with safety, ensuring users can create powerful custom formulas while maintaining system security and reliability.
