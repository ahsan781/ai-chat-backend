# Complete API Test Script - All Endpoints (Module 1 + Module 2)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Complete API Test - All Endpoints" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$BASE_URL = "http://localhost:3000/api/v1"
$testsPassed = 0
$testsFailed = 0

# Test 1: Health Check
Write-Host "--- Test 1: Health Check ---" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method Get
    $response | ConvertTo-Json
    if ($response.status -eq "ok") {
        $testsPassed++
        Write-Host "PASSED" -ForegroundColor Green
    }
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

# Test 2: Register User
Write-Host "--- Test 2: Register User ---" -ForegroundColor Yellow
$randomEmail = "testuser$(Get-Random)@example.com"
$body = @{
    email = $randomEmail
    password = "password123"
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/auth/register" -Method Post -Body $body -ContentType "application/json"
    $response.data | ConvertTo-Json
    $global:JWT_TOKEN = $response.data.token
    $global:USER_ID = $response.data.userId
    $testsPassed++
    Write-Host "PASSED - Token saved" -ForegroundColor Green
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

# Test 3-5: Send Chat Messages (Free Quota)
$headers = @{
    "Authorization" = "Bearer $global:JWT_TOKEN"
    "Content-Type" = "application/json"
}

Write-Host "--- Test 3: Chat Message #1 (Free Quota 1/3) ---" -ForegroundColor Yellow
try {
    $body = @{ question = "What is TypeScript?" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $body -Headers $headers
    $response.data | Select-Object id, question, tokenUsage | ConvertTo-Json
    $testsPassed++
    Write-Host "PASSED" -ForegroundColor Green
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

Write-Host "--- Test 4: Chat Message #2 (Free Quota 2/3) ---" -ForegroundColor Yellow
try {
    $body = @{ question = "Explain Node.js" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $body -Headers $headers
    $response.data | Select-Object id, tokenUsage | ConvertTo-Json
    $testsPassed++
    Write-Host "PASSED" -ForegroundColor Green
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

Write-Host "--- Test 5: Chat Message #3 (Free Quota 3/3) ---" -ForegroundColor Yellow
try {
    $body = @{ question = "What is REST API?" } | ConvertTo-Json
    $response = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $body -Headers $headers
    $response.data | Select-Object id, tokenUsage | ConvertTo-Json
    $testsPassed++
    Write-Host "PASSED" -ForegroundColor Green
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

# Test 6: Quota Exhausted
Write-Host "--- Test 6: Chat Message #4 (Should Fail - Quota Exhausted) ---" -ForegroundColor Yellow
$body = @{ question = "This should fail" } | ConvertTo-Json
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $body -Headers $headers -ErrorAction Stop
    $testsFailed++
    Write-Host "FAILED: Should have failed with quota exhausted" -ForegroundColor Red
} catch {
    $errorObj = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorObj | ConvertTo-Json
    if ($errorObj.error.code -eq "QUOTA_EXHAUSTED") {
        $testsPassed++
        Write-Host "PASSED - Got expected error" -ForegroundColor Green
    } else {
        $testsFailed++
        Write-Host "FAILED: Wrong error code" -ForegroundColor Red
    }
}
Write-Host ""

# Test 7: OAuth Authorization URL
Write-Host "--- Test 7: OAuth Authorization URL ---" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/oauth/authorize" -Method Get
    $response.data | ConvertTo-Json
    $testsPassed++
    Write-Host "PASSED" -ForegroundColor Green
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

# Test 8: OAuth Callback
Write-Host "--- Test 8: OAuth Callback (Exchange Code) ---" -ForegroundColor Yellow
$body = @{ code = "test-code-$(Get-Random)" } | ConvertTo-Json
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/oauth/callback" -Method Post -Body $body -ContentType "application/json"
    $response.data | Select-Object userId, email, token_type | ConvertTo-Json
    $global:OAUTH_TOKEN = $response.data.access_token
    $global:OAUTH_USER_ID = $response.data.userId
    $global:REFRESH_TOKEN = $response.data.refresh_token
    $testsPassed++
    Write-Host "PASSED - OAuth token saved" -ForegroundColor Green
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

# Test 9: OAuth Authorization URL
Write-Host "--- Test 9: OAuth Authorization URL ---" -ForegroundColor Yellow
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/oauth/authorize" -Method Get
    $response.data | ConvertTo-Json
    $testsPassed++
    Write-Host "PASSED" -ForegroundColor Green
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

# Test 10: OAuth Callback
Write-Host "--- Test 10: OAuth Callback (Exchange Code) ---" -ForegroundColor Yellow
$body = @{ code = "test-code-$(Get-Random)" } | ConvertTo-Json
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/oauth/callback" -Method Post -Body $body -ContentType "application/json"
    $response.data | Select-Object userId, email, token_type | ConvertTo-Json
    $global:OAUTH_TOKEN = $response.data.access_token
    $global:OAUTH_USER_ID = $response.data.userId
    $global:REFRESH_TOKEN = $response.data.refresh_token
    $testsPassed++
    Write-Host "PASSED - OAuth token saved" -ForegroundColor Green
} catch {
    $testsFailed++
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

# Test 11: Create Subscription with OAuth
Write-Host "--- Test 11: Create Subscription - BASIC Monthly (OAuth User) ---" -ForegroundColor Yellow
$oauthHeaders = @{
    "Authorization" = "Bearer $global:OAUTH_TOKEN"
    "Content-Type" = "application/json"
}
$body = @{
    tier = "BASIC"
    billingCycle = "MONTHLY"
    autoRenew = $true
} | ConvertTo-Json

try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/subscriptions/create" -Method Post -Body $body -Headers $oauthHeaders
    $response.data | ConvertTo-Json
    $global:SUBSCRIPTION_ID = $response.data.subscriptionId
    $testsPassed++
    Write-Host "PASSED" -ForegroundColor Green
    Start-Sleep -Milliseconds 500
} catch {
    $testsFailed++
    $errorObj = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorObj | ConvertTo-Json
    Write-Host "FAILED: $_" -ForegroundColor Red
}
Write-Host ""

# Test 12: Send Message with OAuth and Subscription
Write-Host "--- Test 12: Chat Message with OAuth and Subscription ---" -ForegroundColor Yellow
$body = @{ question = "Test with OAuth subscription" } | ConvertTo-Json
try {
    $response = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $body -Headers $oauthHeaders
    $response.data | Select-Object id, tokenUsage | ConvertTo-Json
    $testsPassed++
    Write-Host "PASSED" -ForegroundColor Green
} catch {
    $testsFailed++
    $errorObj = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorObj | ConvertTo-Json
    Write-Host "FAILED (Note: OAuth tokens from mock service may not work with chat endpoint)" -ForegroundColor Yellow
}
Write-Host ""

# Test 13: Cancel Subscription
if ($global:SUBSCRIPTION_ID) {
    Write-Host "--- Test 13: Cancel Subscription ---" -ForegroundColor Yellow
    $body = @{ subscriptionId = $global:SUBSCRIPTION_ID } | ConvertTo-Json
    try {
        $response = Invoke-RestMethod -Uri "$BASE_URL/subscriptions/cancel" -Method Post -Body $body -Headers $oauthHeaders
        $response.data | ConvertTo-Json
        $testsPassed++
        Write-Host "PASSED" -ForegroundColor Green
    } catch {
        $testsFailed++
        Write-Host "FAILED: $_" -ForegroundColor Red
    }
    Write-Host ""
}

# Test 14: Refresh OAuth Token
if ($global:REFRESH_TOKEN) {
    Write-Host "--- Test 14: Refresh OAuth Token ---" -ForegroundColor Yellow
    $body = @{ refresh_token = $global:REFRESH_TOKEN } | ConvertTo-Json
    try {
        $response = Invoke-RestMethod -Uri "$BASE_URL/oauth/refresh" -Method Post -Body $body -ContentType "application/json"
        $response.data | Select-Object token_type, expires_in | ConvertTo-Json
        $testsPassed++
        Write-Host "PASSED" -ForegroundColor Green
    } catch {
        $testsFailed++
        Write-Host "FAILED: $_" -ForegroundColor Red
    }
    Write-Host ""
}

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Test Summary" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Total Tests: $($testsPassed + $testsFailed)" -ForegroundColor White
Write-Host "Passed: $testsPassed" -ForegroundColor Green
Write-Host "Failed: $testsFailed" -ForegroundColor Red

if ($testsFailed -eq 0) {
    Write-Host "`nAll tests passed!" -ForegroundColor Green
} else {
    Write-Host "`nSome tests failed. Check the output above." -ForegroundColor Yellow
}

Write-Host "`n========================================" -ForegroundColor Cyan
