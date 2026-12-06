param(
  [int]$Port = 8765
)

$Root = [System.IO.Path]::GetFullPath($PSScriptRoot)
$Prefix = "http://127.0.0.1:$Port/"

$MimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".wav"  = "audio/wav"
  ".json" = "application/json; charset=utf-8"
}

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add($Prefix)
$Listener.Start()

Write-Output "Lenormand server listening at $Prefix (root: $Root)"

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    try {
      $Request = $Context.Request
      $Response = $Context.Response

      $RelPath = $Request.Url.AbsolutePath.TrimStart('/')
      if ([string]::IsNullOrWhiteSpace($RelPath)) {
        $RelPath = "index.html"
      }

      $Candidate = [System.IO.Path]::GetFullPath((Join-Path $Root $RelPath))
      if (-not $Candidate.StartsWith($Root, [System.StringComparison]::OrdinalIgnoreCase)) {
        $Response.StatusCode = 403
        $Response.Close()
        continue
      }

      if ((Test-Path $Candidate -PathType Leaf)) {
        $Ext = [System.IO.Path]::GetExtension($Candidate).ToLowerInvariant()
        $Response.ContentType = if ($MimeTypes.ContainsKey($Ext)) { $MimeTypes[$Ext] } else { "application/octet-stream" }
        $Bytes = [System.IO.File]::ReadAllBytes($Candidate)
        $Response.ContentLength64 = $Bytes.Length
        $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
      } else {
        $Response.StatusCode = 404
        $NotFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
        $Response.ContentLength64 = $NotFound.Length
        $Response.OutputStream.Write($NotFound, 0, $NotFound.Length)
      }
      $Response.Close()
    } catch {
      # Ignore client disconnect / aborted request errors so the server stays up
      try { $Context.Response.Abort() } catch {}
    }
  }
} finally {
  $Listener.Stop()
  $Listener.Close()
}
