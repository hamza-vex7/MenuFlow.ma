# End-to-end smoke test for the MenuFlow API.
# Usage: powershell -File scripts/smoke-test.ps1 [-BaseUrl http://localhost:3000]
param([string]$BaseUrl = "http://localhost:3000")

$ErrorActionPreference = "Stop"
$script:pass = 0
$script:fail = 0

function Check($name, $condition, $detail = "") {
  if ($condition) {
    Write-Host "  PASS  $name" -ForegroundColor Green
    $script:pass++
  } else {
    Write-Host "  FAIL  $name $detail" -ForegroundColor Red
    $script:fail++
  }
}

function Api($method, $path, $body, $session) {
  $params = @{ Uri = "$BaseUrl$path"; Method = $method; WebSession = $session; ErrorAction = "Stop" }
  if ($body) {
    $params.ContentType = "application/json"
    $params.Body = ($body | ConvertTo-Json -Depth 8)
  }
  return Invoke-RestMethod @params
}

Write-Host "`n== Authentification ==" -ForegroundColor Cyan
$owner = $null
$login = Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" -Method POST -ContentType "application/json" `
  -Body '{"email":"demo@menuflow.app","password":"Demo1234!"}' -SessionVariable owner
Check "login propriétaire" ($login.user.email -eq "demo@menuflow.app")

try {
  Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" -Method POST -ContentType "application/json" `
    -Body '{"email":"demo@menuflow.app","password":"wrong"}' | Out-Null
  Check "mot de passe invalide rejeté" $false
} catch { Check "mot de passe invalide rejeté" ($_.Exception.Response.StatusCode.value__ -eq 401) }

$me = Api GET "/api/auth/me" $null $owner
Check "session persistante" ($me.restaurant.slug -eq "le-petit-cafe")

Write-Host "`n== Catégories & produits (CRUD) ==" -ForegroundColor Cyan
$category = (Api POST "/api/categories" @{ name = "Test Salades"; description = "Créée par le smoke test" } $owner).category
Check "création catégorie" ($category.id -ne $null)

$product = (Api POST "/api/products" @{
  name = "Salade César"; description = "Poulet, parmesan"; price = 42; categoryId = $category.id; isPopular = $true
} $owner).product
Check "création produit" ($product.price -eq 42)

$updated = (Api PATCH "/api/products/$($product.id)" @{ price = 45 } $owner).product
Check "modification produit" ($updated.price -eq 45)

$cats = (Api GET "/api/categories" $null $owner).categories
Api POST "/api/categories/reorder" @{ orderedIds = @($cats | ForEach-Object { $_.id }) } $owner | Out-Null
Check "réorganisation catégories" $true

try {
  Api POST "/api/products" @{ name = "X"; price = -5; categoryId = $category.id } $owner | Out-Null
  Check "prix négatif rejeté" $false
} catch { Check "prix négatif rejeté" ($_.Exception.Response.StatusCode.value__ -eq 400) }

Write-Host "`n== Menu public & commande WhatsApp ==" -ForegroundColor Cyan
$menuPage = Invoke-WebRequest -Uri "$BaseUrl/menu/le-petit-cafe" -UseBasicParsing
Check "menu public accessible" ($menuPage.StatusCode -eq 200)
Check "SEO titre dynamique" ($menuPage.Content -match "Le Petit Caf")

$products = (Api GET "/api/products" $null $owner).products
$margherita = $products | Where-Object { $_.name -eq "Margherita" } | Select-Object -First 1
$order = Api POST "/api/orders/public" @{
  restaurantSlug = "le-petit-cafe"
  items = @(@{ productId = $margherita.id; quantity = 2 })
  customerName = "Client Smoke Test"
  customerPhone = "+212612345678"
  tableNumber = "12"
  notes = "Sans oignons"
} $null
Check "commande publique créée" ($order.order.total -eq ($margherita.price * 2))
Check "lien WhatsApp généré" ($order.whatsappUrl -match "wa.me")
Check "message WhatsApp complet" ($order.whatsappUrl -match "Margherita")

$orderId = $order.order.id
$statusUpdate = (Api PATCH "/api/orders/$orderId" @{ status = "PREPARING" } $owner).order
Check "changement de statut" ($statusUpdate.status -eq "PREPARING")

$customers = (Api GET "/api/customers" $null $owner).customers
Check "fiche client créée" (@($customers | Where-Object { $_.name -eq "Client Smoke Test" }).Count -eq 1)

