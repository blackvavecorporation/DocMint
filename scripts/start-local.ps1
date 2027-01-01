# Existing Windows development cluster only. Never initialize or overwrite databases.
$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
$db = Join-Path (Split-Path (Get-Location).Path) '.pgdata'
$bin = Join-Path $env:ProgramFiles 'PostgreSQL\16\bin'
if (!(Test-Path "$db\PG_VERSION") -or !(Test-Path '.env.local')) { throw 'Local cluster or .env.local missing' }
& "$bin\pg_ctl.exe" -D $db status | Out-Null
if ($LASTEXITCODE -ne 0) {
    & "$bin\pg_ctl.exe" -D $db -l "$db\pg.log" -o "-h 127.0.0.1 -p 56548" -w start
    if ($LASTEXITCODE -ne 0) { throw 'Database start failed' }
}
if (Get-NetTCPConnection -State Listen -LocalPort 3000 -ErrorAction SilentlyContinue) {
    $ready = Invoke-WebRequest -UseBasicParsing 'http://localhost:3000/api/ready'
    if ($ready.StatusCode -ne 204) { throw 'Port 3000 is busy' }
    Write-Output 'DocMint is already running at http://localhost:3000'
    exit 0
}
npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
