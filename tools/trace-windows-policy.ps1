# Run ONLY in a disposable Windows test VM with synthetic data.
# Default is a plan. -Execute starts machine-wide WFP diagnostics; -Deny adds
# temporary outbound block rules for the explicit executables, removed in finally.
# This harness is NOT a verdict. See docs/POLICY_VALIDATION.md for release evidence.
[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)][string]$Application,
    [Parameter(Mandatory=$true)][string[]]$ProgramPaths,
    [Parameter(Mandatory=$true)][string]$EvidenceDirectory,
    [ValidateRange(15,600)][int]$Seconds = 90,
    [switch]$Deny,
    [switch]$Execute
)
$ErrorActionPreference = 'Stop'
$applicationPath = (Resolve-Path -LiteralPath $Application).Path
$paths = @($ProgramPaths | ForEach-Object { (Resolve-Path -LiteralPath $_).Path } | Select-Object -Unique)
if ($paths -notcontains $applicationPath) { throw 'ProgramPaths must include Application and all renderer/worker executable paths.' }
if (Test-Path -LiteralPath $EvidenceDirectory) { throw 'Use a new evidence directory for each run.' }
$runName = 'SC-MFD-policy-' + [guid]::NewGuid().ToString('N')
if (-not $Execute) {
    Write-Output "PLAN ONLY: launch $applicationPath; WFP metadata capture for $Seconds seconds; deny=$Deny"
    Write-Output 'No process, trace, directory or firewall rule was created. Review docs/POLICY_VALIDATION.md before -Execute.'
    $paths | ForEach-Object { Write-Output "Explicit executable scope: $_" }
    return
}
$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
if (-not $admin) { throw 'An elevated PowerShell session in the disposable VM is required.' }
New-Item -ItemType Directory -Path $EvidenceDirectory | Out-Null
$evidencePath = (Resolve-Path -LiteralPath $EvidenceDirectory).Path
$tracePath = Join-Path $evidencePath 'wfp.etl'
$rules = @()
$capturing = $false
$appProcess = $null
$started = [DateTime]::UtcNow.ToString('o')
try {
    # WFP metadata, not packet payload capture. Other VM activity may appear: keep local.
    & netsh wfp capture start cab=off traceonly=on "file=$tracePath"
    if ($LASTEXITCODE -ne 0) { throw 'WFP capture failed; no privacy result can be inferred.' }
    $capturing = $true
    if ($Deny) {
        $index = 0
        foreach ($program in $paths) {
            $ruleName = "$runName-$index"
            New-NetFirewallRule -Name $ruleName -DisplayName $ruleName -Direction Outbound -Action Block -Program $program -Profile Any | Out-Null
            $rules += $ruleName
            $index++
        }
    }
    $appProcess = Start-Process -FilePath $applicationPath -PassThru
    Write-Output 'Exercise every synthetic scenario, open privacy status, then test the failure/recovery matrix in the validation document.'
    Start-Sleep -Seconds $Seconds
} finally {
    # Stop only the process launched here. Inspect/terminate residual children manually.
    if ($null -ne $appProcess -and -not $appProcess.HasExited) { Stop-Process -Id $appProcess.Id -ErrorAction Continue }
    if ($capturing) { & netsh wfp capture stop }
    foreach ($ruleName in $rules) { Remove-NetFirewallRule -Name $ruleName -ErrorAction Continue }
    $receipt = [ordered]@{
        status = 'NOT_EVALUATED'; startedUtc = $started; completedUtc = [DateTime]::UtcNow.ToString('o')
        applicationSha256 = (Get-FileHash -LiteralPath $applicationPath -Algorithm SHA256).Hash
        programPaths = $paths; deny = [bool]$Deny; rules = $rules
        remainingRules = @($rules | Where-Object { Get-NetFirewallRule -Name $_ -ErrorAction SilentlyContinue })
        requirements = 'Attach process-tree coverage, DNS attribution, trace completeness, offline observations and reviewer verdict; this script does not prove absence of egress.'
    }
    $receipt | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $evidencePath 'receipt.json') -Encoding UTF8
}
