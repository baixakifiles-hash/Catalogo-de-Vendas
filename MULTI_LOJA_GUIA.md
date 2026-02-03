# Guia: Sistema Multi-Loja

Este projeto está configurado para suportar múltiplas lojas usando o mesmo banco de dados Supabase.

## Como Funciona

Cada loja tem um identificador único (`store_id`) que isola completamente seus dados:
- Produtos
- Categorias
- Pedidos
- Configurações de aparência
- Analytics
- Clientes
- E todos os outros dados

## Configuração para Nova Loja

### Passo 1: Criar a Loja no Supabase

No Supabase SQL Editor, execute:

```sql
INSERT INTO stores (id, name, domain, active)
VALUES ('loja2', 'Minha Segunda Loja', 'loja2.com.br', true);
```

**Importante:** O `id` deve ser único e sem espaços (use `loja1`, `loja2`, `minha_loja`, etc.)

### Passo 2: Configurar o Projeto no Bolt

1. Faça um FORK/DUPLICATE do seu projeto atual no Bolt
2. No novo projeto, edite o arquivo `.env`:

```bash
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua_chave_anon
VITE_STORE_ID=loja2  # ← MUDE AQUI PARA O ID DA SUA NOVA LOJA
```

### Passo 3: Pronto!

Agora você tem 2 lojas completamente separadas:

- **Loja 1:** `VITE_STORE_ID=default` (sua loja original)
- **Loja 2:** `VITE_STORE_ID=loja2` (sua nova loja)

## Vantagens

✅ **Econômico** - Usa apenas 1 projeto Supabase
✅ **Isolado** - Cada loja só vê seus próprios dados
✅ **Seguro** - RLS (Row Level Security) garante isolamento
✅ **Fácil** - Basta mudar a variável `VITE_STORE_ID`

## Limites

⚠️ **Plano Free do Supabase:**
- 500 MB de storage (para todas as lojas juntas)
- Até 50 GB de tráfego/mês
- 2 conexões simultâneas

⚠️ **Plano Pro do Supabase ($25/mês):**
- 8 GB de storage
- Até 250 GB de tráfego/mês
- 15 conexões simultâneas

💡 **Dica:** Quanto mais lojas, mais espaço é usado. Monitore seu uso no Supabase Dashboard.

## Exemplo Prático

Imagine que você tem 3 clientes diferentes:

### Cliente A - Loja de Roupas
```bash
VITE_STORE_ID=loja_roupas
```

### Cliente B - Loja de Eletrônicos
```bash
VITE_STORE_ID=loja_eletronicos
```

### Cliente C - Loja de Móveis
```bash
VITE_STORE_ID=loja_moveis
```

Todos usam o **MESMO** banco de dados, mas cada um vê apenas seus produtos, pedidos e configurações!

## Gerenciar Lojas

### Listar Todas as Lojas

```sql
SELECT * FROM stores;
```

### Criar Nova Loja

```sql
INSERT INTO stores (id, name, domain, settings, active)
VALUES (
  'nome_da_loja',           -- ID único (sem espaços)
  'Nome Bonito da Loja',    -- Nome exibido
  'site.com.br',            -- Domínio (opcional)
  '{"cor": "azul"}',        -- Configurações extras (opcional)
  true                      -- Ativa
);
```

### Desativar uma Loja

```sql
UPDATE stores
SET active = false
WHERE id = 'loja2';
```

### Deletar uma Loja (CUIDADO!)

```sql
-- ATENÇÃO: Isso deleta TODOS os dados da loja!
DELETE FROM stores WHERE id = 'loja2';
```

## Ver Dados de uma Loja Específica

### Produtos da Loja 2
```sql
SELECT * FROM products WHERE store_id = 'loja2';
```

### Pedidos da Loja Principal
```sql
SELECT * FROM orders WHERE store_id = 'default';
```

