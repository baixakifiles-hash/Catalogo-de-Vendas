/*
  # Configurações de Aparência do Catálogo

  1. Nova Tabela
    - `appearance_settings`
      - `id` (uuid, primary key) - ID único
      - `banner_images` (text[]) - Array de URLs das imagens de capa (máx 3)
      - `logo_url` (text) - URL do logo da loja
      - `pdf_logo_url` (text) - URL do logo para PDF
      - `pdf_company_name` (text) - Nome da empresa
      - `pdf_phone` (text) - Telefone
      - `pdf_address` (text) - Endereço completo
      - `pdf_cnpj` (text) - CNPJ
      - `pdf_email` (text) - Email
      - `pdf_pix_key` (text) - Chave PIX
      - `catalog_theme` (text) - Tema: 'list' ou 'cards'
      - `footer_delivery_text` (text) - Texto de entrega
      - `footer_whatsapp_text` (text) - Texto do WhatsApp
      - `category_banner_title` (text) - Título do banner de categorias
      - `category_banner_text` (text) - Texto do banner de categorias
      - `dark_primary_color` (text) - Cor principal modo escuro
      - `dark_accent_color` (text) - Cor de destaque modo escuro
      - `light_primary_color` (text) - Cor principal modo claro
      - `light_accent_color` (text) - Cor de destaque modo claro
      - `created_at` (timestamptz) - Data de criação
      - `updated_at` (timestamptz) - Data de atualização

  2. Segurança
    - Enable RLS
    - Policies for authenticated admin users
*/

CREATE TABLE IF NOT EXISTS appearance_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  banner_images text[] DEFAULT '{}',
  logo_url text DEFAULT '',
  pdf_logo_url text DEFAULT '',
  pdf_company_name text DEFAULT '',
  pdf_phone text DEFAULT '',
  pdf_address text DEFAULT '',
  pdf_cnpj text DEFAULT '',
  pdf_email text DEFAULT '',
  pdf_pix_key text DEFAULT '',
  catalog_theme text DEFAULT 'list',
  footer_delivery_text text DEFAULT 'Entregamos para todo o Brasil',
  footer_whatsapp_text text DEFAULT 'Entre em contato pelo WhatsApp para fazer seu pedido!',
  category_banner_title text DEFAULT '✨ A ARTE É PERSONALIZADA DO JEITINHO QUE DESEJAR!',
  category_banner_text text DEFAULT 'Você escolhe: cores, logo, estilo, informações e o que mais desejar!\n⚠️ Os cortes são exatamente como na imagem e NÃO PODE MUDAR.\nDeseja outras tags? Monte seu kit. Nosso time irá lhe ajudar em cada detalhe.',
  dark_primary_color text DEFAULT '#d4a843',
  dark_accent_color text DEFAULT '#d4a843',
  light_primary_color text DEFAULT '#6b4c9a',
  light_accent_color text DEFAULT '#6b4c9a',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE appearance_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view appearance settings"
  ON appearance_settings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Admins can update appearance settings"
  ON appearance_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
    )
  );

CREATE POLICY "Admins can insert appearance settings"
  ON appearance_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
    )
  );

-- Insert default settings
INSERT INTO appearance_settings (id) VALUES ('00000000-0000-0000-0000-000000000001')
ON CONFLICT (id) DO NOTHING;