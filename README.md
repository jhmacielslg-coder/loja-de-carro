# LOJA DE CARRO — Projeto Base para Revendas e Concessionárias

Projeto base com back-end **WebVehicles** em **Node.js + Express + Sequelize (PostgreSQL + Supabase Storage)** e front-end em **React + Vite**, com vitrine responsiva, Painel do Lojista, área de Clientes, simulador de financiamento e Assistente Virtual conectado ao estoque real.

---

## Estrutura do Projeto

```text
LOJA DE CARRO/
├── backend/                     # API REST Node.js + Express + Sequelize + JWT + Bcrypt + Multer + Supabase Storage
│   ├── src/
│   │   ├── controllers/         # ClientController, StoreController, VehicleController
│   │   ├── models/              # Client, Store, Vehicle
│   │   ├── routes/              # ClientRoutes, StoreRoutes, VehicleRoutes
│   │   ├── utils/
│   │   │   ├── image-upload.js  # Multer em memória (PNG, JPG, JPEG, WEBP até 5MB)
│   │   │   └── storage.js       # Upload/exclusão no Supabase Storage (ou disco local em fallback)
│   │   ├── db.js                # Conexão PostgreSQL com SSL automático e suporte a DB_SCHEMA
│   │   ├── seed.js              # Popula loja e veículos de demonstração
│   │   └── migrate-images.js    # Migra fotos locais de backend/public/images para a Supabase
│   ├── app.js                   # Servidor Express + rota /health + CORS + auto-sync do schema
│   └── .env.example             # Modelo das variáveis de ambiente do back-end
├── frontend/                    # Vitrine React + Vite
│   ├── public/banners/          # Banners da vitrine (banner-01..04 web e mobile em .webp)
│   ├── src/config/storeConfig.js# Identidade da loja (nome, cidade, WhatsApp, slides, FAQ)
│   └── .env.example             # Modelo da variável VITE_API_URL
├── iniciar-sistema.bat          # Atalho Windows para subir backend (5000) e frontend (3000) juntos
└── README.md
```

---

## Checklist Completo: Clonar e Publicar para um Novo Cliente

Siga esta ordem exata ao criar uma nova loja a partir desta pasta modelo.

### Passo 1 — Copiar a pasta e renomear para o cliente
1. Copie a pasta `LOJA DE CARRO` e renomeie para o nome da nova loja (ex.: `Loja_Exemplo_Motors`).
2. **Importante ao copiar:** se a pasta copiada tiver uma subpasta oculta `.git/`, **apague a pasta `.git/` da cópia** antes de criar o novo repositório no GitHub do cliente (para não misturar o histórico com o projeto modelo).
3. Edite **`frontend/src/config/storeConfig.js`**:
   - `brandName`, `brandHighlight`, `tagline`, `city` *(o título da aba do navegador usa esses campos automaticamente)*
   - `whatsappNumber`, `whatsappDisplay`, `instagramUrl`, `telegramUrl`
   - `consultants`, `heroSlides`, `benefits`, `assistantFaq`
4. *(Opcional)* Troque os arquivos de banner em **`frontend/public/banners/`** (`banner-01-web.webp`, `banner-01-mobile.webp`, etc.) mantendo os caminhos em `storeConfig.js`.
5. *(Opcional)* Atualize o ícone/letra do favicon e título inicial em **`frontend/index.html`**.
6. *(Opcional)* Se for usar dados iniciais via `npm run seed`, personalize nome, e-mail e CNPJ padrão em **`backend/src/seed.js`**.
7. *(Opcional)* Atualize `"name"` em **`backend/package.json`** e **`frontend/package.json`** se desejar.

---

### Passo 2 — Configurar a Supabase (Banco + Storage)

> O plano gratuito da Supabase permite **até 2 projetos ativos simultâneos** (projetos pausados não contam).

* **Opção A — Projeto dedicado por cliente (recomendado para cliente final):** crie um projeto Supabase na conta do cliente.
* **Opção B — Várias lojas no mesmo projeto Supabase (testes/demos):** defina um `DB_SCHEMA` diferente para cada cópia (ex.: `DB_SCHEMA=loja_alpha`). O sistema cria o schema no PostgreSQL automaticamente e também separa as fotos no bucket por pasta com o nome do `DB_SCHEMA`.

