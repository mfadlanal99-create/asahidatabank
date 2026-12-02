param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [Parameter(Mandatory = $true)][string]$OutputPath
)

$ErrorActionPreference = "Stop"

$ppt = $null
$pres = $null
$ppFixedFormatTypePDF = 2

try {
  $ppt = New-Object -ComObject PowerPoint.Application
  $ppt.DisplayAlerts = 1  # ppAlertsNone

  # Open(FileName, ReadOnly=true, Untitled=false, WithWindow=false)
  $pres = $ppt.Presentations.Open($InputPath, $true, $false, $false)

  # ppSaveAsPDF = 32
  $pres.SaveAs($OutputPath, 32)

  $pres.Close()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($pres) | Out-Null
  $pres = $null

  $ppt.Quit()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null
  $ppt = $null

  if (-not (Test-Path -LiteralPath $OutputPath)) {
    throw "Microsoft PowerPoint completed without producing output PDF."
  }
} finally {
  if ($null -ne $pres) {
    try { $pres.Close() } catch {}
    try { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($pres) | Out-Null } catch {}
  }
  if ($null -ne $ppt) {
    try { $ppt.Quit() } catch {}
    try { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($ppt) | Out-Null } catch {}
  }
  [System.GC]::Collect()
  [System.GC]::WaitForPendingFinalizers()
}
