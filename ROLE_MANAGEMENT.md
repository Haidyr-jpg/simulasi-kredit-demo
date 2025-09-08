# Role Management System

This document explains how to set up and use the role management system for the Credit Simulation application.

## Overview

The application has two user roles:
- **Super Admin**: Full access to all features including user management
- **Agent**: Standard user access without administrative privileges

## Database Setup

### 1. Create the Required Tables

Run the following SQL files in your Supabase database:

```bash
# Create user roles table
psql -h your-db-host -U postgres -d your-database -f sql/create_user_roles_table.sql

# Create user profiles table  
psql -h your-db-host -U postgres -d your-database -f sql/create_user_profiles_table.sql
```

### 2. Set Up Row Level Security (RLS)

The SQL files include RLS policies that:
- Allow super admins to view and manage all users
- Allow users to view and edit their own profiles only
- Automatically assign 'agent' role to new users

## Initial Setup

### 1. Create Your First Super Admin

Run the seed script to create the initial super admin user:

```bash
yarn seed:super-admin
```

This creates a super admin user with:
- Email: `admin@example.com`
- Password: `admin123456`
- Role: `super_admin`

**Important**: Change these credentials after first login!

### 2. Environment Variables

Make sure your `.env.local` file includes the Supabase service role key:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

## Features

### For Super Admins

1. **Dashboard Access**: Full access to all dashboard sections
2. **Users Management**: 
   - View all registered users
   - Change user roles between 'agent' and 'super_admin'
   - See user profile information
3. **Agent Oversight**: Monitor agent activities and manage permissions

### For Agents

1. **Standard Dashboard**: Access to loan parameters, configurations, and partners
2. **Profile Management**: Can view and edit own profile
3. **Restricted Access**: Cannot access user management features

## API Endpoints

### GET /api/auth/role
Returns the current user's role.

**Response:**
```json
{
  "role": "super_admin" | "agent" | null
}
```

### GET /api/users
**Requires**: Super Admin role
Returns list of all users with their roles and profiles.

**Response:**
```json
{
  "users": [
    {
      "id": "user-uuid",
      "role": "agent",
      "first_name": "John",
      "last_name": "Doe",
      "phone": "+1234567890",
      "created_at": "2024-01-01T00:00:00Z"
    }
  ]
}
```

### PUT /api/users
**Requires**: Super Admin role
Updates a user's role.

**Request Body:**
```json
{
  "userId": "user-uuid",
  "role": "super_admin" | "agent"
}
```

## Security Features

1. **Row Level Security**: Database-level security ensures users can only access authorized data
2. **Role-based Access Control**: Frontend components check user roles before rendering
3. **API Protection**: All API endpoints validate user permissions
4. **Automatic Role Assignment**: New users automatically receive 'agent' role

## Usage Guidelines

### Promoting Users to Super Admin

1. Log in as a super admin
2. Navigate to Dashboard > Users
3. Find the user in the list
4. Change their role from 'agent' to 'super_admin' using the dropdown
5. The change takes effect immediately

### Managing User Access

- Super admins can see all users in the system
- Role changes are logged and tracked
- Users are automatically redirected if they lose permissions

## Troubleshooting

### Common Issues

1. **"Unauthorized" errors**: Check that RLS policies are correctly applied
2. **Users not appearing**: Verify the service role key has proper permissions
3. **Role changes not saving**: Check database connectivity and permissions

### Debugging

Check the browser console and server logs for detailed error messages. The application provides comprehensive error handling and logging.

## Security Considerations

1. **Change Default Credentials**: Always change the default super admin credentials
2. **Monitor Super Admin Access**: Regularly review who has super admin privileges
3. **Environment Security**: Keep service role keys secure and never expose them client-side
4. **Regular Audits**: Periodically review user roles and permissions

## Database Schema

### user_roles table
- `id` (UUID): Primary key
- `user_id` (UUID): Foreign key to auth.users
- `role` (VARCHAR): Either 'super_admin' or 'agent'
- `created_at` (TIMESTAMP): When the role was assigned
- `updated_at` (TIMESTAMP): When the role was last modified

### user_profiles table
- `id` (UUID): Primary key
- `user_id` (UUID): Foreign key to auth.users
- `first_name` (VARCHAR): User's first name
- `last_name` (VARCHAR): User's last name
- `phone` (VARCHAR): User's phone number
- `created_at` (TIMESTAMP): When the profile was created
- `updated_at` (TIMESTAMP): When the profile was last modified
