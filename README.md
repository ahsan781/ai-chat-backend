# AI Chat Backend - Production-Grade System

A security-first backend system with TypeScript, REST API, Domain-Driven Design (DDD), and PostgreSQL featuring AI Chat with quota management and subscription billing.

## 🎯 Features

### Module 1: AI Chat with Quota Management
- ✅ AI Chat API with mocked OpenAI responses (1.5s latency)
- ✅ User authentication (JWT + OAuth2)
- ✅ Monthly quota system (3 free messages per user)
- ✅ Atomic, transaction-safe quota deduction
- ✅ Complete chat history storage

### Module 2: Subscription & Advanced Security
- ✅ Subscription management (BASIC, PRO, ENTERPRISE tiers)
- ✅ Billing simulation with auto-renewal (20% random failure)
- ✅ Mock OAuth2/OpenID Connect provider
- ✅ Role-based access control (USER, ADMIN)
- ✅ Advanced security (request signing, nonce, timestamp validation)
- ✅ Rate limiting (per-IP and per-user)
- ✅ Domain-driven design architecture

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (installed on E drive)
- PostgreSQL 18 (password: 1234)
- Database: `ai_chat_db` (already created)

### Start Server
```powershell
$env:PATH = "E:\;$env:PATH"
$env:DB_PASSWORD = "1234"
E:\npm.cmd run dev
```

Server starts at: **http://localhost:3000**

## 🧪 Testing

### Run All Tests
```powershell
.\test-all-apis.ps1
```

### Run Module-Specific Tests
```powershell
# Module 1 (Chat & Quota)
.\test-api.ps1

# Module 2 (Subscriptions & OAuth)
.\test-module2.ps1
```

## 📚 Documentation

- **[README-COMPLETE.md](README-COMPLETE.md)** - Complete system documentation
- **[API-TESTING-GUIDE.md](API-TESTING-GUIDE.md)** - Step-by-step API testing guide
- **[QUICK-TEST-COMMANDS.md](QUICK-TEST-COMMANDS.md)** - Quick reference commands
- **[INSTALL.md](INSTALL.md)** - Detailed installation guide
- **[MODULE2-SUMMARY.md](MODULE2-SUMMARY.md)** - Module 2 implementation details
- **[FINAL-STATUS.md](FINAL-STATUS.md)** - Current project status

## 📊 API Endpoints

### Public Endpoints
```
GET  /health                      - Health check
POST /api/v1/auth/register        - Register user
POST /api/v1/auth/login           - Login user
GET  /api/v1/oauth/authorize      - OAuth authorization URL
POST /api/v1/oauth/callback       - OAuth token exchange
POST /api/v1/oauth/refresh        - Refresh OAuth token
```

### Protected Endpoints (Authentication Required)
```
POST /api/v1/chat/message         - Send chat message
POST /api/v1/subscriptions/create - Create subscription
POST /api/v1/subscriptions/cancel - Cancel subscription
GET  /api/v1/subscriptions/my     - Get user subscriptions
```

### Admin Endpoints (Admin Role Required)
```
POST /api/v1/admin/subscriptions/renew - Trigger renewal process
```

## 💳 Subscription Tiers

| Tier | Monthly | Yearly | Messages |
|------|---------|--------|----------|
| BASIC | $9.99 | $99.99 | 100 |
| PRO | $29.99 | $299.99 | 1,000 |
| ENTERPRISE | $99.99 | $999.99 | Unlimited |

## 🔐 Security Features

- **Multi-layer Authentication**: JWT + OAuth2/OpenID Connect
- **Request Signing**: HMAC-SHA256 proof-of-possession
- **Replay Attack Prevention**: Timestamp and nonce validation
- **Rate Limiting**: Per-IP and per-user limits
- **RBAC**: Role-based access control at domain and controller levels
- **Input Validation**: Zod schema validation
- **SQL Injection Protection**: Parameterized queries
- **Security Headers**: Helmet.js

## 🏗️ Architecture

