# 🟢 Micro-Help Network

A full-stack CRUD platform where community members post urgent help requests and volunteers respond in real time.

## 🔗 Live Links

| What | URL |
|------|-----|
| Live App | https://earnest-salmiakki-b10245.netlify.app |
| Backend API | https://micro-help-network.onrender.com |
| GitHub | https://github.com/KMMythriGowda/micro_help_network |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript |
| Backend | Node.js + Express + TypeScript |
| Database | Supabase (PostgreSQL) |
| Frontend Hosting | Netlify |
| Backend Hosting | Render |
| AWS Infrastructure | CDK + Lambda + DynamoDB + API Gateway (ready to deploy) |

## Architecture
React Frontend (Netlify)
│
▼
Express REST API (Render)
│
▼
Supabase PostgreSQL Database

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /requests | Get all requests |
| POST | /requests | Create a request |
| PUT | /requests/{id} | Accept or close |
| DELETE | /requests/{id} | Delete a request |

## Features

- Post urgent help requests
- Volunteers accept requests
- Status updates in real time
- Filter by category and urgency
- Requests auto-expire after 24h
- Full CRUD operations in TypeScript

## AWS Infrastructure (CDK)

Complete AWS CDK stack is included with:
- AWS Lambda (4 functions — one per CRUD operation)
- AWS DynamoDB (with TTL auto-expiry)
- AWS API Gateway (REST)
- Ready to deploy with `cdk deploy`

## How to Run Locally

```bash
# Backend
cd micro-help-backend
npm install
npm run dev

# Frontend
open frontend/index.html in browser
```

## How to Deploy to AWS

```bash
cd micro-help-network
npm install
cdk bootstrap
cdk deploy
```
Press Ctrl + S → then push to GitHub:
cd C:\Users\HP777\OneDrive\Desktop\micro-help-network
git add README.md
git commit -m "Update README with live URLs and correct tech stack"
git push