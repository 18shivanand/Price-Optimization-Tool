# Price Optimization Tool

A full-stack web app for product management, demand forecasting, and price optimization.

## Tech Stack
- Backend: Flask, SQLAlchemy, PostgreSQL (optional), JWT Auth, Marshmallow, Flask-Migrate
- Frontend: React (Vite + TypeScript), React Router, Recharts
- DB: PostgreSQL

## Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL 14+
- PowerShell (Windows)

## Environment
Create a `.env` in `backend/` based on `.env.example`.

```
FLASK_ENV=development
SECRET_KEY=change-me
JWT_SECRET_KEY=change-me-too
# For local quick start (SQLite)
DATABASE_URL=sqlite:///dev.db
CORS_ORIGINS=http://localhost:5173
```

## Backend Setup
```
cd backend
python -m venv .venv
. .venv/Scripts/Activate.ps1
pip install -r requirements.txt
python -m flask --app app:create_app db init
python -m flask --app app:create_app db migrate -m "init"
python -m flask --app app:create_app db upgrade
python seed.py
python -m flask --app app:create_app run --host 0.0.0.0 --port 5000
```

## Frontend Setup
```
cd frontend
npm install
npm run dev -- --host
```

## Default Roles
- admin: full access
- supplier: manage products
- buyer: read-only

## API Overview
- Auth: `/api/auth/register`, `/api/auth/login`, `/api/auth/verify`
- Products: `/api/products` CRUD, `/api/products/search`
- Pricing: `/api/pricing/forecast`, `/api/pricing/optimize`

## Notes
- Email verification is simulated via a verification token returned on register; call `/api/auth/verify?token=...` or use `?email=...`.
- Basic price-demand model is linear for demo purposes.
