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

* **Opção A — Projeto dedicado por loja cliente:** ao fechar com um cliente real, crie o projeto Supabase na conta da própria loja cliente e coloque a `DATABASE_URL` no `backend/.env`.
* **Opção B — Isolar lojas usando schemas no mesmo projeto:** se quiser testar várias lojas em um único projeto PostgreSQL existente, basta definir um `DB_SCHEMA` diferente em cada cópia no `backend/.env` (ex.: `DB_SCHEMA=loja_alpha`).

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