#### O que copiar no painel da Supabase:
1. Clique em **Connect** (no topo do projeto) → **Type: `URI`** → em **Connection Method**, selecione **`Session pooler`** *(não use Direct connection, pois ela usa IPv6 por padrão e falha no plano grátis do Render)*.
   - Copie a string (`...pooler.supabase.com:5432/postgres`) e substitua `[YOUR-DATABASE-PASSWORD]` (sem os colchetes) pela senha do banco. Essa será sua **`DATABASE_URL`**.
2. Vá em **Project Settings** (engrenagem) → **Data API** (ou use a URL base do projeto): copie a **Project URL** (`https://SEU_PROJETO.supabase.co`). Essa será sua **`SUPABASE_URL`**.
3. Vá em **Project Settings** → **API Keys**:
   - Copie a chave **`Secret`** (começa com `sb_secret_...`) **ou** vá em *Legacy anon, service_role API keys* e copie a **`service_role`**.
   - **Atenção:** não use a chave `Publishable` (`sb_publishable_...`), pois ela não tem permissão de upload/criação de bucket.
4. **Bucket de imagens:** não é necessário criar manualmente; o back-end cria automaticamente o bucket público definido em `SUPABASE_STORAGE_BUCKET` (padrão: `vehicle-images`) no primeiro upload.

---

### Passo 3 — Subir o código da nova loja no GitHub

1. Crie um **repositório vazio** no GitHub (não marque *Add README* nem *.gitignore*).
2. Abra o terminal na raiz da pasta da nova loja e rode:
   ```powershell
   git init
   git status
   ```
   > Confira no `git status` que `.env`, `node_modules/` e `dist/` **não** aparecem (o `.gitignore` já bloqueia esses arquivos para proteger senhas).
3. Envie para o GitHub:
   ```powershell
   git add .
   git commit -m "Versao inicial da loja"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git
   git config http.sslbackend openssl
   git push -u origin main
   ```
   > O comando `git config http.sslbackend openssl` evita o erro `schannel: SEC_E_UNTRUSTED_ROOT` no Windows.

---

### Passo 4 — Publicar o Back-end no Render

> **Importante:** o `backend/` é um servidor Node/Express contínuo e **não** deve ser publicado na Vercel (na Vercel dá erro `500 FUNCTION_INVOCATION_FAILED`). Publique o `backend/` no **Render** (ou Railway/VPS).

