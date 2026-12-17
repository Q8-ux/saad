@echo off
setlocal
title DAR - Local model check
pushd "%~dp0" || exit /b 1
echo This test contacts only the local Magnitude service.
echo Open Magnitude and download a model first. Disconnect the network for an offline check.
echo You will see the model identifier, actual reply and elapsed time.
echo.
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -Command ^
 "$ErrorActionPreference='Stop';try { $base='http://127.0.0.1:10100/inference/v1';" ^
 "$client=New-Object System.Net.WebClient;$client.Proxy=$null;$client.Encoding=[Text.Encoding]::UTF8;" ^
 "$list=@(($client.DownloadString($base+'/models') | ConvertFrom-Json).data | ForEach-Object {$_.id} | Where-Object {$_});" ^
 "if(!$list.Count){throw 'No local model found. Download a model in Magnitude first.'};" ^
 "for($i=0;$i -lt $list.Count;$i++){ Write-Host ($i+1) $list[$i] };" ^
 "$index=1;if($list.Count -gt 1){$index=[int](Read-Host 'Model number')};if($index -lt 1 -or $index -gt $list.Count){throw 'Invalid model number'};" ^
 "$id=$list[$index-1];$amount=Get-Random -Minimum 650 -Maximum 1900;$prompt='Budget in KWD is '+$amount+'. Paid 250 and then 150. Reply with remaining amount only in Western digits, no words.';" ^
 "Write-Host $prompt; $body=@{model=$id;messages=@(@{role='user';content=$prompt});max_tokens=768;stream=$false} | ConvertTo-Json -Depth 6 -Compress;" ^
 "$client.Headers['Content-Type']='application/json';$timer=[Diagnostics.Stopwatch]::StartNew();" ^
 "$reply=($client.UploadString($base+'/chat/completions','POST',$body) | ConvertFrom-Json).choices[0].message.content;$timer.Stop();" ^
 "if([string]::IsNullOrWhiteSpace($reply)){throw 'Empty model reply'};Write-Host 'Model:' $id;Write-Host 'Actual:' $reply;Write-Host 'Expected:' ($amount-400);Write-Host 'Seconds:' ([math]::Round($timer.Elapsed.TotalSeconds,2));" ^
 "if($reply.Trim() -eq [string]($amount-400)){Write-Host 'Exact match.'}else{Write-Host 'Review the answer and formatting.'}" ^
 "}catch{Write-Host 'Local check failed:' $_.Exception.Message;Write-Host 'Open Magnitude, load the model and retry.';exit 1}"
popd
pause
