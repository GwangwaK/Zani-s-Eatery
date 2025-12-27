# Kubernetes Deployment (Minikube on Windows)

This folder contains Kubernetes manifests to run the app locally:

- Namespace: `zanis-eatery`
- Backend: Deployment + Service on port `8000`
- Frontend: Deployment + Service on port `3000`
- Frontend (prod): nginx image on port `80`
- Ingress: routes `zanis.local` host to frontend (`/`) and backend (`/admin`, `/api`)

## Prerequisites

- Install Minikube and kubectl
- Recommended: Docker Desktop for the Minikube driver

## Start Minikube

```powershell
minikube start --driver=docker
minikube addons enable ingress
```

## Build Images inside Minikube

Option A (recommended): use Minikube image build

```powershell
minikube image build -t zanis-backend:dev -f backend/Dockerfile backend
minikube image build -t zanis-frontend:dev -f frontend/Dockerfile frontend
minikube image build -t zanis-frontend:prod -f frontend/Dockerfile.nginx frontend
```

Option B: use Docker Desktop with Minikube’s Docker env

```powershell
minikube -p minikube docker-env | Invoke-Expression
docker build -t zanis-backend:dev -f backend/Dockerfile backend
docker build -t zanis-frontend:dev -f frontend/Dockerfile frontend
docker build -t zanis-frontend:prod -f frontend/Dockerfile.nginx frontend
```

## Deploy Manifests

```powershell
kubectl apply -k k8s
kubectl get pods -n zanis-eatery
kubectl get svc -n zanis-eatery
kubectl get ingress -n zanis-eatery
```

## Map Hostname

Get Minikube IP and add a hosts entry:

```powershell
minikube ip
# Suppose it returns 192.168.49.2
```

Edit `C:\Windows\System32\drivers\etc\hosts` (as Administrator) and add:

```
192.168.49.2   zanis.local
```

## Access the App

- Frontend: http://zanis.local/
- Backend Admin: http://zanis.local/admin/
- Backend API: http://zanis.local/api/

## Configure Secrets

Update `k8s/secret.yaml` with your Stripe credentials before deploying.

## Notes

- Backend runs `python manage.py runserver 0.0.0.0:8000` for local dev in Minikube.
- Frontend production image serves static files via nginx on port 80.
- Runtime config: frontend reads `window.__ENV` from `env.js` mounted via the `frontend-env` ConfigMap. Update `API_BASE_URL` there if needed.
- Ensure frontend makes API requests using `/api/...` so Ingress routes correctly.
- If you see 404s on `/api` or `/admin`, confirm the Ingress is enabled and rules are present.
- Health checks: readiness/liveness probes are configured for both services.
- Persistence: backend mounts a PVC at `/app/db.sqlite3` to persist the SQLite database.