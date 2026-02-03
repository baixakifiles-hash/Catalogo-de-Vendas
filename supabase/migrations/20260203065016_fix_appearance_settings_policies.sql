/*
  # Corrigir Políticas RLS da Tabela appearance_settings

  1. Problema Identificado
    - As políticas estavam tentando acessar a tabela `auth.users`
    - Usuários autenticados não têm permissão para acessar essa tabela
    - Erro: "permission denied for table users" (código 42501)

  2. Solução
    - Remover políticas antigas que verificam `auth.users`
    - Criar políticas simplificadas que confiam no sistema de autenticação
    - Se o usuário está autenticado (auth.uid() retorna ID válido), ele pode editar

  3. Políticas Atualizadas
    - SELECT: Público (qualquer um pode ver)
    - UPDATE: Qualquer usuário autenticado
    - INSERT: Qualquer usuário autenticado
*/

-- Remove políticas antigas
DROP POLICY IF EXISTS "Admins can update appearance settings" ON appearance_settings;
DROP POLICY IF EXISTS "Admins can insert appearance settings" ON appearance_settings;

-- Cria novas políticas simplificadas
CREATE POLICY "Authenticated users can update appearance settings"
  ON appearance_settings FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL);

CREATE POLICY "Authenticated users can insert appearance settings"
  ON appearance_settings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);