$ErrorActionPreference = "Stop"

$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$JdkExe = "C:\Program Files\Java\jdk-21.0.11\bin\java.exe"
$JarPath = Join-Path $RootDir "backend\target\salessavvy-backend-1.0.0.jar"

if (Test-Path (Join-Path $RootDir ".env")) {
    Get-Content (Join-Path $RootDir ".env") | ForEach-Object {
        if ($_ -match '^\s*([^#][^=]+)=(.*)$') {
            $name = $matches[1].Trim()
            $val = $matches[2].Trim()
            [Environment]::SetEnvironmentVariable($name, $val, "Process")
        }
    }
}

if (-not (Test-Path $JarPath)) {
    Write-Host "Packaging Spring Boot backend..." -ForegroundColor Cyan
    $env:JAVA_HOME = "C:\Program Files\Java\jdk-21.0.11"
    Set-Location (Join-Path $RootDir "backend")
    .\mvnw.cmd package -DskipTests
    Set-Location $RootDir
}

Write-Host "Starting Sales Savvy Realtime Backend (http://localhost:8080)..." -ForegroundColor Green
$BackendProc = Start-Process -FilePath $JdkExe -ArgumentList "-jar", "`"$JarPath`"" -WorkingDirectory (Join-Path $RootDir "backend") -PassThru

try {
    Write-Host "Starting Sales Savvy Frontend (http://localhost:5173)..." -ForegroundColor Green
    Set-Location (Join-Path $RootDir "frontend")
    npm run dev
} finally {
    if ($BackendProc -and -not $BackendProc.HasExited) {
        Stop-Process -Id $BackendProc.Id -Force
    }
}
