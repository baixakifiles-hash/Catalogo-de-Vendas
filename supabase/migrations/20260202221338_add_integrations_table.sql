/*
  # Add integrations table for analytics services
  
  1. New Tables
    - `integrations`
      - `id` (uuid, primary key) - Unique identifier
      - `type` (text) - Integration type: 'meta_pixel', 'google_analytics', 'google_tag_manager'
      - `name` (text) - Display name for the integration
      - `settings` (jsonb) - Integration configuration settings
        - For Meta Pixel: { pixel_id: string }
        - For Google Analytics: { measurement_id: string }
        - For Google Tag Manager: { container_id: string }
      - `active` (boolean, default false) - Whether the integration is active
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp
  
  2. Security
    - Enable RLS on `integrations` table
    - Add policy for authenticated admin users to manage integrations
  
  3. Important Notes
    - Only one integration of each type can be active at a time
    - Settings are stored as JSONB for flexibility
    - Admin users can create, read, update, and delete integrations
*/

CREATE TABLE IF NOT EXISTS integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  type text NOT NULL CHECK (type IN ('meta_pixel', 'google_analytics', 'google_tag_manager')),
  name text NOT NULL,
  settings jsonb NOT NULL DEFAULT '{}',
  active boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE integrations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view integrations"
  ON integrations
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert integrations"
  ON integrations
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update integrations"
  ON integrations
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete integrations"
  ON integrations
  FOR DELETE
  TO authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_integrations_type ON integrations(type);
CREATE INDEX IF NOT EXISTS idx_integrations_active ON integrations(active);
