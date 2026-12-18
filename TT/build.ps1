param([ValidatePattern('^[a-zA-Z0-9_-]+$')][string]$OutputName='PhotoMix')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$lib=Join-Path $env:ProgramFiles 'Microsoft Office\root\Office16\ADDINS\Microsoft Power Query for Excel Integrated\bin'
if($env:WEBVIEW2_LIB){$lib=$env:WEBVIEW2_LIB}
function Read-Source($name){[io.file]::ReadAllText((Join-Path "$PSScriptRoot\ui" $name))}
$style=(Read-Source 'base.css')+(Read-Source 'desktop.css')
$script='const PIXOS='+(Read-Source 'pixos.json')+";`n"
foreach($name in 'template','buttons','editor','render','archive','desktop','design','layers','windows','import','rail-crop','sliders','silhouette','workspace','app','verify'){$script+=(Read-Source "$name.js")+"`n"}
$html=(Read-Source 'index.html').Replace('<!--DIALOGS-->',(Read-Source 'dialogs.html')).Replace('<!--STYLES-->',"<style>$style</style>").Replace('<!--SCRIPTS-->',"<script>$script</script>")
New-Item -ItemType Directory -Force -Path bin|Out-Null
[io.file]::WriteAllText("$PSScriptRoot\bin\PhotoMix.html",$html)
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:winexe /platform:x64 /optimize+ /codepage:65001 "/out:bin\$OutputName.exe" /resource:bin\PhotoMix.html,ui "/r:$lib\Microsoft.Web.WebView2.Core.dll" "/r:$lib\Microsoft.Web.WebView2.WinForms.dll" /r:System.Windows.Forms.dll /r:System.Drawing.dll Studio.cs
if($LASTEXITCODE -ne 0){throw 'Build failed'}

