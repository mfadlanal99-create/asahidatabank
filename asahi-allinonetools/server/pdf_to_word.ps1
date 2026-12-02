param(
  [Parameter(Mandatory = $true)][string]$InputPath,
  [Parameter(Mandatory = $true)][string]$OutputPath
)

$ErrorActionPreference = "Stop"

# Ensure Word's "Word will now convert your PDF to an editable Word document" prompt is suppressed
# and clear any resiliency disabled items so previous crashes never block PDF Reflow.
try {
  $wordOptPath = "HKCU:\Software\Microsoft\Office\16.0\Word\Options"
  if (-not (Test-Path $wordOptPath)) {
    New-Item -Path $wordOptPath -Force | Out-Null
  }
  Set-ItemProperty -Path $wordOptPath -Name "DisableConvertPdfWarning" -Value 1 -Type DWord -ErrorAction SilentlyContinue
  Remove-Item -Path "HKCU:\Software\Microsoft\Office\16.0\Word\Resiliency\DisabledItems" -Recurse -Force -ErrorAction SilentlyContinue
} catch {}

$word = $null
$doc = $null
$doNotSave = 0
$wdFormatXMLDocument = 16

try {
  $word = New-Object -ComObject Word.Application
  $word.Visible = $false
  $word.DisplayAlerts = 0          # wdAlertsNone
  $word.AutomationSecurity = 3     # msoAutomationSecurityForceDisable

  # Open(FileName, ConfirmConversions=false, ReadOnly=true, AddToRecentFiles=false)
  $doc = $word.Documents.Open($InputPath, $false, $true, $false)

  # Native Word PDF Reflow -> .docx (wdFormatXMLDocument = 16)
  $doc.SaveAs2([ref]$OutputPath, [ref]$wdFormatXMLDocument)

  $doc.Close([ref]$doNotSave)
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($doc) | Out-Null
  $doc = $null

  $word.Quit([ref]$doNotSave)
  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null
  $word = $null

  if (-not (Test-Path -LiteralPath $OutputPath)) {
    throw "Microsoft Word completed without producing output DOCX."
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
