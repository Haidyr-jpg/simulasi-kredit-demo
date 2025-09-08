# Enhanced Simulation Decision Engine

## Overview

The simulation decision engine has been enhanced to support loan parameter-specific configurations. This allows different loan products to have different simulation behaviors while maintaining backward compatibility with master configurations.

## Key Changes

### 1. Configuration Loading Enhancement

The system now supports hierarchical configuration loading:

1. **Parameter-Specific Configuration** (Highest Priority)
   - Configurations tied to a specific `loan_parameter_id`
   - Used when available for the specific loan product

2. **Master Configuration** (Fallback)
   - Configurations with `loan_parameter_id = NULL`
   - Used when no parameter-specific configuration exists

3. **Static Fallback Configuration** (Last Resort)
   - Hardcoded fallback values in the code
   - Used when database is unavailable

### 2. New Configuration Functions

#### `loadSimulationConfigForLoanParameter(loanParameterId: number | null)`
- Loads configurations for a specific loan parameter
- Falls back to master configuration if parameter-specific config doesn't exist
- Falls back to static configuration if database is unavailable

#### `getCachedSimulationConfigForLoanParameter(loanParameterId: number | null)`
- Cached version of the above function
- Maintains separate caches for master and parameter-specific configurations
- 2-minute TTL to balance performance and freshness

### 3. Enhanced Decision Engine Flow

The simulation decision engine now follows this flow:

1. **Parse Input**: Extract simulation parameters from request
2. **Determine Product Type**: Map `vehicleType` to `product_type` using master configuration
3. **Fetch Loan Parameters**: Get the specific loan parameter record for the product type
4. **Load Parameter-Specific Configuration**: Load simulation config for the specific loan parameter ID
5. **Calculate Results**: Use the parameter-specific configuration for calculations
6. **Return Results**: Include all calculated values with parameter-specific behavior

## API Usage

### Decision Engine Endpoint

```typescript
POST /api/simulation/decision-engine

// Request Body
{
  "vehicleType": "new-vehicle",
  "vehicleYear": "2024",
  "vehiclePrice": 200000000,
  "downPayment": 50000000,
  "area": "urban",
  "insuranceType": "All Risk",
  "tenor": 36,
  "installmentType": "FLAT",
  "customTenor": null // Optional
}

// Response - Now uses parameter-specific configurations
[
  {
    "tenor": 12,
    "monthlyInstallment": 13500000,
    "totalPayment": 162000000,
    "totalFirstPayment": 75000000,
    "principal": 150000000,
    "breakdown": [...]
  },
  // ... other tenors
]
```

### Configuration Test Endpoint

```typescript
GET /api/simulation-config/test

// Test all configurations
GET /api/simulation-config/test

// Test specific loan parameter
GET /api/simulation-config/test?loan_parameter_id=1

// Response
{
  "success": true,
  "message": "Configuration loading test completed",
  "results": [
    {
      "loan_parameter_id": 1,
      "loan_parameter": {
        "id": 1,
        "product_type": "new-vehicle",
        "flat_rate": 0.065,
        // ... other loan parameter fields
      },
      "config": {
        "tenors": [12, 24, 36, 48],
        "balloonPercentage": 0.3,
        // ... parameter-specific or master configuration
      },
      "config_source": "parameter-specific or master fallback"
    }
  ],
  "total_loan_parameters": 5
}
```

## Configuration Hierarchy Examples

### Example 1: Parameter-Specific Configuration Exists

```sql
-- Loan parameter for new vehicles
SELECT * FROM loan_parameters WHERE product_type = 'new-vehicle';
-- Result: id = 1, product_type = 'new-vehicle', ...

-- Parameter-specific configuration exists
SELECT * FROM simulation_configs WHERE loan_parameter_id = 1;
-- Result: Custom tenors [6, 12, 18, 24] for new vehicles

-- Decision engine will use the custom tenors for new vehicle simulations
```

### Example 2: Fallback to Master Configuration

```sql
-- Loan parameter for fleet vehicles
SELECT * FROM loan_parameters WHERE product_type = 'fleet';
-- Result: id = 5, product_type = 'fleet', ...

-- No parameter-specific configuration
SELECT * FROM simulation_configs WHERE loan_parameter_id = 5;
-- Result: (empty)

-- Master configuration exists
SELECT * FROM simulation_configs WHERE loan_parameter_id IS NULL;
-- Result: Default tenors [12, 24, 36, 48] from master config

-- Decision engine will use master config for fleet vehicle simulations
```

