# Guia de Acesso - Área Administrativa

## Como Acessar o Dashboard Admin

### Método 1: Via Rodapé do Site
1. Acesse o catálogo principal: `http://localhost:5173/`
2. Role até o final da página
3. Clique no link **"Admin"** (texto discreto no rodapé)

### Método 2: Acesso Direto
Acesse diretamente: `http://localhost:5173/#/admin`

---

## Primeiro Acesso

### Criar Conta de Administrador

1. Acesse a área admin (use um dos métodos acima)
2. Na tela de login, clique em **"Criar Conta Admin"**
3. Preencha os dados:
   - **Email**: seu email
   - **Senha**: mínimo 6 caracteres
   - **Confirmar Senha**: repita a senha
4. Clique em **"Criar Conta Admin"**
5. Você será redirecionado automaticamente para o login
6. Faça login com as credenciais criadas

### Exemplo de Credenciais
```
Email: admin@catalogo.com
Senha: admin123456
```

---

## Funcionalidades do Dashboard

### 📊 Visão Geral
- Estatísticas em tempo real
- Produtos mais visualizados
- Pedidos recentes
- Receita total

### 📦 Produtos
- **Criar** novos produtos
- **Editar** produtos existentes
- **Excluir** produtos
- **Buscar** produtos
- Gerenciar estoque
- Marcar produtos em destaque
- Adicionar múltiplas imagens

### 📁 Categorias
- **Criar** novas categorias
- **Editar** categorias existentes
- **Excluir** categorias
- Ver contador de produtos por categoria

### 🛒 Pedidos
- Visualizar todos os pedidos
- Filtrar por status (pendente, processando, concluído, cancelado)
- **Atualizar status** dos pedidos
- Ver detalhes completos do pedido
- Informações de contato do cliente
- **Excluir** pedidos

---

## Estrutura de Navegação

```
Dashboard Admin
├── 🏠 Visão Geral
│   ├── Cards de estatísticas
│   ├── Receita total
│   ├── Top 5 produtos mais visualizados
│   └── 5 pedidos mais recentes
│
├── 📦 Produtos
│   ├── Lista de produtos em grid
│   ├── Busca de produtos
│   ├── Botão "Novo Produto"
│   └── Ações: Editar / Excluir
│
├── 📁 Categorias
│   ├── Lista de categorias em grid
│   ├── Contador de produtos
│   ├── Botão "Nova Categoria"
│   └── Ações: Editar / Excluir
│
└── 🛒 Pedidos
    ├── Lista completa de pedidos
    ├── Filtro por status
    ├── Detalhes do cliente
    ├── Itens do pedido
    └── Ações: Atualizar Status / Excluir
```

---

## Dicas de Uso

### Produtos
- Use URLs válidas do Pexels para imagens profissionais
- Preencha as especificações para informações detalhadas
- Marque produtos importantes como "Em Destaque"
- Atualize o status de estoque regularmente

### Categorias
- Use nomes descritivos e claros
- Mantenha o número de categorias organizado

### Pedidos
- Atualize o status dos pedidos para manter clientes informados
- Use os filtros para encontrar pedidos específicos rapidamente
- Visualize detalhes completos antes de atualizar status

---

## Segurança

- Mantenha suas credenciais seguras
- Não compartilhe o link de admin publicamente
- Use senhas fortes (mínimo 8 caracteres, letras e números)
- Faça logout após usar o painel em computadores públicos

---

## Voltar ao Catálogo

Para voltar ao catálogo público a qualquer momento:
1. Clique no botão **"Ver Catálogo"** no menu lateral do dashboard
2. Ou acesse: `http://localhost:5173/`

---

## Suporte

Se tiver problemas:
1. Verifique se está usando o email correto
2. Certifique-se de que a senha tem pelo menos 6 caracteres
3. Limpe o cache do navegador se houver problemas de login
4. Verifique a conexão com o banco de dados Supabase
