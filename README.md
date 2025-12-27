# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Docker

Run the full stack locally with Docker:

1. Ensure Docker Desktop is installed and running.
2. Optionally create a `.env` file in the project root with any secrets:

```
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_CURRENCY=zar
REACT_APP_ENABLE_BUY_BUTTON=false
REACT_APP_USE_SERVER_STRIPE_CONFIG=false
```

3. Build and start containers:

```
docker compose up --build
```

- Frontend dev server: `http://localhost:3000/`
- Backend API: `http://localhost:8000/api/`

Notes:
- The backend runs Django dev server and uses SQLite by default.
- CORS is configured for localhost ports 3000/3001/3002.
- JWT auth endpoints: `/api/auth/register/`, `/api/auth/login/`, `/api/auth/refresh/`, `/api/auth/profile/`.
- Products and Reviews are managed in Django Admin: `/admin/`.
## Deployment: Ensure Admin Data Shows on Frontend

To make sure items you add in the Django admin appear on the deployed site:

- Deploy the backend and expose it publicly (e.g., `https://your-backend.example.com`).
- Configure Django with environment variables:
  - `DJANGO_ALLOWED_HOSTS` set to your backend host(s).
  - `DJANGO_CORS_ALLOWED_ORIGINS` includes your Netlify site (e.g., `https://your-site.netlify.app`).
  - `DJANGO_CSRF_TRUSTED_ORIGINS` includes your Netlify site.
- Point the frontend to the backend API:
  - Option A (runtime): Edit `public/env.js` and set `API_BASE_URL` to your backend API base, e.g., `"https://your-backend.example.com/api"`.
  - Option B (build-time): In Netlify → Site settings → Build & deploy → Environment, set `REACT_APP_API_URL` to `https://your-backend.example.com/api`.

Notes
- The frontend auto-absolutizes relative image paths from the backend (e.g., `/media/...`) to the backend origin, so product images uploaded via admin will display correctly.
- SPA routing is configured via `public/_redirects` (`/* /index.html 200`).
- If you use Stripe, set `REACT_APP_STRIPE_PUBLISHABLE_KEY` or enable `REACT_APP_USE_SERVER_STRIPE_CONFIG` and expose `/api/stripe-config/`.
## Docker Compose (Local)

Build and run both services:

```powershell
docker compose up --build
```

- Frontend: `http://localhost:3000/`
- Backend Admin: `http://localhost:8000/admin/`
- Backend API: `http://localhost:8000/api/`

Environment variables supported via `.env` or shell:
- `REACT_APP_API_URL` (optional; defaults to `http://localhost:8000/api` in dev)
- `REACT_APP_STRIPE_PUBLISHABLE_KEY`, `REACT_APP_USE_SERVER_STRIPE_CONFIG`
- `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_CURRENCY`

## Kubernetes (Minikube)

1) Start Minikube and enable ingress:

```powershell
minikube start --driver=docker
minikube addons enable ingress
```

2) Build images inside Minikube:

```powershell
minikube image build -t zanis-backend:dev -f backend/Dockerfile backend
minikube image build -t zanis-frontend:prod -f frontend/Dockerfile.nginx frontend
```

3) Deploy manifests:

```powershell
kubectl apply -k k8s
kubectl get pods -n zanis-eatery
kubectl get svc -n zanis-eatery
kubectl get ingress -n zanis-eatery
```

4) Map `zanis.local` to Minikube IP in your hosts file (Windows):

```text
<minikube-ip>   zanis.local
```

Access:
- Frontend: `http://zanis.local/`
- Admin: `http://zanis.local/admin/`
- API: `http://zanis.local/api/`
- Media (uploads): `http://zanis.local/media/...`

Notes:
- Ingress now routes `/`, `/api`, `/admin`, and `/media` to the correct services.
- Frontend reads runtime `env.js` via ConfigMap `frontend-env` with `API_BASE_URL: "/api"`.

## Netlify + ngrok (Option 1: temporary public backend)

To make your deployed frontend reach your local backend, use a tunnel (ngrok) and proxy requests via Netlify. This keeps the frontend on the site origin and forwards `/api` and `/media` to your local Django.

- Install ngrok (Windows):
  - `winget install --id Ngrok.Ngrok --silent`
  - Or download from `https://ngrok.com/download` and ensure `ngrok.exe` is on your `PATH`.
- Set authtoken (from your ngrok dashboard):
  - `ngrok config add-authtoken <YOUR_AUTHTOKEN>`
- Start the tunnel to your local backend:
  - In `c:\Users\Admin\Zani's_Eatery\backend`: `ngrok http 8000`
  - Copy the public URL shown (e.g., `https://<id>.ngrok.io`).
- Backend settings:
  - `ALLOWED_HOSTS` now accepts any `*.ngrok.io` when `DEBUG=True` (already patched).
  - CORS is not needed when using Netlify proxy, CSRF is relaxed for Netlify by default (`https://*.netlify.app`).
- Frontend proxy (Netlify):
  - Edit `public/_redirects` and uncomment the lines, replacing `your-backend.example.com` with your ngrok host:
    - `/api/* https://<id>.ngrok.io/api/:splat 200`
    - `/media/* https://<id>.ngrok.io/media/:splat 200`
    - Keep `/*    /index.html   200` at the end.
- Deploy the frontend to Netlify:
  - Push your changes or trigger a deploy so `_redirects` takes effect.
- Verify:
  - Visit your Netlify site, open `/menu` and ensure products and images (served from `/media/...`) render.
  - Admin remains at your local backend `http://localhost:8000/admin/` and is not exposed via Netlify.

Notes:
- When you stop ngrok, the URL changes next time; update `public/_redirects` with the new host and redeploy.
- For a stable public backend, follow the production hosting route instead (Render/Railway/Fly.io or VPS), and point `_redirects` to that domain.
