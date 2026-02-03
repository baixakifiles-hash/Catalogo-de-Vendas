/*
  # Create internal products table

  1. New Tables
    - `internal_products`
      - `id` (uuid, primary key)
      - `category_id` (uuid, foreign key) - Categoria do produto
      - `name` (text, required) - Nome do produto
      - `description` (text) - Descrição do produto
      - `size` (text) - Tamanho (ex: 10x15cm, A4)
      - `printing` (text) - Impressão (ex: Colorido, P&B)
      - `paper_material` (text) - Papel/Material (ex: Couchê 300g)
      - `finishing` (text) - Acabamento (ex: Laminação fosca)
      - `production_time` (text) - Prazo de produção (ex: 5 a 7 dias úteis)
      - `price_variations` (jsonb) - Array de objetos com quantity, price e optional_cost
      - `active` (boolean, default true) - Produto ativo
      - `created_at` (timestamptz) - Data de criação
      - `updated_at` (timestamptz) - Data de atualização

  2. Security
    - Enable RLS on `internal_products` table
    - Add policies for authenticated admin users to manage products
    - Products are only visible to authenticated users (not public)
*/

CREATE TABLE IF NOT EXISTS internal_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  size text,
  printing text,
  paper_material text,
  finishing text,
  production_time text,
  price_variations jsonb DEFAULT '[]'::jsonb,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE internal_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view internal products"
  ON internal_products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert internal products"
  ON internal_products FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update internal products"
  ON internal_products FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete internal products"
  ON internal_products FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_internal_products_category ON internal_products(category_id);
CREATE INDEX IF NOT EXISTS idx_internal_products_active ON internal_products(active);
CREATE INDEX IF NOT EXISTS idx_internal_products_created_at ON internal_products(created_at DESC);
