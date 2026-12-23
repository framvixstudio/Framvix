$ErrorActionPreference = 'Stop'

# This script removes only demo client-gallery objects from the FRAMVIX WEBSITE
# Supabase project. It deliberately does not touch the public portfolio bucket.
$ProjectRef = 'gmruiukdcmvuckysrnkf'
$ClientDemoBuckets = @(
    'framvix-originals',
    'framvix-previews'
)
$DemoAlbumPrefix = 'cec04aec-5493-42a0-9926-7076778e218f/b973538e-9276-44ca-918c-065fadef77ef'
$ConfirmationText = 'DELETE FRAMVIX DEMO CLIENT MEDIA'

Write-Host ''
Write-Host 'FRAMVIX website demo client-media cleanup' -ForegroundColor Cyan
Write-Host "Target Supabase project: $ProjectRef" -ForegroundColor Yellow
Write-Host 'Exact demo project / album prefix:' -ForegroundColor Yellow
Write-Host "  $DemoAlbumPrefix"
Write-Host 'Private buckets to clean:'
$ClientDemoBuckets | ForEach-Object { Write-Host "  - $_" }
Write-Host ''
Write-Host 'The public portfolio bucket framvix-public-site is NOT included.' -ForegroundColor Green
Write-Host 'This uses the Supabase Storage API; it does not delete storage.objects rows with SQL.'
Write-Host ''

# Confirm Supabase CLI availability/authentication and show the exact target objects first.
foreach ($Bucket in $ClientDemoBuckets) {
    Write-Host "Checking ss:///$Bucket ..." -ForegroundColor Cyan
    & npx supabase storage ls -r "ss:///$Bucket/$DemoAlbumPrefix" "--remote=$ProjectRef"
    if ($LASTEXITCODE -ne 0) {
        throw "Could not list bucket $Bucket. Check Supabase CLI login and project access. Nothing was deleted."
    }
}

Write-Host ''
$Confirmation = Read-Host "Type exactly '$ConfirmationText' to permanently remove objects under this exact demo album prefix"
if ($Confirmation -cne $ConfirmationText) {
    Write-Host 'Cancelled. No Storage objects were deleted.' -ForegroundColor Yellow
    exit 0
}

foreach ($Bucket in $ClientDemoBuckets) {
    Write-Host "Removing demo objects from $Bucket ..." -ForegroundColor Yellow
    & npx supabase storage rm -r "ss:///$Bucket/$DemoAlbumPrefix" "--remote=$ProjectRef"
    if ($LASTEXITCODE -ne 0) {
        throw "Storage API removal failed for $Bucket. Check the bucket in Supabase Dashboard before retrying."
    }
}

Write-Host ''
Write-Host 'Demo client media cleanup completed. The public portfolio bucket was untouched.' -ForegroundColor Green
