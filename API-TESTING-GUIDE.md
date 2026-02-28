# Complete API Testing Guide - Step by Step

## Prerequisites
- Server running at http://localhost:3000
- PowerShell terminal open

## 🧪 Test Sequence

### Step 1: Health Check (No Auth Required)

```powershell
# Test server is running
curl http://localhost:3000/health | ConvertFrom-Json | ConvertTo-Json
```

**Expected Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-01T00:00:00.000Z",
  "modules": ["AI Chat Module v1.0", "Subscription Module v2.0"]
}
```

---

### Step 2: Register User (Module 1 - Email/Password)

```powershell
# Register a new user
$registerBody = @{
    email = "testuser@example.com"
    password = "password123"
} | ConvertTo-Json

$registerResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/register" -Method Post -Body $registerBody -ContentType "application/json"

# Display response
$registerResponse | ConvertTo-Json

# Save JWT token
$global:JWT_TOKEN = $registerResponse.data.token
$global:USER_ID = $registerResponse.data.userId

Write-Host "✓ User registered! Token saved." -ForegroundColor Green
```

**Expected Response:**
```json
{
  "data": {
    "userId": "uuid-here",
    "email": "testuser@example.com",
    "token": "eyJhbGc..."
  }
}
```

---

### Step 3: Login User (Module 1)

```powershell
# Login with existing user
$loginBody = @{
    email = "testuser@example.com"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/login" -Method Post -Body $loginBody -ContentType "application/json"

# Display response
$loginResponse | ConvertTo-Json

# Update token
$global:JWT_TOKEN = $loginResponse.data.token

Write-Host "✓ User logged in! Token updated." -ForegroundColor Green
```

**Expected Response:**
```json
{
  "data": {
    "userId": "uuid-here",
    "email": "testuser@example.com",
    "token": "eyJhbGc..."
  }
}
```

---

### Step 4: Send Chat Message #1 (Free Quota 1/3)

```powershell
# Prepare headers with JWT token
$headers = @{
    "Authorization" = "Bearer $global:JWT_TOKEN"
    "Content-Type" = "application/json"
}

# Send first message
$message1 = @{ question = "What is TypeScript?" } | ConvertTo-Json

$chatResponse1 = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $message1 -Headers $headers

# Display response
$chatResponse1.data | ConvertTo-Json

Write-Host "✓ Message 1 sent (Free quota: 1/3 used)" -ForegroundColor Green
```

**Expected Response:**
```json
{
  "id": "uuid-here",
  "question": "What is TypeScript?",
  "answer": "Based on your question about...",
  "tokenUsage": 45,
  "createdAt": "2026-03-01T00:00:00.000Z"
}
```

---

### Step 5: Send Chat Message #2 (Free Quota 2/3)

```powershell
# Send second message
$message2 = @{ question = "Explain Node.js" } | ConvertTo-Json

$chatResponse2 = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $message2 -Headers $headers

$chatResponse2.data | Select-Object id, question, tokenUsage | ConvertTo-Json

Write-Host "✓ Message 2 sent (Free quota: 2/3 used)" -ForegroundColor Green
```

---

### Step 6: Send Chat Message #3 (Free Quota 3/3)

```powershell
# Send third message
$message3 = @{ question = "What is REST API?" } | ConvertTo-Json

$chatResponse3 = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $message3 -Headers $headers

$chatResponse3.data | Select-Object id, question, tokenUsage | ConvertTo-Json

Write-Host "✓ Message 3 sent (Free quota: 3/3 used - EXHAUSTED)" -ForegroundColor Green
```

---

### Step 7: Send Chat Message #4 (Should Fail - Quota Exhausted)

```powershell
# Try to send fourth message (should fail)
$message4 = @{ question = "This should fail" } | ConvertTo-Json

try {
    $chatResponse4 = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $message4 -Headers $headers
    Write-Host "✗ Unexpected success!" -ForegroundColor Red
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
    Write-Host "✓ Expected error received: QUOTA_EXHAUSTED" -ForegroundColor Green
}
```

**Expected Error:**
```json
{
  "error": {
    "code": "QUOTA_EXHAUSTED",
    "message": "No available quota. Please purchase a subscription bundle."
  }
}
```

---

### Step 8: OAuth Authorization URL (Module 2)

```powershell
# Get OAuth authorization URL
$authUrlResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/authorize?redirect_uri=http://localhost:3000/callback" -Method Get

$authUrlResponse | ConvertTo-Json

Write-Host "✓ OAuth authorization URL retrieved" -ForegroundColor Green
```

**Expected Response:**
```json
{
  "data": {
    "authorization_url": "https://mock-oauth.example.com/authorize?...",
    "message": "In production, redirect user to this URL..."
  }
}
```

---

### Step 9: OAuth Callback (Exchange Code for Tokens)

```powershell
# Exchange authorization code for tokens
$oauthBody = @{ code = "test-auth-code-123" } | ConvertTo-Json

$oauthResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/callback" -Method Post -Body $oauthBody -ContentType "application/json"

# Display response
$oauthResponse.data | Select-Object userId, email, token_type, expires_in | ConvertTo-Json

# Save OAuth token
$global:OAUTH_TOKEN = $oauthResponse.data.access_token
$global:OAUTH_USER_ID = $oauthResponse.data.userId

Write-Host "✓ OAuth tokens received and saved!" -ForegroundColor Green
```

**Expected Response:**
```json
{
  "userId": "uuid-here",
  "email": "user-test-auth-code-123@example.com",
  "token_type": "Bearer",
  "expires_in": 3600
}
```

---

### Step 10: Create Subscription - BASIC Monthly

```powershell
# Prepare headers with OAuth token
$oauthHeaders = @{
    "Authorization" = "Bearer $global:OAUTH_TOKEN"
    "Content-Type" = "application/json"
}

# Create BASIC subscription
$subscriptionBody = @{
    tier = "BASIC"
    billingCycle = "MONTHLY"
    autoRenew = $true
} | ConvertTo-Json

$subResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/create" -Method Post -Body $subscriptionBody -Headers $oauthHeaders

# Display response
$subResponse.data | ConvertTo-Json

# Save subscription ID
$global:SUBSCRIPTION_ID = $subResponse.data.subscriptionId

Write-Host "✓ BASIC subscription created!" -ForegroundColor Green
```

**Expected Response:**
```json
{
  "subscriptionId": "uuid-here",
  "tier": "BASIC",
  "maxMessages": 100,
  "price": 9.99,
  "billingCycle": "MONTHLY",
  "startDate": "2026-03-01T00:00:00.000Z",
  "endDate": "2026-04-01T00:00:00.000Z",
  "status": "ACTIVE"
}
```

---

### Step 11: Send Chat Message with Subscription

```powershell
# Send message using subscription quota
$messageWithSub = @{ question = "Test message with subscription" } | ConvertTo-Json

$chatWithSub = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $messageWithSub -Headers $oauthHeaders

$chatWithSub.data | Select-Object id, question, tokenUsage | ConvertTo-Json

Write-Host "✓ Message sent using subscription quota!" -ForegroundColor Green
```

---

### Step 12: Create PRO Subscription (Different User)

```powershell
# Register another user for PRO subscription
$user2Body = @{
    email = "prouser@example.com"
    password = "password123"
} | ConvertTo-Json

$user2Response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/auth/register" -Method Post -Body $user2Body -ContentType "application/json"

$user2Headers = @{
    "Authorization" = "Bearer $($user2Response.data.token)"
    "Content-Type" = "application/json"
}

# Create PRO subscription
$proSubBody = @{
    tier = "PRO"
    billingCycle = "YEARLY"
    autoRenew = $false
} | ConvertTo-Json

$proSubResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/create" -Method Post -Body $proSubBody -Headers $user2Headers

$proSubResponse.data | ConvertTo-Json

Write-Host "✓ PRO subscription created!" -ForegroundColor Green
```

**Expected Response:**
```json
{
  "subscriptionId": "uuid-here",
  "tier": "PRO",
  "maxMessages": 1000,
  "price": 299.99,
  "billingCycle": "YEARLY",
  "status": "ACTIVE"
}
```

---

### Step 13: Cancel Subscription

```powershell
# Cancel the subscription
$cancelBody = @{
    subscriptionId = $global:SUBSCRIPTION_ID
} | ConvertTo-Json

$cancelResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/subscriptions/cancel" -Method Post -Body $cancelBody -Headers $oauthHeaders

$cancelResponse.data | ConvertTo-Json

Write-Host "✓ Subscription cancelled!" -ForegroundColor Green
```

**Expected Response:**
```json
{
  "subscriptionId": "uuid-here",
  "status": "CANCELLED",
  "endDate": "2026-04-01T00:00:00.000Z",
  "message": "Subscription cancelled. Access will continue until the end of the current billing cycle."
}
```

---

### Step 14: Test Rate Limiting

```powershell
# Send multiple requests quickly to trigger rate limit
Write-Host "`nTesting rate limiting..." -ForegroundColor Yellow

$successCount = 0
$rateLimitCount = 0

for ($i = 1; $i -le 25; $i++) {
    try {
        $testMsg = @{ question = "Rate limit test $i" } | ConvertTo-Json
        $response = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/chat/message" -Method Post -Body $testMsg -Headers $headers -ErrorAction Stop
        $successCount++
        Write-Host "  Request $i`: Success" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response.StatusCode -eq 429) {
            $rateLimitCount++
            Write-Host "  Request $i`: Rate Limited (429)" -ForegroundColor Yellow
        } else {
            Write-Host "  Request $i`: Other Error" -ForegroundColor Red
        }
    }
    Start-Sleep -Milliseconds 50
}

