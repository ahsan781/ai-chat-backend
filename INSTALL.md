# Module 1 - Complete Installation Guide

## ✅ What's Included in Module 1

- AI Chat API with mocked OpenAI responses
- User authentication (register/login)
- Monthly quota system (3 free messages)
- Atomic quota deduction (concurrency-safe)
- PostgreSQL database with migrations
- Complete DDD architecture
- Security-first design

## 📋 Prerequisites

1. **Node.js 18+**
   - Download: https://nodejs.org/
   - Verify: `node --version`

2. **PostgreSQL 15+**
   - Download: https://www.postgresql.org/download/
   - Verify: `psql --version`
   - Ensure it's running on port 5432

3. **Git Bash or PowerShell** (Windows)

## 🚀 Installation Steps

### Step 1: Install Node Dependencies
```bash
npm install
```

This installs:
- express (web framework)
- pg (PostgreSQL client)
- jsonwebtoken (JWT auth)
- bcrypt (password hashing)
- zod (validation)
- winston (logging)
- TypeScript and dev tools

### Step 2: Setup PostgreSQL

**Option A: Using psql command line**
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE ai_chat_db;

# Verify
\l

# Exit
\q
```

**Option B: Using pgAdmin**
1. Open pgAdmin
2. Right-click "Databases"
3. Create > Database
4. Name: `ai_chat_db`
5. Click Save

### Step 3: Configure Environment

The `.env` file is already created. Verify settings:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ai_chat_db
DB_USER=postgres
DB_PASSWORD=postgres
```

**Important**: Change `DB_PASSWORD` if your PostgreSQL password is different!

### Step 4: Run Database Migrations
```bash
npm run migrate
```

This creates 4 tables:
- `users` - User accounts
- `user_quotas` - Monthly quota tracking
- `subscription_bundles` - Subscription data (for Module 2)
- `chat_messages` - Chat history

Expected output:
```
Starting database migrations...
Running migration: 001_create_users_table.sql
Completed migration: 001_create_users_table.sql
Running migration: 002_create_user_quotas_table.sql
Completed migration: 002_create_user_quotas_table.sql
...
All migrations completed successfully
```

### Step 5: Start the Server
```bash
npm run dev
```

Expected output:
```
✓ Database connected successfully
✓ Server running on http://localhost:3000
✓ Health check: http://localhost:3000/health
✓ API Base: http://localhost:3000/api/v1
```

## ✅ Verify Installation

### Test 1: Health Check
```bash
curl http://localhost:3000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "module": "AI Chat Module v1.0"
}
```

### Test 2: Register User
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\"}"
```

Expected response:
```json
{
  "data": {
    "userId": "550e8400-e29b-41d4-a716-446655440000",
    "email": "test@example.com",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Save the token!** You'll need it for the next test.

### Test 3: Send Chat Message
```bash
curl -X POST http://localhost:3000/api/v1/chat/message \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d "{\"question\":\"What is TypeScript?\"}"
```

Expected response (after ~1.5s delay):
```json
{
  "data": {
    "id": "...",
    "question": "What is TypeScript?",
    "answer": "Based on your question about \"What is TypeScript?\", here's a comprehensive answer...",
    "tokenUsage": 45,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## 🧪 Run Complete Test Suite

### PowerShell (Windows)
```powershell
.\test-api.ps1
```

### Bash (Linux/Mac/Git Bash)
```bash
chmod +x test-api.sh
./test-api.sh
```

This will:
1. ✅ Check health endpoint
2. ✅ Register a user
3. ✅ Send 3 chat messages (uses free quota)
4. ❌ Send 4th message (should fail with quota exhausted)

## 📊 Verify Database

Connect to PostgreSQL and check data:
```sql
-- Connect
psql -U postgres -d ai_chat_db

-- Check users
SELECT * FROM users;

-- Check quotas
SELECT * FROM user_quotas;

-- Check chat messages
SELECT id, user_id, question, LEFT(answer, 50) as answer_preview, token_usage, created_at 
FROM chat_messages 
ORDER BY created_at DESC;

-- Exit
\q
```

## 🔧 Troubleshooting

### Error: "Cannot connect to database"
**Solution:**
1. Check PostgreSQL is running:
   ```bash
   # Windows
   Get-Service postgresql*
   
   # Linux/Mac
   sudo systemctl status postgresql
   ```

2. Verify credentials in `.env` match your PostgreSQL setup

3. Test connection manually:
   ```bash
   psql -U postgres -h localhost -d ai_chat_db
   ```

### Error: "Port 3000 already in use"
**Solution:**
Change port in `.env`:
```env
PORT=3001
```

### Error: "relation does not exist"
**Solution:**
Migrations didn't run. Try:
```bash
# Drop and recreate database
psql -U postgres
DROP DATABASE ai_chat_db;
CREATE DATABASE ai_chat_db;
\q

# Run migrations again
npm run migrate
```

### Error: "User already exists"
**Solution:**
This is expected if you run the test twice. Either:
1. Use login endpoint instead
2. Use a different email
3. Clear database:
   ```sql
   psql -U postgres -d ai_chat_db
   TRUNCATE users CASCADE;
   \q
   ```

## 📁 Project Structure Overview

```
DDD/
├── src/
│   ├── domain/              # Business entities & rules
│   ├── application/         # Use cases (business logic)
│   └── infrastructure/      # External implementations
├── .env                     # Environment configuration
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript config
├── README-MODULE1.md       # Module 1 documentation
└── test-api.ps1           # Test script
```

## 🎯 Module 1 Complete Checklist

- [x] TypeScript backend with Express
- [x] PostgreSQL database with migrations
- [x] User authentication (JWT + bcrypt)
- [x] AI Chat endpoint with mocked responses
- [x] Monthly quota system (3 free messages)
- [x] Atomic quota deduction
- [x] Error handling with typed responses
- [x] Request logging
- [x] Security headers (Helmet)
- [x] Input validation (Zod)
- [x] DDD architecture

## 📝 API Reference

### Public Endpoints

**POST /api/v1/auth/register**
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "data": {
    "userId": "...",
    "email": "user@example.com",
    "token": "..."
  }
}
```

**POST /api/v1/auth/login**
```json
Request:
{
  "email": "user@example.com",
  "password": "password123"
}

Response:
{
  "data": {
    "userId": "...",
    "email": "user@example.com",
    "token": "..."
  }
}
```

### Protected Endpoints (Require Authorization Header)

**POST /api/v1/chat/message**
```json
Headers:
Authorization: Bearer <token>

Request:
{
  "question": "What is TypeScript?"
}

Response:
{
  "data": {
    "id": "...",
    "question": "What is TypeScript?",
    "answer": "...",
    "tokenUsage": 45,
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

## ✅ Ready for Module 2

Once Module 1 is working correctly:
1. All tests pass
2. Database has correct data
3. Quota system works (3 free, then error)

You're ready to receive Module 2 requirements!

## 🆘 Need Help?

Common issues:
1. **PostgreSQL not running** → Start PostgreSQL service
2. **Wrong password** → Update `.env` file
3. **Port conflict** → Change PORT in `.env`
4. **Migration errors** → Drop and recreate database
5. **Token expired** → Login again to get new token

For detailed logs, check:
- Console output (server logs)
- `logs/combined.log` (all logs)
- `logs/error.log` (errors only)
