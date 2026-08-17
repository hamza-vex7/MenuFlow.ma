import type { Locale } from "@/lib/i18n-locales";

export type ContentCategory =
  | "authentication"
  | "dashboard"
  | "restaurant"
  | "menu"
  | "products"
  | "orders"
  | "customers"
  | "qr"
  | "analytics"
  | "subscription"
  | "settings"
  | "admin"
  | "publicMenu"
  | "checkout"
  | "whatsapp"
  | "onboarding"
  | "errors"
  | "success"
  | "empty"
  | "navigation"
  | "buttons"
  | "forms"
  | "notifications"
  | "emails"
  | "footer"
  | "marketing"
  | "confirm"
  | "general";

export const CONTENT_CATEGORIES: { id: ContentCategory; label: string }[] = [
  { id: "navigation", label: "Navigation" },
  { id: "buttons", label: "Buttons" },
  { id: "authentication", label: "Authentication" },
  { id: "dashboard", label: "Dashboard" },
  { id: "onboarding", label: "Onboarding" },
  { id: "restaurant", label: "Restaurant" },
  { id: "menu", label: "Menu" },
  { id: "products", label: "Products" },
  { id: "orders", label: "Orders" },
  { id: "customers", label: "Customers" },
  { id: "qr", label: "QR Code" },
  { id: "analytics", label: "Analytics" },
  { id: "subscription", label: "Subscription" },
  { id: "settings", label: "Settings" },
  { id: "publicMenu", label: "Public Menu" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "errors", label: "Errors" },
  { id: "success", label: "Success Messages" },
  { id: "empty", label: "Empty States" },
  { id: "confirm", label: "Confirmations" },
  { id: "emails", label: "Emails" },
  { id: "footer", label: "Footer" },
  { id: "marketing", label: "Marketing" },
  { id: "forms", label: "Forms" },
  { id: "notifications", label: "Notifications" },
  { id: "admin", label: "Admin" },
  { id: "checkout", label: "Checkout" },
  { id: "general", label: "General" },
];

export type ContentDefault = {
  key: string;
  category: ContentCategory;
  description: string;
  format?: "plain" | "rich";
  variables?: string[];
  values: Record<Locale, string>;
};

