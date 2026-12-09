# Run as Administrator. This only changes replication settings, not database files.
$ErrorActionPreference = 'Stop'
$configPath = 'C:\Program Files\MongoDB\Server\9.0\bin\mongod.cfg'
$logPath = Join-Path $PSScriptRoot 'mongodb-replica-setup.log'
$backupPath = $null
$configChanged = $false

Start-Transcript -Path $logPath -Force
try {
  $identity = [Security.Principal.WindowsIdentity]::GetCurrent()
  $principal = [Security.Principal.WindowsPrincipal]::new($identity)
  if (!$principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)) {
    throw 'Administrator permission is required to restart the MongoDB service.'
  }

  $config = [IO.File]::ReadAllText($configPath)
  if ($config -match '(?m)^replication:') {
    if ($config -notmatch '(?m)^\s+replSetName:\s*rs0\s*$') {
      throw 'A different replication configuration exists. Nothing was changed.'
    }
    Write-Output 'The rs0 configuration already exists.'
  } else {
    $marker = '(?m)^#replication:[ \t]*$'
    if ([regex]::Matches($config, $marker).Count -ne 1) {
      throw 'The expected configuration marker was not found. Nothing was changed.'
    }

    # Keep a backup beside the original configuration before changing anything.
    $backupPath = $configPath + '.backup-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff')
    Copy-Item -LiteralPath $configPath -Destination $backupPath -ErrorAction Stop
    $updatedConfig = [regex]::Replace($config, $marker, "replication:`r`n  replSetName: rs0")
    [IO.File]::WriteAllText($configPath, $updatedConfig, [Text.UTF8Encoding]::new($false))
    $configChanged = $true
    Write-Output ('Configuration backup: ' + $backupPath)
  }

  # The storage.dbPath, port and loopback-only network binding stay unchanged.
  Restart-Service -Name MongoDB -ErrorAction Stop
  (Get-Service -Name MongoDB).WaitForStatus('Running', [TimeSpan]::FromSeconds(30))
  Write-Output 'MongoDB restarted successfully. The replica set can now be initialized.'
} catch {
  Write-Output ('Setup failed: ' + $_.Exception.Message)
  if ($configChanged -and $backupPath) {
    Copy-Item -LiteralPath $backupPath -Destination $configPath -Force
    Write-Output 'The original configuration was restored.'
    Start-Service -Name MongoDB -ErrorAction SilentlyContinue
  }
  exit 1
} finally {
  Stop-Transcript
}
