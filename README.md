# DevOps portfolio

My portfolio website, built as a full-stack application and deployed to AWS EC2 by GitHub Actions. Pushing to `main` tests the code, builds two Docker images and updates the live server.

## Key features

- **Attendance calculator:** enter classes held, classes attended and a target percentage. The backend works out how many classes can be skipped or must be attended.
- **Projects:** loaded from the backend and filtered by technology.
- **Contact form:** messages are checked and saved by the backend.
- **Running version:** the footer shows the commit that is live, so a deployment is easy to confirm.

## Technologies used

| Part | Technology |
| --- | --- |
| Frontend | React, Vite, nginx |
| Backend | Python, Flask, Gunicorn, SQLite |
| Containers | Docker, Docker Compose |
| CI/CD | GitHub Actions, GitHub Container Registry |
| Server | Ubuntu Linux on AWS EC2 |
| Network | AWS VPC, public subnet, internet gateway, security group, Elastic IP |

## Project structure

```
frontend/
  src/                    React components and styles
  nginx.conf.template     Serves the site and forwards /api to the backend
  Dockerfile
backend/
  app.py                  API routes
  attendance.py           Attendance calculation
  projects.py             Project list shown on the site
  tests/
  Dockerfile
.github/workflows/
  ci-cd.yml               Build, Docker images, deployment
docker-compose.yml        Runs both containers
.env.example              Settings for running locally
```

## How it works

```
Browser --port 80--> frontend container (nginx) --/api--> backend container (Flask) --> SQLite volume
```

Only the frontend is open to the internet. The backend can be reached only by the frontend, over Docker's private network.

| Request | Purpose |
| --- | --- |
| `GET /api/health` | Shows that the backend is running |
| `GET /api/version` | Commit that is running |
| `GET /api/projects?tech=Python` | Projects, with an optional filter |
| `POST /api/attendance` | Attendance calculation |
| `POST /api/messages` | Saves a contact message |

## Run it with Docker

```bash
cp .env.example .env
docker compose up --build -d
docker ps
```

Open http://localhost:8080. Stop it with `docker compose down`.

The same thing without Compose:

```bash
docker build -t portfolio-backend ./backend
docker build -t portfolio-frontend ./frontend
docker network create portfolio
docker run -d --name backend --network portfolio -v messages:/data portfolio-backend
docker run -d --name frontend --network portfolio -p 8080:80 portfolio-frontend
```

## Run it without Docker

```bash
# Terminal 1
cd backend
pip install -r requirements-dev.txt
pytest
python app.py

# Terminal 2
cd frontend
npm install
npm run dev
```

## Environment variables

| Variable | Used by | Meaning |
| --- | --- | --- |
| `WEB_PORT` | Compose | Port the site opens on |
| `REGISTRY`, `IMAGE_TAG` | Compose | Which images to run |
| `BACKEND_HOST`, `BACKEND_PORT` | Frontend container | Where nginx finds the backend |
| `PORT`, `DATABASE_PATH` | Backend container | Backend port and SQLite file |
| `VITE_API_URL` | Frontend build | API address, `/api` by default |

SQLite needs no username or password. The database file lives in a Docker volume, so messages are kept when the containers are replaced. It is never committed.

## Deployment

### 1. Create the AWS server

I created these in the AWS console, in the Sydney region (`ap-southeast-2`):

1. A **VPC** with one public subnet, a route table and an internet gateway.
2. A **security group** that opens two ports:
   - **80** for the website.
   - **22** for deployment over SSH. GitHub's runners have no fixed IP address, so this port is open to all addresses, but the server accepts only the SSH key and never a password.
3. A `t3.micro` **EC2 server** running Ubuntu 26.04, with this user data to install Docker when it first starts:

   ```bash
   #!/bin/bash
   apt-get update
   apt-get install -y docker.io docker-compose-v2
   usermod -aG docker ubuntu
   systemctl enable --now docker
   ```

4. An **Elastic IP**, so the address stays the same if the server is restarted.

### 2. Add the GitHub secrets

These go in the repository's Settings, under Secrets and variables, Actions.

| Secret | Value |
| --- | --- |
| `EC2_HOST` | Public IP address of the server |
| `EC2_SSH_KEY` | Private SSH key (the whole `.pem` file) |
| `EC2_KNOWN_HOSTS` | The server's public host key, so the workflow connects only to the right machine |

### 3. Push to main

The workflow in `.github/workflows/ci-cd.yml` has three jobs:

1. **Build and test the application:** runs the backend tests and builds the frontend.
2. **Create and push Docker images:** tags both images with the commit ID and pushes them to GitHub Container Registry.
3. **Deploy to AWS EC2:** starts the new containers on the server, then checks that the live site reports the new commit.

A failed job stops the ones after it, so broken code never reaches the server.

## Check the deployment

```bash
ssh -i devops-portfolio.pem ubuntu@<EC2_HOST>
docker ps
docker logs portfolio-backend
docker logs portfolio-frontend
```

Read saved contact messages:

```bash
docker exec portfolio-backend python -c "import sqlite3; print(*sqlite3.connect('/data/messages.db').execute('SELECT * FROM messages'), sep='\n')"
```

## Delete the AWS resources

AWS can charge while the server exists. When it is no longer needed, terminate the EC2 instance, release the Elastic IP, then delete the VPC.
