# Loan Parameters API

This API provides CRUD operations for managing loan parameters in the credit simulation system.

## Base URL

```
/api/loan-parameters
```

## Authentication

Currently, no authentication is required, but this should be implemented for production use.

## Endpoints

### GET - Fetch Loan Parameters

Get all loan parameters or filter by specific criteria.

```
GET /api/loan-parameters
```

#### Query Parameters

- `id` (optional): Get a specific loan parameter by ID
- `product_type` (optional): Filter by product type

#### Response

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "product_type": "new-vehicle",
      "flat_rate": 0.05,
      "eff_rate": 0.08,
      "admin_fee": 500000,
      "fiducia_fee": 750000,
      "insurance_fee": 1000000,
      "provision_rate": 0.02,
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### POST - Create New Loan Parameter

Create a new loan parameter.

```
POST /api/loan-parameters
```

#### Request Body

```json
{
  "product_type": "used-vehicle",
  "flat_rate": 0.06,
  "eff_rate": 0.09,
  "admin_fee": 600000,
  "fiducia_fee": 800000,
  "insurance_fee": 1200000,
  "provision_rate": 0.025
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "id": 2,
    "product_type": "used-vehicle",
    "flat_rate": 0.06,
    "eff_rate": 0.09,
    "admin_fee": 600000,
    "fiducia_fee": 800000,
    "insurance_fee": 1200000,
    "provision_rate": 0.025,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

### PUT - Update Loan Parameter

Update an existing loan parameter.

```
PUT /api/loan-parameters?id=1
```

#### Request Body

```json
{
  "flat_rate": 0.055,
  "eff_rate": 0.085
}
```

#### Response

```json
{
  "success": true,
  "data": {
    "id": 1,
    "product_type": "new-vehicle",
    "flat_rate": 0.055,
    "eff_rate": 0.085,
    "admin_fee": 500000,
    "fiducia_fee": 750000,
    "insurance_fee": 1000000,
    "provision_rate": 0.02,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

### DELETE - Delete Loan Parameter

Delete a loan parameter by ID.

```
DELETE /api/loan-parameters?id=1
```

#### Response

```json
{
  "success": true,
  "message": "Loan parameter deleted successfully",
  "data": {
    "id": 1,
    "product_type": "new-vehicle",
    "flat_rate": 0.055,
    "eff_rate": 0.085,
    "admin_fee": 500000,
    "fiducia_fee": 750000,
    "insurance_fee": 1000000,
    "provision_rate": 0.02,
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

## Error Responses

All endpoints return error responses in the following format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created (for POST)
- `400` - Bad Request (validation errors)
- `404` - Not Found (for PUT/DELETE with invalid ID)
- `500` - Internal Server Error

## Field Validation

### Required Fields (POST)
- `product_type` (string): Identifier for the product type
- `flat_rate` (number): Flat interest rate (decimal format)
- `eff_rate` (number): Effective interest rate (decimal format)
- `admin_fee` (number): Administrative fee in IDR
- `fiducia_fee` (number): Fiducia fee in IDR
- `insurance_fee` (number): Insurance fee in IDR
- `provision_rate` (number): Provision rate (decimal format)

### Numeric Field Constraints
- All rate fields must be positive numbers
- All fee fields must be positive numbers
- Rate fields are expected in decimal format (e.g., 0.05 for 5%)

## Examples

### Create a motorcycle loan parameter

```bash
curl -X POST http://localhost:3000/api/loan-parameters \
  -H "Content-Type: application/json" \
  -d '{
    "product_type": "motorcycle",
    "flat_rate": 0.04,
    "eff_rate": 0.07,
    "admin_fee": 300000,
    "fiducia_fee": 500000,
    "insurance_fee": 800000,
    "provision_rate": 0.015
  }'
```

### Update admin fee for a parameter

```bash
curl -X PUT "http://localhost:3000/api/loan-parameters?id=1" \
  -H "Content-Type: application/json" \
  -d '{
    "admin_fee": 550000
  }'
```

### Get all parameters for a specific product type

```bash
curl "http://localhost:3000/api/loan-parameters?product_type=new-vehicle"
```

### Delete a parameter

```bash
curl -X DELETE "http://localhost:3000/api/loan-parameters?id=1"
```

## Database Schema

The `loan_parameters` table has the following structure:

```sql
CREATE TABLE loan_parameters (
    id SERIAL PRIMARY KEY,
    product_type VARCHAR(255) NOT NULL,
    flat_rate DECIMAL(10, 4) NOT NULL,
    eff_rate DECIMAL(10, 4) NOT NULL,
    admin_fee DECIMAL(15, 2) NOT NULL,
    fiducia_fee DECIMAL(15, 2) NOT NULL,
    insurance_fee DECIMAL(15, 2) NOT NULL,
    provision_rate DECIMAL(10, 4) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## Usage with Dashboard

This API is integrated with the dashboard interface at `/dashboard/config` where administrators can:

- View all loan parameters in a table
- Create new loan parameters via a form dialog
- Edit existing parameters
- Delete parameters with confirmation
- Refresh the data view

## Security Considerations

For production deployment, consider implementing:

1. **Authentication**: Require admin authentication for all operations
2. **Authorization**: Role-based access control
3. **Rate Limiting**: Prevent abuse of the API
4. **Input Sanitization**: Additional validation and sanitization
5. **Audit Logging**: Track all changes to loan parameters
6. **CORS**: Proper CORS configuration for security

## Related APIs

- [Decision Engine API](../simulation/decision-engine/README.md) - Uses loan parameters for calculations
