$content = Get-Content 'c:\Users\Computer\Desktop\e commerce\products.js' -Raw
$pattern = 'https://images\.unsplash\.com/photo-[^"?\s]+'
$matches = [regex]::Matches($content, $pattern)
$urls = $matches | ForEach-Object { $_.Value + "?auto=format&fit=crop&w=600&q=80" } | Sort-Object -Unique

Write-Host "Found $($urls.Count) total unique image URLs (main + gallery)"
Write-Host "Testing each one..."
Write-Host ""

$broken = 0
foreach ($url in $urls) {
    $id = ($url -split 'photo-')[1].Split('?')[0]
    try {
        $response = Invoke-WebRequest -Uri $url -Method Head -TimeoutSec 5 -UseBasicParsing -ErrorAction Stop
    } catch {
        $broken++
        Write-Host "BROKEN: photo-$id"
    }
}
Write-Host ""
Write-Host "Done! $broken broken out of $($urls.Count) total URLs."
