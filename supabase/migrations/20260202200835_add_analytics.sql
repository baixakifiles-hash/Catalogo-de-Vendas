/*
  # Adicionar Sistema de Analytics

  1. Nova Tabela
    - `analytics_events`
      - `id` (uuid, primary key)
      - `event_type` (text) - Tipo do evento: 'page_view', 'product_click', 'whatsapp_click', etc.
      - `session_id` (text) - ID único da sessão do visitante
      - `user_agent` (text) - Informações do navegador
      - `ip_address` (text, nullable) - IP do visitante (opcional)
      - `metadata` (jsonb) - Dados adicionais do evento
      - `created_at` (timestamptz) - Data/hora do evento

  2. Índices
    - Índice em `event_type` para queries rápidas por tipo
    - Índice em `session_id` para contar visitantes únicos
    - Índice em `created_at` para queries por período

  3. Security
    - Enable RLS
    - Políticas para permitir inserção pública (para tracking)
    - Políticas para leitura apenas por usuários autenticados
*/

-- Criar tabela de eventos de analytics
CREATE TABLE IF NOT EXISTS analytics_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type text NOT NULL,
  session_id text NOT NULL,
  user_agent text,
  ip_address text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now()
);

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_session_id ON analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_created_at ON analytics_events(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_event_type_created_at ON analytics_events(event_type, created_at DESC);

-- Enable RLS
ALTER TABLE analytics_events ENABLE ROW LEVEL SECURITY;

-- Política para permitir inserção pública (qualquer visitante pode registrar eventos)
CREATE POLICY "Anyone can insert analytics events"
  ON analytics_events
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

-- Política para leitura apenas por usuários autenticados (admin)
CREATE POLICY "Authenticated users can view analytics"
  ON analytics_events
  FOR SELECT
  TO authenticated
  USING (true);

-- Função para limpar eventos antigos (opcional, manter últimos 90 dias)
CREATE OR REPLACE FUNCTION cleanup_old_analytics()
RETURNS void AS $$
BEGIN
  DELETE FROM analytics_events
  WHERE created_at < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comentários para documentação
COMMENT ON TABLE analytics_events IS 'Armazena eventos de analytics do catálogo';
COMMENT ON COLUMN analytics_events.event_type IS 'Tipo do evento: page_view, product_click, whatsapp_click, etc.';
COMMENT ON COLUMN analytics_events.session_id IS 'ID único da sessão do visitante para contar visitantes únicos';
COMMENT ON COLUMN analytics_events.metadata IS 'Dados adicionais do evento em formato JSON';
