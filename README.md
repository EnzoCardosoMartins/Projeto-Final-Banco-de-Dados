# Sistema de Gestão de Incidentes de Segurança — SOC

Projeto final da disciplina de Banco de Dados (Universidade de Brasília — UnB).

## Arquitetura

- **Banco de Dados (`database/`):** MySQL 8.0 via Docker Compose com execução automática de:
  - `01_schema.sql`: 11 entidades principais + 3 tabelas associativas N:M (14 tabelas).
  - `02_routines.sql`: View `vw_incidentes_criticos_abertos`, Triggers `trg_escalar_incidente_critico_bi` e `trg_auditar_incidente_ai`, e Stored Procedure `sp_encerrar_incidente`.
  - `03_seed.sql`: Carga inicial em pt-BR com evidências binárias (`LONGBLOB`) válidas e hashes SHA-256.
- **Backend (`backend/`):** Python + FastAPI sem ORM, estruturado em camada explícita **DAO / Repository** (`backend/app/repositories/`) com SQL parametrizado via `mysql-connector-python`, modelos Pydantic (`backend/app/models/`) e rotas REST (`backend/app/routers/`).
- **Frontend (`frontend/`):** React + Vite + Tailwind CSS com tema escuro SOC e interface em português (pt-BR).

## Como Executar

### 1. Subir o MySQL 8.0
```bash
docker compose up -d
```
Para recriar o banco do zero (reexecutando os scripts em `database/`):
```bash
docker compose down -v
docker compose up -d
```

### 2. Iniciar o Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Documentação interativa da API (Swagger): `http://localhost:8000/docs`

### 3. Iniciar o Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Acesse a interface em: `http://localhost:5173`
