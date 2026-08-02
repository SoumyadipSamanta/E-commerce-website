$content = Get-Content 'c:\Users\Computer\Desktop\e commerce\products.js' -Raw
$pattern = 'image:\s*"(https://images\.unsplash\.com/photo-[^"]+)"'
$matches = [regex]::Matches($content, $pattern)
$urls = $matches | ForEach-Object { $_.Groups[1].Value } | Sort-Object -Unique

Write-Host "Found $($urls.Count) unique product image URLs"
Write-Host "Testing each one..."
Write-Host ""

foreach ($url in $urls) {
    $id = ($url -split 'photo-')[1].Split('?')[0]
    try {
        $response = Invoke-WebRequest -Uri $url -Method Head -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
        # Write-Host "OK: photo-$id"
    } catch {
        $status = $_.Exception.Response.StatusCode
        Write-Host "BROKEN: photo-$id (Status: $status)"
    }
}
Write-Host ""
Write-Host "Done! Only BROKEN URLs shown above."
