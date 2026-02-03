# 🚀 Deploy Rápido - 3 Passos

## 1️⃣ Acesse o File Manager da Hostinger
- Entre no hPanel da Hostinger
- Vá em "Arquivos" → "Gerenciador de Arquivos"
- Abra a pasta `public_html`

## 2️⃣ Faça Upload dos Arquivos
- Delete tudo que está dentro de `public_html`
- Faça upload de TODOS os arquivos da pasta `dist/`:
  - `.htaccess` (importante!)
  - `index.html`
  - `manifest.json`
  - `sw.js`
  - Pasta `assets/` completa

## 3️⃣ Configure o Supabase
- Acesse: https://supabase.com/dashboard
- Abra seu projeto
- Vá em "Settings" → "API"
- Em "Site URL", coloque: `https://seudominio.com`
- Em "Redirect URLs", adicione: `https://seudominio.com/**`

## ✅ Pronto!
Acesse seu domínio e o site estará no ar!

---

**Tem problemas?** Veja o arquivo `INSTRUCOES_DEPLOY.md` com detalhes completos.
