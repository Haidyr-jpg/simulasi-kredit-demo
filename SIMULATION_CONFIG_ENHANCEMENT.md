# Simulation Configuration Enhancement

This document describes the enhancement made to the simulation configuration system to support loan parameter-specific configurations.

## Overview

The simulation configuration system has been enhanced to support two types of configurations:

1. **Master Configurations** - Global configurations that apply to all loan parameters (when `loan_parameter_id` is NULL)
2. **Parameter-Specific Configurations** - Configurations that are specific to individual loan parameters

## Database Changes

### Schema Update

A new column `loan_parameter_id` has been added to the `simulation_configs` table:

```sql
-- Add loan_parameter_id column to simulation_configs table
ALTER TABLE simulation_configs 
ADD COLUMN loan_parameter_id INTEGER REFERENCES loan_parameters(id) ON DELETE CASCADE;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_simulation_configs_loan_parameter_id ON simulation_configs(loan_parameter_id);

-- Update the unique constraint to include loan_parameter_id
ALTER TABLE simulation_configs DROP CONSTRAINT IF EXISTS simulation_configs_config_key_key;
ALTER TABLE simulation_configs ADD CONSTRAINT unique_config_key_per_loan_parameter 
    UNIQUE (config_key, loan_parameter_id);
```

### View for Easier Querying

A view has been created to join simulation configs with loan parameter details:

```sql
CREATE OR REPLACE VIEW simulation_configs_with_loan_params AS
SELECT 
    sc.*,
    lp.product_type,
    lp.flat_rate,
    lp.eff_rate
FROM simulation_configs sc
LEFT JOIN loan_parameters lp ON sc.loan_parameter_id = lp.id;
```

## API Changes

### Updated Endpoints

#### GET `/api/simulation-config`

**New Query Parameters:**
- `loan_parameter_id`: Filter configurations by loan parameter ID
  - Use `loan_parameter_id=null` to get master configurations only
  - Use `loan_parameter_id=123` to get configurations for loan parameter with ID 123
  - Omit parameter to get all configurations

**Examples:**
```bash
# Get master configurations only
GET /api/simulation-config?loan_parameter_id=null

# Get configurations for loan parameter 1
GET /api/simulation-config?loan_parameter_id=1

# Get all configurations (master + parameter-specific)
GET /api/simulation-config
```

#### POST `/api/simulation-config/generate`

**New Endpoint** - Generate default simulation configurations for a loan parameter.

**Request Body:**
```json
{
  "loan_parameter_id": 1,
  "overwrite": false
}
```

**Response:**
```json
{
  "success": true,
  "data": [...], // Array of created configurations
  "message": "Generated 8 simulation configurations for loan parameter: new-vehicle",
  "loan_parameter": { ... } // Loan parameter details
}
```

**Error Handling:**
- Returns 404 if loan parameter not found
- Returns 409 if configurations already exist and `overwrite=false`

### Updated SimulationConfig Interface

The interface now includes the new `loan_parameter_id` field:

```typescript
export interface SimulationConfig {
    id?: number;
    config_key: string;
    config_value: string | number | boolean | Array<unknown> | Record<string, unknown>;
    config_type: 'number' | 'string' | 'boolean' | 'array' | 'object';
    description?: string;
    loan_parameter_id?: number | null; // NEW FIELD
    is_active?: boolean;
    created_at?: string;
    updated_at?: string;
}
```

## UI Changes

### Loan Parameters List Page (`/dashboard/loan-parameters`)

- Added **View Details** button (eye icon) to each loan parameter row
- Clicking the view button navigates to the loan parameter details page

### New Loan Parameter Details Page (`/dashboard/loan-parameters/[id]`)

**Features:**
- Displays loan parameter information in a card layout
- Shows all simulation configurations specific to that loan parameter
- Allows adding, editing, and deleting parameter-specific configurations
- **Generate Configurations** button to create default configurations
- Fully localized interface (English and Indonesian)

**Key Components:**
- Parameter information display with formatted currency and percentages
- Configuration table with type indicators and status chips
- Add/Edit/Delete functionality for configurations
- Generate default configurations feature

### Updated Master Configuration Page (`/dashboard/config`)

- Now shows only master configurations (`loan_parameter_id IS NULL`)
- Updated information message to clarify the scope
- Added note about parameter-specific configurations

## Localization

Added comprehensive localization support for the new features:

### English (`en.json`)
```json
{
  "dashboard.loan_parameters.actions.view": "View Details",
  "dashboard.loan_parameter_details.title": "Loan Parameter Details",
  "dashboard.loan_parameter_details.generate_configs": "Generate Configurations",
  // ... more keys
}
```

### Indonesian (`id.json`)
```json
{
  "dashboard.loan_parameters.actions.view": "Lihat Detail",
  "dashboard.loan_parameter_details.title": "Detail Parameter Pinjaman",
  "dashboard.loan_parameter_details.generate_configs": "Buat Konfigurasi",
  // ... more keys
}
```

## Usage Examples

### 1. Generate Default Configurations for a Loan Parameter

```javascript
// Generate configurations for loan parameter ID 1
const response = await fetch('/api/simulation-config/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    loan_parameter_id: 1,
    overwrite: false
  })
});
```

### 2. Get Configurations for a Specific Loan Parameter

```javascript
// Get configurations for loan parameter ID 1
const response = await fetch('/api/simulation-config?loan_parameter_id=1');
const result = await response.json();
```

### 3. Create Parameter-Specific Configuration

```javascript
const config = {
  config_key: 'custom_rate_adjustment',
  config_value: 0.05,
  config_type: 'number',
  description: 'Custom rate adjustment for new vehicles',
  loan_parameter_id: 1,
  is_active: true
};

const response = await fetch('/api/simulation-config', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(config)
});
```

## Configuration Hierarchy

The system now supports a configuration hierarchy:

1. **Parameter-Specific Configuration** - Highest priority
   - When a configuration exists for a specific loan parameter, it takes precedence
   
2. **Master Configuration** - Fallback
   - When no parameter-specific configuration exists, the master configuration is used

## Migration Steps

To implement these changes in your environment:

1. **Run the database migration:**
   ```sql
   -- Execute the content of sql/alter_simulation_configs_add_loan_parameter_id.sql
   ```

2. **Update your application code:**
   - Deploy the updated API endpoints
   - Deploy the new UI components
   - Update localization files

3. **Optional: Generate configurations for existing loan parameters**
   ```bash
   # Use the generate API endpoint for each existing loan parameter
   ```

## Benefits

1. **Flexibility** - Different loan products can have different configuration values
2. **Maintainability** - Master configurations provide sensible defaults
3. **Scalability** - Easy to add new configurations for new loan products
4. **User Experience** - Intuitive interface for managing parameter-specific settings
5. **Hierarchical Configuration** - Fallback mechanism ensures system always has valid configurations

## Security Considerations

- All configuration operations require appropriate authentication
- Parameter-specific configurations are isolated by loan parameter ID
- Database constraints ensure referential integrity
- Soft cascade deletion when loan parameters are removed

## Future Enhancements

Possible future improvements:

1. **Configuration Templates** - Pre-defined configuration sets for different loan types
2. **Bulk Configuration Management** - Apply configurations to multiple loan parameters
3. **Configuration History** - Track changes to configurations over time
4. **Configuration Validation** - Business rule validation for configuration values
5. **Configuration Import/Export** - Backup and restore configuration sets
