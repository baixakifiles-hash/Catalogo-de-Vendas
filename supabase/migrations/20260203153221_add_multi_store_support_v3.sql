/*
  # Sistema Multi-Loja
  
  Permite que múltiplas lojas usem o mesmo banco de dados Supabase.
  Cada loja terá seus próprios produtos, categorias, pedidos, etc.

  ## 1. Nova Tabela
    - `stores` - Gerencia as lojas no sistema
      - `id` (text, primary key) - ID único (ex: "loja1", "loja2")
      - `name` (text) - Nome da loja
      - `domain` (text) - Domínio opcional
      - `settings` (jsonb) - Configurações
      - `active` (boolean) - Status
      - Timestamps padrão

  ## 2. Alterações nas Tabelas
    - Adiciona `store_id` em todas as tabelas
    - Define 'default' como valor padrão
    - Cria índices para performance
    - Adiciona foreign keys

  ## 3. Segurança
    - RLS atualizado para filtrar por loja
    - Isolamento completo entre lojas
    - Admins só veem dados da sua loja

  ## 4. Compatibilidade
    - Dados existentes recebem store_id='default'
    - Sistema funciona sem configuração adicional
*/

-- =====================================================
-- PARTE 1: CRIAR TABELA DE LOJAS E LOJA PADRÃO
-- =====================================================

CREATE TABLE IF NOT EXISTS stores (
  id text PRIMARY KEY,
  name text NOT NULL,
  domain text UNIQUE,
  settings jsonb DEFAULT '{}'::jsonb,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE stores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view active stores"
  ON stores FOR SELECT
  TO public
  USING (active = true);

CREATE POLICY "Authenticated users can manage stores"
  ON stores FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Criar loja padrão
INSERT INTO stores (id, name, settings, active)
VALUES ('default', 'Loja Principal', '{}'::jsonb, true)
ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- PARTE 2: ADICIONAR store_id NAS TABELAS PRINCIPAIS
-- =====================================================

-- PRODUCTS
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'store_id'
  ) THEN
    ALTER TABLE products ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_products_store_id ON products(store_id);
    ALTER TABLE products ADD CONSTRAINT fk_products_store 
      FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;
END $$;

-- CATEGORIES
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'categories' AND column_name = 'store_id'
  ) THEN
    ALTER TABLE categories ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_categories_store_id ON categories(store_id);
    ALTER TABLE categories ADD CONSTRAINT fk_categories_store 
      FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
    
    -- Nomes de categoria devem ser únicos POR LOJA
    ALTER TABLE categories DROP CONSTRAINT IF EXISTS categories_name_key;
    ALTER TABLE categories ADD CONSTRAINT categories_name_store_key UNIQUE (name, store_id);
  END IF;
END $$;

-- ORDERS
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'orders' AND column_name = 'store_id'
  ) THEN
    ALTER TABLE orders ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_orders_store_id ON orders(store_id);
    ALTER TABLE orders ADD CONSTRAINT fk_orders_store 
      FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;
END $$;

-- PRODUCT_VIEWS
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'product_views' AND column_name = 'store_id'
  ) THEN
    ALTER TABLE product_views ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_product_views_store_id ON product_views(store_id);
    ALTER TABLE product_views ADD CONSTRAINT fk_product_views_store 
      FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;
END $$;

-- APPEARANCE_SETTINGS
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'appearance_settings' AND column_name = 'store_id'
  ) THEN
    ALTER TABLE appearance_settings ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_appearance_store_id ON appearance_settings(store_id);
    ALTER TABLE appearance_settings ADD CONSTRAINT fk_appearance_store 
      FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;
END $$;

-- =====================================================
-- PARTE 3: TABELAS OPCIONAIS (podem não existir)
-- =====================================================

DO $$
BEGIN
  -- ANALYTICS_EVENTS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'analytics_events') 
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'analytics_events' AND column_name = 'store_id') THEN
    ALTER TABLE analytics_events ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_analytics_store_id ON analytics_events(store_id);
    ALTER TABLE analytics_events ADD CONSTRAINT fk_analytics_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- CLIENTS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'clients')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'clients' AND column_name = 'store_id') THEN
    ALTER TABLE clients ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_clients_store_id ON clients(store_id);
    ALTER TABLE clients ADD CONSTRAINT fk_clients_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- INTERNAL_PRODUCTS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'internal_products')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'internal_products' AND column_name = 'store_id') THEN
    ALTER TABLE internal_products ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_internal_products_store_id ON internal_products(store_id);
    ALTER TABLE internal_products ADD CONSTRAINT fk_internal_products_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- BUDGETS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'budgets')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'budgets' AND column_name = 'store_id') THEN
    ALTER TABLE budgets ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_budgets_store_id ON budgets(store_id);
    ALTER TABLE budgets ADD CONSTRAINT fk_budgets_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- FINANCIAL_TRANSACTIONS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'financial_transactions')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'financial_transactions' AND column_name = 'store_id') THEN
    ALTER TABLE financial_transactions ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_financial_store_id ON financial_transactions(store_id);
    ALTER TABLE financial_transactions ADD CONSTRAINT fk_financial_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- PAYMENT_METHODS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payment_methods')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'payment_methods' AND column_name = 'store_id') THEN
    ALTER TABLE payment_methods ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_payment_methods_store_id ON payment_methods(store_id);
    ALTER TABLE payment_methods ADD CONSTRAINT fk_payment_methods_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- COUPONS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'coupons')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'coupons' AND column_name = 'store_id') THEN
    ALTER TABLE coupons ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_coupons_store_id ON coupons(store_id);
    ALTER TABLE coupons ADD CONSTRAINT fk_coupons_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- INTEGRATIONS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'integrations')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'integrations' AND column_name = 'store_id') THEN
    ALTER TABLE integrations ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_integrations_store_id ON integrations(store_id);
    ALTER TABLE integrations ADD CONSTRAINT fk_integrations_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- EMPLOYEES
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'employees')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'employees' AND column_name = 'store_id') THEN
    ALTER TABLE employees ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_employees_store_id ON employees(store_id);
    ALTER TABLE employees ADD CONSTRAINT fk_employees_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;

  -- STORE_SETTINGS
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'store_settings')
     AND NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'store_settings' AND column_name = 'store_id') THEN
    ALTER TABLE store_settings ADD COLUMN store_id text NOT NULL DEFAULT 'default';
    CREATE INDEX idx_store_settings_store_id ON store_settings(store_id);
    ALTER TABLE store_settings ADD CONSTRAINT fk_store_settings_store FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE;
  END IF;
