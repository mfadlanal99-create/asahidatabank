param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [Parameter(Mandatory = $true)][string]$OutputPath,
  [int]$Quality = 0
)

$ErrorActionPreference = "Stop"

$excel = $null
$wb = $null
$xlTypePDF = 0

try {
  $excel = New-Object -ComObject Excel.Application
  $excel.Visible = $false
  $excel.DisplayAlerts = $false
  $excel.AskToUpdateLinks = $false

  # Open(Filename, UpdateLinks=0, ReadOnly=true)
  $wb = $excel.Workbooks.Open($InputPath, 0, $true)

  # Quality: 0 = xlQualityStandard, 1 = xlQualityMinimum
  $wb.ExportAsFixedFormat($xlTypePDF, $OutputPath, $Quality)

  $wb.Close($false)
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($wb) | Out-Null
  $wb = $null

  $excel.Quit()
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null
  $excel = $null

  if (-not (Test-Path -LiteralPath $OutputPath)) {
    throw "Microsoft Excel completed without producing output PDF."
  }
} finally {
  if ($null -ne $wb) {
    try { $wb.Close($false) } catch {}
    try { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($wb) | Out-Null } catch {}
  }
  if ($null -ne $excel) {
    try { $excel.Quit() } catch {}
    try { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($excel) | Out-Null } catch {}
  }
  [System.GC]::Collect()
  [System.GC]::WaitForPendingFinalizers()
}
