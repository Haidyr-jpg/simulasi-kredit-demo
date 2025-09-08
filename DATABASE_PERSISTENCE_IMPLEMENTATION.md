# Database Persistence Implementation

## Overview

This document describes the implementation of database persistence for the loan product management system. The save button now persists product data to a PostgreSQL database using Supabase.

## Database Schema

### Products Table

```sql
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    parameters JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### Key Features

- **UUID Primary Key**: Unique identifier for each product
- **JSONB Parameters**: Stores parameter configuration as JSON for flexibility
- **User Association**: Links products to their creators via `created_by`
- **Timestamps**: Automatic tracking of creation and update times
- **Row Level Security**: Ensures users can only access their own products

## API Endpoints

### GET /api/products
- **Purpose**: Fetch all products for the current user
- **Authentication**: Required
- **Response**: Array of product objects

### POST /api/products
- **Purpose**: Create a new product
- **Authentication**: Required
- **Body**: `{ name, description, parameters, is_active }`
- **Response**: Created product object

### GET /api/products/[productId]
- **Purpose**: Fetch a specific product
- **Authentication**: Required
- **Response**: Product object or 404 if not found

### PUT /api/products/[productId]
- **Purpose**: Update an existing product
- **Authentication**: Required
- **Body**: `{ name, description, parameters, is_active }`
- **Response**: Updated product object

### DELETE /api/products/[productId]
- **Purpose**: Delete a product
- **Authentication**: Required
- **Response**: Success message

## Service Layer

### ProductService Class

Located at `src/utils/product-service.ts`, this class provides:

- **getProducts()**: Fetch all user's products
- **getProduct(id)**: Fetch specific product
- **createProduct(data)**: Create new product
- **updateProduct(id, data)**: Update existing product
- **deleteProduct(id)**: Delete product

### Features

- **Authentication**: Automatic user authentication via Supabase
- **Error Handling**: Comprehensive error handling with meaningful messages
- **Type Safety**: Full TypeScript support
- **Security**: Row-level security enforcement

## Frontend Integration

### Updated Components

1. **Product Detail Page** (`src/app/dashboard/products/[productId]/page.tsx`)
   - Updated `handleSave()` function to use database persistence
   - Updated `loadProduct()` function to fetch from database
   - Added support for new product creation (`productId === 'new'`)

2. **Save Button Behavior**
   - **New Products**: Creates product in database and updates URL
   - **Existing Products**: Updates product in database
   - **Error Handling**: Shows user-friendly error messages
   - **Loading States**: Visual feedback during save operations

### Data Flow

```
User clicks Save → handleSave() → ProductService → Supabase → Database
```

## Security Features

### Row Level Security (RLS)

```sql
-- Users can only view their own products or active products
CREATE POLICY "Users can view their own products" ON products
    FOR SELECT USING (
        auth.uid() = created_by OR is_active = true
    );

-- Users can only modify their own products
CREATE POLICY "Users can update their own products" ON products
    FOR UPDATE USING (
        auth.uid() = created_by
    );
```

### Authentication

- All API endpoints require valid user authentication
- User ID is automatically extracted from Supabase session
- Unauthorized requests return 401 status

## Migration

### Running the Migration

1. **Prerequisites**:
   - Supabase project configured
   - Environment variables set in `.env`
   - PostgreSQL client installed

2. **Execute Migration**:
   ```bash
   ./scripts/run-migration.sh
   ```

3. **Manual Migration**:
   ```bash
   psql "YOUR_SUPABASE_URL" -f sql/14_create_products_table.sql
   ```

## Environment Variables

Required in `.env` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Error Handling

### Common Error Scenarios

1. **Unauthorized (401)**: User not authenticated
2. **Not Found (404)**: Product doesn't exist or user doesn't have access
3. **Validation Error (400)**: Missing required fields
4. **Server Error (500)**: Database connection issues

### Error Messages

- User-friendly error messages displayed via snackbar
- Detailed error logging for debugging
- Graceful fallback for network issues

## Performance Considerations

### Optimizations

- **Indexes**: Created on frequently queried columns
- **JSONB**: Efficient storage and querying of parameter data
- **Pagination**: Support for large product lists (future enhancement)

### Monitoring

- Database query performance monitoring
- Error rate tracking
- User activity analytics

## Future Enhancements

### Planned Features

1. **Product Templates**: Pre-configured product templates
2. **Versioning**: Product version history
3. **Sharing**: Share products between users
4. **Bulk Operations**: Import/export multiple products
5. **Audit Trail**: Track all product modifications

### Technical Improvements

1. **Caching**: Redis caching for frequently accessed products
2. **Real-time Updates**: WebSocket integration for live updates
3. **Offline Support**: Local storage fallback
4. **API Rate Limiting**: Prevent abuse

## Testing

### Test Scenarios

1. **Create Product**: Verify new product creation
2. **Update Product**: Verify existing product updates
3. **Delete Product**: Verify product deletion
4. **Access Control**: Verify user can only access own products
5. **Error Handling**: Verify proper error responses

### Test Commands

```bash
# Run API tests
npm run test:api

# Run integration tests
npm run test:integration

# Run E2E tests
npm run test:e2e
```

## Troubleshooting

### Common Issues

1. **Migration Fails**: Check database connection and permissions
2. **Authentication Errors**: Verify Supabase configuration
3. **Save Fails**: Check network connection and API endpoints
4. **Data Not Loading**: Verify RLS policies and user permissions

### Debug Steps

1. Check browser console for errors
2. Verify Supabase dashboard for database issues
3. Test API endpoints directly
4. Check environment variables
5. Verify user authentication status

## Conclusion

The database persistence implementation provides a robust, secure, and scalable solution for storing loan product configurations. The system ensures data integrity, user privacy, and provides a smooth user experience with proper error handling and feedback.
