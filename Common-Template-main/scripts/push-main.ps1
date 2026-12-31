$ErrorActionPreference = "Stop"

$branch = (git branch --show-current).Trim()
if ($branch -ne "main") {
  Write-Error "Expected branch 'main', currently on '$branch'. Aborting push."
  exit 1
}

Write-Host "==> Running production build check..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
  Write-Error "Build failed. Fix errors before pushing."
  exit 1
}

Write-Host "==> Pushing commits safely to origin/main (no force-push)..." -ForegroundColor Green
git push origin main
