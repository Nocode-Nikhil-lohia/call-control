# Call Control - one-command installer for Windows (PowerShell 5+)
param(
  [string]$RepoUrl = $(if ($env:CALL_CONTROL_REPO) { $env:CALL_CONTROL_REPO } else { "https://github.com/Nocode-Nikhil-lohia/call-control.git" }),
  [string]$InstallDir = $(if ($env:CALL_CONTROL_DIR) { $env:CALL_CONTROL_DIR } else { Join-Path $HOME "call-control" }),
  [int]$Port = 8080
)

$ErrorActionPreference = "Stop"

function Step($text) { Write-Host "`n$text" -ForegroundColor Green }
function Warn($text) { Write-Host "`n$text" -ForegroundColor Yellow }
function Fail($text) { Write-Host "`n$text" -ForegroundColor Red; exit 1 }

function Update-Env([string]$key, [string]$value) {
  $path = Join-Path (Get-Location) ".env"
  $lines = @(Get-Content $path | Where-Object { $_ -notmatch "^$key=" })
  $lines += "$key=$value"
  Set-Content -Path $path -Value $lines -Encoding ASCII
}

function Get-Env([string]$key) {
  $match = Get-Content (Join-Path (Get-Location) ".env") | Where-Object { $_ -match "^$key=" } | Select-Object -First 1
  if ($match) { return ($match -replace "^$key=", "") }
  return ""
}

function Ask-Value([string]$label, [string]$key, [string]$placeholder) {
  $cur = Get-Env $key
  if ([string]::IsNullOrWhiteSpace($cur) -or $cur -eq $placeholder) {
    $value = Read-Host "$label (press Enter to skip and add it to .env later)"
    if (-not [string]::IsNullOrWhiteSpace($value)) { Update-Env $key $value.Trim() }
  }
}

Step "Call Control installer"

# --- prerequisites ---
if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  Fail "git is missing. Install Git for Windows from https://git-scm.com/download/win and run this again."
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    Warn "Node.js is missing. Installing Node.js LTS with winget..."
    winget install OpenJS.NodeJS.LTS --silent --accept-package-agreements --accept-source-agreements
    Fail "Node.js was installed. Close this window, open a new terminal, and run the installer again."
  }
  Fail "Node.js 20.12+ is required. Install it from https://nodejs.org and run this again."
}

node -e "const [a,b]=process.versions.node.split('.').map(Number); process.exit(a>20||(a===20&&b>=12)?0:1)"
if ($LASTEXITCODE -ne 0) {
  Fail "Node.js 20.12 or newer is required. Current version: $(node -v)"
}

# --- download ---
if (-not (Test-Path (Join-Path $InstallDir ".git"))) {
  if ((Test-Path $InstallDir) -and ((Get-ChildItem $InstallDir -Force | Measure-Object).Count -gt 0)) {
    Fail "$InstallDir already exists and is not a Call Control checkout. Set CALL_CONTROL_DIR to another folder."
  }
  Step "Cloning Call Control into $InstallDir"
  git clone --depth 1 $RepoUrl $InstallDir
} else {
  Step "Using the existing checkout at $InstallDir"
}

Set-Location $InstallDir

Step "Installing server and client dependencies (one-time, takes a couple of minutes)"
npm install
npm --prefix client install

if (-not (Test-Path ".env")) { Copy-Item ".env.example" ".env" }

# --- credentials ---
Step "Vapi credentials (stored only in your local .env)"
Ask-Value "Vapi API key" "VAPI_API_KEY" "your_vapi_api_key"
Ask-Value "Vapi phone number ID" "VAPI_PHONE_NUMBER_ID" "your_vapi_phone_number_id"
Ask-Value "Vapi assistant ID" "VAPI_ASSISTANT_ID" "your_vapi_assistant_id"
Ask-Value "Transfer number for human handoff (E.164, optional)" "TRANSFER_NUMBER" "+910000000000"

# --- build ---
Step "Building the React console"
$env:CI = "false"
npm run build
Remove-Item Env:CI -ErrorAction SilentlyContinue

# --- run ---
while (Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue) {
  Warn "Port $Port is busy, trying $($Port + 1)."
  $Port = $Port + 1
}

Step "Starting Call Control at http://localhost:$Port"
Write-Host "A new terminal window will run the server. Leave it open; close it to stop."
$quotedDir = $InstallDir.Replace("'", "''")
Start-Process powershell -ArgumentList @(
  "-NoExit",
  "-Command",
  "Set-Location '$quotedDir'; `$env:NODE_ENV='production'; `$env:PORT='$Port'; npm start"
)
Start-Sleep -Seconds 3
Start-Process "http://localhost:$Port"
Write-Host "`nDone. Open http://localhost:$Port if the browser did not open automatically." -ForegroundColor Green
