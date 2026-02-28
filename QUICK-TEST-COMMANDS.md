# Quick Test Commands - Copy & Paste

## 🚀 Quick Start

### Run Complete Test Suite
```powershell
.\test-all-apis.ps1
```

---

## 📝 Individual Test Commands

### 1. Health Check
```powershell
curl http://localhost:3000/health | ConvertFrom-Json | ConvertTo-Json
```

### 2. Register User
```powershell
$body = @{ email = "test@example.com"; password = "password123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/register" -Method Post -Body $body -ContentType "application/json"
$global:TOKEN = $response.data.token
$response | ConvertTo-Json
```

### 3. Login User
```powershell
$body = @{ email = "test@example.com"; password = "password123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/login" -Method Post -Body $body -ContentType "application/json"
$global:TOKEN = $response.data.token
$response | ConvertTo-Json
```

### 4. Send Chat Message
```powershell
$headers = @{ "Authorization" = "Bearer $global:TOKEN"; "Content-Type" = "application/json" }
$body = @{ question = "What is TypeScript?" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers | ConvertTo-Json
```

### 5. OAuth - Get Authorization URL
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/authorize" -Method Get | ConvertTo-Json
```

### 6. OAuth - Exchange Code for Token
```powershell
$body = @{ code = "test-code-123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/callback" -Method Post -Body $body -ContentType "application/json"
$global:OAUTH_TOKEN = $response.data.access_token
$response | ConvertTo-Json
```

### 7. Create Subscription
```powershell
$headers = @{ "Authorization" = "Bearer $global:OAUTH_TOKEN"; "Content-Type" = "application/json" }
$body = @{ tier = "PRO"; billingCycle = "MONTHLY"; autoRenew = $true } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/create" -Method Post -Body $body -Headers $headers | ConvertTo-Json
```

### 8. Cancel Subscription
```powershell
$headers = @{ "Authorization" = "Bearer $global:OAUTH_TOKEN"; "Content-Type" = "application/json" }
$body = @{ subscriptionId = "your-subscription-id" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/cancel" -Method Post -Body $body -Headers $headers | ConvertTo-Json
```

### 9. Refresh OAuth Token
```powershell
$body = @{ refresh_token = "your-refresh-token" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/refresh" -Method Post -Body $body -ContentType "application/json" | ConvertTo-Json
```

---

## 🗄️ Database Queries

### Check Users
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT id, email, role FROM users LIMIT 5;"
```

### Check Chat Messages
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT id, user_id, LEFT(question, 30) as question, token_usage FROM chat_messages ORDER BY created_at DESC LIMIT 5;"
```

### Check Subscriptions
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT tier, max_messages, price, billing_cycle, status FROM subscriptions ORDER BY created_at DESC LIMIT 5;"
```

### Check User Quotas
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT user_id, free_messages_used, free_messages_limit, current_month FROM user_quotas LIMIT 5;"
```

### Check Rate Limits
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT identifier, endpoint, request_count FROM rate_limit_tracking ORDER BY created_at DESC LIMIT 10;"
```

---

## 🔄 Reset Commands

### Reset User Quota
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "DELETE FROM user_quotas WHERE user_id = 'your-user-id';"
```

### Clear Rate Limits
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "DELETE FROM rate_limit_tracking;"
```

### Delete All Test Data
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "
TRUNCATE chat_messages CASCADE;
TRUNCATE subscriptions CASCADE;
TRUNCATE user_quotas CASCADE;
TRUNCATE payment_transactions CASCADE;
TRUNCATE request_logs CASCADE;
TRUNCATE rate_limit_tracking CASCADE;
"
```

---

## 🎯 Complete Test Flow (Copy All)

```powershell
# 1. Health Check
curl http://localhost:3000/health | ConvertFrom-Json | ConvertTo-Json

# 2. Register & Save Token
$body = @{ email = "test$(Get-Random)@example.com"; password = "password123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/register" -Method Post -Body $body -ContentType "application/json"
$global:TOKEN = $response.data.token
Write-Host "Token: $global:TOKEN"

# 3. Send 3 Chat Messages (Free Quota)
$headers = @{ "Authorization" = "Bearer $global:TOKEN"; "Content-Type" = "application/json" }
1..3 | ForEach-Object {
    $body = @{ question = "Test message $_" } | ConvertTo-Json
    Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers | ConvertTo-Json
    Write-Host "Message $_ sent"
}

# 4. Try 4th Message (Should Fail)
try {
    $body = @{ question = "This should fail" } | ConvertTo-Json
    Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers
} catch {
    Write-Host "Expected error: Quota exhausted" -ForegroundColor Green
}

# 5. OAuth Flow
$oauthBody = @{ code = "test-$(Get-Random)" } | ConvertTo-Json
$oauthResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/callback" -Method Post -Body $oauthBody -ContentType "application/json"
$global:OAUTH_TOKEN = $oauthResponse.data.access_token
Write-Host "OAuth Token: $global:OAUTH_TOKEN"

# 6. Create Subscription
$oauthHeaders = @{ "Authorization" = "Bearer $global:OAUTH_TOKEN"; "Content-Type" = "application/json" }
$subBody = @{ tier = "PRO"; billingCycle = "MONTHLY"; autoRenew = $true } | ConvertTo-Json
$subResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/create" -Method Post -Body $subBody -Headers $oauthHeaders
$subResponse | ConvertTo-Json

# 7. Send Message with Subscription
$body = @{ question = "Test with subscription" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $oauthHeaders | ConvertTo-Json

# 8. Verify Database
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT COUNT(*) as users FROM users;"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT COUNT(*) as messages FROM chat_messages;"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT COUNT(*) as subscriptions FROM subscriptions;"

Write-Host "`n✓ All tests complete!" -ForegroundColor Green
```

---

## 📊 Expected Responses

### Success Response Format
```json
{
  "data": {
    // Response data here
  }
}
```

### Error Response Format
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Error message",
    "details": {}
  }
}
```

### Common Error Codes
- `QUOTA_EXHAUSTED` (429) - No available quota
- `RATE_LIMIT_EXCEEDED` (429) - Too many requests
- `UNAUTHORIZED` (401) - Invalid/missing token
- `FORBIDDEN` (403) - Insufficient permissions
- `VALIDATION_ERROR` (400) - Invalid request data

---

## 🎨 Color-Coded Output

```powershell
# Success
Write-Host "✓ Test passed" -ForegroundColor Green

# Warning
Write-Host "⚠ Warning message" -ForegroundColor Yellow

# Error
Write-Host "✗ Test failed" -ForegroundColor Red

# Info
Write-Host "ℹ Information" -ForegroundColor Cyan
```

---

## 🔧 Troubleshooting Commands

### Check Server Status
```powershell
curl http://localhost:3000/health
```

### View Server Logs
```powershell
Get-Content logs/combined.log -Tail 50
```

### Check Database Connection
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT 1;"
```

### Restart Server
```powershell
# Stop
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process

# Start
$env:PATH = "E:\;$env:PATH"
$env:DB_PASSWORD = "1234"
E:\npm.cmd run dev
```

---

## 📖 Documentation

- Full Guide: `API-TESTING-GUIDE.md`
- Complete Status: `FINAL-STATUS.md`
- Module 1 Details: `MODULE1-COMPLETE.md`
- Module 2 Details: `MODULE2-SUMMARY.md`
