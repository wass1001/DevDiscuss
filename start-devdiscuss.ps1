# Start DevDiscuss - All servers in ONE window
# Backend (Laravel) + WebSockets (Reverb) + Frontend (React/Vite)

$projectRoot = $PSScriptRoot

Write-Host ""
Write-Host "  =====================================" -ForegroundColor Magenta
Write-Host "       DevDiscuss - Starting Up...      " -ForegroundColor White
Write-Host "  =====================================" -ForegroundColor Magenta
Write-Host ""

# Kill any previous jobs
Get-Job | Stop-Job -ErrorAction SilentlyContinue
Get-Job | Remove-Job -ErrorAction SilentlyContinue

# 1. Start Laravel Backend (Port 8000) as background job
Write-Host "  [1/3] " -NoNewline -ForegroundColor Yellow
Write-Host "Laravel API Server " -NoNewline -ForegroundColor Cyan
Write-Host "(Port 8000)" -ForegroundColor DarkGray
$apiJob = Start-Job -Name "Laravel-API" -ScriptBlock {
    Set-Location $using:projectRoot\devdiscuss-api
    php artisan serve 2>&1
}

# 2. Start Laravel Reverb WebSockets (Port 8080) as background job
Write-Host "  [2/3] " -NoNewline -ForegroundColor Yellow
Write-Host "Laravel Reverb WebSocket " -NoNewline -ForegroundColor Cyan
Write-Host "(Port 8080)" -ForegroundColor DarkGray
$reverbJob = Start-Job -Name "Laravel-Reverb" -ScriptBlock {
    Set-Location $using:projectRoot\devdiscuss-api
    php artisan reverb:start 2>&1
}

# 3. Start React/Vite Frontend (Port 5173) as background job
Write-Host "  [3/3] " -NoNewline -ForegroundColor Yellow
Write-Host "React/Vite Frontend " -NoNewline -ForegroundColor Cyan
Write-Host "(Port 5173)" -ForegroundColor DarkGray
$frontendJob = Start-Job -Name "React-Frontend" -ScriptBlock {
    Set-Location $using:projectRoot\devdiscuss-client
    npm run dev 2>&1
}

# Wait a moment for servers to boot
Start-Sleep -Seconds 3

Write-Host ""
Write-Host "  =====================================" -ForegroundColor Green
Write-Host "       All servers are running!         " -ForegroundColor White
Write-Host "  =====================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend:   " -NoNewline -ForegroundColor Gray
Write-Host "http://localhost:5173" -ForegroundColor Green
Write-Host "  API:        " -NoNewline -ForegroundColor Gray
Write-Host "http://localhost:8000" -ForegroundColor Green
Write-Host "  WebSocket:  " -NoNewline -ForegroundColor Gray
Write-Host "http://localhost:8080" -ForegroundColor Green
Write-Host ""
Write-Host "  Press Ctrl+C to stop all servers" -ForegroundColor Yellow
Write-Host ""

# Monitor all jobs and stream their output in real-time
try {
    while ($true) {
        # Check if any job has failed
        foreach ($job in @($apiJob, $reverbJob, $frontendJob)) {
            if ($job.State -eq 'Failed') {
                Write-Host "  [ERROR] $($job.Name) has stopped!" -ForegroundColor Red
                Receive-Job $job
            }
        }
        # Receive and display any new output from jobs
        Receive-Job -Job $apiJob, $reverbJob, $frontendJob -ErrorAction SilentlyContinue | ForEach-Object {
            Write-Host "  $_" -ForegroundColor DarkGray
        }
        Start-Sleep -Milliseconds 500
    }
}
finally {
    # Cleanup: stop all jobs when user presses Ctrl+C
    Write-Host ""
    Write-Host "  Shutting down all servers..." -ForegroundColor Yellow
    Get-Job | Stop-Job -ErrorAction SilentlyContinue
    Get-Job | Remove-Job -ErrorAction SilentlyContinue
    Write-Host "  All servers stopped. Goodbye!" -ForegroundColor Green
}
