# Authorization PBAC Project

This repository contains a full-stack application with Policy-Based Access Control (PBAC) authorization system.

## Project Structure

- `app/` - Frontend application (React/TypeScript with Vite)
- `backend/` - Backend API (NestJS with Prisma)

## Frontend (app/)
- Built with React, TypeScript, and Vite
- Tailwind CSS for styling
- Redux for state management

## Backend (backend/)
- Built with NestJS framework
- Prisma ORM for database management
- Policy-based authorization system
- RESTful API endpoints

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Database (PostgreSQL/MongoDB based on configuration)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Imesunny/authz-pbac.git
cd authz-pbac
```

2. Install frontend dependencies:
```bash
cd app
npm install
```

3. Install backend dependencies:
```bash
cd ../backend
npm install
```

4. Set up environment variables for both frontend and backend

5. Run the applications:
```bash
# Start backend (from backend directory)
npm run start:dev

# Start frontend (from app directory)
npm run dev
```

## Development

This project implements a sophisticated authorization system using Policy-Based Access Control (PBAC) for fine-grained access management.

## Contributing

Please read the individual README files in the `app/` and `backend/` directories for specific development guidelines.
