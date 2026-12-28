# Spricht alle Zeilen aus einer Auftragsdatei mit den Windows-Stimmen, ganz ohne Netz.
# powershell.exe -NoProfile -ExecutionPolicy Bypass -File ton/sprechen.ps1 auftrag.json zielordner
param($auftrag,$ziel)
$ErrorActionPreference='Stop';$ProgressPreference='SilentlyContinue'
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$m=([System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0].MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
$s=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$st=@{};[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|?{$_.Language -eq 'de-DE'}|%{$st[($_.DisplayName -replace '.* ')]=$_}
$n=0;foreach($z in (Get-Content $auftrag -Raw -Encoding UTF8|ConvertFrom-Json)){
 $f=Join-Path $ziel ($z.id+'.wav');if(Test-Path $f){continue}
 $s.Voice=$st[$z.basis];$r=$m.Invoke($null,@($s.SynthesizeSsmlToStreamAsync($z.ssml))).Result
 $b=New-Object byte[] $r.Size;$q=[System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($r);$k=0
 while($k -lt $b.Length){$l=$q.Read($b,$k,$b.Length-$k);if($l -le 0){break};$k+=$l}
 [IO.File]::WriteAllBytes($f,$b);$n++}
"gesprochen: $n"
