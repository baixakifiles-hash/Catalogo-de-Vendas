/*
  # Add store settings table
  
  1. New Tables
    - `store_settings`
      - `id` (uuid, primary key) - Unique identifier
      - `store_name` (text) - Store name
      - `catalog_subtitle` (text) - Subtitle shown below logo in catalog
      - `store_slug` (text, unique) - URL slug for catalog link
      - `whatsapp` (text, nullable) - WhatsApp number with country code
      - `instagram` (text, nullable) - Instagram handle
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
  
  2. Security
    - Enable RLS on `store_settings` table
    - Add policies for authenticated admin users to manage settings
  
  3. Important Notes
    - Only one row of settings per store (enforced by application logic)
    - Store slug is used to generate public catalog URLs
    - WhatsApp should be stored with country code and DDD
*/

CREATE TABLE IF NOT EXISTS store_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_name text NOT NULL DEFAULT 'Minha Loja',
  catalog_subtitle text DEFAULT '',
  store_slug text UNIQUE NOT NULL,
  whatsapp text,
  instagram text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE store_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view store settings"
  ON store_settings
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert store settings"
  ON store_settings
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update store settings"
  ON store_settings
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete store settings"
  ON store_settings
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_store_settings_slug ON store_settings(store_slug);
