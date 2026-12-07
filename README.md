# Sanchu PetCare

A Pet Care Management System with separate **Frontend** (React + Vite), **Backend** (Node.js + Express), and **Database** (MongoDB Atlas).

## Project Folders

- `frontend/` — Website interface (React, Vite, Tailwind CSS)
- `backend/` — Server API and database connection (Node.js, Express, Mongoose)

---

## How to Run on Your Computer

Open **two separate terminal windows**: one for the Backend and one for the Frontend.

### 1. Start the Backend Server (Terminal 1)

Go into the `backend` folder, install packages (first time only), and start the server:

```bash
cd backend
npm install
npm start
```

- Make sure `backend/.env` contains your `MONGO_URI` (see `backend/.env.example`).
- When running, the backend is available at: `http://localhost:5000`

### 2. Start the Frontend Server (Terminal 2)

Go into the `frontend` folder, install packages (first time only), and start the website:

```bash
cd frontend
npm install
npm run dev
```

- Open your browser and go to: `http://localhost:5173`

---

## Quick Deployment Settings

### Backend on Render
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Environment Variables**: `MONGO_URI`, `CORS_ORIGIN` (your Vercel URL)

### Frontend on Vercel
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variable**: `VITE_API_URL` (your Render backend URL)
