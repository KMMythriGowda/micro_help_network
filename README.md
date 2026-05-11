# 🟢 Micro-Help Network

A serverless CRUD platform where community members post urgent help requests and volunteers respond in real time.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React + TypeScript |
| Backend | AWS Lambda (Node.js 20) |
| Database | AWS DynamoDB |
| API | AWS API Gateway |
| Infrastructure | AWS CDK |

## Architecture
React Frontend
│
▼
API Gateway (REST)
│
┌──┴──────────────────┐
│      AWS Lambda      │
│  create  get         │
│  update  delete      │
└──────────┬───────────┘
│
DynamoDB
(TTL auto-expiry)

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /requests | Get all requests |
| POST | /requests | Create a request |
| PUT | /requests/{id} | Accept or close |
| DELETE | /requests/{id} | Delete a request |

## How to Deploy

```bash
npm install
cdk bootstrap
cdk deploy
```

## Features

- Post urgent help requests
- Volunteers accept requests
- Status updates in real time
- Filter by category and urgency
- Requests auto-expire after 24h (DynamoDB TTL)
- Full CRUD operations