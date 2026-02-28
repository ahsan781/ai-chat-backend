# Module 1 - AI Chat API Test Script (PowerShell)

Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Module 1 - AI Chat API Test Script" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

$BASE_URL = "http://localhost:3000/api/v1"

Write-Host "1. Health Check" -ForegroundColor Yellow
$healthResponse = Invoke-RestMethod -Uri "$BASE_URL/../health" -Method Get
$healthResponse | ConvertTo-Json
Write-Host ""

Write-Host "2. Register User" -ForegroundColor Yellow
$registerBody = @{
    email = "testuser@example.com"
    password = "password123"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "$BASE_URL/auth/register" -Method Post -Body $registerBody -ContentType "application/json"
    $registerResponse | ConvertTo-Json
    $TOKEN = $registerResponse.data.token
    Write-Host "Token saved: $($TOKEN.Substring(0, 20))..." -ForegroundColor Green
} catch {
    Write-Host "Registration failed (user might already exist). Trying login..." -ForegroundColor Yellow
    $loginBody = @{
        email = "testuser@example.com"
        password = "password123"
    } | ConvertTo-Json
    $loginResponse = Invoke-RestMethod -Uri "$BASE_URL/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
    $TOKEN = $loginResponse.data.token
    Write-Host "Logged in successfully" -ForegroundColor Green
}
Write-Host ""

$headers = @{
    "Authorization" = "Bearer $TOKEN"
    "Content-Type" = "application/json"
}

Write-Host "3. Send First Chat Message (Free Quota 1/3)" -ForegroundColor Yellow
$message1 = @{ question = "What is TypeScript?" } | ConvertTo-Json
$response1 = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $message1 -Headers $headers
$response1 | ConvertTo-Json
Write-Host ""

Write-Host "4. Send Second Chat Message (Free Quota 2/3)" -ForegroundColor Yellow
$message2 = @{ question = "Explain Node.js" } | ConvertTo-Json
$response2 = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $message2 -Headers $headers
$response2 | ConvertTo-Json
Write-Host ""

Write-Host "5. Send Third Chat Message (Free Quota 3/3)" -ForegroundColor Yellow
$message3 = @{ question = "What is REST API?" } | ConvertTo-Json
$response3 = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $message3 -Headers $headers
$response3 | ConvertTo-Json
Write-Host ""

Write-Host "6. Send Fourth Chat Message (Should Fail - Quota Exhausted)" -ForegroundColor Yellow
$message4 = @{ question = "This should fail" } | ConvertTo-Json
try {
    $response4 = Invoke-RestMethod -Uri "$BASE_URL/chat/message" -Method Post -Body $message4 -Headers $headers
    $response4 | ConvertTo-Json
} catch {
    $errorResponse = $_.ErrorDetails.Message | ConvertFrom-Json
    $errorResponse | ConvertTo-Json
    Write-Host "Expected error received: Quota Exhausted" -ForegroundColor Green
}
Write-Host ""

Write-Host "===================================" -ForegroundColor Green
Write-Host "Test Complete!" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Green
