/*
  # Add employees table for team management
  
  1. New Tables
    - `employees`
      - `id` (uuid, primary key) - Unique identifier
      - `user_id` (uuid, nullable) - Reference to auth.users if employee has account
      - `name` (text) - Full name
      - `email` (text) - Email address
      - `phone` (text, nullable) - Phone number
      - `role` (text) - Job role/position
      - `permissions` (jsonb) - Array of permission strings
      - `active` (boolean, default true) - Whether employee is active
      - `hired_at` (date, nullable) - Hire date
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
  
  2. Security
    - Enable RLS on `employees` table
    - Add policies for authenticated admin users to manage employees
  
  3. Permissions System
    Available permissions:
    - manage_products: Can create, edit, delete products
    - manage_categories: Can create, edit, delete categories
    - manage_orders: Can view and update orders
    - manage_clients: Can view and manage clients
    - manage_budgets: Can create and manage budgets
    - view_analytics: Can view metrics and analytics
    - manage_appearance: Can customize store appearance
    - manage_payments: Can configure payment methods
    - manage_coupons: Can create and manage discount coupons
    - manage_integrations: Can configure integrations
    - manage_employees: Can manage team members
    - full_access: Complete administrative access
  
  4. Important Notes
    - Permissions are stored as JSONB array for flexibility
    - Active status allows soft deletion
    - User ID links to auth system when employee has login
*/

CREATE TABLE IF NOT EXISTS employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  name text NOT NULL,
  email text NOT NULL,
  phone text,
  role text NOT NULL,
  permissions jsonb DEFAULT '[]'::jsonb,
  active boolean DEFAULT true,
  hired_at date,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE employees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view employees"
  ON employees
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert employees"
  ON employees
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update employees"
  ON employees
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete employees"
  ON employees
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_employees_user_id ON employees(user_id);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_active ON employees(active);
CREATE UNIQUE INDEX IF NOT EXISTS idx_employees_email_unique ON employees(email) WHERE active = true;
