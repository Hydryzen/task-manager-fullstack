
# Full-Stack Project Manager

A full-stack project management application built with **React, Node.js, Express, and PostgreSQL**. Organize projects, manage tasks, track deadlines, and monitor productivity through a modern dark-themed dashboard.

## Screenshots

### Login
![Login Screen](./screenshots/login.png)

### Dashboard
![Dashboard](./screenshots/dashboard.png)

## Features

- **Authentication:** User registration and login with JWT-based authentication.
- **Project Management:** Create, view, and delete projects.
- **Task Management:** Create, edit, complete, and delete tasks associated with projects.
- **Task Priorities:** Organize tasks by low, medium, and high priority.
- **Due Dates:** Assign deadlines to tasks.
- **Calendar:** Visualize tasks and their deadlines in a monthly calendar.
- **Dashboard & Analytics:** Monitor task progress with dynamic charts and statistics.
- **Data Isolation:** Users can only access their own projects and tasks.

## Tech Stack

### Frontend
- React
- Vite
- Recharts
- Vanilla CSS

### Backend
- Node.js
- Express.js
- PostgreSQL
- JSON Web Tokens (JWT)
- Bcrypt

## Architecture

The project follows a modular full-stack architecture:

```text
react/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── routes/
│   ├── index.js
│   └── .env
│
├── frontend/
│   └── src/
│       ├── components/
│       ├── App.jsx
│       └── ...
│
├── database/
│   └── schema.sql
│
└── screenshots/
```

- **MVC-inspired backend:** Routes, controllers, and middleware are separated by responsibility.
- **REST API:** The frontend communicates with the backend through HTTP endpoints.
- **Relational database:** PostgreSQL manages users, projects, and tasks through foreign keys and constraints.
- **Authentication middleware:** Protected endpoints validate JWTs before allowing access to user data.

## Getting Started

### Prerequisites

- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the repository

```bash
git clone https://github.com/Hydryzen/REPOSITORY-NAME.git
cd REPOSITORY-NAME
```

Replace `REPOSITORY-NAME` with your actual GitHub repository name.

### 2. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE task_manager_db;
```

Execute the database schema from the project root:

```bash
psql -U postgres -d task_manager_db -f database/schema.sql
```

The SQL script creates the required tables, relationships, constraints, and indexes.

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/` with the following variables:

```env
PORT=3000

DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
DB_HOST=localhost
DB_PORT=5432
DB_NAME=task_manager_db

JWT_SECRET=your_secret_key
```

Start the backend:

```bash
node index.js
```

### 4. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL provided by Vite, usually:

```text
http://localhost:5173
```

## Security

- Passwords are hashed using Bcrypt before being stored.
- JWT authentication protects private API endpoints.
- Database queries use parameterized statements.
- Project and task operations are scoped to the authenticated user.

## Project Goals

This project was developed to practice and demonstrate full-stack development concepts, including:

- Building REST APIs with Express.
- Managing relational data with PostgreSQL.
- Implementing authentication and authorization.
- Developing reusable React components.
- Connecting frontend and backend applications.
- Structuring a maintainable full-stack codebase.

---

**Built with React, Node.js, Express, and PostgreSQL.**
