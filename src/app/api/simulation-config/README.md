# Simulation Configuration API

This API provides CRUD operations for managing dynamic simulation configurations in the credit simulation system.

## Base URL

```
/api/simulation-config
```

## Overview

The simulation configuration API allows administrators to dynamically manage simulation parameters without code changes. This includes tenors, balloon percentages, insurance multipliers, seasonal adjustments, and default settings.

## Database Table

The API manages the `simulation_configs` table with the following structure:

```sql
CREATE TABLE simulation_configs (
    id SERIAL PRIMARY KEY,
    config_key VARCHAR(255) UNIQUE NOT NULL,
    config_value JSONB NOT NULL,
    config_type VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Configuration Keys

| Key | Type | Description | Default Value |
|-----|------|-------------|---------------|
| `tenors` | array | Available loan tenors in months | `[12, 24, 36, 48]` |
| `balloonPercentage` | number | Balloon payment percentage | `0.3` (30%) |
| `insuranceTypeFeeMultiplier` | object | Insurance type fee multipliers | `{"All Risk": 1, "Kombinasi": 1, "TLO": 0.5}` |
| `seasonalLowMonths` | number | Number of low payment months | `3` |
| `seasonalHighMonths` | number | Number of high payment months | `9` |
| `seasonalLowAdjustment` | number | Low payment adjustment factor | `0.75` (25% lower) |
| `seasonalHighAdjustment` | number | High payment adjustment factor | `1.25` (25% higher) |

## Endpoints

### GET - Fetch Configurations

Get all simulation configurations or a specific one.

```
GET /api/simulation-config
GET /api/simulation-config?id=1
GET /api/simulation-config?config_key=tenors
```

#### Response

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "config_key": "tenors",
      "config_value": [12, 24, 36, 48],
      "config_type": "array",
      "description": "Available loan tenors in months",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### POST - Create Configuration

Create a new configuration or initialize defaults.

```
POST /api/simulation-config
```

#### Initialize Defaults

```json
{
  "initialize": true
}
```

#### Create Custom Configuration

```json
{
  "config_key": "customTenor",
  "config_value": 60,
  "config_type": "number",
  "description": "Custom 60-month tenor option"
}
```

### PUT - Update Configuration

Update an existing configuration.

```
PUT /api/simulation-config?config_key=balloonPercentage
PUT /api/simulation-config?id=2
```

#### Request Body

```json
{
  "config_value": 0.35,
  "description": "Updated balloon percentage to 35%"
}
```

### DELETE - Delete Configuration

Delete a configuration.

```
DELETE /api/simulation-config?config_key=customTenor
DELETE /api/simulation-config?id=5
```

## Configuration Types

- `number`: Numeric values (integers or decimals)
- `string`: Text values
- `boolean`: True/false values
- `array`: JSON arrays (e.g., `[12, 24, 36]`)
- `object`: JSON objects (e.g., `{"key": "value"}`)

## Usage Examples

### Initialize Default Configurations

```bash
curl -X POST http://localhost:3000/api/simulation-config \
  -H "Content-Type: application/json" \
  -d '{"initialize": true}'
```

### Update Balloon Percentage

```bash
curl -X PUT "http://localhost:3000/api/simulation-config?config_key=balloonPercentage" \
  -H "Content-Type: application/json" \
  -d '{
    "config_value": 0.35,
    "description": "Increased balloon percentage to 35%"
  }'
```

### Update Available Tenors

```bash
curl -X PUT "http://localhost:3000/api/simulation-config?config_key=tenors" \
  -H "Content-Type: application/json" \
  -d '{
    "config_value": [12, 24, 36, 48, 60],
    "description": "Added 60-month tenor option"
  }'
```

### Update Insurance Multipliers

```bash
curl -X PUT "http://localhost:3000/api/simulation-config?config_key=insuranceTypeFeeMultiplier" \
  -H "Content-Type: application/json" \
  -d '{
    "config_value": {
      "All Risk": 1.1,
      "Kombinasi": 1.0,
      "TLO": 0.6
    },
    "description": "Updated insurance multipliers"
  }'
```

### Get All Configurations

```bash
curl http://localhost:3000/api/simulation-config
```

## Integration with Decision Engine

The simulation configuration API is integrated with the decision engine through the `loadSimulationConfig()` utility function. The decision engine:

1. **Loads configurations dynamically** from the database
2. **Caches configurations** for 5 minutes to improve performance
3. **Falls back to static configuration** if database is unavailable
4. **Updates calculations** based on current configuration values

### Cache Behavior

- **TTL**: 5 minutes
- **Auto-refresh**: Configurations are reloaded when cache expires
- **Fallback**: Static configuration used if database query fails

## Seeding

Use the seeder script to initialize default configurations:

```bash
npm run seed:configs
```

This will create all default configuration entries in the database.

## Error Handling

All endpoints return standardized error responses:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `500` - Internal Server Error

## Security Considerations

For production deployment:

1. **Authentication**: Require admin authentication
2. **Authorization**: Role-based access control
3. **Validation**: Strict input validation and sanitization
4. **Audit Logging**: Track all configuration changes
5. **Backup**: Regular configuration backups
6. **Rate Limiting**: Prevent API abuse

## Related APIs

- [Decision Engine API](../simulation/decision-engine/README.md) - Uses these configurations
- [Loan Parameters API](../loan-parameters/README.md) - Manages loan parameters
