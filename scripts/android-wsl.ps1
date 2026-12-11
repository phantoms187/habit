# Start the local Android build in WSL with the WSL OpenJDK 17.
$ErrorActionPreference = "Stop"

$scriptPath = Join-Path $PSScriptRoot "android-wsl.sh"
$full = (Resolve-Path $scriptPath).Path
$drive = $full.Substring(0, 1).ToLowerInvariant()
$rest = ($full.Substring(2) -replace "\\", "/")
$wslScript = "/mnt/$drive$rest"

$quotedArgs = @()
foreach ($arg in $args) {
    $quotedArgs += ("'" + ($arg -replace "'", "'\''") + "'")
}

$command = "bash '$wslScript'"
if ($quotedArgs.Count -gt 0) {
    $command = "$command $($quotedArgs -join ' ')"
}

& wsl -d Ubuntu-20.04 -- bash -lc $command
exit $LASTEXITCODE
