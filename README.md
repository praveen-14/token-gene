# Token Management Service

A minimal fullstack TypeScript service built with Next.js (App Router) for managing access tokens for users.

## Features

- ✅ Create tokens with user ID, scopes, and expiry time
- ✅ List all non-expired tokens for a specific user
- ✅ Full TypeScript type safety
- ✅ Input validation with proper error handling
- ✅ Simple web UI for creating and listing tokens
- ✅ Clean separation of concerns

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Storage**: In-memory storage (easily replaceable with a database)
- **Styling**: CSS Modules

## Prerequisites

- Node.js 18+ 
- npm or yarn

## Getting Started

> **Note**: You may see npm warnings about deprecated packages and security vulnerabilities. These are from transitive dependencies (particularly in Next.js's ESLint plugin) and are common in Next.js projects. They don't affect the functionality of this application.

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure API Key (Optional):**
   Create a `.env.local` file in the root directory:
   ```bash
   API_KEY=your-secret-api-key-here
   ```
   If you don't set `API_KEY`, authentication will be disabled (useful for development).

3. **Run the development server:**
   ```bash
   npm run dev
   ```

4. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Authentication

The API supports optional API key authentication via the `X-API-Key` header. 

- **If `API_KEY` environment variable is set**: All endpoints require the `X-API-Key` header with the matching value
- **If `API_KEY` is not set**: Authentication is disabled and endpoints are publicly accessible

**Example with authentication:**
```bash
curl -X POST http://localhost:3000/api/tokens \
  -H "Content-Type: application/json" \
  -H "X-API-Key: your-secret-api-key-here" \
  -d '{"userId": "123", "scopes": ["read"], "expiresInMinutes": 60}'
```

**Error responses:**
- `401 Unauthorized`: Missing or invalid API key

## API Endpoints

### POST /api/tokens

Create a new token for a user.

**Headers:**
- `Content-Type: application/json` (required)
- `X-API-Key: <your-api-key>` (required if `API_KEY` environment variable is set)

**Request Body:**
```json
{
  "userId": "123",
  "scopes": ["read", "write"],
  "expiresInMinutes": 60
}
```

**Response (201 Created):**
```json
{
  "id": "token_abc123",
  "userId": "123",
  "scopes": ["read", "write"],
  "createdAt": "2025-01-01T10:00:00.000Z",
  "expiresAt": "2025-01-01T11:00:00.000Z",
  "token": "9f0c2d6a3b..."
}
```

**Validation:**
- `userId`: Must be a non-empty string
- `scopes`: Must be a non-empty array of strings
- `expiresInMinutes`: Must be a positive integer

### GET /api/tokens?userId=123

List all non-expired tokens for a specific user.

**Headers:**
- `X-API-Key: <your-api-key>` (required if `API_KEY` environment variable is set)

**Query Parameters:**
- `userId` (required): The user ID to filter tokens by

**Response (200 OK):**
```json
[
  {
    "id": "token_abc123",
    "userId": "123",
    "scopes": ["read", "write"],
    "createdAt": "2025-01-01T10:00:00.000Z",
    "expiresAt": "2025-01-01T11:00:00.000Z",
    "token": "9f0c2d6a3b..."
  }
]
```

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   └── tokens/
│   │       └── route.ts          # API endpoints
│   ├── page.tsx                   # Frontend UI
│   ├── layout.tsx                 # Root layout
│   ├── globals.css                # Global styles
│   └── page.module.css            # Component styles
├── lib/
│   ├── storage.ts                 # Token storage layer
│   ├── token-generator.ts         # Token generation utilities
│   ├── validation.ts              # Input validation
│   └── auth.ts                    # API key authentication
└── types/
    └── token.ts                   # TypeScript types and interfaces
```

## Assumptions and Simplifications

1. **In-memory storage**: The project uses an in-memory Map for storage. This is clearly documented and can be easily replaced with a database (PostgreSQL, Redis, SQLite) by modifying the `src/lib/storage.ts` file.

2. **Optional API key authentication**: The API supports API key authentication via the `X-API-Key` header. This is enabled by setting the `API_KEY` environment variable. If not set, endpoints are publicly accessible (useful for development).

3. **Token format**: Tokens are generated as random hex strings using Node.js crypto. In production, you might want to use JWT or other standardized token formats.

4. **No token revocation**: Once created, tokens cannot be manually revoked (they only expire). This could be added by adding a `revoked` flag to the Token interface.

5. **Single instance**: In-memory storage means tokens are not shared across multiple instances. For production, use a shared database.

## Running Tests

```bash
npm test
```

## Building for Production

```bash
npm run build
npm start
```

## Docker Support

The project includes a Dockerfile for containerized deployment.

### Building the Docker image:

```bash
docker build -t token-gene .
```

### Running the container:

```bash
docker run -p 3000:3000 token-gene
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## Future Enhancements

- Replace in-memory storage with PostgreSQL or Redis
- Add authentication middleware (API keys, JWT)
- Implement token revocation
- Add rate limiting
- Add comprehensive unit and integration tests
- Add token refresh mechanism

## License

MIT