### Quantidade de Produtos por Loja
```sql
SELECT
  s.name as loja,
  COUNT(p.id) as total_produtos
FROM stores s
LEFT JOIN products p ON s.id = p.store_id
GROUP BY s.id, s.name;
```

## Troubleshooting

### Problema: Nova loja não aparece produtos

**Solução:** Verifique se:
1. O `VITE_STORE_ID` no `.env` está correto
2. A loja foi criada no banco: `SELECT * FROM stores WHERE id = 'seu_id';`
3. Você reiniciou o servidor após mudar o `.env`

### Problema: Vejo produtos de outra loja

**Solução:**
- Limpe o cache do navegador (Ctrl+Shift+Delete)
- Verifique se não há múltiplas abas abertas com lojas diferentes
- Confirme o `VITE_STORE_ID` no `.env`

### Problema: Erro ao criar categoria/produto

**Solução:**
- Verifique se a loja existe: `SELECT * FROM stores WHERE id = 'seu_id';`
- Se não existir, crie a loja primeiro (Passo 1)

## Migrando Dados Entre Lojas

Se quiser copiar produtos de uma loja para outra:

```sql
-- Copiar todos os produtos da loja1 para loja2
INSERT INTO products (
  name, description, price, images,
  category_id, featured, stock, store_id
)
SELECT
  name, description, price, images,
  category_id, featured, stock,
  'loja2' as store_id  -- Nova loja
FROM products
WHERE store_id = 'loja1';  -- Loja origem
```

## Monitorar Uso do Supabase

Para ver quanto espaço suas lojas estão usando:

1. Acesse: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá em **Settings** → **Usage**
4. Veja:
   - **Database size** (tamanho do banco)
   - **Bandwidth** (tráfego)
   - **Storage** (arquivos)

### Otimizar Espaço

💡 **Dicas para economizar storage:**

1. **Comprima imagens antes de subir**
   - Use ferramentas como TinyPNG
   - Converta para WebP (menor que JPG/PNG)

2. **Limite o tamanho das imagens**
   - Máximo recomendado: 500 KB por imagem
   - Resolução ideal: 1200x1200px

3. **Delete lojas inativas**
   ```sql
   DELETE FROM stores WHERE id = 'loja_antiga';
   ```

4. **Use URLs externas para imagens pesadas**
   - Hospede no Cloudflare R2 (10 GB free)
   - Ou use Imgur, ImgBB, etc.

## Perguntas Frequentes

**P: Quantas lojas posso criar?**
R: Depende do seu plano Supabase:
- **Free:** Até onde couber nos 500 MB de storage
- **Pro:** Até onde couber nos 8 GB de storage
- Considere ~50-100 MB por loja com produtos e imagens

**P: Preciso pagar mais no Supabase?**
R: Não precisa de projetos extras! Mas se ultrapassar os limites do plano Free (500 MB), precisará do Pro ($25/mês).

**P: Posso ter domínios diferentes para cada loja?**
R: Sim! Configure no Bolt ou no seu servidor web. O campo `domain` na tabela `stores` é opcional.

**P: Como faço backup de uma loja específica?**
R: Use o Supabase Dashboard para exportar dados filtrados por `store_id`.

**P: Posso ter admins diferentes para cada loja?**
R: Sim! Você precisaria adicionar uma coluna `store_id` na autenticação e filtrar por ela.

## Estrutura Técnica

Todas essas tabelas têm a coluna `store_id`:

- ✅ products
- ✅ categories
- ✅ orders
- ✅ product_views
- ✅ appearance_settings
- ✅ analytics_events
- ✅ clients
- ✅ budgets
- ✅ financial_transactions
- ✅ payment_methods
- ✅ coupons
- ✅ integrations
- ✅ employees
- ✅ store_settings

## Próximos Passos

1. Crie sua primeira loja adicional no Supabase
2. Clone o projeto no Bolt
3. Mude o `VITE_STORE_ID`
4. Customize a aparência
5. Adicione produtos

**Pronto! Você tem uma nova loja funcionando!** 🎉
