# Placement Tracker

## Setup

### Prerequisites
- Node.js
- MySQL

### Database Setup
1. Create a MySQL database named `placement_tracker`.
2. Configure the database credentials in `backend/.env`.
3. Run the initialization script:
   ```bash
   cd backend
   node scripts/init-db.js
   ```

### Running the Application

**Backend:**
```bash
cd backend
npm install
npm start
```
Server runs on http://localhost:5000.

**Frontend:**
```bash
cd frontend
npm install
npm run dev
```
App runs on http://localhost:5173.

## Features
- **Dashboard:** View all applications with specific status colors.
- **Add Application:** Form to add new job applications.
- **Stats:** View total applied, interviews, offers, and rejections.