1. Acesse [render.com](https://render.com) → **New + → Web Service** → conecte o repositório do GitHub da nova loja.
2. Preencha os campos:
   - **Language:** `Node`
   - **Branch:** `main`
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Compute / Instance Type:** `Free`
3. Em **Environment Variables**, adicione os **valores reais** na coluna **VALUE** (não repita o nome da variável):

| KEY | VALUE (exemplo) |
| :--- | :--- |
| `DATABASE_URL` | `postgresql://postgres.SEU_PROJETO:SUA_SENHA@aws-1-sa-east-1.pooler.supabase.com:5432/postgres` |
| `JWT_SECRET` | *(uma senha longa e aleatória exclusiva desta loja)* |
| `DB_SCHEMA` | `public` *(ou o schema exclusivo da loja, ex.: `loja_alpha`)* |
| `FRONTEND_URL` | `https://URL-DA-LOJA.vercel.app` *(sem `/` no final; pode atualizar após o Passo 5)* |
| `SUPABASE_URL` | `https://SEU_PROJETO.supabase.co` |
| `SUPABASE_SERVICE_ROLE_KEY` | `sb_secret_...` *(ou `service_role`)* |
| `SUPABASE_STORAGE_BUCKET` | `vehicle-images` |

4. Clique em **Deploy web service** e aguarde o selo verde **Live**.
5. Teste abrindo `https://SUA-URL-DO-RENDER.onrender.com/health` (deve retornar `{"status":"ok","schema":"..."}`) e confira em **Logs** no Render se aparece:
   - `Banco PostgreSQL conectado (schema: ...)`
   - `Servidor iniciado na porta ... | Imagens: Supabase Storage (bucket: vehicle-images)`

---

### Passo 5 — Publicar o Front-end na Vercel

1. Acesse [vercel.com](https://vercel.com) → **Add New → Project** → importe o **mesmo repositório** do GitHub.
2. Antes ou depois da criação, confira em **Settings → Build and Deployment**:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Em **Settings → Environments → Production → Add Environment Variable**:
   - **Type:** selecione **`Config`** *(a Vercel bloqueia `Secret` em variáveis `VITE_*`)*
   - **Key:** `VITE_API_URL`
   - **Value:** `https://SUA-URL-DO-RENDER.onrender.com` *(sem barra `/` no final)*
4. Vá em **Deployments** → **`...`** → **Redeploy** (desmarque *Use existing Build Cache* se tiver acabado de mudar as configurações).
5. Copie a URL gerada pela Vercel (ex.: `https://sua-loja.vercel.app`) e confirme no **Render → Environment** que `FRONTEND_URL` está exatamente igual (sem `/` no final).
   - Se usar domínio próprio além do `.vercel.app`, separe por vírgula em `FRONTEND_URL`: `https://sua-loja.vercel.app,https://www.sualoja.com.br`.

---

## Executando Localmente

### Opção rápida (Windows)
Dê dois cliques em **`iniciar-sistema.bat`** (depois de já ter criado os `.env` e rodado `npm install` em `backend/` e `frontend/`).

### Passo a passo manual

#### 1. Back-end
```bash
cd backend
cp .env.example .env
# Preencha DATABASE_URL, JWT_SECRET e (opcional) SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```
API disponível em `http://localhost:5000`.

* **Popular dados de demonstração (opcional):**
  ```bash
  cd backend
  npm run seed
  ```
* **Migrar fotos locais antigas (`backend/public/images`) para a Supabase Storage:**
  ```bash
  cd backend
  npm run migrate-images
  ```

#### 2. Front-end
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Vitrine disponível em `http://localhost:3000`.

---

## Solução Rápida de Problemas Comuns

| Sintoma / Erro | Causa | Solução |
| :--- | :--- | :--- |
| `500 FUNCTION_INVOCATION_FAILED` na Vercel | Subiu a raiz ou o `backend` na Vercel | Em **Settings → Build and Deployment**, defina **Root Directory** como `frontend` e **Framework Preset** como `Vite`; suba o `backend` no Render. |
| `visibility: secret` erro na Vercel ao salvar `VITE_API_URL` | Variáveis `VITE_*` são públicas no bundle | No modal **Add Environment Variable**, mude **Type** de `Secret` para **`Config`**. |
| Erro de conexão com banco no Render (`ENETUNREACH` / timeout) | `DATABASE_URL` usando Direct connection (IPv6) | Na Supabase (**Connect → URI**), troque o método para **`Session pooler`** (`pooler.supabase.com`). |
| Fotos dos carros não carregam no site publicado | Imagens salvas apenas em disco local ou sem Storage | Configure `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `SUPABASE_STORAGE_BUCKET` no Render e rode `npm run migrate-images` localmente se houver fotos antigas em `backend/public/images`. |
| Erro 401/403 ao subir fotos para Supabase | Chave `sb_publishable_...` usada por engano | Use a chave **`Secret` (`sb_secret_...`)** ou `service_role` em `SUPABASE_SERVICE_ROLE_KEY`. |
| Bloqueio de CORS no navegador | `FRONTEND_URL` no Render diferente da URL da Vercel | Confira `FRONTEND_URL` no Render (exato, com `https://` e sem `/` no final) e salve. |
| `schannel: SEC_E_UNTRUSTED_ROOT` no `git push` | Certificado raiz no Windows com backend `schannel` | Rode `git config http.sslbackend openssl` na pasta do projeto e tente `git push` novamente. |
| Demora de ~50s no primeiro carregamento do site | Plano Free do Render hiberna por inatividade | Comportamento normal do plano gratuito ao acordar a instância. |
