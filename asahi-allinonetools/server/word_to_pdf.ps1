param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [Parameter(Mandatory = $true)][string]$OutputPath,
  [int]$OptimizeFor = 0,
  [int]$UsePdfA = 0
)

$ErrorActionPreference = "Stop"

$word = $null
$doc = $null
$doNotSave = 0

try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0          # wdAlertsNone
  $word.AutomationSecurity = 3     # msoAutomationSecurityForceDisable (disable macros)

  # Open(FileName, ConfirmConversions=false, ReadOnly=true, AddToRecentFiles=false)
  $doc = $word.Documents.Open($InputPath, $false, $true, $false)

  $pdfABool = if ($UsePdfA -eq 1) { $true } else { $false }
  $docTagsBool = $pdfABool

  # wdExportFormatPDF = 17
  # OptimizeFor: 0 = wdExportOptimizeForPrint, 1 = wdExportOptimizeForOnScreen (Minimum Size)
  # Range: 0 = wdExportAllDocument
  # Item: 0 = wdExportDocumentContent (clean document without markup balloons)
  # CreateBookmarks: 1 = wdExportCreateHeadingBookmarks
  $doc.ExportAsFixedFormat(
    $OutputPath,
    17,
    $false,
    $OptimizeFor,
    0,
    1,
    1,
    0,
    $false,
    $true,
    1,
    $docTagsBool,
    $true,
    $pdfABool
  )

  $doc.Close([ref]$doNotSave)
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($doc) | Out-Null
  $doc = $null

  $word.Quit([ref]$doNotSave)
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null
  $word = $null

  if (-not (Test-Path -LiteralPath $OutputPath)) {
    throw "Microsoft Word completed without producing output PDF."
  }
} finally {
  if ($null -ne $doc) {
    try { $doc.Close([ref]$doNotSave) } catch {}
    try { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($doc) | Out-Null } catch {}
  }
  if ($null -ne $word) {
    try { $word.Quit([ref]$doNotSave) } catch {}
    try { [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null } catch {}
  }
  [System.GC]::Collect()
  [System.GC]::WaitForPendingFinalizers()
}
