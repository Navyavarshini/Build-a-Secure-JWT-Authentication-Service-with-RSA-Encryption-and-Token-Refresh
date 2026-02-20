# Build a Secure JWT Authentication Service with RSA Encryption and Token Refresh


## Overview

This project implements a secure, stateless authentication system using JSON Web Tokens (JWT) signed with RSA asymmetric encryption (RS256). The application supports full authentication lifecycle management including user registration, login, access token verification, refresh token rotation, and logout.

The system is fully containerized using Docker and Docker Compose and uses PostgreSQL as the database.

This implementation follows security best practices including bcrypt password hashing, rate limiting, token expiration handling, and secure key management.

---

## Features

- Stateless authentication using JWT (RS256)
- RSA 2048-bit key pair for signing and verification
- Access tokens valid for 15 minutes
- Refresh tokens valid for 7 days
- Secure password hashing with bcrypt (10 salt rounds)
- Token verification endpoint
- Logout with refresh token invalidation
- Rate limiting on login endpoint (5 attempts per minute per IP)
- Fully containerized with Docker and Docker Compose
- Automated integration test script using curl and jq

---

## Project Structure

. ├── src/ ├── keys/ ├── db-data/ ├── Dockerfile ├── docker-compose.yml ├── .env.example ├── generate-keys.sh ├── test-auth-flow.sh ├── package.json └── README.md

---

## Environment Configuration

All required environment variables are documented in `.env.example`.

Example:

API_PORT=8080 DATABASE_URL=postgresql://postgres:postgres@db:5432/authdb JWT_PRIVATE_KEY_PATH=./keys/private.pem JWT_PUBLIC_KEY_PATH=./keys/public.pem JWT_ISSUER=my-auth-app ACCESS_TOKEN_EXPIRES_IN=15m REFRESH_TOKEN_EXPIRES_DAYS=7

A local `.env` file must be created based on this template.

---

## RSA Key Generation

Run the following script to generate RSA keys:

chmod +x generate-keys.sh ./generate-keys.sh

This creates:

keys/private.pem keys/public.pem

The keys directory is excluded via `.gitignore`.

---

## Docker Setup

The project is fully containerized.

To build and run the system:

docker-compose up --build

Services:

- app: Node.js API server
- db: PostgreSQL 13 database

Both services include health checks. The application waits until the database is healthy before starting.

---

## Database Schema

### Users Table

| Column        | Type          | Constraints                |
|--------------|--------------|----------------------------|
| id           | SERIAL        | PRIMARY KEY                |
| username     | VARCHAR(255)  | UNIQUE, NOT NULL           |
| email        | VARCHAR(255)  | UNIQUE, NOT NULL           |
| password_hash| VARCHAR(255)  | NOT NULL                   |
| created_at   | TIMESTAMP     | DEFAULT NOW()              |

---

### Refresh Tokens Table

| Column       | Type          | Constraints                          |
|-------------|--------------|--------------------------------------|
| id          | SERIAL        | PRIMARY KEY                          |
| user_id     | INTEGER       | FOREIGN KEY → users(id), NOT NULL    |
| token       | VARCHAR(512)  | UNIQUE, NOT NULL                     |
| expires_at  | TIMESTAMP     | NOT NULL                             |
| created_at  | TIMESTAMP     | DEFAULT NOW()                        |

---

## API Endpoints

### 1. Register User

POST `/auth/register`

Request:

{ "username": "string", "email": "string", "password": "string" }

Requirements:
- Minimum 8 characters
- At least one number
- At least one special character

Response:

201 Created { "id": 1, "username": "user", "message": "User registered successfully" }

---

### 2. Login

POST `/auth/login`

Response:

200 OK { "token_type": "Bearer", "access_token": "<JWT>", "expires_in": 900, "refresh_token": "<uuid>" }

---

### 3. Refresh Access Token

POST `/auth/refresh`

{ "refresh_token": "string" }

Response:

{ "token_type": "Bearer", "access_token": "<JWT>", "expires_in": 900 }

---

### 4. Get Profile (Protected)

GET `/api/profile`

Header:

Authorization: Bearer <access_token>

Response:

{ "id": 1, "username": "user", "email": "user@test.com", "roles": ["user"] }

---

### 5. Verify Token

GET `/api/verify-token?token=<access_token>`

Valid response:

{ "valid": true, "claims": { "iss": "my-auth-app", "sub": "username", "exp": 1234567890, "roles": ["user"] } }

Invalid response:

{ "valid": false, "reason": "Token has expired" }

---

### 6. Logout

POST `/auth/logout`

{ "refresh_token": "string" }

Response:

204 No Content

---

## JWT Token Structure

Header:

{ "alg": "RS256", "typ": "JWT" }

Payload:

{ "iss": "my-auth-app", "sub": "username", "iat": 1234567890, "exp": 1234568790, "roles": ["user"] }

Access tokens expire in 15 minutes.

---

## Rate Limiting

The `/auth/login` endpoint is protected with rate limiting:

- Limit: 5 failed attempts per minute per IP
- 6th attempt returns:

429 Too Many Requests Retry-After: <seconds>

---

## Password Security

Passwords are hashed using:

- bcrypt
- salt rounds: 10

Stored values begin with:

$2b$10$

---

## Test Script

The script `test-auth-flow.sh` performs the full authentication flow:

Steps executed:

1. Register user
2. Login and receive tokens
3. Access protected profile
4. Refresh access token
5. Access profile again
6. Logout

Run:

chmod +x test-auth-flow.sh ./test-auth-flow.sh

---

## Security Practices

- Private key never exposed
- Keys excluded from version control
- Environment variables used for configuration
- Tokens signed with RSA private key
- Tokens verified with public key
- Passwords hashed with bcrypt
- Refresh tokens stored in database
- Refresh tokens invalidated on logout

---

## Final Checklist

The repository includes:

- Application source code
- Dockerfile
- docker-compose.yml
- .env.example
- generate-keys.sh
- test-auth-flow.sh
- README.md
- .gitignore excluding sensitive files

---

## Conclusion

This project demonstrates a production-grade authentication system using JWT RS256 with secure token lifecycle management, database persistence, containerization, and automated testing.

The system fulfills all required specifications and security best practices for stateless authentication APIs.


