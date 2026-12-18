# IT Specialization Recommender

A full-stack web application that helps users explore IT specializations, identify areas of interest, and organize their learning through a personalized task plan.

## Overview

The IT Specialization Recommender provides an interactive platform for exploring different technology fields and managing learning activities.

The application uses a Vue.js frontend connected to a Node.js and Express backend, with MongoDB for data storage and JWT-based authentication.

## Features

- **User Authentication:** User registration and login.
- **Specialization Preferences:** Select experience levels and areas of interest.
- **IT Specializations:** Browse available specializations and view their details.
- **Learning Plan:** Organize learning activities and track tasks.
- **Task Management:** Create, view, update, and delete learning tasks.
- **Protected API Routes:** Authentication middleware protects user-specific resources.
- **Responsive Interface:** A modern interface built with Vue.js.

## Technologies Used

### Frontend
- Vue 3
- Vue Router
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- CORS

## Project Structure

```text
IT-Specialization-Recommender/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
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

- Node.js compatible with the frontend requirements (Node.js 22.18+ or 24.12+).
- npm
- MongoDB database (MongoDB Atlas or a local MongoDB instance).

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/linaodat3/it-specialization-recommender.git
cd it-specialization-recommender
```

### 2. Configure the Backend

Navigate to the backend directory:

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

The backend will run at:

`http://localhost:3000`

### 3. Configure the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your terminal. It is usually:

`http://localhost:5173`

## API Overview

The backend provides the following API route groups:

| Endpoint | Description |
|---|---|
| `/api/health` | Backend health check |
| `/api/auth` | Authentication |
| `/api/specializations` | Specialization data |
| `/api/tasks` | Learning task management |

The tasks and other protected resources use JWT authentication where required.

## Verification

The following checks were completed during development:

- Backend JavaScript syntax validation.
- Frontend production build.
- User registration and login testing.
- Specialization browsing and details testing.
- Learning plan functionality.
- Task creation, updating, and deletion.
- GitHub repository synchronization.

## Author

**Lina Odat**

Computer Science (Expected Graduation 2027)

GitHub: [linaodat3](https://github.com/linaodat3)

Repository: [IT Specialization Recommender](https://github.com/linaodat3/it-specialization-recommender)

---

*Developed as part of a Full-Stack Development training project.*