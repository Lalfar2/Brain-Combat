$ErrorActionPreference = 'Stop'
$compiler = Join-Path $env:WINDIR 'Microsoft.NET\Framework\v4.0.30319\csc.exe'
$html = Join-Path $PSScriptRoot 'dist\BrainCombat.html'
$exe = Join-Path $PSScriptRoot 'dist\BrainCombat-Setup.exe'
if (!(Test-Path -LiteralPath $html -PathType Leaf) -or (Get-Item -LiteralPath $html).Length -eq 0) {
    throw "Missing or empty game: $html"
}
& $compiler /nologo /target:winexe /platform:anycpu /optimize+ /codepage:65001 /reference:System.Windows.Forms.dll /reference:System.Drawing.dll /reference:Microsoft.CSharp.dll "/resource:$html,BrainCombat.html" "/out:$exe" (Join-Path $PSScriptRoot 'Setup.cs')
if ($LASTEXITCODE -ne 0) { throw "Compilation failed ($LASTEXITCODE)" }
Get-Item -LiteralPath $exe
