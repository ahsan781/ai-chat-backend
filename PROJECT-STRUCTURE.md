# Project Structure

## 📁 Root Directory

```
ai-chat-backend/
├── src/                          # Source code
├── logs/                         # Application logs
├── node_modules/                 # Dependencies
├── dist/                         # Compiled JavaScript
│
├── .env                          # Environment variables
├── .env.example                  # Environment template
├── .gitignore                    # Git ignore rules
├── .dockerignore                 # Docker ignore rules
│
├── package.json                  # Dependencies & scripts
├── package-lock.json             # Locked dependencies
├── tsconfig.json                 # TypeScript configuration
│
├── Dockerfile                    # Docker image definition
├── docker-compose.yml            # Docker compose configuration
│
├── README.md                     # Main documentation
├── INSTALL.md                    # Installation guide
├── README-COMPLETE.md            # Complete system documentation
├── MODULE2-SUMMARY.md            # Module 2 implementation details
├── FINAL-STATUS.md               # Current project status
├── API-TESTING-GUIDE.md          # Step-by-step API testing
├── QUICK-TEST-COMMANDS.md        # Quick reference commands
│
├── test-all-apis.ps1             # Complete test suite
├── test-api.ps1                  # Module 1 tests
└── test-module2.ps1              # Module 2 tests
```

## 📂 Source Code Structure

```
src/
├── domain/                       # Domain Layer (Business Logic)
│   ├── chat/
│   │   ├── entities/
│   │   │   ├── ChatMessage.ts
│   │   │   └── UserQuota.ts
│   │   └── repositories/
│   │       ├── IChatRepository.ts
│   │       └── IQuotaRepository.ts
│   │
│   ├── subscription/
│   │   ├── entities/
│   │   │   ├── Subscription.ts
│   │   │   └── SubscriptionBundle.ts
│   │   ├── repositories/
│   │   │   ├── ISubscriptionRepository.ts
│   │   │   └── ISubscriptionManagementRepository.ts
│   │   ├── services/
│   │   │   └── BillingService.ts
│   │   └── policies/
│   │       └── SubscriptionPolicy.ts
│   │
│   ├── user/
│   │   ├── entities/
│   │   │   ├── User.ts
│   │   │   └── Role.ts
│   │   └── repositories/
│   │       └── IUserRepository.ts
│   │
│   └── errors/
│       ├── QuotaExhaustedError.ts
│       └── UnauthorizedError.ts
│
├── application/                  # Application Layer (Use Cases)
│   ├── auth/
│   │   └── usecases/
│   │       ├── RegisterUserUseCase.ts
│   │       └── LoginUserUseCase.ts
│   │
│   ├── chat/
│   │   └── usecases/
│   │       └── SendChatMessageUseCase.ts
│   │
│   └── subscription/
│       └── usecases/
│           ├── CreateSubscriptionUseCase.ts
│           ├── CancelSubscriptionUseCase.ts
│           ├── RenewSubscriptionsUseCase.ts
│           └── PurchaseBundleUseCase.ts
│
└── infrastructure/               # Infrastructure Layer
    ├── database/
    │   ├── connection.ts
    │   └── migrations/
    │       ├── run.ts
    │       ├── 001_create_users_table.sql
    │       ├── 002_create_user_quotas_table.sql
    │       ├── 003_create_subscription_bundles_table.sql
    │       ├── 004_create_chat_messages_table.sql
    │       └── 005_add_roles_and_subscriptions.sql
    │
    ├── repositories/
    │   ├── PostgresUserRepository.ts
    │   ├── PostgresChatRepository.ts
    │   ├── PostgresQuotaRepository.ts
    │   ├── PostgresSubscriptionRepository.ts
    │   └── PostgresSubscriptionManagementRepository.ts
    │
    ├── services/
    │   ├── AuthService.ts
    │   ├── OpenAIService.ts
    │   └── MockOAuthService.ts
    │
    ├── http/
    │   ├── controllers/
    │   │   ├── AuthController.ts
    │   │   ├── ChatController.ts
    │   │   ├── OAuthController.ts
    │   │   └── SubscriptionManagementController.ts
    │   │
    │   ├── middleware/
    │   │   ├── authMiddleware.ts
    │   │   ├── advancedAuthMiddleware.ts
    │   │   ├── roleMiddleware.ts
    │   │   ├── rateLimitMiddleware.ts
    │   │   └── errorHandler.ts
    │   │
    │   └── routes/
    │       ├── index.ts
    │       └── module2Routes.ts
    │
    ├── logging/
    │   └── logger.ts
    │
    └── index.ts                  # Application entry point
```

