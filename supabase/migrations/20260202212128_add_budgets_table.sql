/*
  # Create budgets and budget items tables

  1. New Tables
    - `budgets`
      - `id` (uuid, primary key)
      - `client_id` (uuid, foreign key, nullable) - Cliente do orçamento
      - `observations` (text) - Observações para o cliente
      - `validity_date` (date) - Data de validade do orçamento
      - `total` (decimal) - Valor total do orçamento
      - `status` (text) - Status do orçamento (draft, sent, approved, rejected)
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `budget_items`
      - `id` (uuid, primary key)
      - `budget_id` (uuid, foreign key) - Orçamento
      - `internal_product_id` (uuid, foreign key, nullable) - Produto interno
      - `custom_name` (text) - Nome customizado se não for produto interno
      - `description` (text) - Descrição do item
      - `quantity` (integer) - Quantidade
      - `unit_price` (decimal) - Preço unitário
      - `total` (decimal) - Total do item (quantity * unit_price)
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Add policies for authenticated users to manage budgets
*/

CREATE TABLE IF NOT EXISTS budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id uuid REFERENCES clients(id) ON DELETE SET NULL,
  observations text,
  validity_date date,
  total decimal(10,2) DEFAULT 0,
  status text DEFAULT 'draft',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS budget_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  budget_id uuid REFERENCES budgets(id) ON DELETE CASCADE,
  internal_product_id uuid REFERENCES internal_products(id) ON DELETE SET NULL,
  custom_name text,
  description text,
  quantity integer NOT NULL,
  unit_price decimal(10,2) NOT NULL,
  total decimal(10,2) NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view budgets"
  ON budgets FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert budgets"
  ON budgets FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update budgets"
  ON budgets FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete budgets"
  ON budgets FOR DELETE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can view budget items"
  ON budget_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert budget items"
  ON budget_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update budget items"
  ON budget_items FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete budget items"
  ON budget_items FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_budgets_client ON budgets(client_id);
CREATE INDEX IF NOT EXISTS idx_budgets_status ON budgets(status);
CREATE INDEX IF NOT EXISTS idx_budgets_created_at ON budgets(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_budget_items_budget ON budget_items(budget_id);
CREATE INDEX IF NOT EXISTS idx_budget_items_product ON budget_items(internal_product_id);
