# Instruções de Deploy - Hostinger

## ✅ Pré-requisitos Concluídos
- Supabase configurado e banco de dados funcionando
- Produtos cadastrados no banco
- Build do projeto gerado na pasta `dist/`

## 📤 Como Fazer Upload na Hostinger

### Opção 1: Via File Manager (Mais Fácil)

1. **Acesse o hPanel da Hostinger**
   - Entre no painel de controle da Hostinger
   - Vá em "Arquivos" → "Gerenciador de Arquivos"

2. **Navegue até a pasta public_html**
   - Localize a pasta `public_html` (ou `public_html/seudominio.com`)
   - Delete todos os arquivos antigos dessa pasta

3. **Faça upload dos arquivos**
   - Selecione e faça upload de TODOS os arquivos da pasta `dist/`:
     - `index.html`
     - pasta `assets/` (com todos os arquivos dentro)
     - `manifest.json`
     - `sw.js`

4. **Configure as variáveis de ambiente**
   - No hPanel, vá em "Avançado" → "Variáveis de Ambiente"
   - Adicione as variáveis:
     ```
     VITE_SUPABASE_URL=https://dznztizaafgmfnzqtfay.supabase.co
     VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImR6bnp0aXphYWZnbWZuenF0ZmF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxMjY2MTQsImV4cCI6MjA4NTcwMjYxNH0.C4d3g5OlBiFwGwx6PDid42VYVYzp9tfc_SkKBAdI4dk
     ```

### Opção 2: Via FTP (FileZilla)

1. **Configure o FTP**
   - No hPanel, vá em "Arquivos" → "Contas FTP"
   - Anote: Host, Usuário, Porta e Senha

2. **Conecte via FileZilla**
   - Abra o FileZilla
   - Conecte usando as credenciais do passo 1

3. **Faça upload**
   - Navegue até `public_html` no lado direito
   - Arraste todos os arquivos da pasta `dist/` para lá

### Opção 3: Via Git (Recomendado para Profissionais)

1. **No hPanel, vá em "Avançado" → "Git"**
2. **Clone ou conecte seu repositório**
3. **Configure o build automático**

## 🔧 Configuração Adicional

### Criar arquivo .htaccess (Para SPA)

Na pasta `public_html`, crie um arquivo `.htaccess` com o conteúdo:

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>
```

Isso garante que as rotas do React funcionem corretamente.

## 🌐 Configurar Domínio

1. No hPanel, vá em "Domínios"
2. Aponte seu domínio para a pasta onde fez o upload
3. Aguarde a propagação do DNS (até 24h, mas geralmente 1-2h)

## 🔐 Supabase - Configurações de Segurança

1. **Acesse o Dashboard do Supabase**
   - Entre em: https://supabase.com/dashboard

2. **Configure o domínio permitido**
   - Vá em "Settings" → "API"
   - Em "Site URL", adicione: `https://seudominio.com`
   - Em "Redirect URLs", adicione: `https://seudominio.com/**`

## ✅ Teste Final

Após o upload, acesse seu domínio e verifique:
- [ ] Site carrega corretamente
- [ ] Produtos aparecem na home
- [ ] Filtros funcionam
- [ ] Carrinho funciona
- [ ] Login funciona (se configurado)

## 🆘 Problemas Comuns

**Site mostra página em branco:**
- Verifique se todos os arquivos da pasta `dist/` foram enviados
- Verifique o arquivo `.htaccess`

**Produtos não aparecem:**
- Verifique se as variáveis de ambiente foram configuradas
- Verifique no console do navegador (F12) se há erros

**Erro CORS:**
- Configure o domínio no Supabase (passo acima)

## 📞 Suporte

Se precisar de ajuda, me mande mensagem com:
- URL do site
- Prints de qualquer erro no console (F12)
- Descrição do problema
