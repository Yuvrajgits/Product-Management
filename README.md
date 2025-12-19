# FastAPI + React Product Store

A simple, lightweight tracking and management app: FastAPI backend (SQLAlchemy + PostgreSQL) with a React frontend (Create React App). Use it to track, manage and organize products with a small CRUD UI.

## Features
- FastAPI CRUD endpoints for products
- SQLAlchemy models and DB initialization
- React frontend with add/edit/delete UI
 - React frontend with add/edit/delete UI (form-driven tracking and management)
- CORS configured for localhost:3000

## Prerequisites
- Python 3.10+ (use your virtualenv)
- Node.js 18+ and npm
- PostgreSQL (optional — see SQLite dev switch)

## Backend setup (Windows)
1. Create and activate virtualenv (you already have `myenv`):

```powershell
python -m venv myenv
.\myenv\Scripts\Activate.ps1
```

2. Install Python dependencies:

```powershell
pip install -r requirements.txt
```

3. Configure the database URL in `database.py` if needed. Example (Postgres with encoded `@` in password):

```py
db_url = "postgresql://postgres:YourPassword%40123@localhost:5432/mydatabase"
```

4. Create the Postgres database if it doesn't exist (psql or pgAdmin):

```powershell
createdb -U postgres mydatabase
# or using psql:
psql -U postgres -c "CREATE DATABASE mydatabase;"
```

5. Start the FastAPI server:

```powershell
uvicorn main:app --reload
```

API endpoints:
- `GET /products` — list products
- `GET /products/{id}` — get a product
- `POST /products` — create (send JSON without `id`)
- `PUT /products/{id}` — update
- `DELETE /products/{id}` — delete

## Frontend setup
1. Install node modules:

```bash
cd frontend
npm install
```

2. Start the dev server:

```bash
npm start
```

Open: `http://localhost:3000`

Notes:
- The frontend uses `proxy` in `frontend/package.json` to forward `/products` to the backend on port 8000.

Frontend usage (quick):
- The left panel contains a form to **add** new items (name, description, price, quantity).
- Click **Edit** on a product to load it into the form, modify fields and click **Update**.
- Click **Delete** to remove a product (confirmation required).
- The UI is intended as a simple project-tracking/management interface — you can extend fields and workflows as needed.

## Quick dev alternative: SQLite (no Postgres required)
If you want to avoid Postgres locally, replace `database.py` with the SQLite URL:

```py
# database.py
from sqlalchemy.orm import sessionmaker
from sqlalchemy import create_engine

engine = create_engine('sqlite:///./dev.db', connect_args={"check_same_thread": False})
session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
```

Then restart the backend; it will create `dev.db` and the tables.

## Troubleshooting
- 422 on POST: ensure frontend sends JSON matching the input model (no `id` for creation).
- 500 on DB ops: check DB URL, make sure Postgres is running and credentials/database match; install `psycopg2-binary` in the venv.
- CORS errors: confirm `allow_origins` includes `http://localhost:3000`.

## Recommended next steps
- Add `requirements.txt` (already included)
- Add `.env` support for credentials
- Add tests and basic CI

## License
MIT
