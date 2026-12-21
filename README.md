# NixBuy — Frontend

[![Next.js](https://img.shields.io/badge/Next.js-15.1.7-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2-764ABC?logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Sass](https://img.shields.io/badge/Sass-1.84-CC6699?logo=sass&logoColor=white)](https://sass-lang.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.IO-4-010101?logo=socketdotio&logoColor=white)](https://socket.io/)
[![Axios](https://img.shields.io/badge/Axios-1.7-5A29E4?logo=axios&logoColor=white)](https://axios-http.com/)
[![Node.js](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![GitLab CI](https://img.shields.io/badge/GitLab_CI-CD-FC6D26?logo=gitlab&logoColor=white)](https://docs.gitlab.com/ee/ci/)

Frontend application for the **NixBuy** marketplace: product and listing catalog, user accounts, real-time chat, reviews, and a seller dashboard.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Scripts](#scripts)
- [Project Structure](#project-structure)
- [Docker](#docker)
- [CI/CD](#cicd)
- [DevOps Guide](#devops-guide)

## Tech Stack

| Area | Technologies |
|------|--------------|
| Framework | Next.js 15 (App Router, `output: standalone`), React 19 |
| Language | TypeScript (strict) |
| State | Redux Toolkit, React Redux |
| Forms & validation | Formik, Yup |
| HTTP & realtime | Axios, Socket.IO Client |
| Styling | Sass (SCSS modules), normalize.css, Exo 2 and Roboto fonts |
| Integrations | VK ID, Telegram, Yandex SmartCaptcha, Yandex Metrika |
| Code quality | ESLint, Prettier, TypeScript |
| Infrastructure | Docker (multi-stage, Node 22 Alpine), GitLab CI/CD |

## Getting Started

### Requirements

- Node.js 22+
- npm

### Install and run

```bash
# 1. Clone the repository
git clone https://gitlab.com/nixbuy-dev/frontendreact.git
cd frontendreact

# 2. Install dependencies
npm ci

# 3. Create the local env file from the example
cp .env.example .env.local

# 4. Start the dev server
npm run dev
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Environment Variables

All variables are described in [`.env.example`](.env.example). Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser; the rest are server-only.

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_BASE_URL` | Base API URL |
| `NEXT_PUBLIC_DOMAIN_URL` | Frontend domain |
| `NEXT_PUBLIC_SOCKET_URL` | WebSocket server URL (chat) |
| `NEXT_PUBLIC_VK_CLIENT_ID` | VK ID client ID |
| `NEXT_PUBLIC_TELEGRAM_BOT_NAME` | Telegram bot name used for authorization |
| `NEXT_PUBLIC_SMARTCAPTCHA_SITE_KEY` | Yandex SmartCaptcha site key |
| `NEXT_PUBLIC_CLOUDFLARE_CLIENT` | Cloudflare Turnstile site key |
| `NEXT_PUBLIC_YANDEX_METRIKA_ID` | Yandex Metrika counter ID |
| `NEXT_IMAGES_REMOTE_HOST` | Host for remote images in `next/image` |

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the dev server on `0.0.0.0:3000` |
| `npm run build` | Production build |
| `npm run start` | Run the production build |
| `npm run lint` | Run ESLint |

## Project Structure

```
src/
├── api/          # API requests and endpoint paths (API_PATHS)
├── app/          # App Router routes (pages, layouts, API routes)
├── assets/       # Fonts, icons, images, global styles
├── components/   # Reusable UI components
├── constants/    # Application constants
├── hooks/        # Custom hooks (auth, socket, click outside, etc.)
├── services/     # Services (chat WebSocket client)
├── store/        # Redux store, slices, hooks
├── types/        # TypeScript types
└── utils/        # Utilities (dates, formatting, error mapping)
```

## Docker

The image is built in three stages: install dependencies, build Next.js, and a minimal runtime image on Node 22 Alpine running as a non-root user.

```bash
docker build -t nixbuy-frontend -f Dockerfile .
docker run -p 3000:3000 nixbuy-frontend
```

> A `.env` file must exist in the project root when building the image (see [Environment Variables](#environment-variables)).

## CI/CD

The pipeline is defined in [`.gitlab-ci.yml`](.gitlab-ci.yml) and has two stages:

| Stage | What it does |
|-------|--------------|
| `build` | Creates `.env` from a CI/CD variable, builds the Docker image, and pushes it to the GitLab Container Registry. Branch `dev` targets the dev environment; `main` targets production. |
| `deploy` | Connects to the server over SSH and restarts the frontend service with the new image. |

### Principles

1. All environment variables are stored in GitLab CI/CD and baked into the image at build time.
2. No configuration files (`.env`) are stored on the server.
3. A separate image is built for each environment (dev/prod).
4. The server only pulls and runs prebuilt images.

### Required GitLab CI/CD variables

Location: `Settings → CI/CD → Variables`.

**Deployment:**

| Name | Type | Description |
|------|------|-------------|
| `SSH_PRIVATE_KEY` | File/Variable | Private SSH key for connecting to the servers |
| `SSH_KNOWN_HOSTS` | Variable | SSH host fingerprints of the servers (`ssh-keyscan <hostname>`) |
| `DEV_SERVER_HOST` | Variable | Hostname or IP of the dev server |
| `PROD_SERVER_HOST` | Variable | Hostname or IP of the production server |

**Application environment:**

| Name | Type | Description |
|------|------|-------------|
| `ENV_DEV_CONTENT` | File | Full contents of the `.env` file for dev |
| `ENV_PROD_CONTENT` | File | Full contents of the `.env` file for prod |

Example `ENV_DEV_CONTENT`:

```env
NODE_ENV=development
API_URL=https://dev-api.nixbuy.com
FRONTEND_URL=https://dev.nixbuy.com
SOCKET_HOST=https://dev-api.nixbuy.com
PORT=3000
```

Example `ENV_PROD_CONTENT`:

```env
NODE_ENV=production
API_URL=https://api.nixbuy.com
FRONTEND_URL=https://nixbuy.com
SOCKET_HOST=https://api.nixbuy.com
PORT=3000
```

### How variables are loaded in the container

The Dockerfile exports variables from `.env` during the build to validate the file. The application reads them from `/app/.env`, which Node.js and Next.js load automatically.

> **Note:** `export` in a `RUN` layer does not affect the final container, because each `RUN` instruction runs in its own container.

### Adding or changing variables

1. Open `Settings → CI/CD → Variables` in GitLab.
2. Find `ENV_DEV_CONTENT` and/or `ENV_PROD_CONTENT`.
3. Add a new `KEY=VALUE` line or change an existing one.
4. Save and trigger a new pipeline. The changes apply only to the newly built image.

## DevOps Guide

### Server requirements

- Docker and Docker Compose
- SSH access with key authentication
- Working directory `/home/ubuntu/app` containing `docker-compose.yml`

### Initial setup

1. Add all variables from [Required GitLab CI/CD variables](#required-gitlab-cicd-variables) to GitLab CI/CD.
2. Make sure Docker and Docker Compose are installed on the server.
3. Configure SSH access to the server.
4. Create the project directory on the server.
5. Place an up-to-date `docker-compose.yml` on the server.

### Deployment

The deploy job passes only three variables to the server:

- `FRONTEND_VERSION` — Docker image version
- `ENVIRONMENT` — environment (`dev` / `prod`)
- `DOMAIN` — domain name used for routing

All other variables are already baked into the image.

### Troubleshooting

1. Check the build logs in GitLab CI/CD.
2. Check the contents of `.env` in the build logs.
3. Check the variables inside the running container:

   ```bash
   docker exec -it app-frontend-1 /bin/sh -c "cat /app/.env"
   ```
