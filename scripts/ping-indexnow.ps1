<#
.SYNOPSIS
  Submits all canonical HTML URLs from sitemap.xml to the IndexNow API (Bing, Microsoft Copilot, Yandex, Naver, Seznam, Yep).
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\ping-indexnow.ps1
.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\ping-indexnow.ps1 -DryRun
#>
[CmdletBinding()]
param(
  [string]$HostName = "lenormand-oracle-three.vercel.app",
  [string]$Key = "3902622049f04ca7bac71800ff175c13",
  [string]$SitemapPath = "",
  [string]$Endpoint = "https://api.indexnow.org/indexnow",
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$repoRoot = Split-Path -Parent $scriptDir
if (-not $SitemapPath) {
  $SitemapPath = Join-Path $repoRoot "sitemap.xml"
}

if (-not (Test-Path -LiteralPath $SitemapPath)) {
  throw "Sitemap not found at: $SitemapPath"
}

$keyFilePath = Join-Path $repoRoot "$Key.txt"
if (-not (Test-Path -LiteralPath $keyFilePath)) {
  throw "IndexNow key file not found at: $keyFilePath"
}

[xml]$sitemapXml = Get-Content -LiteralPath $SitemapPath -Encoding UTF8 -Raw
$urlList = @(
  $sitemapXml.urlset.url |
    ForEach-Object { $_.loc.Trim() } |
    Where-Object { $_ -and ($_ -notmatch '\?view=') -and ($_ -notmatch '/llms(-full)?\.txt$') } |
    Select-Object -Unique
)

if ($urlList.Count -eq 0) {
  throw "No canonical URLs found in $SitemapPath"
}

$payload = [ordered]@{
  host        = $HostName
  key         = $Key
  keyLocation = "https://$HostName/$Key.txt"
  urlList     = $urlList
}

$jsonBody = $payload | ConvertTo-Json -Depth 4

Write-Host "IndexNow Host: $HostName"
Write-Host "Key Location:  https://$HostName/$Key.txt"
Write-Host "URL Count:     $($urlList.Count)"

if ($DryRun) {
  Write-Host "`n[DryRun] Payload preview:"
  Write-Output $jsonBody
  exit 0
}

[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$response = Invoke-WebRequest `
  -Uri $Endpoint `
  -Method Post `
  -ContentType "application/json; charset=utf-8" `
  -Body ([System.Text.Encoding]::UTF8.GetBytes($jsonBody)) `
  -UseBasicParsing

Write-Host "IndexNow HTTP Status: $($response.StatusCode) $($response.StatusDescription)"
if ($response.StatusCode -in 200, 202) {
  Write-Host "Successfully submitted $($urlList.Count) URLs to IndexNow."
}
