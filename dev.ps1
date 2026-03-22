$exe = "I:\unityVers\NhemDangFugBixs-launcher\src-tauri\target\debug\nhemdangfugbixs-launcher.exe"

# Kill the app running in tray (this is the main cause of the lock)
Write-Host "Killing any running instance..."
taskkill /F /IM "nhemdangfugbixs-launcher.exe" /T 2>$null
Start-Sleep -Milliseconds 500

# Verify and delete the exe
if (Test-Path $exe) {
    try {
        $fs = [System.IO.File]::Open($exe, 'Open', 'ReadWrite', 'None')
        $fs.Close(); $fs.Dispose()
        Remove-Item $exe -Force
        Write-Host "Cleared old exe"
    } catch {
        Write-Host "ERROR: File still locked after kill. Check system tray — right-click the icon and Quit first."
        exit 1
    }
}

# Launch dev
& "$env:LOCALAPPDATA\pnpm\pnpm.CMD" tauri dev
