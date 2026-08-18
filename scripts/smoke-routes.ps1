# Regression sweep: every app route in all four locales, checking for HTTP 5xx.
$base = "http://localhost:3010"
$locales = @("fr", "en", "ar", "darija")

$publicRoutes = @("/", "/login", "/register", "/menu/le-petit-cafe", "/menu/jytftrvf-1", "/menu/jyttfv-1")
$appRoutes = @("/dashboard", "/restaurant", "/menu", "/orders", "/customers", "/qr-code", "/analytics", "/settings", "/subscription")

function New-LocaleSession([string]$locale, $cookies) {
  $s = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $s.Cookies.Add((New-Object System.Net.Cookie("menuflow_locale", $locale, "/", "localhost")))
  if ($cookies) { foreach ($c in $cookies) { $s.Cookies.Add($c) } }
  return $s
}

# Authenticate once to exercise the dashboard routes as a signed-in owner.
$login = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$authCookies = @()
try {
  $body = '{"email":"demo@menuflow.app","password":"Demo1234!"}'
  $r = Invoke-WebRequest -Uri "$base/api/auth/login" -Method POST -Body $body -ContentType "application/json" -WebSession $login -UseBasicParsing -TimeoutSec 60
  $authCookies = $login.Cookies.GetCookies($base) | Where-Object { $_.Name -eq "menuflow_session" }
  Write-Output "login: HTTP $($r.StatusCode), session cookie: $(if ($authCookies) { 'yes' } else { 'no' })"
} catch {
  Write-Output "login FAILED: $($_.Exception.Message)"
}

$failures = @()

foreach ($locale in $locales) {
  foreach ($route in $publicRoutes) {
    $s = New-LocaleSession $locale $null
    try {
      $r = Invoke-WebRequest -Uri "$base$route" -WebSession $s -UseBasicParsing -TimeoutSec 90
      $code = $r.StatusCode
    } catch {
      $code = $_.Exception.Response.StatusCode.value__
      if (-not $code) { $code = "ERR" }
    }
    if ("$code" -match "^5" -or "$code" -eq "ERR") { $failures += "$locale $route => $code" }
    Write-Output "$($locale.PadRight(7)) public $($route.PadRight(22)) $code"
  }

  foreach ($route in $appRoutes) {
    $s = New-LocaleSession $locale $authCookies
    try {
      $r = Invoke-WebRequest -Uri "$base$route" -WebSession $s -UseBasicParsing -TimeoutSec 90
      $code = $r.StatusCode
    } catch {
      $code = $_.Exception.Response.StatusCode.value__
      if (-not $code) { $code = "ERR" }
    }
    if ("$code" -match "^5" -or "$code" -eq "ERR") { $failures += "$locale $route => $code" }
    Write-Output "$($locale.PadRight(7)) app    $($route.PadRight(22)) $code"
  }
}

Write-Output ""
if ($failures.Count) {
  Write-Output "FAILURES ($($failures.Count)):"
  $failures | ForEach-Object { Write-Output "  $_" }
  exit 1
} else {
  Write-Output "ALL ROUTES OK (no 5xx) across fr/en/ar/darija"
}
