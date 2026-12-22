# Assemble only the fixed staging tree produced by prepare-preview.mjs.
[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
Add-Type -AssemblyName System.IO.Compression.FileSystem
$Root = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$Stage = Join-Path $Root '.validation/preview-release'
$Plan = Get-Content -LiteralPath (Join-Path $Stage 'package-plan.json') -Raw | ConvertFrom-Json
if ($Plan.repository -cne 'cmcintosh/sc-mfd' -or $Plan.version -cnotmatch '^v\d+\.\d+\.\d+-alpha\.\d+$' -or $Plan.target -cne 'x86_64-pc-windows-msvc') { throw 'Invalid package plan' }
$PortableFolder = "SC-MFD-$($Plan.version)-windows-x64"
$SourceFolder = "sc-mfd-$($Plan.version)-source"
if ($Plan.portableFolder -cne $PortableFolder -or $Plan.sourceFolder -cne $SourceFolder -or $Plan.portableZip -cne "$($PortableFolder.ToLowerInvariant()).zip" -or $Plan.sourceZip -cne "$SourceFolder.zip") { throw 'Unexpected package filenames' }
if ($Plan.info.commit -cnotmatch '^[a-f0-9]{40}$' -or $Plan.info.commit -cne $env:GITHUB_SHA) { throw 'Wrong build commit' }
$Artifacts = Join-Path $Stage 'artifacts'
if (Test-Path -LiteralPath $Artifacts) { throw 'Artifacts already exist; use a fresh build' }
$null = New-Item -ItemType Directory -Path $Artifacts
# BEGIN ZIP PATH GUARD
function Assert-PreviewZipPath([string]$Name, [string]$Folder, [bool]$SourceArchive) {
    $CredentialPath = $Name -match '(^|/)(credentials|credentials\.toml)(/|$)'
    # Audited public Rust Windows SDK modules, not user credential stores.
    $PublicWindowsModule = $SourceArchive -and $Name -cmatch ('^{0}/vendor/windows(?:-sys)?-[0-9]+\.[0-9]+\.[0-9]+/src/Windows/(?:Win32/)?Security/Credentials/(?:UI/)?(?:mod\.rs)?$' -f [regex]::Escape($Folder))
    if (-not $Name.StartsWith("$Folder/", [StringComparison]::Ordinal) -or $Name -match '(^|/)\.\.(/|$)|(^|/)(\.git|\.validation|\.cache|\.npmrc)(/|$)|:' -or ($CredentialPath -and -not $PublicWindowsModule)) { throw "Unsafe archive path: $Name" }
}
# END ZIP PATH GUARD
# BEGIN ZIP STAGE GUARD
function Assert-PreviewStage([string]$Directory) {
    $RootItem = Get-Item -LiteralPath $Directory -Force
    if (-not $RootItem.PSIsContainer -or ($RootItem.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { throw 'ZIP stage root must be a real directory' }
    # Do not follow links: .NET ZIP creation can dereference them before ZIP checks.
    foreach ($Item in Get-ChildItem -LiteralPath $Directory -Recurse -Force) {
        if (($Item.Attributes -band [IO.FileAttributes]::ReparsePoint) -ne 0) { throw "ZIP stage symlink/reparse point forbidden: $($Item.Name)" }
    }
}
# END ZIP STAGE GUARD
function New-CheckedZip([string]$Folder, [string]$Name, [string[]]$Required) {
    $Destination = Join-Path $Artifacts $Name
    Assert-PreviewStage -Directory (Join-Path $Stage $Folder)
    [IO.Compression.ZipFile]::CreateFromDirectory((Join-Path $Stage $Folder), $Destination, [IO.Compression.CompressionLevel]::Optimal, $true)
    if ((Get-Item -LiteralPath $Destination).Length -ge 2GB) { throw 'Asset exceeds GitHub release limit' }
    $Zip = [IO.Compression.ZipFile]::OpenRead($Destination)
    try {
        $Names = [Collections.Generic.HashSet[string]]::new([StringComparer]::Ordinal)
        foreach ($Entry in $Zip.Entries) {
            $NameInZip = $Entry.FullName.Replace('\', '/')
            Assert-PreviewZipPath -Name $NameInZip -Folder $Folder -SourceArchive ($Folder -ceq $SourceFolder)
            if (-not $Names.Add($NameInZip)) { throw 'Duplicate ZIP entry' }
            $UnixMode = ($Entry.ExternalAttributes -shr 16) -band 0xF000
            if ($UnixMode -eq 0xA000) { throw 'ZIP symlink forbidden' }
        }
        foreach ($File in $Required) {
            $Entry = $Zip.GetEntry("$Folder/$File")
            if ($null -eq $Entry -or $Entry.Length -eq 0) { throw "Missing or empty package file: $File" }
        }
        if ($Folder -ceq $PortableFolder) {
            $Stream = $Zip.GetEntry("$Folder/SC-MFD.exe").Open()
            try {
                $Digest = [Convert]::ToHexString([Security.Cryptography.SHA256]::HashData($Stream)).ToLowerInvariant()
                if ($Digest -cne $Plan.info.executable.sha256) { throw 'Packaged executable hash mismatch' }
            } finally { $Stream.Dispose() }
        }
    } finally { $Zip.Dispose() }
    return [ordered]@{ file = $Name; bytes = (Get-Item -LiteralPath $Destination).Length; sha256 = (Get-FileHash -LiteralPath $Destination -Algorithm SHA256).Hash.ToLowerInvariant() }
}
$Portable = New-CheckedZip $PortableFolder $Plan.portableZip @('SC-MFD.exe', 'LICENSE', 'README-FIRST.md', 'CONTACTS_STORAGE.md', 'THIRD_PARTY_NOTICES.md', 'build-info.json', 'OVERLAY_VALIDATION.md', 'POLICY_VALIDATION.md', 'licenses/dependencies/inventory.json', 'licenses/project/PREVIEW-WEBVIEW2-SDK-LICENSE.txt', 'licenses/project/PREVIEW-WEBVIEW2-SDK-NOTICE.txt', 'licenses/rust-toolchain/COPYRIGHT-library.html')
$Source = New-CheckedZip $SourceFolder $Plan.sourceZip @('Cargo.toml', 'Cargo.lock', 'package.json', 'package-lock.json', 'LICENSE', 'apps/desktop/src-tauri/Cargo.toml', 'apps/desktop/src-tauri/Cargo.lock', 'apps/desktop/src-tauri/build.rs', '.cargo/config.toml', 'npm-package-sources/node_modules/react/package.json', 'preferred-frontend-sources/inventory.json', 'rust-standard-library-source/std/Cargo.toml', 'release-license-notices/dependencies/inventory.json', 'BUILD-THIS-SOURCE.md', 'build-info.json')
if (@(Get-ChildItem -LiteralPath (Join-Path $Stage "$SourceFolder/vendor") -Directory).Count -lt 200) { throw 'Incomplete vendored Rust source graph' }
$Info = $Plan.info
$Info | Add-Member -MemberType NoteProperty -Name assets -Value @($Portable, $Source)
$Info | ConvertTo-Json -Depth 30 | Set-Content -LiteralPath (Join-Path $Artifacts 'build-info.json') -Encoding utf8NoBOM
$Hashes = foreach ($Name in @($Plan.portableZip, $Plan.sourceZip, 'build-info.json')) {
    $Hash = (Get-FileHash -LiteralPath (Join-Path $Artifacts $Name) -Algorithm SHA256).Hash.ToLowerInvariant()
    "$Hash  $Name"
}
$Hashes | Set-Content -LiteralPath (Join-Path $Artifacts 'SHA256SUMS.txt') -Encoding ascii
foreach ($Line in Get-Content -LiteralPath (Join-Path $Artifacts 'SHA256SUMS.txt')) {
    if ($Line -cnotmatch '^([a-f0-9]{64})  ([a-zA-Z0-9.-]+)$') { throw 'Invalid checksum record' }
    if ((Get-FileHash -LiteralPath (Join-Path $Artifacts $Matches[2]) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $Matches[1]) { throw 'Final checksum mismatch' }
}
Write-Output "Verified unsigned $($Plan.version) packages at $Artifacts"
