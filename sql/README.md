# SQL Setup Guide

This directory contains SQL scripts that should be executed in the correct order to set up a new environment for the Credit Simulation application.

## Execution Order

Execute these files in the following order for a new environment setup:

### 1. Core User System Tables
- **`01_create_user_roles_table.sql`** - Creates the user roles table with 'super_admin' and 'agent' roles. Includes triggers for automatic role assignment and updated_at functionality.
- **`02_create_user_profiles_table.sql`** - Creates user profiles table with personal information. Depends on auth.users and includes RLS policies.

### 2. Business Core Tables
- **`03_create_partners_table.sql`** - Creates partners table for managing embed partners with API keys and domain restrictions.
- **`04_create_loan_parameters_table.sql`** - Creates loan parameters table for managing loan product configurations (rates, fees, etc.).

### 3. Configuration & Formula Tables
- **`05_create_simulation_configs_table.sql`** - Creates simulation configs table for dynamic application configuration.
- **`06_create_custom_formulas_table.sql`** - Creates custom formulas table for loan calculation formulas. References loan_parameters.

### 4. Table Alterations
- **`07_alter_loan_parameters_add_agent_id.sql`** - Adds agent_id foreign key to loan_parameters, allowing agent-specific loan configurations.
- **`08_alter_simulation_configs_add_loan_parameter_id.sql`** - Adds loan_parameter_id foreign key to simulation_configs for parameter-specific configurations.

### 5. Security & Policies
- **`09_admin_policies.sql`** - Comprehensive RLS (Row Level Security) policies for admin access. Creates helper functions and policies for all tables.

### 6. Data Seeding
- **`10_seed_custom_formulas.sql`** - Seeds default custom formulas for all installment types (FLAT, EFFECTIVE, BALLOON, SEASONAL).

### 7. Policy Fixes & Updates (Optional)
- **`11_fix_policies.sql`** - Fixes for infinite recursion issues in RLS policies. Run only if experiencing policy-related issues.
- **`12_update_user_roles_policies.sql`** - Updates user roles policies with improved super admin access.
- **`13_fix_quick_admin.sql`** - Quick fixes for admin access issues. Emergency fix for policy problems.

## Important Notes

### Prerequisites
- Supabase project with authentication enabled
- PostgreSQL database with UUID extension
- Row Level Security (RLS) should be available

### Execution Tips
1. Execute scripts in the exact order listed above
2. Wait for each script to complete before running the next one
3. Check for errors after each script execution
4. The policy fix scripts (11-13) are optional and should only be used if experiencing specific issues

### Dependencies Summary
```
01_create_user_roles_table.sql
├── 02_create_user_profiles_table.sql
│   └── 07_alter_loan_parameters_add_agent_id.sql
├── 03_create_partners_table.sql
├── 04_create_loan_parameters_table.sql
│   ├── 06_create_custom_formulas_table.sql
│   ├── 07_alter_loan_parameters_add_agent_id.sql
│   └── 08_alter_simulation_configs_add_loan_parameter_id.sql
├── 05_create_simulation_configs_table.sql
│   └── 08_alter_simulation_configs_add_loan_parameter_id.sql
└── 09_admin_policies.sql
    └── 10_seed_custom_formulas.sql
```

### Environment Variables Required
After running these scripts, make sure your application has the following environment variables configured:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### Troubleshooting
- If you encounter RLS policy errors, try running scripts 11-13 in order
- If foreign key constraints fail, ensure parent tables are created first
- For permission errors, ensure you're running with sufficient database privileges