## 📄 Documentation Files

### Essential Documentation
- **README.md** - Main project overview and quick start
- **INSTALL.md** - Detailed installation instructions
- **README-COMPLETE.md** - Complete system documentation
- **FINAL-STATUS.md** - Current project status and test results

### Testing Documentation
- **API-TESTING-GUIDE.md** - Step-by-step API testing guide (16 tests)
- **QUICK-TEST-COMMANDS.md** - Quick reference for copy-paste commands

### Implementation Details
- **MODULE2-SUMMARY.md** - Module 2 features and implementation

## 🧪 Test Scripts

- **test-all-apis.ps1** - Complete automated test suite (all endpoints)
- **test-api.ps1** - Module 1 tests (chat, quota, auth)
- **test-module2.ps1** - Module 2 tests (OAuth, subscriptions, billing)

## 🗄️ Database Schema

### Tables Created by Migrations

1. **001_create_users_table.sql**
   - `users` table with email, password_hash, role

2. **002_create_user_quotas_table.sql**
   - `user_quotas` table for monthly free message tracking

3. **003_create_subscription_bundles_table.sql**
   - `subscription_bundles` table (Module 1 legacy)

4. **004_create_chat_messages_table.sql**
   - `chat_messages` table for chat history

5. **005_add_roles_and_subscriptions.sql**
   - Adds `role` column to users
   - Creates `subscriptions` table (Module 2)
   - Creates `payment_transactions` table
   - Creates `request_logs` table
   - Creates `rate_limit_tracking` table

## 🔧 Configuration Files

- **.env** - Environment variables (database, secrets, config)
- **.env.example** - Template for environment variables
- **tsconfig.json** - TypeScript compiler configuration
- **package.json** - Node.js dependencies and scripts
- **docker-compose.yml** - Docker services configuration
- **Dockerfile** - Docker image build instructions

## 📊 Key Directories

### `/src/domain/`
Pure business logic, no framework dependencies. Contains:
- Entities (business objects)
- Repository interfaces
- Domain services
- Business policies
- Domain errors

### `/src/application/`
Use cases that orchestrate domain logic. Contains:
- Use case implementations
- Request/Response DTOs
- Business workflows

### `/src/infrastructure/`
External concerns and implementations. Contains:
- Database access
- HTTP/REST API
- External services
- Logging
- Framework-specific code

### `/logs/`
Application logs (created at runtime):
- `combined.log` - All logs
- `error.log` - Error logs only

### `/dist/`
Compiled JavaScript (created by `npm run build`)

## 🎯 File Naming Conventions

- **Entities**: `PascalCase.ts` (e.g., `User.ts`, `Subscription.ts`)
- **Interfaces**: `IPascalCase.ts` (e.g., `IUserRepository.ts`)
- **Use Cases**: `VerbNounUseCase.ts` (e.g., `CreateSubscriptionUseCase.ts`)
- **Controllers**: `NounController.ts` (e.g., `ChatController.ts`)
- **Services**: `NounService.ts` (e.g., `AuthService.ts`)
- **Middleware**: `camelCaseMiddleware.ts` (e.g., `authMiddleware.ts`)
- **Migrations**: `###_description.sql` (e.g., `001_create_users_table.sql`)

## 📦 Dependencies

### Production Dependencies
- express - Web framework
- pg - PostgreSQL client
- jsonwebtoken - JWT authentication
- bcrypt - Password hashing
- zod - Schema validation
- winston - Logging
- helmet - Security headers
- cors - CORS handling
- uuid - UUID generation
- dotenv - Environment variables

### Development Dependencies
- typescript - Type safety
- ts-node-dev - Development server with hot reload
- @types/* - TypeScript type definitions

## 🚀 NPM Scripts

```json
{
  "dev": "ts-node-dev --respawn --transpile-only src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js",
  "migrate": "ts-node src/infrastructure/database/migrations/run.ts"
}
```

## 📝 Notes

- All TypeScript files use strict mode
- Database migrations run in order (001, 002, 003, etc.)
- Environment variables are loaded from `.env` file
- Logs are written to `logs/` directory
- Tests use PowerShell scripts for Windows environment
- Mock services are used for OAuth and OpenAI (production requires real services)

---

**Total Files:** ~60 TypeScript files + 5 SQL migrations + 10 documentation files + 3 test scripts
