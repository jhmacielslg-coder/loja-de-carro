# LOJA DE CARRO — Projeto Base para Revendas e Concessionárias

Projeto base com back-end **WebVehicles** adaptado para **PostgreSQL (Supabase)** e front-end em **React + Vite** com tema vitrine escuro/vermelho, painel completo para Lojas, área de Clientes e Assistente Virtual custo zero conectado ao estoque real.

## Estrutura

```text
LOJA DE CARRO/
├── backend/   # API REST Node.js + Express + Sequelize (PostgreSQL) + JWT + Bcrypt + Multer
└── frontend/  # Vitrine responsiva + Painel do Lojista + Perfil do Cliente + Assistente Virtual
```

## Como clonar para um novo cliente (Nova Loja)

1. Copie a pasta `LOJA DE CARRO` e renomeie para o nome da loja cliente (ex.: `Loja_Exemplo_Motors`).
2. Personalize a identidade visual em `frontend/src/config/storeConfig.js` (nome da loja, slogan, categorias, banners, WhatsApp e FAQ).
3. Configure `backend/.env` apontando para o PostgreSQL da Supabase do cliente (ou um `DB_SCHEMA` dedicado).

## Configuração da Supabase (Plano Gratuito)

O plano gratuito da Supabase permite **até 2 projetos ativos simultâneos** (projetos pausados não contam no limite).

* **Opção A — Projeto dedicado por loja cliente:** ao fechar com um cliente real, crie o projeto Supabase na conta da própria loja cliente e coloque a `DATABASE_URL` (Session pooler) e as chaves do Storage (`SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`) no `backend/.env`.
* **Opção B — Isolar lojas usando schemas no mesmo projeto:** se quiser testar várias lojas em um único projeto PostgreSQL existente, basta definir um `DB_SCHEMA` diferente em cada cópia no `backend/.env` (ex.: `DB_SCHEMA=loja_alpha`). As imagens no bucket da Supabase também são separadas automaticamente por pasta com o nome do `DB_SCHEMA`.

### Upload de fotos em produção (Supabase Storage)

Quando `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estão configuradas no `backend/.env` (e nas variáveis de ambiente do Render), o back-end cria automaticamente o bucket público (`SUPABASE_STORAGE_BUCKET`, padrão `vehicle-images`) caso não exista e salva todas as fotos de veículos e lojas na nuvem. Sem essas variáveis, o sistema usa o disco local (`backend/public/images`) como fallback.

Se você já tiver fotos salvas localmente em `backend/public/images` e quiser enviá-las para a Supabase atualizando o banco:
```bash
cd backend
npm run migrate-images
```

## Deploy em produção (Modelo padrão: Render + Vercel + Supabase)

1. **Back-end (Render):** Web Service com `Root Directory: backend`, `Build Command: npm install`, `Start Command: npm start` e as variáveis `DATABASE_URL` (Session pooler), `JWT_SECRET`, `DB_SCHEMA`, `FRONTEND_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `SUPABASE_STORAGE_BUCKET`.
2. **Front-end (Vercel):** Projeto Vite com `Root Directory: frontend`, `Build Command: npm run build`, `Output Directory: dist` e variável `VITE_API_URL` (tipo `Config`) apontando para a URL do Render.

## Executando localmente

### 1. Backend
```bash
cd backend
cp .env.example .env
# Preencha DATABASE_URL e JWT_SECRET no arquivo .env
npm install
npm run dev
```
Servidor da API em `http://localhost:5000`.

### 2. Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Vitrine disponível em `http://localhost:3000`.