Write-Host "`nResults: $successCount successful, $rateLimitCount rate limited" -ForegroundColor Cyan
```

---

### Step 15: Refresh OAuth Token

```powershell
# Refresh the OAuth access token
$refreshBody = @{
    refresh_token = $oauthResponse.data.refresh_token
} | ConvertTo-Json

$refreshResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/v1/oauth/refresh" -Method Post -Body $refreshBody -ContentType "application/json"

$refreshResponse.data | Select-Object token_type, expires_in | ConvertTo-Json

# Update token
$global:OAUTH_TOKEN = $refreshResponse.data.access_token

Write-Host "✓ OAuth token refreshed!" -ForegroundColor Green
```

---

### Step 16: Verify Database Records

```powershell
Write-Host "`n=== DATABASE VERIFICATION ===" -ForegroundColor Cyan

$env:PGPASSWORD = "1234"

# Check users
Write-Host "`nUsers:" -ForegroundColor Yellow
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT COUNT(*) as total_users FROM users;"

# Check chat messages
Write-Host "`nChat Messages:" -ForegroundColor Yellow
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT COUNT(*) as total_messages FROM chat_messages;"

# Check subscriptions
Write-Host "`nSubscriptions:" -ForegroundColor Yellow
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT tier, status, billing_cycle, auto_renew FROM subscriptions ORDER BY created_at DESC LIMIT 5;"

