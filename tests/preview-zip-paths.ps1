# Execute the actual packaging and publisher guards, including the SDK regression.
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$Root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
function Read-Guard([string]$File, [string]$Indent, [string]$Marker = 'ZIP PATH GUARD') {
    $Text = (Get-Content -LiteralPath (Join-Path $Root $File) -Raw).Replace("`r`n", "`n")
    $Pattern = '(?ms)^' + $Indent + '# BEGIN ' + $Marker + '\n(.*?)^' + $Indent + '# END ' + $Marker + '$'
    $Found = [regex]::Matches($Text, $Pattern)
    if ($Found.Count -ne 1) { throw "Expected one actual ZIP guard in $File" }
    return [regex]::Replace($Found[0].Groups[1].Value, '(?m)^' + $Indent, '')
}
$PackageGuard = Read-Guard 'tools/release/package-preview.ps1' ''
$PublisherGuard = Read-Guard '.github/workflows/preview-release.yml' '          '
if ($PackageGuard -cne $PublisherGuard) { throw 'Packaging and publication path guards drifted' }
$Folder = 'sc-mfd-v0.1.0-alpha.1-source'
$Regression = "$Folder/vendor/windows-0.62.2/src/Windows/Security/Credentials/mod.rs"
if ($Regression -notmatch '(^|/)\.\.(/|$)|(^|/)(\.git|\.validation|\.cache|\.npmrc|credentials|credentials\.toml)(/|$)|:') { throw 'Old guard no longer reproduces the Windows source failure' }
$Allowed = @(
    "$Folder/Cargo.lock",
    "$Folder/.cargo/config.toml",
    "$Folder/vendor/windows-0.62.2/.cargo-checksum.json",
    $Regression,
    "$Folder/vendor/windows-0.62.2/src/Windows/Security/Credentials/UI/mod.rs",
    "$Folder/vendor/windows-0.62.2/src/Windows/Security/Credentials/",
    "$Folder/vendor/windows-0.62.2/src/Windows/Security/Credentials/UI/",
    "$Folder/vendor/windows-0.62.2/src/Windows/Win32/Security/Credentials/mod.rs",
    "$Folder/vendor/windows-sys-0.61.2/src/Windows/Win32/Security/Credentials/mod.rs"
)
$Rejected = @(
    "$Folder/.cargo/credentials",
    "$Folder/.CARGO/CREDENTIALS.TOML",
    "$Folder/arbitrary/Credentials/token.txt",
    "$Folder/credentials.toml",
    "$Folder/vendor/windows-0.62.2/src/Windows/Security/Credentials/secret.txt",
    "$Folder/vendor/windows-0.62.2/src/Windows/Security/Credentials/credentials.toml",
    "$Folder/vendor/windows-0.62.2/src/Windows/Security/Credentials/UI/secret.txt",
    "$Folder/vendor/windows-0.62.2/src/Windows/Security/credentials/mod.rs",
    "$Folder/vendor/windows-0.62.2/src/Windows/Security/Credentials/../../secret.txt",
    "$Folder/.git/config",
    "$Folder/nested/.VALIDATION/private.txt",
    "$Folder/nested/.CACHE/data",
    "$Folder/nested/.NPMRC",
    "$Folder/../outside.txt",
    "$Folder/drive:stream",
    'other-root/Cargo.toml'
)
foreach ($Guard in @($PackageGuard, $PublisherGuard)) {
    . ([scriptblock]::Create($Guard))
    foreach ($Name in $Allowed) { Assert-PreviewZipPath -Name $Name -Folder $Folder -SourceArchive $true }
    foreach ($Name in $Rejected) {
        $Refused = $false
        try { Assert-PreviewZipPath -Name $Name -Folder $Folder -SourceArchive $true } catch { $Refused = $true }
        if (-not $Refused) { throw "Private/unsafe path was accepted: $Name" }
    }
    $Refused = $false
    try { Assert-PreviewZipPath -Name $Regression -Folder $Folder -SourceArchive $false } catch { $Refused = $true }
    if (-not $Refused) { throw 'Portable archive must not receive the source-only SDK exception' }
}
Write-Output "ZIP guards PASS: original failure reproduced, $($Allowed.Count) public paths accepted and $($Rejected.Count + 1) private/unsafe paths refused by each actual guard"

$StageGuard = Read-Guard 'tools/release/package-preview.ps1' '' 'ZIP STAGE GUARD'
. ([scriptblock]::Create($StageGuard))
$Temp = Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid().ToString('N'))
$Stage = Join-Path $Temp 'stage'
$Target = Join-Path $Temp 'public-target'
$DirectoryLink = Join-Path $Stage 'linked-directory'
$FileLink = Join-Path $Stage 'linked-file'
try {
    $null = New-Item -ItemType Directory -Path $Stage, $Target
    Set-Content -LiteralPath (Join-Path $Stage 'public.txt') -Value 'synthetic public fixture'
    Set-Content -LiteralPath (Join-Path $Target 'public.txt') -Value 'synthetic public target'
    Assert-PreviewStage -Directory $Stage
    $DirectoryType = if ($IsWindows) { 'Junction' } else { 'SymbolicLink' }
    $null = New-Item -ItemType $DirectoryType -Path $DirectoryLink -Target $Target
    foreach ($Directory in @($Stage, $DirectoryLink)) {
        $Refused = $false
        try { Assert-PreviewStage -Directory $Directory } catch { $Refused = $true }
        if (-not $Refused) { throw 'Stage directory link was accepted' }
    }
    Remove-Item -LiteralPath $DirectoryLink -Force
    $FileLinkSupported = $true
    try { $null = New-Item -ItemType SymbolicLink -Path $FileLink -Target (Join-Path $Target 'public.txt') } catch {
        if (-not $IsWindows) { throw }
        $FileLinkSupported = $false
        Write-Output "SKIP file-link construction: Windows does not permit it for this account ($($_.Exception.Message)); no administrator or Developer Mode requirement is added"
    }
    if ($FileLinkSupported) {
        $Refused = $false
        try { Assert-PreviewStage -Directory $Stage } catch { $Refused = $true }
        if (-not $Refused) { throw 'Stage file link was accepted' }
        Write-Output 'ZIP stage guard PASS: file link refused before compression'
    }
    Write-Output 'ZIP stage guard PASS: normal files accepted; directory link and linked root refused before compression'
} finally {
    if (Test-Path -LiteralPath $FileLink) { Remove-Item -LiteralPath $FileLink -Force }
    if (Test-Path -LiteralPath $DirectoryLink) { Remove-Item -LiteralPath $DirectoryLink -Force }
    if (Test-Path -LiteralPath $Temp) { Remove-Item -LiteralPath $Temp -Recurse -Force }
}
