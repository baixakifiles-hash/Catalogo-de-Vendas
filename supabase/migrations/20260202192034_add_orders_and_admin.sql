/*
  # Add Orders Table and Admin Features

  1. New Tables
    - `orders`
      - `id` (uuid, primary key)
      - `customer_name` (text)
      - `customer_phone` (text)
      - `customer_email` (text)
      - `items` (jsonb) - Array of order items
      - `total` (decimal)
      - `notes` (text, nullable)
      - `status` (text) - pending, processing, completed, cancelled
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `product_views`
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key)
      - `viewed_at` (timestamptz)

  2. Changes
    - Add view_count to products table
    - Add order_count to products table

  3. Security
    - Enable RLS on orders table
    - Authenticated users (admins) can manage orders
    - Public can insert orders (from checkout)
*/

-- Add columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS view_count integer DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS order_count integer DEFAULT 0;

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  items jsonb NOT NULL,
  total decimal(10,2) NOT NULL,
  notes text,
  status text DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create product_views table for analytics
CREATE TABLE IF NOT EXISTS product_views (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id) ON DELETE CASCADE,
  viewed_at timestamptz DEFAULT now()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_product_views_product_id ON product_views(product_id);
CREATE INDEX IF NOT EXISTS idx_product_views_viewed_at ON product_views(viewed_at DESC);

-- Enable RLS
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_views ENABLE ROW LEVEL SECURITY;

-- Orders policies
CREATE POLICY "Public can insert orders"
  ON orders FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (true);

-- Product views policies
CREATE POLICY "Public can insert product views"
  ON product_views FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view product views"
  ON product_views FOR SELECT
  TO authenticated
  USING (true);

-- Function to update product view count
CREATE OR REPLACE FUNCTION update_product_view_count()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE products
  SET view_count = view_count + 1
  WHERE id = NEW.product_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update view count
DROP TRIGGER IF EXISTS trigger_update_product_view_count ON product_views;
CREATE TRIGGER trigger_update_product_view_count
  AFTER INSERT ON product_views
  FOR EACH ROW
  EXECUTE FUNCTION update_product_view_count();
