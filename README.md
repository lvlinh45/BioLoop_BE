# BE Express Template

A production-ready Node.js Express boilerplate with MongoDB, JWT Authentication, and Swagger Documentation.

## Features

- **ES Modules**: Uses modern JavaScript (ESM).
- **MongoDB integration**: Pre-configured with Mongoose.
- **Authentication**: JWT-based auth with cookie support.
- **Security**: Includes Helmet, CORS, MongoSanitize, and HPP.
- **Documentation**: Automatic Swagger UI generation.
- **Error Handling**: Global error middleware with Mongoose error parsing.
- **Validation**: Ready for Zod integration.

## Folder Structure

```
src/
├── config/         # Configuration files (DB, Swagger, etc.)
├── controllers/    # Request handlers
├── middlewares/    # Custom express middlewares
├── models/         # Mongoose models
├── routes/         # Route definitions
├── services/       # Business logic
├── utils/          # Utility functions
└── validation/     # Schema validations (Zod)
public/             # Static files
images/             # Image uploads
index.js            # Entry point
```

## Getting Started

### 1. Installation

```bash
npm install
```

### 2. Environment Variables

Create a `.env` file from `.env.example`:

```bash
cp .env.example .env
```

### 3. Run

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Documentation

Once the server is running, visit: `http://localhost:5000/api-docs`
