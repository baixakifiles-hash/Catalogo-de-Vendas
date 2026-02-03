/*
  # Add Horizontal Banners to Appearance Settings

  1. Changes
    - Add 6 banner image fields (banner_1 through banner_6) for horizontal banner images
    - Add 6 banner URL fields (banner_1_url through banner_6_url) for banner links
  
  2. Details
    - Each banner has an image field (text, stores base64 or URL)
    - Each banner has a URL field (text, optional link when banner is clicked)
    - All fields default to empty string
*/

DO $$
BEGIN
  -- Add banner image fields
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_1'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_1 text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_2'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_2 text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_3'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_3 text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_4'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_4 text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_5'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_5 text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_6'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_6 text DEFAULT '';
  END IF;

  -- Add banner URL fields
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_1_url'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_1_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_2_url'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_2_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_3_url'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_3_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_4_url'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_4_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_5_url'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_5_url text DEFAULT '';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'banner_6_url'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN banner_6_url text DEFAULT '';
  END IF;
END $$;
