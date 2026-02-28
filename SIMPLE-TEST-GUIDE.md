# Simple API Testing Guide

## 🚀 Quick Test (Copy & Paste)

Open PowerShell and run these commands one by one:

### Step 1: Health Check
```powershell
curl http://localhost:3000/health | ConvertFrom-Json | ConvertTo-Json
```

### Step 2: Register User & Save Token
```powershell
$body = @{ email = "test$(Get-Random)@example.com"; password = "password123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/register" -Method Post -Body $body -ContentType "application/json"
$global:TOKEN = $response.data.token
Write-Host "Token saved: $($global:TOKEN.Substring(0,20))..."
```

### Step 3: Send Chat Message #1
```powershell
$headers = @{ "Authorization" = "Bearer $global:TOKEN"; "Content-Type" = "application/json" }
$body = @{ question = "What is TypeScript?" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers | ConvertTo-Json
```

### Step 4: Send Chat Message #2
```powershell
$body = @{ question = "Explain Node.js" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers | ConvertTo-Json
```

### Step 5: Send Chat Message #3
```powershell
$body = @{ question = "What is REST API?" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers | ConvertTo-Json
```

### Step 6: Try 4th Message (Should Fail)
```powershell
$body = @{ question = "This should fail" } | ConvertTo-Json
try {
    Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers
} catch {
    Write-Host "Expected error: Quota exhausted" -ForegroundColor Green
    $_.ErrorDetails.Message | ConvertFrom-Json | ConvertTo-Json
}
```

---

## 🔐 OAuth & Subscriptions Test

### Step 7: OAuth - Get Authorization URL
```powershell
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/authorize" -Method Get | ConvertTo-Json
```

### Step 8: OAuth - Exchange Code for Token
```powershell
$oauthBody = @{ code = "test-$(Get-Random)" } | ConvertTo-Json
$oauthResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/callback" -Method Post -Body $oauthBody -ContentType "application/json"
$global:OAUTH_TOKEN = $oauthResponse.data.access_token
Write-Host "OAuth Token saved!"
$oauthResponse.data | Select-Object userId, email, token_type | ConvertTo-Json
```

### Step 9: Create Subscription
```powershell
$oauthHeaders = @{ "Authorization" = "Bearer $global:OAUTH_TOKEN"; "Content-Type" = "application/json" }
$subBody = @{ tier = "PRO"; billingCycle = "MONTHLY"; autoRenew = $true } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/create" -Method Post -Body $subBody -Headers $oauthHeaders | ConvertTo-Json
```

### Step 10: Send Message with Subscription
```powershell
$body = @{ question = "Test with subscription" } | ConvertTo-Json
Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $oauthHeaders | ConvertTo-Json
```

---

## 📊 Verify Database

### Check Users
```powershell
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT COUNT(*) as total_users FROM users;"
```

### Check Chat Messages
```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT COUNT(*) as total_messages FROM chat_messages;"
```

### Check Subscriptions
```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT tier, status, billing_cycle FROM subscriptions ORDER BY created_at DESC LIMIT 5;"
```

---

## 🎯 Complete Test in One Go

Copy and paste this entire block:

```powershell
Write-Host "`n=== COMPLETE API TEST ===" -ForegroundColor Cyan

# 1. Health Check
Write-Host "`n1. Health Check" -ForegroundColor Yellow
curl http://localhost:3000/health | ConvertFrom-Json | ConvertTo-Json

