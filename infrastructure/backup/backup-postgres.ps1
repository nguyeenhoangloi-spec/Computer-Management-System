param(
  [string]$BackupDir = "$PSScriptRoot\output",
  [string]$DbHost = "localhost",
  [string]$DbPort = "5432",
  [string]$DbName = "quan_ly_tai_san_benh_vien",
  [string]$DbUser = "qltsbv_app"
)

$ErrorActionPreference = "Stop"
if (-not $env:PGPASSWORD) { throw "Vui long dat bien moi truong PGPASSWORD" }
if (-not (Test-Path $BackupDir)) { New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null }

$Timestamp = (Get-Date).ToUniversalTime().ToString("yyyyMMddTHHmmssZ")
$DumpFile = Join-Path $BackupDir "${DbName}_${Timestamp}.dump"

& pg_dump -h $DbHost -p $DbPort -U $DbUser -d $DbName -F c -Z 9 -f $DumpFile
if ($LASTEXITCODE -ne 0) { throw "pg_dump that bai voi ma loi $LASTEXITCODE" }

$Hash = (Get-FileHash -Path $DumpFile -Algorithm SHA256).Hash
"$Hash  $(Split-Path $DumpFile -Leaf)" | Out-File -FilePath "${DumpFile}.sha256" -Encoding utf8
Write-Host "Da sao luu thanh cong: $DumpFile"