Write-Host "`n== Analytics, QR, export, abonnement ==" -ForegroundColor Cyan
Api POST "/api/analytics/events" @{ restaurantSlug = "le-petit-cafe"; type = "qr_scan"; metadata = @{ visitor = "smoke" } } $null | Out-Null
$dashboard = Api GET "/api/analytics?view=dashboard&range=7d" $null $owner
Check "stats dashboard" ($dashboard.stats.scans.value -gt 0)
Check "série du graphique" ($dashboard.chart.Count -gt 0)
Check "abonnement dans le dashboard" ($dashboard.subscription.planLabel -eq "Pro Plan")

$analytics = Api GET "/api/analytics?view=analytics&range=30d" $null $owner
Check "analytics détaillées" ($analytics.metrics.menuViews.value -gt 0)
Check "visiteurs uniques" ($analytics.metrics.uniqueVisitors.value -gt 0)

$qr = Api GET "/api/qr" $null $owner
Check "QR code généré" ($qr.dataUrl -match "^data:image/png;base64,")
Check "QR SVG généré" ($qr.svg -match "<svg")
Check "URL du menu" ($qr.menuUrl -match "/menu/le-petit-cafe")

$export = Invoke-WebRequest -Uri "$BaseUrl/api/export?type=orders" -WebSession $owner -UseBasicParsing
Check "export CSV commandes" ($export.Headers["Content-Type"] -match "text/csv")

$subscription = Api GET "/api/subscription" $null $owner
Check "abonnement chargé" ($subscription.subscription.plan -eq "PRO")

Write-Host "`n== Sécurité & isolation ==" -ForegroundColor Cyan
try {
  Api GET "/api/admin" $null $owner | Out-Null
  Check "propriétaire bloqué sur /api/admin" $false
} catch { Check "propriétaire bloqué sur /api/admin" ($_.Exception.Response.StatusCode.value__ -eq 403) }

try {
  Invoke-RestMethod -Uri "$BaseUrl/api/orders" -ErrorAction Stop | Out-Null
  Check "commandes protégées sans session" $false
} catch { Check "commandes protégées sans session" ($_.Exception.Response.StatusCode.value__ -eq 401) }

$snack = $null
Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" -Method POST -ContentType "application/json" `
  -Body '{"email":"snack@menuflow.app","password":"Snack1234!"}' -SessionVariable snack | Out-Null
try {
  Api PATCH "/api/products/$($product.id)" @{ price = 1 } $snack | Out-Null
  Check "isolation entre restaurants" $false
} catch { Check "isolation entre restaurants" ($_.Exception.Response.StatusCode.value__ -in 403, 404) }

$snackOrders = (Api GET "/api/orders?status=ALL" $null $snack).orders
Check "aucune commande d'un autre restaurant" (@($snackOrders | Where-Object { $_.customerName -eq "Client Smoke Test" }).Count -eq 0)

$adminSession = $null
Invoke-RestMethod -Uri "$BaseUrl/api/auth/login" -Method POST -ContentType "application/json" `
  -Body '{"email":"admin@menuflow.app","password":"Admin1234!"}' -SessionVariable adminSession | Out-Null
$adminData = Api GET "/api/admin" $null $adminSession
Check "accès admin autorisé" ($adminData.stats.restaurants -ge 2)

Write-Host "`n== Réinitialisation de mot de passe ==" -ForegroundColor Cyan
$reset = Invoke-RestMethod -Uri "$BaseUrl/api/auth/forgot-password" -Method POST -ContentType "application/json" `
  -Body '{"email":"demo@menuflow.app"}'
Check "lien de réinitialisation créé" ($reset.sent -eq $true)

Write-Host "`n== Nettoyage ==" -ForegroundColor Cyan
Api DELETE "/api/products/$($product.id)" $null $owner | Out-Null
Api DELETE "/api/categories/$($category.id)" $null $owner | Out-Null
Check "suppression produit et catégorie" $true

Api POST "/api/auth/logout" $null $owner | Out-Null
try {
  Api GET "/api/orders" $null $owner | Out-Null
  Check "déconnexion effective" $false
} catch { Check "déconnexion effective" ($_.Exception.Response.StatusCode.value__ -eq 401) }

Write-Host "`n---------------------------------------------" -ForegroundColor Cyan
Write-Host "  Réussis : $script:pass    Échecs : $script:fail" -ForegroundColor $(if ($script:fail -eq 0) { "Green" } else { "Red" })
if ($script:fail -gt 0) { exit 1 }
