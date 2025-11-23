# PowerShell script to kill process using port 5000
$port = 5000
Write-Host "Checking for processes using port $port..."

# Method 1: Use Get-NetTCPConnection
$processes = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique

# Method 2: Fallback to netstat if Get-NetTCPConnection fails
if (-not $processes) {
    $netstatOutput = netstat -ano | Select-String ":$port.*LISTENING"
    if ($netstatOutput) {
        $processes = $netstatOutput | ForEach-Object {
            $_.ToString().Split()[-1]
        } | Select-Object -Unique
    }
}

if ($processes) {
    foreach ($pid in $processes) {
        if ($pid -and $pid -ne 0) {
            Write-Host "Killing process $pid using port $port..."
            try {
                Stop-Process -Id $pid -Force -ErrorAction Stop
                Write-Host "[OK] Process $pid terminated successfully."
            } catch {
                $errorMsg = $_.Exception.Message
                Write-Host "[WARNING] Could not kill process $pid : $errorMsg"
                # Try with taskkill as fallback
                $result = taskkill /PID $pid /F 2>&1
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "[OK] Process $pid terminated using taskkill."
                }
            }
        }
    }
    Write-Host "Port $port is now free."
} else {
    Write-Host "[OK] No process found using port $port"
}

