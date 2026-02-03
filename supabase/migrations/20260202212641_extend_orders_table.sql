/*
  # Extend orders table with additional fields

  1. Changes to `orders` table
    - Add `client_id` (uuid, foreign key) - Link to clients table
    - Add `customer_cpf` (text) - CPF do cliente
    - Add `customer_cep` (text) - CEP
    - Add `customer_state` (text) - Estado
    - Add `customer_city` (text) - Cidade
    - Add `customer_neighborhood` (text) - Bairro
    - Add `customer_street` (text) - Rua
    - Add `customer_number` (text) - Número
    - Add `delivery_date` (date) - Previsão de entrega
    - Add `internal_notes` (text) - Notas internas não visíveis para o cliente

  2. Notes
    - Existing `notes` field will be used for observations visible to client
    - New `internal_notes` field for internal observations
    - Fields are nullable to allow flexibility
*/

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'client_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN client_id uuid REFERENCES clients(id) ON DELETE SET NULL;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_cpf'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_cpf text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_cep'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_cep text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_state'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_state text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_city'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_city text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_neighborhood'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_neighborhood text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_street'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_street text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'customer_number'
  ) THEN
    ALTER TABLE orders ADD COLUMN customer_number text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'delivery_date'
  ) THEN
    ALTER TABLE orders ADD COLUMN delivery_date date;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'internal_notes'
  ) THEN
    ALTER TABLE orders ADD COLUMN internal_notes text;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_orders_client ON orders(client_id);
CREATE INDEX IF NOT EXISTS idx_orders_delivery_date ON orders(delivery_date);