/** Code-level defaults — always available even if the DB is empty. */
export const CONTENT_DEFAULTS: ContentDefault[] = [
  // Navigation
  { key: "nav.dashboard", category: "navigation", description: "Sidebar: Dashboard", values: { fr: "Tableau de bord", en: "Dashboard", ar: "لوحة التحكم" } },
  { key: "nav.restaurant", category: "navigation", description: "Sidebar: Restaurant", values: { fr: "Restaurant", en: "Restaurant", ar: "المطعم" } },
  { key: "nav.menu", category: "navigation", description: "Sidebar: Menu", values: { fr: "Menu", en: "Menu", ar: "القائمة" } },
  { key: "nav.orders", category: "navigation", description: "Sidebar: Orders", values: { fr: "Commandes", en: "Orders", ar: "الطلبات" } },
  { key: "nav.qrCode", category: "navigation", description: "Sidebar: QR Code", values: { fr: "QR Code", en: "QR Code", ar: "رمز QR" } },
  { key: "nav.customers", category: "navigation", description: "Sidebar: Customers", values: { fr: "Clients", en: "Customers", ar: "العملاء" } },
  { key: "nav.analytics", category: "navigation", description: "Sidebar: Analytics", values: { fr: "Analytics", en: "Analytics", ar: "التحليلات" } },
  { key: "nav.settings", category: "navigation", description: "Sidebar: Settings", values: { fr: "Paramètres", en: "Settings", ar: "الإعدادات" } },
  { key: "nav.subscription", category: "navigation", description: "Sidebar: Subscription", values: { fr: "Abonnement", en: "Subscription", ar: "الاشتراك" } },
  { key: "nav.help", category: "navigation", description: "Sidebar: Help", values: { fr: "Aide & Support", en: "Help & Support", ar: "المساعدة والدعم" } },
  { key: "nav.logout", category: "navigation", description: "Logout label", values: { fr: "Déconnexion", en: "Logout", ar: "تسجيل الخروج" } },
  { key: "nav.search.placeholder", category: "navigation", description: "Top bar search", values: { fr: "Rechercher...", en: "Search...", ar: "بحث..." } },

  // Buttons
  { key: "buttons.login", category: "buttons", description: "Login CTA", values: { fr: "Se connecter", en: "Sign in", ar: "تسجيل الدخول" } },
  { key: "buttons.register", category: "buttons", description: "Register CTA", values: { fr: "Créer un compte", en: "Create account", ar: "إنشاء حساب" } },
  { key: "buttons.save", category: "buttons", description: "Save", values: { fr: "Enregistrer", en: "Save", ar: "حفظ" } },
  { key: "buttons.cancel", category: "buttons", description: "Cancel", values: { fr: "Annuler", en: "Cancel", ar: "إلغاء" } },
  { key: "buttons.delete", category: "buttons", description: "Delete", values: { fr: "Supprimer", en: "Delete", ar: "حذف" } },
  { key: "buttons.edit", category: "buttons", description: "Edit", values: { fr: "Modifier", en: "Edit", ar: "تعديل" } },
  { key: "buttons.addProduct", category: "buttons", description: "Add product", values: { fr: "Ajouter un produit", en: "Add product", ar: "إضافة منتج" } },
  { key: "buttons.addCategory", category: "buttons", description: "Add category", values: { fr: "Ajouter une catégorie", en: "Add category", ar: "إضافة فئة" } },
  { key: "buttons.whatsappOrder", category: "buttons", description: "WhatsApp order CTA", values: { fr: "Commander via WhatsApp", en: "Order via WhatsApp", ar: "اطلب عبر واتساب" } },
  { key: "buttons.manageSubscription", category: "buttons", description: "Manage subscription", values: { fr: "Gérer mon abonnement", en: "Manage subscription", ar: "إدارة الاشتراك" } },
  { key: "buttons.download", category: "buttons", description: "Download", values: { fr: "Télécharger", en: "Download", ar: "تحميل" } },
  { key: "buttons.print", category: "buttons", description: "Print", values: { fr: "Imprimer", en: "Print", ar: "طباعة" } },
  { key: "buttons.continue", category: "buttons", description: "Continue", values: { fr: "Continuer", en: "Continue", ar: "متابعة" } },
  { key: "buttons.back", category: "buttons", description: "Back", values: { fr: "Retour", en: "Back", ar: "رجوع" } },
  { key: "buttons.confirm", category: "buttons", description: "Confirm", values: { fr: "Confirmer", en: "Confirm", ar: "تأكيد" } },
  { key: "buttons.viewAll", category: "buttons", description: "View all", values: { fr: "Voir tout", en: "View all", ar: "عرض الكل" } },
  { key: "buttons.previewMenu", category: "buttons", description: "Preview menu", values: { fr: "Aperçu du menu", en: "Preview menu", ar: "معاينة القائمة" } },
  { key: "buttons.export", category: "buttons", description: "Export", values: { fr: "Exporter", en: "Export", ar: "تصدير" } },
  { key: "buttons.copyLink", category: "buttons", description: "Copy link", values: { fr: "Copier le lien", en: "Copy link", ar: "نسخ الرابط" } },

  // Auth
  { key: "auth.login.title", category: "authentication", description: "Login page title", values: { fr: "Bon retour", en: "Welcome back", ar: "مرحباً بعودتك" } },
  { key: "auth.login.description", category: "authentication", description: "Login subtitle", values: { fr: "Connectez-vous pour gérer votre restaurant.", en: "Sign in to manage your restaurant.", ar: "سجّل الدخول لإدارة مطعمك." } },
  { key: "auth.login.email", category: "authentication", description: "Email label", values: { fr: "Email", en: "Email", ar: "البريد الإلكتروني" } },
  { key: "auth.login.password", category: "authentication", description: "Password label", values: { fr: "Mot de passe", en: "Password", ar: "كلمة المرور" } },
  { key: "auth.login.button", category: "authentication", description: "Login button", values: { fr: "Se connecter", en: "Sign in", ar: "تسجيل الدخول" } },
  { key: "auth.login.forgotPassword", category: "authentication", description: "Forgot password link", values: { fr: "Mot de passe oublié ?", en: "Forgot password?", ar: "نسيت كلمة المرور؟" } },
  { key: "auth.login.rememberMe", category: "authentication", description: "Remember me", values: { fr: "Se souvenir de moi", en: "Remember me", ar: "تذكرني" } },
  { key: "auth.login.createAccount", category: "authentication", description: "Create account link", values: { fr: "Créer un compte", en: "Create an account", ar: "إنشاء حساب" } },
  { key: "auth.login.success", category: "authentication", description: "Login success toast", values: { fr: "Connexion réussie", en: "Signed in successfully", ar: "تم تسجيل الدخول بنجاح" } },
  { key: "auth.register.title", category: "authentication", description: "Register title", values: { fr: "Créer un compte", en: "Create your account", ar: "إنشاء حساب" } },
  { key: "auth.register.description", category: "authentication", description: "Register subtitle", values: { fr: "Lancez votre menu digital en quelques minutes.", en: "Launch your digital menu in minutes.", ar: "أطلق قائمتك الرقمية في دقائق." } },
  { key: "auth.register.button", category: "authentication", description: "Register button", values: { fr: "Créer mon compte", en: "Create account", ar: "إنشاء حسابي" } },
  { key: "auth.forgotPassword.title", category: "authentication", description: "Forgot password title", values: { fr: "Mot de passe oublié", en: "Forgot password", ar: "نسيت كلمة المرور" } },
  { key: "auth.forgotPassword.description", category: "authentication", description: "Forgot password text", values: { fr: "Entrez votre email pour recevoir un lien de réinitialisation.", en: "Enter your email to receive a reset link.", ar: "أدخل بريدك لتلقي رابط إعادة التعيين." } },

  // Dashboard
  {
    key: "dashboard.welcome.title",
    category: "dashboard",
    description: "Dashboard welcome title",
    variables: ["restaurantName"],
    values: {
      fr: "Bienvenue, {restaurantName}",
      en: "Welcome, {restaurantName}",
      ar: "مرحباً، {restaurantName}",
    },
  },
  {
    key: "dashboard.welcome.description",
    category: "dashboard",
    description: "Dashboard welcome subtitle",
    values: {
      fr: "Voici ce qui se passe dans votre restaurant aujourd'hui.",
      en: "Here's what's happening in your restaurant today.",
      ar: "إليك ما يحدث في مطعمك اليوم.",
    },
  },
  { key: "dashboard.stats.scans", category: "dashboard", description: "Stats: scans", values: { fr: "Scans QR", en: "QR scans", ar: "مسح QR" } },
  { key: "dashboard.stats.orders", category: "dashboard", description: "Stats: orders", values: { fr: "Commandes", en: "Orders", ar: "الطلبات" } },
  { key: "dashboard.stats.products", category: "dashboard", description: "Stats: products", values: { fr: "Produits", en: "Products", ar: "المنتجات" } },
  { key: "dashboard.stats.views", category: "dashboard", description: "Stats: views", values: { fr: "Vues menu", en: "Menu views", ar: "مشاهدات القائمة" } },
  { key: "dashboard.scans.title", category: "dashboard", description: "Scans chart title", values: { fr: "Scans & vues", en: "Scans & views", ar: "المسحات والمشاهدات" } },
  { key: "dashboard.topProducts.title", category: "dashboard", description: "Top products", values: { fr: "Produits populaires", en: "Top products", ar: "أفضل المنتجات" } },
  { key: "dashboard.recentOrders.title", category: "dashboard", description: "Recent orders", values: { fr: "Commandes récentes", en: "Recent orders", ar: "الطلبات الأخيرة" } },
  { key: "dashboard.subscription.title", category: "dashboard", description: "Subscription card", values: { fr: "Abonnement", en: "Subscription", ar: "الاشتراك" } },
  { key: "dashboard.subscription.empty.title", category: "dashboard", description: "No subscription", values: { fr: "Aucun abonnement", en: "No subscription", ar: "لا يوجد اشتراك" } },
  { key: "dashboard.subscription.empty.description", category: "dashboard", description: "No subscription help", values: { fr: "Choisissez une offre pour activer toutes les fonctionnalités.", en: "Choose a plan to unlock all features.", ar: "اختر عرضاً لتفعيل كل الميزات." } },
  { key: "dashboard.orders.empty.title", category: "dashboard", description: "No recent orders", values: { fr: "Aucune commande", en: "No orders", ar: "لا توجد طلبات" } },
  { key: "dashboard.orders.empty.description", category: "dashboard", description: "No recent orders help", values: { fr: "Les commandes envoyées via votre menu apparaîtront ici.", en: "Orders from your menu will appear here.", ar: "ستظهر هنا الطلبات من قائمتك." } },

  // Onboarding
  { key: "onboarding.welcome.title", category: "onboarding", description: "Onboarding welcome", values: { fr: "Bienvenue sur MenuFlow", en: "Welcome to MenuFlow", ar: "مرحباً بك في MenuFlow" } },
  { key: "onboarding.welcome.description", category: "onboarding", description: "Onboarding intro", values: { fr: "Configurons votre restaurant en quelques étapes.", en: "Let's set up your restaurant in a few steps.", ar: "لنُعدّ مطعمك في خطوات قليلة." } },
  { key: "onboarding.restaurant.title", category: "onboarding", description: "Restaurant step", values: { fr: "Votre restaurant", en: "Your restaurant", ar: "مطعمك" } },
  { key: "onboarding.restaurant.description", category: "onboarding", description: "Restaurant step help", values: { fr: "Informations visibles sur votre menu public.", en: "Details shown on your public menu.", ar: "المعلومات الظاهرة في قائمتك العامة." } },
  { key: "onboarding.branding.title", category: "onboarding", description: "Branding step", values: { fr: "Identité visuelle", en: "Branding", ar: "الهوية البصرية" } },
  { key: "onboarding.hours.title", category: "onboarding", description: "Hours step", values: { fr: "Horaires d'ouverture", en: "Opening hours", ar: "ساعات العمل" } },
  { key: "onboarding.complete.title", category: "onboarding", description: "Done title", values: { fr: "Tout est prêt !", en: "You're all set!", ar: "كل شيء جاهز!" } },
  { key: "onboarding.complete.description", category: "onboarding", description: "Done text", values: { fr: "Votre espace restaurant est configuré.", en: "Your restaurant workspace is ready.", ar: "مساحة مطعمك جاهزة." } },

  // Menu
  { key: "menu.title", category: "menu", description: "Menu page title", values: { fr: "Menu", en: "Menu", ar: "القائمة" } },
  { key: "menu.description", category: "menu", description: "Menu page subtitle", values: { fr: "Gérez vos catégories et produits.", en: "Manage categories and products.", ar: "إدارة الفئات والمنتجات." } },
  { key: "menu.categories", category: "menu", description: "Categories tab", values: { fr: "Catégories", en: "Categories", ar: "الفئات" } },
  { key: "menu.products", category: "menu", description: "Products tab", values: { fr: "Produits", en: "Products", ar: "المنتجات" } },
  { key: "menu.empty.title", category: "empty", description: "Empty menu title", values: { fr: "Votre menu est vide", en: "Your menu is empty", ar: "قائمتك فارغة" } },
  { key: "menu.empty.description", category: "empty", description: "Empty menu help", values: { fr: "Ajoutez une catégorie puis vos premiers produits.", en: "Add a category, then your first products.", ar: "أضف فئة ثم منتجاتك الأولى." } },
  { key: "empty.analytics.title", category: "empty", description: "Empty analytics/scans", values: { fr: "Pas encore de scans", en: "No scans yet", ar: "لا توجد مسحات بعد" } },
  { key: "empty.analytics.description", category: "empty", description: "Empty analytics help", values: { fr: "Partagez votre QR code pour commencer à collecter des statistiques.", en: "Share your QR code to start collecting stats.", ar: "شارك رمز QR لبدء جمع الإحصاءات." } },
  { key: "empty.products.title", category: "empty", description: "Empty products", values: { fr: "Aucun produit", en: "No products", ar: "لا توجد منتجات" } },
  { key: "empty.products.description", category: "empty", description: "Empty products help", values: { fr: "Ajoutez des produits pour les voir ici.", en: "Add products to see them here.", ar: "أضف منتجات لعرضها هنا." } },

  // Orders
  { key: "orders.title", category: "orders", description: "Orders page title", values: { fr: "Commandes", en: "Orders", ar: "الطلبات" } },
  { key: "orders.new", category: "orders", description: "Status NEW", values: { fr: "Nouvelle", en: "New", ar: "جديدة" } },
  { key: "orders.preparing", category: "orders", description: "Status PREPARING", values: { fr: "En préparation", en: "Preparing", ar: "قيد التحضير" } },
  { key: "orders.ready", category: "orders", description: "Status READY", values: { fr: "Prête", en: "Ready", ar: "جاهزة" } },
  { key: "orders.completed", category: "orders", description: "Status COMPLETED", values: { fr: "Terminée", en: "Completed", ar: "مكتملة" } },
  { key: "orders.cancelled", category: "orders", description: "Status CANCELLED", values: { fr: "Annulée", en: "Cancelled", ar: "ملغاة" } },
  { key: "orders.empty.title", category: "empty", description: "Empty orders", values: { fr: "Aucune commande pour le moment", en: "No orders yet", ar: "لا توجد طلبات بعد" } },
  { key: "orders.empty.description", category: "empty", description: "Empty orders help", values: { fr: "Les commandes WhatsApp apparaîtront ici.", en: "WhatsApp orders will show up here.", ar: "ستظهر طلبات واتساب هنا." } },
  { key: "orders.customer", category: "orders", description: "Customer column", values: { fr: "Client", en: "Customer", ar: "العميل" } },
  { key: "orders.total", category: "orders", description: "Total column", values: { fr: "Total", en: "Total", ar: "الإجمالي" } },
  { key: "orders.table", category: "orders", description: "Table column", values: { fr: "Table", en: "Table", ar: "الطاولة" } },
  { key: "orders.status", category: "orders", description: "Status column", values: { fr: "Statut", en: "Status", ar: "الحالة" } },
  { key: "orders.viewDetails", category: "orders", description: "View details", values: { fr: "Voir les détails", en: "View details", ar: "عرض التفاصيل" } },

  // QR
  { key: "qr.title", category: "qr", description: "QR page title", values: { fr: "QR Code", en: "QR Code", ar: "رمز QR" } },
  { key: "qr.description", category: "qr", description: "QR page subtitle", values: { fr: "Partagez votre menu digital avec vos clients.", en: "Share your digital menu with guests.", ar: "شارك قائمتك الرقمية مع الزبائن." } },
  { key: "qr.scanMessage", category: "qr", description: "Scan hint", values: { fr: "Scannez pour ouvrir le menu", en: "Scan to open the menu", ar: "امسح لفتح القائمة" } },
  { key: "qr.downloadPng", category: "qr", description: "Download PNG", values: { fr: "Télécharger PNG", en: "Download PNG", ar: "تحميل PNG" } },
  { key: "qr.downloadSvg", category: "qr", description: "Download SVG", values: { fr: "Télécharger SVG", en: "Download SVG", ar: "تحميل SVG" } },
  { key: "qr.print", category: "qr", description: "Print QR", values: { fr: "Imprimer", en: "Print", ar: "طباعة" } },
  { key: "qr.copyLink", category: "qr", description: "Copy menu link", values: { fr: "Copier le lien", en: "Copy link", ar: "نسخ الرابط" } },
  { key: "qr.success", category: "qr", description: "QR saved", values: { fr: "QR Code mis à jour", en: "QR Code updated", ar: "تم تحديث رمز QR" } },

  // Analytics
  { key: "analytics.title", category: "analytics", description: "Analytics title", values: { fr: "Analytics", en: "Analytics", ar: "التحليلات" } },
  { key: "analytics.description", category: "analytics", description: "Analytics subtitle", values: { fr: "Suivez les performances de votre menu.", en: "Track how your menu performs.", ar: "تابع أداء قائمتك." } },
  { key: "analytics.scans", category: "analytics", description: "Metric scans", values: { fr: "Scans", en: "Scans", ar: "المسحات" } },
  { key: "analytics.views", category: "analytics", description: "Metric views", values: { fr: "Vues", en: "Views", ar: "المشاهدات" } },
  { key: "analytics.orders", category: "analytics", description: "Metric orders", values: { fr: "Commandes", en: "Orders", ar: "الطلبات" } },
  { key: "analytics.topProducts", category: "analytics", description: "Top products", values: { fr: "Produits les plus vus", en: "Most viewed products", ar: "المنتجات الأكثر مشاهدة" } },

  // Subscription
  { key: "subscription.title", category: "subscription", description: "Subscription title", values: { fr: "Abonnement", en: "Subscription", ar: "الاشتراك" } },
  { key: "subscription.description", category: "subscription", description: "Subscription subtitle", values: { fr: "Choisissez l'offre qui correspond à votre restaurant.", en: "Choose the plan that fits your restaurant.", ar: "اختر العرض المناسب لمطعمك." } },
  { key: "subscription.currentPlan", category: "subscription", description: "Current plan section", values: { fr: "Votre plan actuel", en: "Your current plan", ar: "خطتك الحالية" } },
  { key: "subscription.monthly", category: "subscription", description: "Per month label", values: { fr: "/ mois", en: "/ month", ar: "/ شهر" } },
  { key: "subscription.upgrade", category: "subscription", description: "Upgrade CTA prefix", values: { fr: "Passer au", en: "Upgrade to", ar: "الترقية إلى" } },
  { key: "subscription.manage", category: "subscription", description: "Manage CTA", values: { fr: "Gérer mon abonnement", en: "Manage subscription", ar: "إدارة الاشتراك" } },
  { key: "subscription.renewal", category: "subscription", description: "Renewal label", variables: ["date"], values: { fr: "Renouvellement le {date}", en: "Renews on {date}", ar: "التجديد في {date}" } },
  { key: "subscription.daysRemaining", category: "subscription", description: "Days remaining", variables: ["count"], values: { fr: "{count} jours restants", en: "{count} days left", ar: "{count} أيام متبقية" } },
  { key: "subscription.currentBadge", category: "subscription", description: "Current plan badge", values: { fr: "Plan actuel", en: "Current plan", ar: "الخطة الحالية" } },
  { key: "subscription.recommended", category: "subscription", description: "Recommended badge", values: { fr: "Recommandé", en: "Recommended", ar: "موصى به" } },

  // Settings / restaurant
  { key: "settings.title", category: "settings", description: "Settings title", values: { fr: "Paramètres", en: "Settings", ar: "الإعدادات" } },
  { key: "restaurant.title", category: "restaurant", description: "Restaurant page", values: { fr: "Restaurant", en: "Restaurant", ar: "المطعم" } },
  { key: "customers.title", category: "customers", description: "Customers page", values: { fr: "Clients", en: "Customers", ar: "العملاء" } },
  { key: "customers.empty.title", category: "empty", description: "Empty customers", values: { fr: "Aucun client pour le moment", en: "No customers yet", ar: "لا يوجد عملاء بعد" } },
  { key: "customers.empty.description", category: "empty", description: "Empty customers help", values: { fr: "Les clients apparaîtront après leurs premières commandes.", en: "Customers appear after their first orders.", ar: "يظهر العملاء بعد أول طلباتهم." } },

  // Public menu
  { key: "publicMenu.search.placeholder", category: "publicMenu", description: "Public search", values: { fr: "Rechercher un plat...", en: "Search a dish...", ar: "ابحث عن طبق..." } },
  { key: "publicMenu.cart.title", category: "publicMenu", description: "Cart title", values: { fr: "Votre panier", en: "Your cart", ar: "سلتك" } },
  { key: "publicMenu.cart.empty", category: "publicMenu", description: "Empty cart", values: { fr: "Votre panier est vide", en: "Your cart is empty", ar: "سلتك فارغة" } },
  { key: "publicMenu.checkout.title", category: "checkout", description: "Checkout title", values: { fr: "Finaliser la commande", en: "Complete order", ar: "إتمام الطلب" } },
  { key: "publicMenu.whatsapp.button", category: "whatsapp", description: "WhatsApp send", values: { fr: "Envoyer sur WhatsApp", en: "Send on WhatsApp", ar: "إرسال عبر واتساب" } },
  { key: "publicMenu.poweredBy", category: "footer", description: "Powered by", values: { fr: "Propulsé par MenuFlow", en: "Powered by MenuFlow", ar: "مدعوم من MenuFlow" } },

  // Errors
  { key: "errors.generic", category: "errors", description: "Generic error", values: { fr: "Une erreur est survenue. Veuillez réessayer.", en: "Something went wrong. Please try again.", ar: "حدث خطأ. حاول مرة أخرى." } },
  { key: "errors.network", category: "errors", description: "Network error", values: { fr: "Erreur réseau. Réessayez.", en: "Network error. Try again.", ar: "خطأ في الشبكة. حاول مرة أخرى." } },
  { key: "errors.unauthorized", category: "errors", description: "Unauthorized", values: { fr: "Veuillez vous connecter.", en: "Please sign in.", ar: "يرجى تسجيل الدخول." } },
  { key: "errors.forbidden", category: "errors", description: "Forbidden", values: { fr: "Accès non autorisé.", en: "Access denied.", ar: "غير مسموح." } },
  { key: "errors.notFound", category: "errors", description: "Not found", values: { fr: "Ressource introuvable.", en: "Resource not found.", ar: "المورد غير موجود." } },
  { key: "errors.validation", category: "errors", description: "Validation", values: { fr: "Données invalides.", en: "Invalid data.", ar: "بيانات غير صالحة." } },
  { key: "errors.invalidEmail", category: "errors", description: "Invalid email", values: { fr: "Email invalide", en: "Invalid email", ar: "بريد غير صالح" } },
  { key: "errors.invalidPassword", category: "errors", description: "Password required", values: { fr: "Mot de passe requis", en: "Password required", ar: "كلمة المرور مطلوبة" } },
  { key: "errors.uploadFailed", category: "errors", description: "Upload failed", values: { fr: "Téléversement impossible.", en: "Upload failed.", ar: "فشل الرفع." } },
  { key: "errors.productNotFound", category: "errors", description: "Product missing", values: { fr: "Produit introuvable.", en: "Product not found.", ar: "المنتج غير موجود." } },
  { key: "errors.restaurantNotFound", category: "errors", description: "Restaurant missing", values: { fr: "Restaurant introuvable.", en: "Restaurant not found.", ar: "المطعم غير موجود." } },
  { key: "errors.orderFailed", category: "errors", description: "Order failed", values: { fr: "Commande impossible.", en: "Could not place order.", ar: "تعذر إنشاء الطلب." } },
  { key: "errors.emailRequired", category: "errors", description: "Email required", values: { fr: "Email requis", en: "Email required", ar: "البريد مطلوب" } },
  { key: "errors.loginFailed", category: "errors", description: "Login failed", values: { fr: "Erreur de connexion", en: "Sign-in failed", ar: "فشل تسجيل الدخول" } },
  { key: "errors.logoutFailed", category: "errors", description: "Logout failed", values: { fr: "Déconnexion impossible. Réessayez.", en: "Could not sign out. Try again.", ar: "تعذر تسجيل الخروج." } },

  // Success
  { key: "success.saved", category: "success", description: "Saved", values: { fr: "Enregistré", en: "Saved", ar: "تم الحفظ" } },
  { key: "success.created", category: "success", description: "Created", values: { fr: "Créé avec succès", en: "Created successfully", ar: "تم الإنشاء بنجاح" } },
  { key: "success.updated", category: "success", description: "Updated", values: { fr: "Mis à jour", en: "Updated", ar: "تم التحديث" } },
  { key: "success.deleted", category: "success", description: "Deleted", values: { fr: "Supprimé", en: "Deleted", ar: "تم الحذف" } },
  { key: "success.uploaded", category: "success", description: "Uploaded", values: { fr: "Fichier téléversé", en: "File uploaded", ar: "تم رفع الملف" } },
  { key: "success.orderCreated", category: "success", description: "Order created", values: { fr: "Commande envoyée", en: "Order sent", ar: "تم إرسال الطلب" } },
  { key: "success.productCreated", category: "success", description: "Product created", values: { fr: "Produit créé", en: "Product created", ar: "تم إنشاء المنتج" } },
  { key: "success.categoryCreated", category: "success", description: "Category created", values: { fr: "Catégorie créée", en: "Category created", ar: "تم إنشاء الفئة" } },
  { key: "success.settingsSaved", category: "success", description: "Settings saved", values: { fr: "Paramètres enregistrés", en: "Settings saved", ar: "تم حفظ الإعدادات" } },
  { key: "success.linkCopied", category: "success", description: "Link copied", values: { fr: "Lien copié", en: "Link copied", ar: "تم نسخ الرابط" } },

  // Confirm
  { key: "confirm.deleteProduct.title", category: "confirm", description: "Delete product title", values: { fr: "Supprimer ce produit ?", en: "Delete this product?", ar: "حذف هذا المنتج؟" } },
  { key: "confirm.deleteProduct.description", category: "confirm", description: "Delete product body", values: { fr: "Cette action est irréversible.", en: "This cannot be undone.", ar: "لا يمكن التراجع عن هذا الإجراء." } },
  { key: "confirm.deleteCategory.title", category: "confirm", description: "Delete category title", values: { fr: "Supprimer cette catégorie ?", en: "Delete this category?", ar: "حذف هذه الفئة؟" } },
  { key: "confirm.deleteCategory.description", category: "confirm", description: "Delete category body", values: { fr: "Les produits associés devront être déplacés.", en: "Related products may need to be moved.", ar: "قد تحتاج المنتجات المرتبطة إلى نقل." } },
  { key: "confirm.cancelOrder.title", category: "confirm", description: "Cancel order title", values: { fr: "Annuler la commande ?", en: "Cancel this order?", ar: "إلغاء الطلب؟" } },
  { key: "confirm.cancelOrder.description", category: "confirm", description: "Cancel order body", values: { fr: "Le client pourra être notifié.", en: "The customer may be notified.", ar: "قد يتم إشعار العميل." } },

  // Emails
  {
    key: "emails.welcome.subject",
    category: "emails",
    description: "Welcome email subject",
    variables: ["restaurantName"],
    values: {
      fr: "Bienvenue sur MenuFlow — {restaurantName}",
      en: "Welcome to MenuFlow — {restaurantName}",
      ar: "مرحباً بك في MenuFlow — {restaurantName}",
    },
  },
  {
    key: "emails.welcome.body",
    category: "emails",
    description: "Welcome email body",
    format: "rich",
    variables: ["userName", "restaurantName"],
    values: {
      fr: "Bonjour {userName},\n\nVotre restaurant <strong>{restaurantName}</strong> est prêt sur MenuFlow.",
      en: "Hi {userName},\n\nYour restaurant <strong>{restaurantName}</strong> is ready on MenuFlow.",
      ar: "مرحباً {userName},\n\nمطعمك <strong>{restaurantName}</strong> جاهز على MenuFlow.",
    },
  },
  {
    key: "emails.passwordReset.subject",
    category: "emails",
    description: "Password reset subject",
    values: { fr: "Réinitialiser votre mot de passe MenuFlow", en: "Reset your MenuFlow password", ar: "إعادة تعيين كلمة مرور MenuFlow" },
  },
  {
    key: "emails.passwordReset.body",
    category: "emails",
    description: "Password reset body",
    format: "rich",
    variables: ["userName", "resetLink"],
    values: {
      fr: "Bonjour {userName},\n\nRéinitialisez votre mot de passe : <a href=\"{resetLink}\">ce lien</a>.",
      en: "Hi {userName},\n\nReset your password using <a href=\"{resetLink}\">this link</a>.",
      ar: "مرحباً {userName},\n\nأعد تعيين كلمة المرور عبر <a href=\"{resetLink}\">هذا الرابط</a>.",
    },
  },
  {
    key: "emails.subscriptionStarted.subject",
    category: "emails",
    description: "Subscription started subject",
    variables: ["planName"],
    values: {
      fr: "Abonnement {planName} activé",
      en: "{planName} subscription activated",
      ar: "تم تفعيل اشتراك {planName}",
    },
  },
  {
    key: "emails.subscriptionStarted.body",
    category: "emails",
    description: "Subscription started body",
    format: "rich",
    variables: ["userName", "planName", "price", "currency"],
    values: {
      fr: "Bonjour {userName},\n\nVotre plan <strong>{planName}</strong> ({price} {currency}) est actif.",
      en: "Hi {userName},\n\nYour <strong>{planName}</strong> plan ({price} {currency}) is active.",
      ar: "مرحباً {userName},\n\nخطتك <strong>{planName}</strong> ({price} {currency}) نشطة.",
    },
  },

  // Marketing / general
  {
    key: "marketing.tagline",
    category: "marketing",
    description: "Product tagline",
    values: {
      fr: "Créez votre menu digital, générez votre QR code et recevez vos commandes via WhatsApp.",
      en: "Create your digital menu, generate your QR code, and receive orders via WhatsApp.",
      ar: "أنشئ قائمتك الرقمية، أنشئ رمز QR، واستقبل الطلبات عبر واتساب.",
    },
  },
  { key: "general.appName", category: "general", description: "App name", values: { fr: "MenuFlow", en: "MenuFlow", ar: "MenuFlow" } },
  { key: "admin.content.title", category: "admin", description: "CMS page title", values: { fr: "Gestion du contenu", en: "Content Management", ar: "إدارة المحتوى" } },
  { key: "admin.content.description", category: "admin", description: "CMS page subtitle", values: { fr: "Modifiez tous les textes et traductions de l'application.", en: "Manage all application text and translations.", ar: "إدارة كل نصوص التطبيق وترجماته." } },
];

export const CONTENT_DEFAULT_MAP = Object.fromEntries(
  CONTENT_DEFAULTS.map((item) => [item.key, item]),
) as Record<string, ContentDefault>;

export function listDefaultKeys() {
  return CONTENT_DEFAULTS.map((d) => d.key);
}

export function getDefaultValue(key: string, locale: Locale): string | undefined {
  return CONTENT_DEFAULT_MAP[key]?.values[locale] ?? CONTENT_DEFAULT_MAP[key]?.values.fr;
}
