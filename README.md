# Network Defense Dashboard

Web dashboard for monitoring a corporate network: devices, security zones, alerts and users with security levels, plus a simulation module that replays attack scenarios.

## Parts
- `backend/` Django REST API with JWT auth. Apps: `users`, `network` (devices, zones, alerts, scanner), `simulation` (attack scenarios).
- `frontend/` React + Vite + Tailwind. Pages: Dashboard, Devices, Zones, Alerts, Users, Simulation.

## Run
```bash
cd backend
pip install -r requirements.txt
python manage.py migrate
python seed.py            # demo users and data (demo passwords, local use only)
python manage.py runserver

cd ../frontend
npm install
npm run dev
```
Set `DJANGO_SECRET_KEY` for anything beyond local use.

## Stack
Django, Django REST Framework, React, Vite, Tailwind CSS
