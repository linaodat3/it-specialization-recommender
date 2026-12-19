# IT Specialization Recommender

A full-stack web application that helps users explore IT specializations, identify areas of interest, and organize their learning journey through a personalized task plan.

## Tech Stack

**Frontend**
- Vue.js 3
- Vue Router
- Vite
- JavaScript

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

## Features

- User registration and login.
- JWT-based authentication.
- Browse available IT specializations.
- View specialization details.
- Submit preferences through a specialization form.
- Create, view, update, and delete learning tasks.
- Manage learning tasks through a dedicated learning plan.
- RESTful API architecture.
- Responsive frontend interface.

## Project Structure

```text
IT-Specialization-Recommender/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── models/
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── specializationRoutes.js
│   │   └── taskRoutes.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── views/
│   │   └── http-client.js
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## Requirements

- Node.js (22.18.0 or later, or 24.12.0 or later).
- npm.
- MongoDB database (MongoDB Atlas or a local MongoDB instance).

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/linaodat3/it-specialization-recommender.git
cd it-specialization-recommender
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
CLIENT_URL=http://localhost:5173
```

Replace the placeholder values with your own configuration. Do not commit your `.env` file or expose your database credentials or JWT secret.

Start the backend:

```bash
node server.js
```

The API runs at:

`http://localhost:3000`

### 3. Configure the frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, usually:

`http://localhost:5173`

## API Endpoints

Base URL: `http://localhost:3000`

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API availability |

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Not required |
| POST | `/api/auth/login` | Log in a user | Not required |

### Specializations

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/specializations` | Get all specializations | Not required |
| GET | `/api/specializations/:id` | Get a specialization by ID | Not required |
| POST | `/api/specializations` | Create a specialization | Required |
| PUT | `/api/specializations/:id` | Update a specialization | Required |
| DELETE | `/api/specializations/:id` | Delete a specialization | Required |

### Learning Tasks

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/tasks` | Get all tasks for the authenticated user | Required |
| GET | `/api/tasks/:id` | Get a task by ID | Required |
| POST | `/api/tasks` | Create a task | Required |
| PUT | `/api/tasks/:id` | Update a task | Required |
| DELETE | `/api/tasks/:id` | Delete a task | Required |

Protected endpoints require a JWT access token in the request header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Available Frontend Scripts

Run these commands from the `frontend` directory:

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the production version |
| `npm run preview` | Preview the production build |

## Validation

The project has been checked through:

- Backend JavaScript syntax validation.
- Frontend production build.
- Backend health endpoint verification.
- User registration and login testing.
- Specialization browsing and details testing.
- Learning task CRUD testing.

## Security Notes

- Authentication uses JSON Web Tokens (JWT).
- Protected API routes validate the token using authentication middleware.
- Environment variables are used for sensitive configuration.
- Never publish database credentials or secret keys.

## Author

**Lina Odat**

GitHub: [linaodat3](https://github.com/linaodat3)

Repository: [IT Specialization Recommender](https://github.com/linaodat3/it-specialization-recommender)