### Clean Architecture / DDD
```
src/
├── domain/              # Business entities, policies, services
│   ├── chat/
│   ├── subscription/
│   └── user/
├── application/         # Use cases (business logic)
│   ├── auth/
│   ├── chat/
│   └── subscription/
└── infrastructure/      # External implementations
    ├── database/        # PostgreSQL
    ├── http/            # REST API
    ├── repositories/    # Data access
    └── services/        # External services
```

## 🗄️ Database

### Tables
- `users` - User accounts with roles
- `user_quotas` - Monthly free message tracking
- `chat_messages` - Complete chat history
- `subscriptions` - Subscription management
- `payment_transactions` - Payment history
- `request_logs` - API request tracking
- `rate_limit_tracking` - Rate limit enforcement

## ⚙️ Configuration

Key environment variables in `.env`:
```env
NODE_ENV=development
PORT=3000
DB_PASSWORD=1234
JWT_SECRET=super-secret-jwt-key-change-in-production-12345
OAUTH_SECRET=mock-oauth-secret-key
OPENAI_MOCK_LATENCY_MS=1500
```

## 🎓 Key Concepts Demonstrated

- Clean Architecture / Domain-Driven Design
- OAuth2/OpenID Connect authentication
- Role-based access control (RBAC)
- Request signing and proof-of-possession
- Rate limiting strategies
- Subscription billing simulation
- Database transactions for concurrency
- Structured logging and error handling

## 🚨 Error Codes

| Code | Status | Description |
|------|--------|-------------|
| QUOTA_EXHAUSTED | 429 | No available quota |
| RATE_LIMIT_EXCEEDED | 429 | Too many requests |
| UNAUTHORIZED | 401 | Invalid/missing token |
| FORBIDDEN | 403 | Insufficient permissions |
| VALIDATION_ERROR | 400 | Invalid request data |

## 📝 Quick Test Example

```powershell
# 1. Register user
$body = @{ email = "test@example.com"; password = "password123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/register" -Method Post -Body $body -ContentType "application/json"
$token = $response.data.token

# 2. Send chat message
$headers = @{ "Authorization" = "Bearer $token"; "Content-Type" = "application/json" }
$body = @{ question = "What is TypeScript?" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers | ConvertTo-Json

# 3. Create subscription via OAuth
$oauthBody = @{ code = "test-123" } | ConvertTo-Json
$oauthResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/callback" -Method Post -Body $oauthBody -ContentType "application/json"
$oauthToken = $oauthResponse.data.access_token

$oauthHeaders = @{ "Authorization" = "Bearer $oauthToken"; "Content-Type" = "application/json" }
$subBody = @{ tier = "PRO"; billingCycle = "MONTHLY"; autoRenew = $true } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/create" -Method Post -Body $subBody -Headers $oauthHeaders | ConvertTo-Json
```

## 🎯 Production Checklist

Before deploying to production:

- [ ] Replace mock OAuth with real provider (Auth0, Keycloak, Okta)
- [ ] Integrate real payment gateway (Stripe, PayPal)
- [ ] Set strong secrets in environment variables
- [ ] Enable request signing enforcement (`NODE_ENV=production`)
- [ ] Configure proper CORS origins
- [ ] Set up SSL/TLS certificates
- [ ] Configure production database with backups
- [ ] Set up monitoring and alerting
- [ ] Implement comprehensive test suite
- [ ] Configure ESLint and Prettier
- [ ] Set up CI/CD pipeline
- [ ] Review and adjust rate limits
- [ ] Enable production logging

## 📞 Support

For detailed information:
- Installation: See `INSTALL.md`
- API Testing: See `API-TESTING-GUIDE.md`
- Quick Commands: See `QUICK-TEST-COMMANDS.md`
- System Status: See `FINAL-STATUS.md`

## 📄 License

MIT

---

**Status:** ✅ Both modules fully implemented and operational  
**Server:** http://localhost:3000  
**Database:** PostgreSQL 18 (ai_chat_db)
