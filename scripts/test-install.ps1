$ErrorActionPreference = 'Stop'
$Root = Join-Path ([IO.Path]::GetTempPath()) ('atlantic-wrapper-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $Root | Out-Null
$env:ATLANTIC_TEST_MARKER = Join-Path $Root 'executed'
$Fixture = "import fs from 'node:fs';fs.writeFileSync(process.env.ATLANTIC_TEST_MARKER,'verified');"
$FixturePath = Join-Path $Root 'fixture.mjs'
[IO.File]::WriteAllText($FixturePath, $Fixture, [Text.UTF8Encoding]::new($false))
$Expected = (Get-FileHash -LiteralPath $FixturePath -Algorithm SHA256).Hash
# Script-scoped native download stub; this test never contacts GitHub.
function Invoke-WebRequest {
  param($Uri, $OutFile, $MaximumRedirection, $TimeoutSec)
  if ($Uri -ne 'https://github.com/atlantic-ai/atlantic-mcp/releases/download/v0.1.0/atlantic.mjs') { throw 'Unexpected URL' }
  Copy-Item -LiteralPath $FixturePath -Destination $OutFile
}
$Installer = Join-Path $PSScriptRoot '../install.ps1'
$InstallDir = Join-Path $Root 'installed'
$Rejected = $false
try { & $Installer -Version '0.1.0' -Sha256 ('0' * 64) -InstallDir $InstallDir }
catch { $Rejected = $true }
if (-not $Rejected -or (Test-Path -LiteralPath $env:ATLANTIC_TEST_MARKER)) { throw 'Invalid checksum executed code' }
& $Installer -Version '0.1.0' -Sha256 $Expected -InstallDir $InstallDir -SetupArgs @('--host','claude')
if ((Get-Content -LiteralPath $env:ATLANTIC_TEST_MARKER -Raw) -ne 'verified') { throw 'Valid pinned payload did not run' }
Write-Host 'PowerShell wrapper integrity and execution contracts passed with isolated local download fixture'
