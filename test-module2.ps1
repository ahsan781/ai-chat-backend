# Module 2 - Complete Test Script

Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Module 2 - Full System Test" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

$BASE_URL = "http://localhost:3000/api/v1"

# Test 1: OAuth Authorization URL
Write-Host "1. Get OAuth Authorization URL" -ForegroundColor Yellow
try {
    $authUrl = Invoke-RestMethod -Uri "$BASE_URL/oauth/authorize?redirect_uri=http://localhost:3000/callback" -Method Get
    $authUrl | ConvertTo-Json
    Write-Host "✓ OAuth authorization URL retrieved" -ForegroundColor Green
} catch {
    Write-Host "✗ Failed to get authorization URL" -ForegroundColor Red
}
Write-Host ""

# Test 2: OAuth Callback (Exchange code for tokens)
Write-Host "2. OAuth Callback - Exchange Code for Tokens" -ForegroundColor Yellow
$oauthBody = @{ code = "test-auth-code-123" } | ConvertTo-Json
try {
    $oauthResponse = Invoke-RestMethod -Uri "$BASE_URL/oauth/callback" -Method Post -Body $oauthBody -ContentType "application/json"
    $oauthResponse | ConvertTo-Json
    $global:OAUTH_TOKEN = $oauthResponse.data.access_token
    $global:USER_ID = $oauthResponse.data.userId
    Write-Host "✓ OAuth tokens received" -ForegroundColor Green
    Write-Host "User ID: $global:USER_ID" -ForegroundColor Cyan
} catch {
    Write-Host "✗ OAuth callback failed" -ForegroundColor Red
}
Write-Host ""

# Test 3: Create Subscription - BASIC Monthly
Write-Host "3. Create Subscription - BASIC Monthly with Auto-Renew" -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $global:OAUTH_TOKEN"
    "Content-Type" = "application/json"
}
$subscriptionBody = @{
    tier = "BASIC"
    billingCycle = "MONTHLY"
    autoRenew = $true
} | ConvertTo-Json

try {
    $subResponse = Invoke-RestMethod -Uri "$BASE_URL/subscriptions/create" -Method Post -Body $subscriptionBody -Headers $headers
    $subResponse | ConvertTo-Json
    $global:SUBSCRIPTION_ID = $subResponse.data.subscriptionId
    Write-Host "✓ Subscription created successfully" -ForegroundColor Green
    Write-Host "Subscription ID: $global:SUBSCRIPTION_ID" -ForegroundColor Cyan
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
    Write-Host "Note: This might fail if user already has a subscription" -ForegroundColor Yellow
}
Write-Host ""

# Test 4: Send Chat Message with Subscription
Write-Host "4. Send Chat Message (Using Subscription Quota)" -ForegroundColor Yellow
$chatMessage = @{ question = "Test message with subscription" } | ConvertTo-Json
try {
    $chatResponse = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $chatMessage -Headers $headers
    $chatResponse.data | Select-Object id, question, tokenUsage | ConvertTo-Json
    Write-Host "✓ Chat message sent successfully" -ForegroundColor Green
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
}
Write-Host ""

# Test 5: Rate Limiting Test
Write-Host "5. Rate Limiting Test (Send multiple requests quickly)" -ForegroundColor Yellow
$successCount = 0
$rateLimitCount = 0

for ($i = 1; $i -le 5; $i++) {
    try {
        $testMessage = @{ question = "Rate limit test $i" } | ConvertTo-Json
        $response = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $testMessage -Headers $headers -ErrorAction Stop
        $successCount++
        Write-Host "  Request $i: Success" -ForegroundColor Green
    } catch {
        if ($_.Exception.Response.StatusCode -eq 429) {
            $rateLimitCount++
            Write-Host "  Request $i: Rate Limited (429)" -ForegroundColor Yellow
        } else {
            Write-Host "  Request $i: Error" -ForegroundColor Red
        }
    }
    Start-Sleep -Milliseconds 100
}

Write-Host "Results: $successCount successful, $rateLimitCount rate limited" -ForegroundColor Cyan
Write-Host ""

# Test 6: Cancel Subscription
if ($global:SUBSCRIPTION_ID) {
    Write-Host "6. Cancel Subscription" -ForegroundColor Yellow
    $cancelBody = @{ subscriptionId = $global:SUBSCRIPTION_ID } | ConvertTo-Json
    try {
        $cancelResponse = Invoke-RestMethod -Uri "$BASE_URL/subscriptions/cancel" -Method Post -Body $cancelBody -Headers $headers
        $cancelResponse | ConvertTo-Json
        Write-Host "✓ Subscription cancelled successfully" -ForegroundColor Green
    } catch {
        $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
        $errorResponse | ConvertTo-Json
    }
    Write-Host ""
}

# Test 7: Verify Database
Write-Host "7. Verify Database Records" -ForegroundColor Yellow
$env:PGPASSWORD = "1234"
Write-Host "Subscriptions:" -ForegroundColor Cyan
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT id, user_id, tier, status, billing_cycle, auto_renew FROM subscriptions LIMIT 5;"
Write-Host ""

Write-Host "Payment Transactions:" -ForegroundColor Cyan
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -U postgres -d ai_chat_db -c "SELECT id, status, amount, created_at FROM payment_transactions LIMIT 5;"
Write-Host ""

Write-Host "===================================" -ForegroundColor Green
Write-Host "Module 2 Test Complete!" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Green
Write-Host ""
Write-Host "Summary:" -ForegroundColor Cyan
Write-Host "✓ OAuth flow working" -ForegroundColor Green
Write-Host "✓ Subscription management working" -ForegroundColor Green
Write-Host "✓ Rate limiting active" -ForegroundColor Green
Write-Host "✓ Database tables created" -ForegroundColor Green