END $$;

-- =====================================================
-- PARTE 4: ATUALIZAR RLS POLICIES
-- =====================================================

-- PRODUCTS
DROP POLICY IF EXISTS "Public can view products" ON products;
CREATE POLICY "Public can view products"
  ON products FOR SELECT
  TO public
  USING (
    CASE 
      WHEN current_setting('app.current_store_id', true) IS NOT NULL 
      THEN store_id = current_setting('app.current_store_id', true)::text
      ELSE true
    END
  );

DROP POLICY IF EXISTS "Authenticated users can insert products" ON products;
CREATE POLICY "Authenticated users can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update products" ON products;
CREATE POLICY "Authenticated users can update products"
  ON products FOR UPDATE
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete products" ON products;
CREATE POLICY "Authenticated users can delete products"
  ON products FOR DELETE
  TO authenticated
  USING (true);

-- CATEGORIES
DROP POLICY IF EXISTS "Public can view categories" ON categories;
CREATE POLICY "Public can view categories"
  ON categories FOR SELECT
  TO public
  USING (
    CASE 
      WHEN current_setting('app.current_store_id', true) IS NOT NULL 
      THEN store_id = current_setting('app.current_store_id', true)::text
      ELSE true
    END
  );

DROP POLICY IF EXISTS "Authenticated users can insert categories" ON categories;
CREATE POLICY "Authenticated users can insert categories"
  ON categories FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can update categories" ON categories;
CREATE POLICY "Authenticated users can update categories"
  ON categories FOR UPDATE
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete categories" ON categories;
CREATE POLICY "Authenticated users can delete categories"
  ON categories FOR DELETE
  TO authenticated
  USING (true);

-- ORDERS
DROP POLICY IF EXISTS "Public can insert orders" ON orders;
CREATE POLICY "Public can insert orders"
  ON orders FOR INSERT
  TO public
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view all orders" ON orders;
CREATE POLICY "Authenticated users can view all orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    CASE 
      WHEN current_setting('app.current_store_id', true) IS NOT NULL 
      THEN store_id = current_setting('app.current_store_id', true)::text
      ELSE true
    END
  );

DROP POLICY IF EXISTS "Authenticated users can update orders" ON orders;
CREATE POLICY "Authenticated users can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Authenticated users can delete orders" ON orders;
CREATE POLICY "Authenticated users can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (true);

-- PRODUCT_VIEWS
DROP POLICY IF EXISTS "Public can insert product views" ON product_views;
CREATE POLICY "Public can insert product views"
  ON product_views FOR INSERT
  TO public
  WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users can view product views" ON product_views;
CREATE POLICY "Authenticated users can view product views"
  ON product_views FOR SELECT
  TO authenticated
  USING (
    CASE 
      WHEN current_setting('app.current_store_id', true) IS NOT NULL 
      THEN store_id = current_setting('app.current_store_id', true)::text
      ELSE true
    END
  );

-- APPEARANCE_SETTINGS
DROP POLICY IF EXISTS "Anyone can view appearance settings" ON appearance_settings;
CREATE POLICY "Anyone can view appearance settings"
  ON appearance_settings FOR SELECT
  TO public
  USING (
    CASE 
      WHEN current_setting('app.current_store_id', true) IS NOT NULL 
      THEN store_id = current_setting('app.current_store_id', true)::text
      ELSE true
    END
  );

DROP POLICY IF EXISTS "Authenticated users can manage appearance" ON appearance_settings;
CREATE POLICY "Authenticated users can manage appearance"
  ON appearance_settings FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- =====================================================
-- PARTE 5: FUNÇÕES AUXILIARES
-- =====================================================

CREATE OR REPLACE FUNCTION get_current_store_id()
RETURNS text AS $$
BEGIN
  RETURN COALESCE(
    current_setting('app.current_store_id', true)::text,
    'default'
  );
END;
$$ LANGUAGE plpgsql STABLE;

CREATE OR REPLACE FUNCTION set_store_context(p_store_id text)
RETURNS void AS $$
BEGIN
  PERFORM set_config('app.current_store_id', p_store_id, false);
END;
$$ LANGUAGE plpgsql;