## Performance Considerations

### Caching Strategy

- **Master Configuration**: Cached globally with 2-minute TTL
- **Parameter-Specific Configurations**: Cached per loan parameter ID with 2-minute TTL
- **Memory Efficiency**: Uses Map-based cache for parameter-specific configs

### Database Optimization

- **Single Query per Request**: One query to get loan parameter, one query to get configurations
- **Index Usage**: Leverages existing indexes on `loan_parameter_id` and `is_active`
- **Fallback Logic**: Efficient fallback without additional database calls when possible

## Error Handling

### Graceful Degradation

1. **Database Unavailable**: Falls back to static configuration
2. **Invalid Loan Parameter**: Returns appropriate error message
3. **Missing Configurations**: Falls back to master or static configuration
4. **Configuration Parsing Error**: Uses fallback values for specific keys

### Error Responses

```typescript
// Loan parameter not found
{
  "error": "Failed to fetch parameters for product type: unknown-type",
  "status": 500
}

// Database connection issues
{
  "error": "Database connection failed",
  "status": 500
}
```

## Migration and Deployment

### Database Requirements

1. **Simulation Configs Table**: Must have `loan_parameter_id` column
2. **Indexes**: Ensure indexes on `loan_parameter_id` and `is_active`
3. **Constraints**: Foreign key constraint on `loan_parameter_id`

### Backward Compatibility

- **Existing Master Configs**: Continue to work as before
- **API Responses**: Same structure and format
- **Fallback Behavior**: Graceful degradation to existing behavior

## Monitoring and Debugging

### Configuration Loading Logs

```
Console logs indicate configuration source:
- "No configurations found for loan parameter X, falling back to master configurations"
- "Failed to load simulation configs from database, using fallback"
- "Error loading simulation config for loan parameter: ..."
```

### Test Endpoint for Debugging

Use `/api/simulation-config/test` to verify:
- Configuration loading for all loan parameters
- Fallback behavior
- Cache effectiveness
- Configuration precedence

## Future Enhancements

### Potential Improvements

1. **Configuration Validation**: Validate configuration values against business rules
2. **Configuration History**: Track changes to configurations over time
3. **A/B Testing**: Support multiple configuration variants for testing
4. **Real-time Updates**: WebSocket or polling for configuration updates
5. **Configuration Templates**: Pre-defined configuration sets for different scenarios

### Scalability Considerations

1. **Cache Invalidation**: Smart cache invalidation when configurations change
2. **Database Optimization**: Query optimization for large numbers of loan parameters
3. **Configuration Preloading**: Preload frequently used configurations
4. **Configuration Compression**: Compress large configuration objects in cache

## Usage Examples

### Setting Up Parameter-Specific Configuration

```sql
-- Create parameter-specific configuration for new vehicles
INSERT INTO simulation_configs (config_key, config_value, config_type, description, loan_parameter_id, is_active)
VALUES 
  ('tenors', '[6, 12, 18, 24, 30, 36]', 'array', 'Extended tenor options for new vehicles', 1, true),
  ('balloonPercentage', '0.25', 'number', 'Reduced balloon percentage for new vehicles', 1, true);

-- The decision engine will now use these custom values for new vehicle simulations
```

### Testing Configuration Loading

```bash
# Test all configurations
curl "http://localhost:3000/api/simulation-config/test"

# Test specific loan parameter
curl "http://localhost:3000/api/simulation-config/test?loan_parameter_id=1"

# Run simulation with new enhanced engine
curl -X POST "http://localhost:3000/api/simulation/decision-engine" \
  -H "Content-Type: application/json" \
  -d '{
    "vehicleType": "new-vehicle",
    "vehiclePrice": 200000000,
    "downPayment": 50000000,
    "area": "urban",
    "insuranceType": "All Risk",
    "tenor": 36,
    "installmentType": "FLAT"
  }'
```

This enhanced system provides flexible, parameter-specific configuration management while maintaining excellent performance and backward compatibility.