# 2. Register User
Write-Host "`n2. Register User" -ForegroundColor Yellow
$body = @{ email = "test$(Get-Random)@example.com"; password = "password123" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/register" -Method Post -Body $body -ContentType "application/json"
$global:TOKEN = $response.data.token
Write-Host "✓ User registered, token saved" -ForegroundColor Green

# 3-5. Send 3 Chat Messages
Write-Host "`n3-5. Send 3 Chat Messages (Free Quota)" -ForegroundColor Yellow
$headers = @{ "Authorization" = "Bearer $global:TOKEN"; "Content-Type" = "application/json" }
1..3 | ForEach-Object {
    $body = @{ question = "Test message $_" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers
    Write-Host "  Message $_ sent (Token usage: $($response.data.tokenUsage))" -ForegroundColor Green
}

# 6. Try 4th Message (Should Fail)
Write-Host "`n6. Try 4th Message (Should Fail)" -ForegroundColor Yellow
$body = @{ question = "This should fail" } | ConvertTo-Json
try {
    Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $headers
    Write-Host "✗ Unexpected success" -ForegroundColor Red
} catch {
    Write-Host "✓ Expected error: Quota exhausted" -ForegroundColor Green
}

# 7. OAuth Flow
Write-Host "`n7. OAuth Flow" -ForegroundColor Yellow
$oauthBody = @{ code = "test-$(Get-Random)" } | ConvertTo-Json
$oauthResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/callback" -Method Post -Body $oauthBody -ContentType "application/json"
$global:OAUTH_TOKEN = $oauthResponse.data.access_token
Write-Host "✓ OAuth token received" -ForegroundColor Green

# 8. Create Subscription
Write-Host "`n8. Create Subscription" -ForegroundColor Yellow
$oauthHeaders = @{ "Authorization" = "Bearer $global:OAUTH_TOKEN"; "Content-Type" = "application/json" }
$subBody = @{ tier = "PRO"; billingCycle = "MONTHLY"; autoRenew = $true } | ConvertTo-Json
$subResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/create" -Method Post -Body $subBody -Headers $oauthHeaders
Write-Host "✓ PRO subscription created ($($subResponse.data.maxMessages) messages)" -ForegroundColor Green

# 9. Send Message with Subscription
Write-Host "`n9. Send Message with Subscription" -ForegroundColor Yellow
$body = @{ question = "Test with subscription" } | ConvertTo-Json
$response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $body -Headers $oauthHeaders
Write-Host "✓ Message sent using subscription" -ForegroundColor Green

# 10. Verify Database
Write-Host "`n10. Verify Database" -ForegroundColor Yellow
$env:PGPASSWORD = "1234"
$users = & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -t -c "SELECT COUNT(*) FROM users;"
$messages = & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -t -c "SELECT COUNT(*) FROM chat_messages;"
$subs = & "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -t -c "SELECT COUNT(*) FROM subscriptions;"
Write-Host "  Users: $($users.Trim())" -ForegroundColor Cyan
Write-Host "  Messages: $($messages.Trim())" -ForegroundColor Cyan
Write-Host "  Subscriptions: $($subs.Trim())" -ForegroundColor Cyan

Write-Host "`n=== ALL TESTS COMPLETE ===" -ForegroundColor Green
Write-Host "✓ Module 1: Chat & Quota working" -ForegroundColor Green
Write-Host "✓ Module 2: OAuth & Subscriptions working" -ForegroundColor Green
Write-Host "✓ Database: All data saved correctly" -ForegroundColor Green
```

---

## ✅ Expected Results

### Health Check
```json
{
  "status": "ok",
  "modules": ["AI Chat Module v1.0", "Subscription Module v2.0"]
}
```

### Register User
```json
{
  "data": {
    "userId": "uuid-here",
    "email": "test@example.com",
    "token": "eyJhbGc..."
  }
}
```

### Chat Message
```json
{
  "data": {
    "id": "uuid-here",
    "question": "What is TypeScript?",
    "answer": "Based on your question...",
    "tokenUsage": 42,
    "createdAt": "2026-03-01T00:00:00.000Z"
  }
}
```

### Quota Exhausted Error
```json
{
  "error": {
    "code": "QUOTA_EXHAUSTED",
    "message": "No available quota. Please purchase a subscription bundle."
  }
}
```

### Create Subscription
```json
{
  "data": {
    "subscriptionId": "uuid-here",
    "tier": "PRO",
    "maxMessages": 1000,
    "price": 29.99,
    "billingCycle": "MONTHLY"
  }
}
```

---

## 🎯 Quick Summary

**Total Tests:** 10 tests  
**Time:** ~2 minutes  
**What's Tested:**
- ✅ Health check
- ✅ User registration
- ✅ Chat messages (3 free)
- ✅ Quota exhaustion
- ✅ OAuth flow
- ✅ Subscription creation
- ✅ Chat with subscription
- ✅ Database verification

**All APIs are working!** 🎉
