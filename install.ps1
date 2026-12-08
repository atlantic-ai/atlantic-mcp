param(
  [Parameter(Mandatory=$true)][ValidatePattern('^\d+\.\d+\.\d+$')][string]$Version,
  [Parameter(Mandatory=$true)][ValidatePattern('^[a-fA-F0-9]{64}$')][string]$Sha256,
  [string]$InstallDir = (Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'AtlanticMCP'),
  [Parameter(ValueFromRemainingArguments=$true)][string[]]$SetupArgs
)
$ErrorActionPreference = 'Stop'
# Run a reviewed copy from disk; no Invoke-Expression or downloaded script evaluation.
& node -e 'if(Number(process.versions.node.split(".")[0])<22)process.exit(1)'
if ($LASTEXITCODE -ne 0) { throw 'Install Node.js 22 or newer first' }
New-Item -ItemType Directory -Path $InstallDir -Force | Out-Null
$Target = Join-Path $InstallDir 'atlantic.mjs'
$TempFile = Join-Path $InstallDir ('.download-' + [Guid]::NewGuid().ToString('N'))
try {
  Invoke-WebRequest -Uri "https://github.com/atlantic-ai/atlantic-mcp/releases/download/v$Version/atlantic.mjs" -OutFile $TempFile -MaximumRedirection 5 -TimeoutSec 30
  if ((Get-Item -Force -LiteralPath $TempFile).Length -gt 1048576) { throw 'Release exceeds 1 MiB limit' }
  $Actual = (Get-FileHash -LiteralPath $TempFile -Algorithm SHA256).Hash
  if ($Actual -ne $Sha256) { throw 'SHA256 mismatch; no code executed' }
  if ((Test-Path -LiteralPath $Target) -and ((Get-Item -LiteralPath $Target).Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw 'Refusing symlink destination' }
  if ((Test-Path -LiteralPath $Target) -and -not ([IO.File]::ReadAllText($Target).Contains('ATLANTIC_SINGLE_FILE_RELEASE'))) { throw 'Destination belongs to another file; choose -InstallDir explicitly' }
  Move-Item -LiteralPath $TempFile -Destination $Target -Force
  Write-Host "Verified helper installed at $Target"
  & node $Target setup @SetupArgs
  if ($LASTEXITCODE -ne 0) { throw 'Setup failed; the verified helper remains installed for retry' }
} finally {
  if (Test-Path -LiteralPath $TempFile) { Remove-Item -Force -LiteralPath $TempFile }
}
