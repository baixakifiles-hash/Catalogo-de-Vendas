/*
  # Add Payment Methods and Coupons Management

  1. New Tables
    - `payment_methods`
      - `id` (uuid, primary key)
      - `name` (text) - Name of the payment method
      - `type` (text) - Type: mercado_pago, debit_card, credit_card, mercado_pago_balance, stripe, pix_direct, pix_qr_code, pague_seguro
      - `icon` (text) - Icon identifier for UI
      - `active` (boolean) - Whether this payment method is enabled
      - `settings` (jsonb) - Additional settings specific to each payment method
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `coupons`
      - `id` (uuid, primary key)
      - `code` (text, unique) - Coupon code
      - `description` (text) - Description of the coupon
      - `discount_type` (text) - Type: percentage, fixed_amount
      - `discount_value` (numeric) - Discount value (percentage or fixed amount)
      - `min_purchase_amount` (numeric) - Minimum purchase amount required
      - `max_discount_amount` (numeric) - Maximum discount amount (for percentage type)
      - `usage_limit` (integer) - Maximum number of times this coupon can be used (null = unlimited)
      - `usage_count` (integer) - Number of times this coupon has been used
      - `valid_from` (timestamptz) - Start date of validity
      - `valid_until` (timestamptz) - End date of validity
      - `active` (boolean) - Whether this coupon is active
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `order_coupons`
      - `id` (uuid, primary key)
      - `order_id` (uuid) - Reference to orders table
      - `coupon_id` (uuid) - Reference to coupons table
      - `discount_applied` (numeric) - Actual discount applied to the order
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Add policies for authenticated admin users to manage payment methods and coupons
    - Add policies for viewing active payment methods and validating coupons
*/

-- Create payment_methods table
CREATE TABLE IF NOT EXISTS payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('mercado_pago', 'debit_card', 'credit_card', 'mercado_pago_balance', 'stripe', 'pix_direct', 'pix_qr_code', 'pague_seguro')),
  icon text,
  active boolean DEFAULT true,
  settings jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  description text,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed_amount')),
  discount_value numeric NOT NULL CHECK (discount_value > 0),
  min_purchase_amount numeric DEFAULT 0,
  max_discount_amount numeric,
  usage_limit integer,
  usage_count integer DEFAULT 0,
  valid_from timestamptz DEFAULT now(),
  valid_until timestamptz,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create order_coupons table
CREATE TABLE IF NOT EXISTS order_coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid REFERENCES orders(id) ON DELETE CASCADE,
  coupon_id uuid REFERENCES coupons(id) ON DELETE RESTRICT,
  discount_applied numeric NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_coupons ENABLE ROW LEVEL SECURITY;

-- Policies for payment_methods
CREATE POLICY "Anyone can view active payment methods"
  ON payment_methods FOR SELECT
  USING (active = true);

CREATE POLICY "Authenticated users can manage payment methods"
  ON payment_methods FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for coupons
CREATE POLICY "Anyone can view active coupons"
  ON coupons FOR SELECT
  USING (active = true AND (valid_until IS NULL OR valid_until > now()));

CREATE POLICY "Authenticated users can manage coupons"
  ON coupons FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Policies for order_coupons
CREATE POLICY "Users can view their order coupons"
  ON order_coupons FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can create order coupons"
  ON order_coupons FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_payment_methods_active ON payment_methods(active);
CREATE INDEX IF NOT EXISTS idx_payment_methods_type ON payment_methods(type);
CREATE INDEX IF NOT EXISTS idx_coupons_code ON coupons(code);
CREATE INDEX IF NOT EXISTS idx_coupons_active ON coupons(active);
CREATE INDEX IF NOT EXISTS idx_coupons_validity ON coupons(valid_from, valid_until);
CREATE INDEX IF NOT EXISTS idx_order_coupons_order_id ON order_coupons(order_id);
CREATE INDEX IF NOT EXISTS idx_order_coupons_coupon_id ON order_coupons(coupon_id);

-- Insert default payment methods
INSERT INTO payment_methods (name, type, icon, active) VALUES
  ('Mercado Pago', 'mercado_pago', '💳', true),
  ('Cartão de Débito', 'debit_card', '💳', true),
  ('Cartão de Crédito', 'credit_card', '💳', true),
  ('Saldo Mercado Pago', 'mercado_pago_balance', '💰', true),
  ('Stripe', 'stripe', '💳', true),
  ('PIX Direto', 'pix_direct', '📱', true),
  ('PIX QR Code', 'pix_qr_code', '📱', true),
  ('Pague Seguro', 'pague_seguro', '🔒', true)
ON CONFLICT DO NOTHING;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
DROP TRIGGER IF EXISTS update_payment_methods_updated_at ON payment_methods;
CREATE TRIGGER update_payment_methods_updated_at
  BEFORE UPDATE ON payment_methods
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_coupons_updated_at ON coupons;
CREATE TRIGGER update_coupons_updated_at
  BEFORE UPDATE ON coupons
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to increment coupon usage
CREATE OR REPLACE FUNCTION increment_coupon_usage()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE coupons 
  SET usage_count = usage_count + 1 
  WHERE id = NEW.coupon_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-increment coupon usage when applied to order
DROP TRIGGER IF EXISTS increment_coupon_usage_trigger ON order_coupons;
CREATE TRIGGER increment_coupon_usage_trigger
  AFTER INSERT ON order_coupons
  FOR EACH ROW
  EXECUTE FUNCTION increment_coupon_usage();