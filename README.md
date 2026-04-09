# Angular + NestJS Todo App

A full-stack todo application built with Angular (frontend) and NestJS (backend), connected to a PostgreSQL database and fully containerized with Docker.

![Todo App Preview](./screenshot/preview.png)

## Overview

- **Frontend**: Angular 21
- **Backend**: NestJS REST API with TypeORM for database operations
- **Database**: PostgreSQL
- **Infrastructure**: Docker & Docker Compose for containerized deployment

## Quick Start (Docker)

### 1. Run with Docker Compose

```bash
docker-compose up --build
```

This command will:
- Build the backend image
- Build the frontend image
- Start PostgreSQL database
- Start the NestJS backend on port 3000
- Start the Angular frontend on port 4200

### 2. Access the Application

- **Frontend**: http://localhost:4200
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health
- **Swagger**: http://localhost:3000/api

### 3. Stop Services

```bash
docker-compose down
```

To also remove volumes:
```bash
docker-compose down -v
```

---

## Local Development (Without Docker)

### Backend Setup

```bash
cd todo-app-backend

# Install dependencies
pnpm install

# Configure environment (copy .env.example to .env if needed)
# Update database credentials in .env if different from defaults

# Run in development mode
pnpm run start:dev
```

**Backend runs on**: http://localhost:3000

### Frontend Setup

```bash
cd todo-app-frontend

# Install dependencies
pnpm install

# Development server
pnpm start

# Or build for production
pnpm run build
```

**Frontend runs on**: http://localhost:4200


## API Endpoints

## Swagger
- `http://localhost:3000/api`

### Health Check
- `GET /health` - Server health status

### Todos (Subject to implementation)
- `GET /todos` - List all todos
- `POST /todos` - Create a new todo
- `GET /todos/:id` - Get a specific todo
- `PATCH /todos/:id` - Update a todo
- `DELETE /todos/:id` - Delete a todo