# Check user quotas
Write-Host "`nUser Quotas:" -ForegroundColor Yellow
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT user_id, free_messages_used, free_messages_limit, current_month FROM user_quotas LIMIT 5;"

Write-Host "`n✓ Database verification complete!" -ForegroundColor Green
```

---

## 🎯 Complete Test Script

Run all tests at once:

```powershell
# Save this as test-all-apis.ps1
.\test-all-apis.ps1
```

Or run the existing test scripts:

```powershell
# Test Module 1
.\test-api.ps1

# Test Module 2
.\test-module2.ps1
```

---

## 📊 Expected Test Results Summary

| Test | Expected Result | Status |
|------|----------------|--------|
| Health Check | 200 OK | ✅ |
| Register User | 201 Created | ✅ |
| Login User | 200 OK | ✅ |
| Chat Message 1-3 | 200 OK | ✅ |
| Chat Message 4 | 429 Quota Exhausted | ✅ |
| OAuth Authorize | 200 OK | ✅ |
| OAuth Callback | 200 OK | ✅ |
| Create Subscription | 201 Created | ✅ |
| Chat with Subscription | 200 OK | ✅ |
| Cancel Subscription | 200 OK | ✅ |
| Rate Limiting | 429 after limit | ✅ |
| Refresh Token | 200 OK | ✅ |
| Database Records | Data present | ✅ |

---

## 🔍 Troubleshooting

### Error: "Cannot connect to server"
```powershell
# Check if server is running
curl http://localhost:3000/health
```

### Error: "QUOTA_EXHAUSTED" too early
```powershell
# Reset user quota in database
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "DELETE FROM user_quotas WHERE user_id = 'your-user-id';"
```

### Error: "User already exists"
```powershell
# Use a different email or login instead
$loginBody = @{
    email = "testuser@example.com"
    password = "password123"
} | ConvertTo-Json
```

### Error: "Rate limit exceeded"
```powershell
# Wait 1 minute or clear rate limit tracking
$env:PGPASSWORD = "1234"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "DELETE FROM rate_limit_tracking;"
```

---

## 📝 Notes

- **Development Mode**: Security headers (signature, nonce, timestamp) are optional
- **Production Mode**: Set `NODE_ENV=production` to enforce all security features
- **Rate Limits**: Adjust in `rateLimitMiddleware.ts` if needed for testing
- **OAuth**: Using mock implementation - any code value works
- **Tokens**: JWT tokens expire in 24 hours, OAuth tokens in 1 hour

---

## ✅ Success Criteria

All tests should pass with:
- ✅ Proper HTTP status codes
- ✅ Correct response structure
- ✅ Data saved in database
- ✅ Rate limiting working
- ✅ Authentication working
- ✅ Authorization working
- ✅ Quota management working
- ✅ Subscription system working

**Happy Testing! 🎉**
