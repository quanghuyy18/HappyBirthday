$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    $secret = Read-Host 'Mat khau quan tri (16+ ky tu, Enter de tat quan tri)' -AsSecureString
    if ($secret.Length -gt 0 -and $secret.Length -lt 16) { throw 'Can it nhat 16 ky tu.' }
    $prior = $env:BirthdayPassword
    $env:BirthdayPassword = [System.Net.NetworkCredential]::new('', $secret).Password
    dotnet run --project Web --urls http://127.0.0.1:5188
} finally {
    if (Test-Path variable:prior) { $env:BirthdayPassword = $prior }
    Pop-Location
}