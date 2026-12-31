param(
  [string]$Message = "feat: update safora safety management system"
)

$ErrorActionPreference = "Stop"

Write-Host "==> Verifying TypeScript & Vite production build..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
  Write-Error "Build failed. Fix errors before committing."
  exit 1
}

Write-Host "==> Staging project files (excluding local binaries/logs)..." -ForegroundColor Cyan
git add README.md .gitignore index.html package.json package-lock.json postcss.config.js tailwind.config.js tsconfig.json vite.config.ts src/ .github/ scripts/

$staged = git diff --cached --name-only
if (-not $staged) {
  Write-Host "No staged changes to commit." -ForegroundColor Yellow
  exit 0
}

Write-Host "==> Committing with message: $Message" -ForegroundColor Green
git commit -m $Message
git log -n 1 --oneline
