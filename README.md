<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=220&section=header&text=DegreePath&fontSize=58&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Visual%20Course%20Prerequisite%20%26%20Semester%20Planner&descAlignY=60&descSize=18" width="100%" alt="DegreePath" />

<img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&pause=1000&color=7C8CFF&center=true&vCenter=true&width=700&lines=See+your+degree+as+a+graph;Know+exactly+which+course+you+can+take+next;Built+with+MongoDB%2C+Express%2C+React+and+Node.js" alt="DegreePath introduction" />

<br />

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-6c63ff?style=for-the-badge)

</div>

---


DegreePath helps university students understand which courses they can take next. Courses and prerequisites are shown as an interactive directed graph, so a student can see the full path from Programming Fundamentals to advanced subjects such as Cloud Computing or Artificial Intelligence.

Built with the **MERN stack**: MongoDB, Express, React, and Node.js.

## Features

- JWT authentication with hashed passwords
- Course CRUD with code, title, credit hours, semester, status, and grade points
- Prerequisite linking with **cycle detection** — invalid prerequisite loops are rejected
- Interactive prerequisite graph built with React Flow
- Eligibility check: a course is eligible when all prerequisites are completed
- Suggested next semester using **topological sorting**, capped by a credit limit
- **Critical path**: the longest remaining prerequisite chain, showing the minimum semesters still needed
- **Blocked courses** list naming exactly which prerequisites are still missing
- Semester plans with credit-hour totals and overload warnings
- Dashboard with completed credits, remaining credits, progress, and CGPA
- Demo seed data for a sample BS Computer Science curriculum
- Unit tests for the graph algorithms

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Tailwind CSS, React Flow, Axios |
| Backend | Node.js, Express, JWT, bcryptjs |
| Database | MongoDB, Mongoose |
| Testing | Node.js built-in test runner |

## Architecture

```mermaid
flowchart LR
    Student["🎓 Student"] --> React["⚛️ React + Vite<br/>Dashboard · Graph · Planner"]
    React -->|JWT + REST API| Express["🚀 Express API<br/>Auth · Courses · Plans"]
    Express --> Graph["🧠 Graph Engine<br/>Cycle Detection · Topological Sort"]
    Express --> Mongo[("🍃 MongoDB<br/>Users · Courses · Plans")]
```

## Project Structure

```text
degree-path-mern/
├── client/          # React frontend
│   └── src/
│       ├── components/
│       ├── context/
│       └── pages/
├── server/          # Express API
│   └── src/
│       ├── config/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       └── utils/   # graph algorithms + tests
└── docker-compose.yml
```

## Getting Started

### 1. Clone and install

```bash
git clone https://github.com/MuhammadDanyal12/degree-path-mern.git
cd degree-path-mern
npm install
npm run install:all
```

### 2. Start MongoDB

Use MongoDB Atlas, a local MongoDB installation, or Docker:

```bash
docker compose up -d
```

### 3. Configure environment variables

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Change `JWT_SECRET` in `server/.env` to a long random value.

### 4. Seed demo data (optional)

```bash
npm run seed
```

Demo login:

```text
Email:    demo@degreepath.dev
Password: demo1234
```

### 5. Run the app

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in and receive a JWT |
| GET | `/api/auth/me` | Get the current user |
| GET | `/api/courses` | List your courses |
| POST | `/api/courses` | Create a course |
| PUT | `/api/courses/:id` | Update a course |
| DELETE | `/api/courses/:id` | Delete a course |
| GET | `/api/plans` | List semester plans |
| POST | `/api/plans` | Create a semester plan |
| PUT | `/api/plans/:id` | Update a semester plan |
| DELETE | `/api/plans/:id` | Delete a semester plan |
| GET | `/api/dashboard` | Credits, CGPA, eligible and suggested courses |

All course, plan, and dashboard endpoints require an `Authorization: Bearer <token>` header.

## Graph Algorithms

Courses are nodes and prerequisites are directed edges (`prerequisite → course`).

- **Cycle detection** uses depth-first search to prevent impossible prerequisite loops.
- **Topological sort** orders courses so every prerequisite appears before the course that needs it.
- **Eligibility** checks whether every prerequisite of a planned course is marked completed.
- **Critical path** finds the longest chain of unfinished courses (dynamic programming over the topological order); its length is the minimum number of semesters that chain still needs.
- **Blocked courses** reports each locked planned course together with its missing prerequisites.

Run the algorithm tests:

```bash
npm test
```

## Deployment

- **Frontend:** Vercel — root directory `client`, build command `npm run build`, output `dist`. Set `VITE_API_URL` to your deployed API URL ending in `/api`.
- **Backend:** Render or Railway — root directory `server`, start command `npm start`. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `PORT`.
- **Database:** MongoDB Atlas.

## Roadmap

- [ ] Drag-and-drop semester planner
- [ ] Import a curriculum from CSV
- [ ] Share a read-only degree plan by public link
- [ ] Export a semester plan as PDF
- [ ] Admin-managed university curricula

## Author

Muhammad Danyal — BS Computer Science student.

## License

MIT
