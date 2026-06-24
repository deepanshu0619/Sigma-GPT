# Sigma GPT

A full-stack AI chat application built with React, Node.js, MongoDB, and NVIDIA AI.

## Tech Stack

**Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, shadcn/ui  
**Backend:** Node.js, Express 5, MongoDB, Mongoose  
**AI:** NVIDIA API (Llama 3.1 8B Instruct)

## Features

- AI-powered chat with conversation history
- User authentication (JWT-based)
- Thread management with sidebar
- Responsive UI with dark/light mode
- Demo credentials for quick testing

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas URI
- NVIDIA API key

### Backend Setup

```bash
cd Backend
npm install
cp .env.example .env   # Add your MONGODB_URI and NVIDIA_API_KEY
npm run dev
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `NVIDIA_API_KEY` | NVIDIA AI API key |
| `JWT_SECRET` | JWT signing secret |

## License

MIT
