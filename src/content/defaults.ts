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
  { key: "nav.dashboard", category: "navigation", description: "Sidebar: Dashboard", values: { fr: "Tableau de bord", en: "Dashboard", ar: "لوحة التحكم", darija: "لوحة التحكم" } },
  { key: "nav.restaurant", category: "navigation", description: "Sidebar: Restaurant", values: { fr: "Restaurant", en: "Restaurant", ar: "المطعم", darija: "المطعم" } },
  { key: "nav.menu", category: "navigation", description: "Sidebar: Menu", values: { fr: "Menu", en: "Menu", ar: "القائمة", darija: "المنيو" } },
  { key: "nav.orders", category: "navigation", description: "Sidebar: Orders", values: { fr: "Commandes", en: "Orders", ar: "الطلبات", darija: "الطلبات" } },
  { key: "nav.qrCode", category: "navigation", description: "Sidebar: QR Code", values: { fr: "QR Code", en: "QR Code", ar: "رمز QR", darija: "QR Code" } },
  { key: "nav.customers", category: "navigation", description: "Sidebar: Customers", values: { fr: "Clients", en: "Customers", ar: "العملاء", darija: "الزبناء" } },
  { key: "nav.analytics", category: "navigation", description: "Sidebar: Analytics", values: { fr: "Analytics", en: "Analytics", ar: "التحليلات", darija: "الإحصائيات" } },
  { key: "nav.settings", category: "navigation", description: "Sidebar: Settings", values: { fr: "Paramètres", en: "Settings", ar: "الإعدادات", darija: "الإعدادات" } },
  { key: "nav.subscription", category: "navigation", description: "Sidebar: Subscription", values: { fr: "Abonnement", en: "Subscription", ar: "الاشتراك", darija: "الاشتراك" } },
  { key: "nav.help", category: "navigation", description: "Sidebar: Help", values: { fr: "Aide & Support", en: "Help & Support", ar: "المساعدة والدعم", darija: "المساعدة و الدعم" } },
  { key: "nav.logout", category: "navigation", description: "Logout label", values: { fr: "Déconnexion", en: "Logout", ar: "تسجيل الخروج", darija: "خروج" } },
  { key: "nav.search.placeholder", category: "navigation", description: "Top bar search", values: { fr: "Rechercher...", en: "Search...", ar: "بحث...", darija: "قلّب..." } },

  // Buttons
  { key: "buttons.login", category: "buttons", description: "Login CTA", values: { fr: "Se connecter", en: "Sign in", ar: "تسجيل الدخول", darija: "دخل" } },
  { key: "buttons.register", category: "buttons", description: "Register CTA", values: { fr: "Créer un compte", en: "Create account", ar: "إنشاء حساب", darija: "صاوب حساب" } },
  { key: "buttons.save", category: "buttons", description: "Save", values: { fr: "Enregistrer", en: "Save", ar: "حفظ", darija: "حفظ" } },
  { key: "buttons.cancel", category: "buttons", description: "Cancel", values: { fr: "Annuler", en: "Cancel", ar: "إلغاء", darija: "إلغاء" } },
  { key: "buttons.delete", category: "buttons", description: "Delete", values: { fr: "Supprimer", en: "Delete", ar: "حذف", darija: "حيد" } },
  { key: "buttons.edit", category: "buttons", description: "Edit", values: { fr: "Modifier", en: "Edit", ar: "تعديل", darija: "بدّل" } },
  { key: "buttons.addProduct", category: "buttons", description: "Add product", values: { fr: "Ajouter un produit", en: "Add product", ar: "إضافة منتج", darija: "زيد منتج" } },
  { key: "buttons.addCategory", category: "buttons", description: "Add category", values: { fr: "Ajouter une catégorie", en: "Add category", ar: "إضافة فئة", darija: "زيد فئة" } },
  { key: "buttons.whatsappOrder", category: "buttons", description: "WhatsApp order CTA", values: { fr: "Commander via WhatsApp", en: "Order via WhatsApp", ar: "اطلب عبر واتساب", darija: "طلب عبر واتساب" } },
  { key: "buttons.manageSubscription", category: "buttons", description: "Manage subscription", values: { fr: "Gérer mon abonnement", en: "Manage subscription", ar: "إدارة الاشتراك", darija: "سيّر الاشتراك ديالي" } },
  { key: "buttons.download", category: "buttons", description: "Download", values: { fr: "Télécharger", en: "Download", ar: "تحميل", darija: "حمّل" } },
  { key: "buttons.print", category: "buttons", description: "Print", values: { fr: "Imprimer", en: "Print", ar: "طباعة", darija: "طبع" } },
  { key: "buttons.continue", category: "buttons", description: "Continue", values: { fr: "Continuer", en: "Continue", ar: "متابعة", darija: "كمّل" } },
  { key: "buttons.back", category: "buttons", description: "Back", values: { fr: "Retour", en: "Back", ar: "رجوع", darija: "رجوع" } },
  { key: "buttons.confirm", category: "buttons", description: "Confirm", values: { fr: "Confirmer", en: "Confirm", ar: "تأكيد", darija: "أكّد" } },
  { key: "buttons.viewAll", category: "buttons", description: "View all", values: { fr: "Voir tout", en: "View all", ar: "عرض الكل", darija: "شوف الكل" } },
  { key: "buttons.previewMenu", category: "buttons", description: "Preview menu", values: { fr: "Aperçu du menu", en: "Preview menu", ar: "معاينة القائمة", darija: "شوّف المنيو" } },
  { key: "buttons.export", category: "buttons", description: "Export", values: { fr: "Exporter", en: "Export", ar: "تصدير", darija: "صدّر" } },
  { key: "buttons.copyLink", category: "buttons", description: "Copy link", values: { fr: "Copier le lien", en: "Copy link", ar: "نسخ الرابط", darija: "نسخ الرابط" } },

  // Auth
  { key: "auth.login.title", category: "authentication", description: "Login page title", values: { fr: "Bon retour", en: "Welcome back", ar: "مرحباً بعودتك", darija: "مرحبا بيك" } },
  { key: "auth.login.description", category: "authentication", description: "Login subtitle", values: { fr: "Connectez-vous pour gérer votre restaurant.", en: "Sign in to manage your restaurant.", ar: "سجّل الدخول لإدارة مطعمك.", darija: "دخل باش تسيّر المطعم ديالك." } },
  { key: "auth.login.email", category: "authentication", description: "Email label", values: { fr: "Email", en: "Email", ar: "البريد الإلكتروني", darija: "الإيميل" } },
  { key: "auth.login.password", category: "authentication", description: "Password label", values: { fr: "Mot de passe", en: "Password", ar: "كلمة المرور", darija: "كلمة السر" } },
  { key: "auth.login.button", category: "authentication", description: "Login button", values: { fr: "Se connecter", en: "Sign in", ar: "تسجيل الدخول", darija: "دخل" } },
  { key: "auth.login.forgotPassword", category: "authentication", description: "Forgot password link", values: { fr: "Mot de passe oublié ?", en: "Forgot password?", ar: "نسيت كلمة المرور؟", darija: "نسيتي كلمة السر؟" } },
  { key: "auth.login.rememberMe", category: "authentication", description: "Remember me", values: { fr: "Se souvenir de moi", en: "Remember me", ar: "تذكرني", darija: "فكّر فيا" } },
  { key: "auth.login.createAccount", category: "authentication", description: "Create account link", values: { fr: "Créer un compte", en: "Create an account", ar: "إنشاء حساب", darija: "صاوب حساب" } },
  { key: "auth.login.success", category: "authentication", description: "Login success toast", values: { fr: "Connexion réussie", en: "Signed in successfully", ar: "تم تسجيل الدخول بنجاح", darija: "دخلتي مزيان" } },
  { key: "auth.register.title", category: "authentication", description: "Register title", values: { fr: "Créer un compte", en: "Create your account", ar: "إنشاء حساب", darija: "صاوب حساب" } },
  { key: "auth.register.description", category: "authentication", description: "Register subtitle", values: { fr: "Lancez votre menu digital en quelques minutes.", en: "Launch your digital menu in minutes.", ar: "أطلق قائمتك الرقمية في دقائق.", darija: "طلق المنيو الرقمي ديالك فدقائق." } },
  { key: "auth.register.button", category: "authentication", description: "Register button", values: { fr: "Créer mon compte", en: "Create account", ar: "إنشاء حسابي", darija: "صاوب الحساب ديالي" } },
  { key: "auth.forgotPassword.title", category: "authentication", description: "Forgot password title", values: { fr: "Mot de passe oublié", en: "Forgot password", ar: "نسيت كلمة المرور", darija: "نسيتي كلمة السر" } },
  { key: "auth.forgotPassword.description", category: "authentication", description: "Forgot password text", values: { fr: "Entrez votre email pour recevoir un lien de réinitialisation.", en: "Enter your email to receive a reset link.", ar: "أدخل بريدك لتلقي رابط إعادة التعيين.", darija: "دخل الإيميل ديالك باش توصلك لينك باش تبدّل كلمة السر." } },

  // Dashboard
  {
    key: "dashboard.welcome.title",
    category: "dashboard",
    description: "Dashboard welcome title",
    variables: ["restaurantName"],
    values: { fr: "Bienvenue, {restaurantName}", en: "Welcome, {restaurantName}", ar: "مرحباً، {restaurantName}", darija: "مرحبا بيك، {restaurantName}" },
  },
  {
    key: "dashboard.welcome.description",
    category: "dashboard",
    description: "Dashboard welcome subtitle",
    values: { fr: "Voici ce qui se passe dans votre restaurant aujourd'hui.", en: "Here's what's happening in your restaurant today.", ar: "إليك ما يحدث في مطعمك اليوم.", darija: "ها شنو كاين فالمطعم ديالك اليوم." },
  },
  { key: "dashboard.stats.scans", category: "dashboard", description: "Stats: scans", values: { fr: "Scans QR", en: "QR scans", ar: "مسح QR", darija: "مسحات QR" } },
  { key: "dashboard.stats.orders", category: "dashboard", description: "Stats: orders", values: { fr: "Commandes", en: "Orders", ar: "الطلبات", darija: "الطلبات" } },
  { key: "dashboard.stats.products", category: "dashboard", description: "Stats: products", values: { fr: "Produits", en: "Products", ar: "المنتجات", darija: "المنتوجات" } },
  { key: "dashboard.stats.views", category: "dashboard", description: "Stats: views", values: { fr: "Vues menu", en: "Menu views", ar: "مشاهدات القائمة", darija: "مشاهدات المنيو" } },
  { key: "dashboard.scans.title", category: "dashboard", description: "Scans chart title", values: { fr: "Scans & vues", en: "Scans & views", ar: "المسحات والمشاهدات", darija: "المسحات و المشاهدات" } },
  { key: "dashboard.topProducts.title", category: "dashboard", description: "Top products", values: { fr: "Produits populaires", en: "Top products", ar: "أفضل المنتجات", darija: "المنتوجات لي كيبانوا بزاف" } },
  { key: "dashboard.recentOrders.title", category: "dashboard", description: "Recent orders", values: { fr: "Commandes récentes", en: "Recent orders", ar: "الطلبات الأخيرة", darija: "آخر الطلبات" } },
  { key: "dashboard.subscription.title", category: "dashboard", description: "Subscription card", values: { fr: "Abonnement", en: "Subscription", ar: "الاشتراك", darija: "الاشتراك" } },
  { key: "dashboard.subscription.empty.title", category: "dashboard", description: "No subscription", values: { fr: "Aucun abonnement", en: "No subscription", ar: "لا يوجد اشتراك", darija: "ما كاينش اشتراك" } },
  { key: "dashboard.subscription.empty.description", category: "dashboard", description: "No subscription help", values: { fr: "Choisissez une offre pour activer toutes les fonctionnalités.", en: "Choose a plan to unlock all features.", ar: "اختر عرضاً لتفعيل كل الميزات.", darija: "اختار واحد العرض باش تفعّل جميع الميزات." } },
  { key: "dashboard.orders.empty.title", category: "dashboard", description: "No recent orders", values: { fr: "Aucune commande", en: "No orders", ar: "لا توجد طلبات", darija: "ما كايناش طلبات" } },
  { key: "dashboard.orders.empty.description", category: "dashboard", description: "No recent orders help", values: { fr: "Les commandes envoyées via votre menu apparaîtront ici.", en: "Orders from your menu will appear here.", ar: "ستظهر هنا الطلبات من قائمتك.", darija: "الطلبات لي كيجيو من المنيو غادي يبانوا هنا." } },

  // Onboarding
  { key: "onboarding.welcome.title", category: "onboarding", description: "Onboarding welcome", values: { fr: "Bienvenue sur MenuFlow", en: "Welcome to MenuFlow", ar: "مرحباً بك في MenuFlow", darija: "مرحبا بيك فـ MenuFlow" } },
  { key: "onboarding.welcome.description", category: "onboarding", description: "Onboarding intro", values: { fr: "Configurons votre restaurant en quelques étapes.", en: "Let's set up your restaurant in a few steps.", ar: "لنُعدّ مطعمك في خطوات قليلة.", darija: "غادي نوجدو المطعم ديالك فخطوات قليلة." } },
  { key: "onboarding.restaurant.title", category: "onboarding", description: "Restaurant step", values: { fr: "Votre restaurant", en: "Your restaurant", ar: "مطعمك", darija: "المطعم ديالك" } },
  { key: "onboarding.restaurant.description", category: "onboarding", description: "Restaurant step help", values: { fr: "Informations visibles sur votre menu public.", en: "Details shown on your public menu.", ar: "المعلومات الظاهرة في قائمتك العامة.", darija: "المعلومات لي غادي تبان فالمنيو العام." } },
  { key: "onboarding.branding.title", category: "onboarding", description: "Branding step", values: { fr: "Identité visuelle", en: "Branding", ar: "الهوية البصرية", darija: "الهوية البصرية" } },
  { key: "onboarding.hours.title", category: "onboarding", description: "Hours step", values: { fr: "Horaires d'ouverture", en: "Opening hours", ar: "ساعات العمل", darija: "ساعات الخدمة" } },
  { key: "onboarding.complete.title", category: "onboarding", description: "Done title", values: { fr: "Tout est prêt !", en: "You're all set!", ar: "كل شيء جاهز!", darija: "كلشي واجد!" } },
  { key: "onboarding.complete.description", category: "onboarding", description: "Done text", values: { fr: "Votre espace restaurant est configuré.", en: "Your restaurant workspace is ready.", ar: "مساحة مطعمك جاهزة.", darija: "الفضاء ديال المطعم ديالك واجد." } },

  // Menu
  { key: "menu.title", category: "menu", description: "Menu page title", values: { fr: "Menu", en: "Menu", ar: "القائمة", darija: "المنيو" } },
  { key: "menu.description", category: "menu", description: "Menu page subtitle", values: { fr: "Gérez vos catégories et produits.", en: "Manage categories and products.", ar: "إدارة الفئات والمنتجات.", darija: "سيّر الفئات و المنتوجات." } },
  { key: "menu.categories", category: "menu", description: "Categories tab", values: { fr: "Catégories", en: "Categories", ar: "الفئات", darija: "الفئات" } },
  { key: "menu.products", category: "menu", description: "Products tab", values: { fr: "Produits", en: "Products", ar: "المنتجات", darija: "المنتوجات" } },
  { key: "menu.empty.title", category: "empty", description: "Empty menu title", values: { fr: "Votre menu est vide", en: "Your menu is empty", ar: "قائمتك فارغة", darija: "المنيو خاوي" } },
  { key: "menu.empty.description", category: "empty", description: "Empty menu help", values: { fr: "Ajoutez une catégorie puis vos premiers produits.", en: "Add a category, then your first products.", ar: "أضف فئة ثم منتجاتك الأولى.", darija: "زيد فئة من بعد زيد المنتوجات اللولين." } },
  { key: "empty.analytics.title", category: "empty", description: "Empty analytics/scans", values: { fr: "Pas encore de scans", en: "No scans yet", ar: "لا توجد مسحات بعد", darija: "مازال ما كايناش مسحات" } },
  { key: "empty.analytics.description", category: "empty", description: "Empty analytics help", values: { fr: "Partagez votre QR code pour commencer à collecter des statistiques.", en: "Share your QR code to start collecting stats.", ar: "شارك رمز QR لبدء جمع الإحصاءات.", darija: "شارك الـ QR code باش تبدا تجمع الإحصائيات." } },
  { key: "empty.products.title", category: "empty", description: "Empty products", values: { fr: "Aucun produit", en: "No products", ar: "لا توجد منتجات", darija: "ما كايناش منتوجات" } },
  { key: "empty.products.description", category: "empty", description: "Empty products help", values: { fr: "Ajoutez des produits pour les voir ici.", en: "Add products to see them here.", ar: "أضف منتجات لعرضها هنا.", darija: "زيد منتوجات باش تبان هنا." } },

  // Orders
  { key: "orders.title", category: "orders", description: "Orders page title", values: { fr: "Commandes", en: "Orders", ar: "الطلبات", darija: "الطلبات" } },
  { key: "orders.new", category: "orders", description: "Status NEW", values: { fr: "Nouvelle", en: "New", ar: "جديدة", darija: "جديدة" } },
  { key: "orders.preparing", category: "orders", description: "Status PREPARING", values: { fr: "En préparation", en: "Preparing", ar: "قيد التحضير", darija: "كتتحضّر" } },
  { key: "orders.ready", category: "orders", description: "Status READY", values: { fr: "Prête", en: "Ready", ar: "جاهزة", darija: "واجدة" } },
  { key: "orders.completed", category: "orders", description: "Status COMPLETED", values: { fr: "Terminée", en: "Completed", ar: "مكتملة", darija: "تسالات" } },
  { key: "orders.cancelled", category: "orders", description: "Status CANCELLED", values: { fr: "Annulée", en: "Cancelled", ar: "ملغاة", darija: "تلغات" } },
  { key: "orders.empty.title", category: "empty", description: "Empty orders", values: { fr: "Aucune commande pour le moment", en: "No orders yet", ar: "لا توجد طلبات بعد", darija: "ما كايناش الطلبات دابا" } },
  { key: "orders.empty.description", category: "empty", description: "Empty orders help", values: { fr: "Les commandes WhatsApp apparaîtront ici.", en: "WhatsApp orders will show up here.", ar: "ستظهر طلبات واتساب هنا.", darija: "الطلبات غادي يبانوا هنا ملي الزبون يدير شي طلب." } },
  { key: "orders.customer", category: "orders", description: "Customer column", values: { fr: "Client", en: "Customer", ar: "العميل", darija: "الزبون" } },
  { key: "orders.total", category: "orders", description: "Total column", values: { fr: "Total", en: "Total", ar: "الإجمالي", darija: "المجموع" } },
  { key: "orders.table", category: "orders", description: "Table column", values: { fr: "Table", en: "Table", ar: "الطاولة", darija: "الطابلة" } },
  { key: "orders.status", category: "orders", description: "Status column", values: { fr: "Statut", en: "Status", ar: "الحالة", darija: "الحالة" } },
  { key: "orders.viewDetails", category: "orders", description: "View details", values: { fr: "Voir les détails", en: "View details", ar: "عرض التفاصيل", darija: "شوف التفاصيل" } },

  // QR
  { key: "qr.title", category: "qr", description: "QR page title", values: { fr: "QR Code", en: "QR Code", ar: "رمز QR", darija: "QR Code" } },
  { key: "qr.description", category: "qr", description: "QR page subtitle", values: { fr: "Partagez votre menu digital avec vos clients.", en: "Share your digital menu with guests.", ar: "شارك قائمتك الرقمية مع الزبائن.", darija: "شارك المنيو الرقمي ديالك مع الزبناء." } },
  { key: "qr.scanMessage", category: "qr", description: "Scan hint", values: { fr: "Scannez pour ouvrir le menu", en: "Scan to open the menu", ar: "امسح لفتح القائمة", darija: "سكاني باش تحل المنيو" } },
  { key: "qr.downloadPng", category: "qr", description: "Download PNG", values: { fr: "Télécharger PNG", en: "Download PNG", ar: "تحميل PNG", darija: "حمّل PNG" } },
  { key: "qr.downloadSvg", category: "qr", description: "Download SVG", values: { fr: "Télécharger SVG", en: "Download SVG", ar: "تحميل SVG", darija: "حمّل SVG" } },
  { key: "qr.print", category: "qr", description: "Print QR", values: { fr: "Imprimer", en: "Print", ar: "طباعة", darija: "طبع" } },
  { key: "qr.copyLink", category: "qr", description: "Copy menu link", values: { fr: "Copier le lien", en: "Copy link", ar: "نسخ الرابط", darija: "نسخ الرابط" } },
  { key: "qr.success", category: "qr", description: "QR saved", values: { fr: "QR Code mis à jour", en: "QR Code updated", ar: "تم تحديث رمز QR", darija: "تم تحديث الـ QR Code" } },

  // Analytics
  { key: "analytics.title", category: "analytics", description: "Analytics title", values: { fr: "Analytics", en: "Analytics", ar: "التحليلات", darija: "الإحصائيات" } },
  { key: "analytics.description", category: "analytics", description: "Analytics subtitle", values: { fr: "Suivez les performances de votre menu.", en: "Track how your menu performs.", ar: "تابع أداء قائمتك.", darija: "تابع كيفاش كيدوز المنيو ديالك." } },
  { key: "analytics.scans", category: "analytics", description: "Metric scans", values: { fr: "Scans", en: "Scans", ar: "المسحات", darija: "المسحات" } },
  { key: "analytics.views", category: "analytics", description: "Metric views", values: { fr: "Vues", en: "Views", ar: "المشاهدات", darija: "المشاهدات" } },
  { key: "analytics.orders", category: "analytics", description: "Metric orders", values: { fr: "Commandes", en: "Orders", ar: "الطلبات", darija: "الطلبات" } },
  { key: "analytics.topProducts", category: "analytics", description: "Top products", values: { fr: "Produits les plus vus", en: "Most viewed products", ar: "المنتجات الأكثر مشاهدة", darija: "المنتوجات لي كيتشافوا بزاف" } },

  // Subscription
  { key: "subscription.title", category: "subscription", description: "Subscription title", values: { fr: "Abonnement", en: "Subscription", ar: "الاشتراك", darija: "الاشتراك" } },
  { key: "subscription.description", category: "subscription", description: "Subscription subtitle", values: { fr: "Choisissez l'offre qui correspond à votre restaurant.", en: "Choose the plan that fits your restaurant.", ar: "اختر العرض المناسب لمطعمك.", darija: "اختار العرض لي غادي يناسب المطعم ديالك." } },
  { key: "subscription.currentPlan", category: "subscription", description: "Current plan section", values: { fr: "Votre plan actuel", en: "Your current plan", ar: "خطتك الحالية", darija: "الخطة ديالك دابا" } },
  { key: "subscription.monthly", category: "subscription", description: "Per month label", values: { fr: "/ mois", en: "/ month", ar: "/ شهر", darija: "/ شهر" } },
  { key: "subscription.upgrade", category: "subscription", description: "Upgrade CTA prefix", values: { fr: "Passer au", en: "Upgrade to", ar: "الترقية إلى", darija: "رقّي لـ" } },
  { key: "subscription.manage", category: "subscription", description: "Manage CTA", values: { fr: "Gérer mon abonnement", en: "Manage subscription", ar: "إدارة الاشتراك", darija: "سيّر الاشتراك ديالي" } },
  { key: "subscription.renewal", category: "subscription", description: "Renewal label", variables: ["date"], values: { fr: "Renouvellement le {date}", en: "Renews on {date}", ar: "التجديد في {date}", darija: "التجديد نهار {date}" } },
  { key: "subscription.daysRemaining", category: "subscription", description: "Days remaining", variables: ["count"], values: { fr: "{count} jours restants", en: "{count} days left", ar: "{count} أيام متبقية", darija: "بقاو {count} يوم" } },
  { key: "subscription.currentBadge", category: "subscription", description: "Current plan badge", values: { fr: "Plan actuel", en: "Current plan", ar: "الخطة الحالية", darija: "الخطة الحالية" } },
  { key: "subscription.recommended", category: "subscription", description: "Recommended badge", values: { fr: "Recommandé", en: "Recommended", ar: "موصى به", darija: "موصى به" } },

  // Settings / restaurant
  { key: "settings.title", category: "settings", description: "Settings title", values: { fr: "Paramètres", en: "Settings", ar: "الإعدادات", darija: "الإعدادات" } },
  { key: "restaurant.title", category: "restaurant", description: "Restaurant page", values: { fr: "Restaurant", en: "Restaurant", ar: "المطعم", darija: "المطعم" } },
  { key: "customers.title", category: "customers", description: "Customers page", values: { fr: "Clients", en: "Customers", ar: "العملاء", darija: "الزبناء" } },
  { key: "customers.empty.title", category: "empty", description: "Empty customers", values: { fr: "Aucun client pour le moment", en: "No customers yet", ar: "لا يوجد عملاء بعد", darija: "ما كايناش زبناء دابا" } },
  { key: "customers.empty.description", category: "empty", description: "Empty customers help", values: { fr: "Les clients apparaîtront après leurs premières commandes.", en: "Customers appear after their first orders.", ar: "يظهر العملاء بعد أول طلباتهم.", darija: "الزبناء غادي يبانوا من بعد أول طلب ديالهم." } },

  // Public menu
  { key: "publicMenu.search.placeholder", category: "publicMenu", description: "Public search", values: { fr: "Rechercher un plat...", en: "Search a dish...", ar: "ابحث عن طبق...", darija: "قلّب على شي طبق..." } },
  { key: "publicMenu.cart.title", category: "publicMenu", description: "Cart title", values: { fr: "Votre panier", en: "Your cart", ar: "سلتك", darija: "السلة ديالك" } },
  { key: "publicMenu.cart.empty", category: "publicMenu", description: "Empty cart", values: { fr: "Votre panier est vide", en: "Your cart is empty", ar: "سلتك فارغة", darija: "السلة خاوية" } },
  { key: "publicMenu.checkout.title", category: "checkout", description: "Checkout title", values: { fr: "Finaliser la commande", en: "Complete order", ar: "إتمام الطلب", darija: "كمّل الطلب" } },
  { key: "publicMenu.whatsapp.button", category: "whatsapp", description: "WhatsApp send", values: { fr: "Envoyer sur WhatsApp", en: "Send on WhatsApp", ar: "إرسال عبر واتساب", darija: "صيفط على واتساب" } },
  { key: "publicMenu.poweredBy", category: "footer", description: "Powered by", values: { fr: "Propulsé par MenuFlow", en: "Powered by MenuFlow", ar: "مدعوم من MenuFlow", darija: "مدعوم من MenuFlow" } },

  // Errors
  { key: "errors.generic", category: "errors", description: "Generic error", values: { fr: "Une erreur est survenue. Veuillez réessayer.", en: "Something went wrong. Please try again.", ar: "حدث خطأ. حاول مرة أخرى.", darija: "وقع واحد الخطأ. عاود جرّب." } },
  { key: "errors.network", category: "errors", description: "Network error", values: { fr: "Erreur réseau. Réessayez.", en: "Network error. Try again.", ar: "خطأ في الشبكة. حاول مرة أخرى.", darija: "مشكل فالشبكة. عاود جرّب." } },
  { key: "errors.unauthorized", category: "errors", description: "Unauthorized", values: { fr: "Veuillez vous connecter.", en: "Please sign in.", ar: "يرجى تسجيل الدخول.", darija: "خصّك تدخل." } },
  { key: "errors.forbidden", category: "errors", description: "Forbidden", values: { fr: "Accès non autorisé.", en: "Access denied.", ar: "غير مسموح.", darija: "ما عندكش الإذن." } },
  { key: "errors.notFound", category: "errors", description: "Not found", values: { fr: "Ressource introuvable.", en: "Resource not found.", ar: "المورد غير موجود.", darija: "ما لقيناش هاد الشي." } },
  { key: "errors.validation", category: "errors", description: "Validation", values: { fr: "Données invalides.", en: "Invalid data.", ar: "بيانات غير صالحة.", darija: "المعطيات ما صالحاش." } },
  { key: "errors.invalidEmail", category: "errors", description: "Invalid email", values: { fr: "Email invalide", en: "Invalid email", ar: "بريد غير صالح", darija: "الإيميل ما صالحش" } },
  { key: "errors.invalidPassword", category: "errors", description: "Password required", values: { fr: "Mot de passe requis", en: "Password required", ar: "كلمة المرور مطلوبة", darija: "كلمة السر ضرورية" } },
  { key: "errors.uploadFailed", category: "errors", description: "Upload failed", values: { fr: "Téléversement impossible.", en: "Upload failed.", ar: "فشل الرفع.", darija: "ما قدرناش نرفعو الملف." } },
  { key: "errors.productNotFound", category: "errors", description: "Product missing", values: { fr: "Produit introuvable.", en: "Product not found.", ar: "المنتج غير موجود.", darija: "المنتوج ما كاينش." } },
  { key: "errors.restaurantNotFound", category: "errors", description: "Restaurant missing", values: { fr: "Restaurant introuvable.", en: "Restaurant not found.", ar: "المطعم غير موجود.", darija: "المطعم ما كاينش." } },
  { key: "errors.orderFailed", category: "errors", description: "Order failed", values: { fr: "Commande impossible.", en: "Could not place order.", ar: "تعذر إنشاء الطلب.", darija: "ما قدرناش نصاوبو الطلب." } },
  { key: "errors.emailRequired", category: "errors", description: "Email required", values: { fr: "Email requis", en: "Email required", ar: "البريد مطلوب", darija: "الإيميل ضروري" } },
  { key: "errors.loginFailed", category: "errors", description: "Login failed", values: { fr: "Erreur de connexion", en: "Sign-in failed", ar: "فشل تسجيل الدخول", darija: "الدخول ما نجحش" } },
  { key: "errors.logoutFailed", category: "errors", description: "Logout failed", values: { fr: "Déconnexion impossible. Réessayez.", en: "Could not sign out. Try again.", ar: "تعذر تسجيل الخروج.", darija: "ما قدرناش نخرجو. عاود جرّب." } },

  // Success
  { key: "success.saved", category: "success", description: "Saved", values: { fr: "Enregistré", en: "Saved", ar: "تم الحفظ", darija: "تحفّظ" } },
  { key: "success.created", category: "success", description: "Created", values: { fr: "Créé avec succès", en: "Created successfully", ar: "تم الإنشاء بنجاح", darija: "تصاوب مزيان" } },
  { key: "success.updated", category: "success", description: "Updated", values: { fr: "Mis à jour", en: "Updated", ar: "تم التحديث", darija: "تحدّث" } },
  { key: "success.deleted", category: "success", description: "Deleted", values: { fr: "Supprimé", en: "Deleted", ar: "تم الحذف", darija: "تحيّد" } },
  { key: "success.uploaded", category: "success", description: "Uploaded", values: { fr: "Fichier téléversé", en: "File uploaded", ar: "تم رفع الملف", darija: "الملف ترفع" } },
  { key: "success.orderCreated", category: "success", description: "Order created", values: { fr: "Commande envoyée", en: "Order sent", ar: "تم إرسال الطلب", darija: "الطلب تصيفط" } },
  { key: "success.productCreated", category: "success", description: "Product created", values: { fr: "Produit créé", en: "Product created", ar: "تم إنشاء المنتج", darija: "المنتوج تصاوب" } },
  { key: "success.categoryCreated", category: "success", description: "Category created", values: { fr: "Catégorie créée", en: "Category created", ar: "تم إنشاء الفئة", darija: "الفئة تصاوبات" } },
  { key: "success.settingsSaved", category: "success", description: "Settings saved", values: { fr: "Paramètres enregistrés", en: "Settings saved", ar: "تم حفظ الإعدادات", darija: "الإعدادات تحفّظو" } },
  { key: "success.linkCopied", category: "success", description: "Link copied", values: { fr: "Lien copié", en: "Link copied", ar: "تم نسخ الرابط", darija: "الرابط تنسخ" } },

  // Confirm
  { key: "confirm.deleteProduct.title", category: "confirm", description: "Delete product title", values: { fr: "Supprimer ce produit ?", en: "Delete this product?", ar: "حذف هذا المنتج؟", darija: "تحيّد هاد المنتوج؟" } },
  { key: "confirm.deleteProduct.description", category: "confirm", description: "Delete product body", values: { fr: "Cette action est irréversible.", en: "This cannot be undone.", ar: "لا يمكن التراجع عن هذا الإجراء.", darija: "هاد العملية ما يمكنش ترجع فيها." } },
  { key: "confirm.deleteCategory.title", category: "confirm", description: "Delete category title", values: { fr: "Supprimer cette catégorie ?", en: "Delete this category?", ar: "حذف هذه الفئة؟", darija: "تحيّد هاد الفئة؟" } },
  { key: "confirm.deleteCategory.description", category: "confirm", description: "Delete category body", values: { fr: "Les produits associés devront être déplacés.", en: "Related products may need to be moved.", ar: "قد تحتاج المنتجات المرتبطة إلى نقل.", darija: "المنتوجات لي مربوطين بيها خاصهم يتبدّلو." } },
  { key: "confirm.cancelOrder.title", category: "confirm", description: "Cancel order title", values: { fr: "Annuler la commande ?", en: "Cancel this order?", ar: "إلغاء الطلب؟", darija: "تلغي الطلب؟" } },
  { key: "confirm.cancelOrder.description", category: "confirm", description: "Cancel order body", values: { fr: "Le client pourra être notifié.", en: "The customer may be notified.", ar: "قد يتم إشعار العميل.", darija: "يمكن الزبون يتبلّغ." } },

  // Emails
  {
    key: "emails.welcome.subject",
    category: "emails",
    description: "Welcome email subject",
    variables: ["restaurantName"],
    values: { fr: "Bienvenue sur MenuFlow — {restaurantName}", en: "Welcome to MenuFlow — {restaurantName}", ar: "مرحباً بك في MenuFlow — {restaurantName}", darija: "مرحبا بيك فـ MenuFlow — {restaurantName}" },
  },
  {
    key: "emails.welcome.body",
    category: "emails",
    description: "Welcome email body",
    format: "rich",
    variables: ["userName", "restaurantName"],
    values: { fr: "Bonjour {userName},\n\nVotre restaurant <strong>{restaurantName}</strong> est prêt sur MenuFlow.", en: "Hi {userName},\n\nYour restaurant <strong>{restaurantName}</strong> is ready on MenuFlow.", ar: "مرحباً {userName},\n\nمطعمك <strong>{restaurantName}</strong> جاهز على MenuFlow.", darija: "سلام {userName},\n\nالمطعم ديالك <strong>{restaurantName}</strong> واجد على MenuFlow." },
  },
  {
    key: "emails.passwordReset.subject",
    category: "emails",
    description: "Password reset subject",
    values: { fr: "Réinitialiser votre mot de passe MenuFlow", en: "Reset your MenuFlow password", ar: "إعادة تعيين كلمة مرور MenuFlow", darija: "بدّل كلمة السر ديال MenuFlow" },
  },
  {
    key: "emails.passwordReset.body",
    category: "emails",
    description: "Password reset body",
    format: "rich",
    variables: ["userName", "resetLink"],
    values: { fr: "Bonjour {userName},\n\nRéinitialisez votre mot de passe : <a href=\"{resetLink}\">ce lien</a>.", en: "Hi {userName},\n\nReset your password using <a href=\"{resetLink}\">this link</a>.", ar: "مرحباً {userName},\n\nأعد تعيين كلمة المرور عبر <a href=\"{resetLink}\">هذا الرابط</a>.", darija: "سلام {userName},\n\nبدّل كلمة السر من <a href=\"{resetLink}\">هاد الرابط</a>." },
  },
  {
    key: "emails.subscriptionStarted.subject",
    category: "emails",
    description: "Subscription started subject",
    variables: ["planName"],
    values: { fr: "Abonnement {planName} activé", en: "{planName} subscription activated", ar: "تم تفعيل اشتراك {planName}", darija: "الاشتراك {planName} تفعّل" },
  },
  {
    key: "emails.subscriptionStarted.body",
    category: "emails",
    description: "Subscription started body",
    format: "rich",
    variables: ["userName", "planName", "price", "currency"],
    values: { fr: "Bonjour {userName},\n\nVotre plan <strong>{planName}</strong> ({price} {currency}) est actif.", en: "Hi {userName},\n\nYour <strong>{planName}</strong> plan ({price} {currency}) is active.", ar: "مرحباً {userName},\n\nخطتك <strong>{planName}</strong> ({price} {currency}) نشطة.", darija: "سلام {userName},\n\nالخطة ديالك <strong>{planName}</strong> ({price} {currency}) مفعّلة." },
  },

  // Marketing / general
  {
    key: "marketing.tagline",
    category: "marketing",
    description: "Product tagline",
    values: { fr: "Créez votre menu digital, générez votre QR code et recevez vos commandes via WhatsApp.", en: "Create your digital menu, generate your QR code, and receive orders via WhatsApp.", ar: "أنشئ قائمتك الرقمية، أنشئ رمز QR، واستقبل الطلبات عبر واتساب.", darija: "صاوب المنيو الرقمي، ولّد QR code، و استقبل الطلبات عبر واتساب." },
  },
  { key: "general.appName", category: "general", description: "App name", values: { fr: "MenuFlow", en: "MenuFlow", ar: "MenuFlow", darija: "MenuFlow" } },
  { key: "admin.content.title", category: "admin", description: "CMS page title", values: { fr: "Gestion du contenu", en: "Content Management", ar: "إدارة المحتوى", darija: "تدبير المحتوى" } },
  { key: "admin.content.description", category: "admin", description: "CMS page subtitle", values: { fr: "Modifiez tous les textes et traductions de l'application.", en: "Manage all application text and translations.", ar: "إدارة كل نصوص التطبيق وترجماته.", darija: "بدّل جميع النصوص و الترجمات ديال التطبيق." } },

  // Language
  { key: "language.label", category: "general", description: "Language label", values: { fr: "Langue", en: "Language", ar: "اللغة", darija: "اللغة" } },
  { key: "language.choose", category: "general", description: "Choose language", values: { fr: "Choisir la langue", en: "Choose language", ar: "اختر اللغة", darija: "اختار اللغة" } },
  { key: "time.justNow", category: "general", description: "Relative time just now", values: { fr: "à l'instant", en: "just now", ar: "الآن", darija: "دابا" } },
  { key: "time.minutesAgo", category: "general", description: "Minutes ago", variables: ["count"], values: { fr: "il y a {count} min", en: "{count} min ago", ar: "منذ {count} د", darija: "هادي {count} د" } },
  { key: "time.hoursAgo", category: "general", description: "Hours ago", variables: ["count"], values: { fr: "il y a {count} h", en: "{count} h ago", ar: "منذ {count} س", darija: "هادي {count} س" } },
  { key: "time.yesterday", category: "general", description: "Yesterday", values: { fr: "hier", en: "yesterday", ar: "أمس", darija: "البارح" } },
  { key: "time.daysAgo", category: "general", description: "Days ago", variables: ["count"], values: { fr: "il y a {count} j", en: "{count} d ago", ar: "منذ {count} ي", darija: "هادي {count} يوم" } },

  // Customers extras
  { key: "customers.name", category: "customers", description: "Customer name", values: { fr: "Nom du client", en: "Customer name", ar: "اسم العميل", darija: "سميت الزبون" } },
  { key: "customers.phone", category: "customers", description: "Phone", values: { fr: "Téléphone", en: "Phone", ar: "الهاتف", darija: "التليفون" } },
  { key: "customers.orders", category: "customers", description: "Orders count", values: { fr: "Commandes", en: "Orders", ar: "الطلبات", darija: "الطلبات" } },
  { key: "customers.totalSpent", category: "customers", description: "Total spent", values: { fr: "Total dépensé", en: "Total spent", ar: "إجمالي الإنفاق", darija: "المجموع لي خلّص" } },
  { key: "customers.lastOrder", category: "customers", description: "Last order", values: { fr: "Dernière commande", en: "Last order", ar: "آخر طلب", darija: "آخر طلب" } },
  { key: "customers.history", category: "customers", description: "Order history", values: { fr: "Historique des commandes", en: "Order history", ar: "سجل الطلبات", darija: "تاريخ الطلبات" } },

  // Analytics extras
  { key: "analytics.customers", category: "analytics", description: "Customers metric", values: { fr: "Clients", en: "Customers", ar: "العملاء", darija: "الزبناء" } },
  { key: "analytics.revenue", category: "analytics", description: "Revenue", values: { fr: "Revenu", en: "Revenue", ar: "الإيرادات", darija: "المدخول" } },
  { key: "analytics.conversion", category: "analytics", description: "Conversion rate", values: { fr: "Taux de conversion", en: "Conversion rate", ar: "معدل التحويل", darija: "نسبة التحويل" } },
  { key: "analytics.activity", category: "analytics", description: "Customer activity", values: { fr: "Activité clients", en: "Customer activity", ar: "نشاط العملاء", darija: "نشاط الزبناء" } },
  { key: "analytics.last7", category: "analytics", description: "Last 7 days", values: { fr: "7 derniers jours", en: "Last 7 days", ar: "آخر 7 أيام", darija: "آخر 7 أيام" } },
  { key: "analytics.last30", category: "analytics", description: "Last 30 days", values: { fr: "30 derniers jours", en: "Last 30 days", ar: "آخر 30 يوماً", darija: "آخر 30 يوم" } },

  // Menu extras
  { key: "menu.available", category: "menu", description: "Available", values: { fr: "Disponible", en: "Available", ar: "متاح", darija: "متاح" } },
  { key: "menu.unavailable", category: "menu", description: "Unavailable", values: { fr: "Indisponible", en: "Unavailable", ar: "غير متاح", darija: "ما متاحش" } },
  { key: "menu.search", category: "menu", description: "Search", values: { fr: "Rechercher", en: "Search", ar: "بحث", darija: "قلّب" } },
  { key: "qr.yourMenu", category: "qr", description: "Your menu", values: { fr: "Votre menu", en: "Your menu", ar: "قائمتك", darija: "المنيو ديالك" } },
  { key: "subscription.yearly", category: "subscription", description: "Per year", values: { fr: "/ an", en: "/ year", ar: "/ سنة", darija: "/ عام" } },
  { key: "whatsapp.template.default", category: "whatsapp", description: "Default WhatsApp order template", variables: ["restaurantName", "items", "total", "customerName", "tableNumber", "note", "phone"], values: { fr: "Bonjour, je souhaite commander chez {restaurantName}:\n\n{items}\n\nTotal: {total}\nNom: {customerName}\nTable: {tableNumber}\nNote: {note}", en: "Hello, I would like to order from {restaurantName}:\n\n{items}\n\nTotal: {total}\nName: {customerName}\nTable: {tableNumber}\nNote: {note}", ar: "مرحباً، أرغب في الطلب من {restaurantName}:\n\n{items}\n\nالإجمالي: {total}\nالاسم: {customerName}\nالطاولة: {tableNumber}\nملاحظة: {note}", darija: "سلام، بغيت ندير هاد الطلب من عند {restaurantName}:\n\n{items}\n\nالمجموع: {total}\nالاسم: {customerName}\nالطابلة: {tableNumber}\nملاحظة: {note}" } },

  // General
  { key: "general.yourRestaurant", category: "general", description: "Fallback restaurant name", values: { fr: "votre restaurant", en: "your restaurant", ar: "مطعمك", darija: "المطعم ديالك" } },
  { key: "general.tableWithNumber", category: "general", description: "Table label with number", variables: ["number"], values: { fr: "Table {number}", en: "Table {number}", ar: "طاولة {number}", darija: "طابلة {number}" } },
  { key: "general.customer", category: "general", description: "Generic customer label", values: { fr: "Client", en: "Customer", ar: "عميل", darija: "زبون" } },
  { key: "general.all", category: "general", description: "All filter", values: { fr: "Tous", en: "All", ar: "الكل", darija: "الكل" } },
  { key: "general.loading", category: "general", description: "Loading label", values: { fr: "Chargement...", en: "Loading...", ar: "جاري التحميل...", darija: "كيتشارجا..." } },
  { key: "general.or", category: "general", description: "Or divider", values: { fr: "ou", en: "or", ar: "أو", darija: "ولا" } },
  { key: "general.close", category: "general", description: "Close button", values: { fr: "Fermer", en: "Close", ar: "إغلاق", darija: "سد" } },
  { key: "general.retry", category: "general", description: "Retry action", values: { fr: "Réessayer", en: "Try again", ar: "إعادة المحاولة", darija: "عاود جرّب" } },
  { key: "general.copied", category: "general", description: "Copied state", values: { fr: "Copié", en: "Copied", ar: "تم النسخ", darija: "تنسخ" } },
  { key: "general.saving", category: "general", description: "Saving in progress", values: { fr: "Enregistrement...", en: "Saving...", ar: "جاري الحفظ...", darija: "كيتحفظ..." } },

  // Buttons extras
  { key: "buttons.refresh", category: "buttons", description: "Refresh", values: { fr: "Actualiser", en: "Refresh", ar: "تحديث", darija: "جدّد" } },
  { key: "buttons.exportCsv", category: "buttons", description: "Export CSV", values: { fr: "Exporter CSV", en: "Export CSV", ar: "تصدير CSV", darija: "صدّر CSV" } },
  { key: "buttons.details", category: "buttons", description: "Details", values: { fr: "Détails", en: "Details", ar: "التفاصيل", darija: "التفاصيل" } },
  { key: "buttons.open", category: "buttons", description: "Open", values: { fr: "Ouvrir", en: "Open", ar: "فتح", darija: "حل" } },
  { key: "buttons.openMenu", category: "buttons", description: "Open menu link", values: { fr: "Ouvrir le menu", en: "Open menu", ar: "فتح القائمة", darija: "حل المنيو" } },
  { key: "buttons.openWhatsapp", category: "buttons", description: "Open WhatsApp", values: { fr: "Ouvrir WhatsApp", en: "Open WhatsApp", ar: "فتح واتساب", darija: "حل واتساب" } },
  { key: "buttons.backToMenu", category: "buttons", description: "Back to menu", values: { fr: "Retour au menu", en: "Back to menu", ar: "العودة إلى القائمة", darija: "رجوع للمنيو" } },
  { key: "buttons.add", category: "buttons", description: "Add", values: { fr: "Ajouter", en: "Add", ar: "إضافة", darija: "زيد" } },
  { key: "buttons.sendLink", category: "buttons", description: "Send reset link", values: { fr: "Envoyer le lien", en: "Send link", ar: "إرسال الرابط", darija: "صيفط الرابط" } },
  { key: "buttons.changePassword", category: "buttons", description: "Change password", values: { fr: "Changer le mot de passe", en: "Change password", ar: "تغيير كلمة المرور", darija: "بدّل كلمة السر" } },
  { key: "buttons.resetPassword", category: "buttons", description: "Reset password", values: { fr: "Réinitialiser mon mot de passe", en: "Reset my password", ar: "إعادة تعيين كلمة المرور", darija: "بدّل كلمة السر ديالي" } },
  { key: "buttons.disconnectOthers", category: "buttons", description: "Disconnect other sessions", values: { fr: "Déconnecter les autres", en: "Sign out others", ar: "قطع الجلسات الأخرى", darija: "خرّج الجلسات الأخرى" } },
  { key: "buttons.signOut", category: "buttons", description: "Sign out", values: { fr: "Se déconnecter", en: "Sign out", ar: "تسجيل الخروج", darija: "خرج" } },

  // Dashboard extras
  { key: "dashboard.stats.periodLabel", category: "dashboard", description: "Stats period suffix", values: { fr: "sur la période", en: "in period", ar: "خلال الفترة", darija: "فهاد الفترة" } },
  { key: "dashboard.topProducts.ordersCount", category: "dashboard", description: "Product order count", variables: ["count"], values: { fr: "{count} commandes", en: "{count} orders", ar: "{count} طلبات", darija: "{count} طلبات" } },
  { key: "dashboard.topProducts.viewsCount", category: "dashboard", description: "Product view count", variables: ["count"], values: { fr: "{count} vues", en: "{count} views", ar: "{count} مشاهدات", darija: "{count} مشاهدات" } },
  { key: "dashboard.recentOrders.viewAll", category: "dashboard", description: "View all orders link", values: { fr: "Voir toutes les commandes", en: "View all orders", ar: "عرض كل الطلبات", darija: "شوف جميع الطلبات" } },
  { key: "dashboard.loading", category: "dashboard", description: "Dashboard loading", values: { fr: "Chargement de votre dashboard...", en: "Loading your dashboard...", ar: "جاري تحميل لوحة التحكم...", darija: "كيتشارجا لوحة التحكم ديالك..." } },
  { key: "dashboard.whatsappContact", category: "dashboard", description: "WhatsApp contact aria", variables: ["orderNumber"], values: { fr: "Contacter le client de la commande {orderNumber} sur WhatsApp", en: "Contact order {orderNumber} customer on WhatsApp", ar: "تواصل مع عميل الطلب {orderNumber} عبر واتساب", darija: "تواصل مع الزبون ديال الطلب {orderNumber} فواتساب" } },

  // Orders extras
  { key: "orders.description", category: "orders", description: "Orders page subtitle", values: { fr: "Suivez les commandes reçues depuis votre menu digital.", en: "Track orders received from your digital menu.", ar: "تابع الطلبات الواردة من قائمتك الرقمية.", darija: "تابع الطلبات لي كيجيو من المنيو الرقمي ديالك." } },
  { key: "orders.tabs.all", category: "orders", description: "All orders tab", values: { fr: "Toutes", en: "All", ar: "الكل", darija: "الكل" } },
  { key: "orders.tabs.new", category: "orders", description: "New orders tab", values: { fr: "Nouvelles", en: "New", ar: "جديدة", darija: "جداد" } },
  { key: "orders.tabs.preparing", category: "orders", description: "Preparing tab", values: { fr: "En préparation", en: "Preparing", ar: "قيد التحضير", darija: "كيتحضّر" } },
  { key: "orders.tabs.completed", category: "orders", description: "Completed tab", values: { fr: "Terminées", en: "Completed", ar: "مكتملة", darija: "تسالو" } },
  { key: "orders.tabs.cancelled", category: "orders", description: "Cancelled tab", values: { fr: "Annulées", en: "Cancelled", ar: "ملغاة", darija: "تلغاو" } },
  { key: "orders.column.order", category: "orders", description: "Order column", values: { fr: "Commande", en: "Order", ar: "الطلب", darija: "الطلب" } },
  { key: "orders.column.items", category: "orders", description: "Items column", values: { fr: "Articles", en: "Items", ar: "العناصر", darija: "المكونات" } },
  { key: "orders.column.time", category: "orders", description: "Time column", values: { fr: "Heure", en: "Time", ar: "الوقت", darija: "الوقت" } },
  { key: "orders.column.actions", category: "orders", description: "Actions column", values: { fr: "Actions", en: "Actions", ar: "الإجراءات", darija: "الإجراءات" } },
  { key: "orders.actions.markPreparing", category: "orders", description: "Mark preparing", values: { fr: "Marquer en préparation", en: "Mark preparing", ar: "وضع قيد التحضير", darija: "علّم كيتحضّر" } },
  { key: "orders.actions.markReady", category: "orders", description: "Mark ready", values: { fr: "Marquer prête", en: "Mark ready", ar: "وضع جاهزة", darija: "علّم واجدة" } },
  { key: "orders.actions.markCompleted", category: "orders", description: "Mark completed", values: { fr: "Marquer terminée", en: "Mark completed", ar: "وضع مكتملة", darija: "علّم تسالات" } },
  { key: "orders.actions.reopen", category: "orders", description: "Reopen order", values: { fr: "Rouvrir la commande", en: "Reopen order", ar: "إعادة فتح الطلب", darija: "رجّع الطلب" } },
  { key: "orders.actions.cancel", category: "orders", description: "Cancel order action", values: { fr: "Annuler", en: "Cancel", ar: "إلغاء", darija: "إلغاء" } },
  { key: "orders.contactWhatsapp", category: "orders", description: "Contact on WhatsApp", values: { fr: "Contacter sur WhatsApp", en: "Contact on WhatsApp", ar: "التواصل عبر واتساب", darija: "تواصل فواتساب" } },
  { key: "orders.modalTitle", category: "orders", description: "Order modal title", variables: ["number"], values: { fr: "Commande #{number}", en: "Order #{number}", ar: "طلب #{number}", darija: "طلب #{number}" } },
  { key: "orders.subtotal", category: "orders", description: "Subtotal", values: { fr: "Sous-total", en: "Subtotal", ar: "المجموع الفرعي", darija: "المجموع الجزئي" } },
  { key: "orders.note", category: "orders", description: "Note label", values: { fr: "Note", en: "Note", ar: "ملاحظة", darija: "ملاحظة" } },
  { key: "orders.phone", category: "orders", description: "Phone label", values: { fr: "Téléphone", en: "Phone", ar: "الهاتف", darija: "التليفون" } },
  { key: "orders.availableStatuses", category: "orders", description: "Available statuses hint", values: { fr: "Statuts disponibles", en: "Available statuses", ar: "الحالات المتاحة", darija: "الحالات المتاحة" } },
  { key: "orders.loadFailed", category: "orders", description: "Load orders failed", values: { fr: "Impossible de charger les commandes.", en: "Could not load orders.", ar: "تعذر تحميل الطلبات.", darija: "ما قدرناش نchargiw الطلبات." } },
  { key: "orders.updateFailed", category: "orders", description: "Update order failed", values: { fr: "Mise à jour impossible.", en: "Could not update.", ar: "تعذر التحديث.", darija: "ما قدرناش نحدّثو." } },
  { key: "orders.statusUpdated", category: "orders", description: "Status updated toast", variables: ["status"], values: { fr: "Commande {status}", en: "Order {status}", ar: "طلب {status}", darija: "الطلب {status}" } },
  { key: "orders.empty.altDescription", category: "orders", description: "Empty orders alt help", values: { fr: "Dès qu'un client commande depuis votre menu, la commande apparaît ici.", en: "When a customer orders from your menu, it appears here.", ar: "عندما يطلب عميل من قائمتك، يظهر الطلب هنا.", darija: "منين الزبون يدير طلب من المنيو، غادي يبان هنا." } },

  // Customers extras
  { key: "customers.description", category: "customers", description: "Customers page subtitle empty", values: { fr: "Vos clients apparaissent dès la première commande.", en: "Customers appear after their first order.", ar: "يظهر العملاء بعد أول طلب.", darija: "الزبناء كيبانوا من بعد أول طلب." } },
  { key: "customers.summary", category: "customers", description: "Customers summary", variables: ["count", "revenue"], values: { fr: "{count} clients · {revenue} de chiffre d'affaires", en: "{count} customers · {revenue} revenue", ar: "{count} عملاء · {revenue} إيرادات", darija: "{count} زبناء · {revenue} مدخول" } },
  { key: "customers.searchPlaceholder", category: "customers", description: "Search customers", values: { fr: "Rechercher un client...", en: "Search a customer...", ar: "ابحث عن عميل...", darija: "قلّب على زبون..." } },
  { key: "customers.notFound.title", category: "customers", description: "No search results", values: { fr: "Aucun client trouvé", en: "No customers found", ar: "لم يُعثر على عملاء", darija: "ما لقيناش زبون" } },
  { key: "customers.notFound.description", category: "customers", description: "No search results help", values: { fr: "Essayez un autre nom ou numéro de téléphone.", en: "Try another name or phone number.", ar: "جرّب اسماً أو رقماً آخر.", darija: "جرّب سمية أخرى ولا رقم تليفون." } },
  { key: "customers.empty.altDescription", category: "customers", description: "Empty customers alt", values: { fr: "Chaque commande passée depuis votre menu crée automatiquement une fiche client.", en: "Each order from your menu automatically creates a customer record.", ar: "كل طلب من قائمتك ينشئ سجل عميل تلقائياً.", darija: "كل طلب من المنيو كيصاوب بطاقة زبون أوتوماتيكياً." } },
  { key: "customers.column.customer", category: "customers", description: "Customer column", values: { fr: "Client", en: "Customer", ar: "العميل", darija: "الزبون" } },
  { key: "customers.column.actions", category: "customers", description: "Actions column", values: { fr: "Actions", en: "Actions", ar: "الإجراءات", darija: "الإجراءات" } },
  { key: "customers.noPhone", category: "customers", description: "No phone fallback", values: { fr: "sans téléphone", en: "no phone", ar: "بدون هاتف", darija: "بلا تليفون" } },
  { key: "customers.ordersCount", category: "customers", description: "Orders count label", variables: ["count"], values: { fr: "{count} commandes", en: "{count} orders", ar: "{count} طلبات", darija: "{count} طلبات" } },
  { key: "customers.favoriteProducts", category: "customers", description: "Favorite products", values: { fr: "Produits favoris", en: "Favorite products", ar: "المنتجات المفضلة", darija: "المنتوجات المفضّلين" } },
  { key: "customers.since", category: "customers", description: "Customer since", values: { fr: "Client depuis", en: "Customer since", ar: "عميل منذ", darija: "زبون من" } },
  { key: "customers.notFoundError", category: "customers", description: "Customer not found", values: { fr: "Client introuvable.", en: "Customer not found.", ar: "العميل غير موجود.", darija: "الزبون ما كاينش." } },

  // Menu extras
  { key: "menu.manageTitle", category: "menu", description: "Menu management title", values: { fr: "Gestion du Menu", en: "Menu management", ar: "إدارة القائمة", darija: "تدبير المنيو" } },
  { key: "menu.manageDescription", category: "menu", description: "Menu management subtitle", values: { fr: "Organisez vos catégories et vos produits, puis publiez votre menu.", en: "Organize categories and products, then publish your menu.", ar: "نظّم الفئات والمنتجات ثم انشر قائمتك.", darija: "رتّب الفئات و المنتوجات من بعد نشر المنيو." } },
  { key: "menu.productsCount", category: "menu", description: "Products count in category", variables: ["count"], values: { fr: "{count} produits", en: "{count} products", ar: "{count} منتجات", darija: "{count} منتوجات" } },
  { key: "menu.hidden", category: "menu", description: "Hidden category suffix", values: { fr: "masquée", en: "hidden", ar: "مخفية", darija: "مخبّية" } },
  { key: "menu.noDescription", category: "menu", description: "No product description", values: { fr: "Sans description", en: "No description", ar: "بدون وصف", darija: "بلا وصف" } },
  { key: "menu.empty.categoryDescription", category: "menu", description: "Empty category help", values: { fr: "Ajoutez votre première catégorie pour commencer à construire votre menu digital.", en: "Add your first category to start building your digital menu.", ar: "أضف فئتك الأولى لبدء بناء قائمتك الرقمية.", darija: "زيد أول فئة باش تبدا تبني المنيو الرقمي." } },
  { key: "menu.empty.productsWithCategories", category: "menu", description: "Empty products with categories", values: { fr: "Ajoutez les plats de votre carte pour les afficher sur votre menu public.", en: "Add dishes from your menu to show them on your public menu.", ar: "أضف أطباقك لعرضها في قائمتك العامة.", darija: "زيد الأطباق ديالك باش يبانوا فالمنيو العام." } },
  { key: "menu.empty.productsNoCategories", category: "menu", description: "Empty products no categories", values: { fr: "Créez d'abord une catégorie, puis ajoutez vos produits.", en: "Create a category first, then add your products.", ar: "أنشئ فئة أولاً ثم أضف منتجاتك.", darija: "صاوب فئة أولاً من بعد زيد المنتوجات." } },
  { key: "menu.flags.popular", category: "menu", description: "Popular flag", values: { fr: "Populaire", en: "Popular", ar: "شائع", darija: "مشهور" } },
  { key: "menu.flags.featured", category: "menu", description: "Featured flag", values: { fr: "À la une", en: "Featured", ar: "مميز", darija: "فالواجهة" } },
  { key: "menu.flags.vegetarian", category: "menu", description: "Vegetarian flag", values: { fr: "Végétarien", en: "Vegetarian", ar: "نباتي", darija: "نباتي" } },
  { key: "menu.flags.spicy", category: "menu", description: "Spicy flag", values: { fr: "Épicé", en: "Spicy", ar: "حار", darija: "حار" } },
  { key: "menu.flags.new", category: "menu", description: "New flag", values: { fr: "Nouveau", en: "New", ar: "جديد", darija: "جداد" } },
  { key: "menu.flags.vegShort", category: "menu", description: "Vegetarian short tag", values: { fr: "Végé", en: "Veg", ar: "نباتي", darija: "نباتي" } },

  // Analytics extras
  { key: "analytics.tabs.overview", category: "analytics", description: "Overview tab", values: { fr: "Vue d'ensemble", en: "Overview", ar: "نظرة عامة", darija: "نظرة عامة" } },
  { key: "analytics.tabs.scans", category: "analytics", description: "Scans tab", values: { fr: "Scans", en: "Scans", ar: "المسحات", darija: "المسحات" } },
  { key: "analytics.tabs.orders", category: "analytics", description: "Orders tab", values: { fr: "Commandes", en: "Orders", ar: "الطلبات", darija: "الطلبات" } },
  { key: "analytics.tabs.products", category: "analytics", description: "Products tab", values: { fr: "Produits", en: "Products", ar: "المنتجات", darija: "المنتوجات" } },
  { key: "analytics.tabs.customers", category: "analytics", description: "Customers tab", values: { fr: "Clients", en: "Customers", ar: "العملاء", darija: "الزبناء" } },
  { key: "analytics.totalScans", category: "analytics", description: "Total scans metric", values: { fr: "Total Scans", en: "Total scans", ar: "إجمالي المسحات", darija: "مجموع المسحات" } },
  { key: "analytics.menuViews", category: "analytics", description: "Menu views metric", values: { fr: "Vues du Menu", en: "Menu views", ar: "مشاهدات القائمة", darija: "مشاهدات المنيو" } },
  { key: "analytics.uniqueVisitors", category: "analytics", description: "Unique visitors", values: { fr: "Visiteurs uniques", en: "Unique visitors", ar: "زوار فريدون", darija: "زوار مميزين" } },
  { key: "analytics.averageOrder", category: "analytics", description: "Average order value", values: { fr: "Panier moyen", en: "Average order", ar: "متوسط الطلب", darija: "متوسط الطلب" } },
  { key: "analytics.registeredCustomers", category: "analytics", description: "Registered customers", values: { fr: "Clients enregistrés", en: "Registered customers", ar: "عملاء مسجلون", darija: "زبناء مسجّلين" } },
  { key: "analytics.scansOverview", category: "analytics", description: "Scans overview section", values: { fr: "Aperçu des Scans", en: "Scans overview", ar: "نظرة على المسحات", darija: "نظرة على المسحات" } },
  { key: "analytics.ordersPerDay", category: "analytics", description: "Orders per day", values: { fr: "Commandes par jour", en: "Orders per day", ar: "الطلبات يومياً", darija: "الطلبات فكل نهار" } },
  { key: "analytics.scansDescription", category: "analytics", description: "Scans tab description", values: { fr: "Scans de QR code et ouvertures de votre menu sur la période.", en: "QR scans and menu opens over the period.", ar: "مسحات QR وفتح القائمة خلال الفترة.", darija: "مسحات QR و فتح المنيو فهاد الفترة." } },
  { key: "analytics.popularProductsDescription", category: "analytics", description: "Popular products description", values: { fr: "Classement par nombre de vues sur votre menu.", en: "Ranked by views on your menu.", ar: "مرتبة حسب المشاهدات.", darija: "مرتّبين حسب المشاهدات فالمنيو." } },
  { key: "analytics.newCustomersPerDay", category: "analytics", description: "New customers per day", values: { fr: "Nouveaux clients par jour", en: "New customers per day", ar: "عملاء جدد يومياً", darija: "زبناء جداد فكل نهار" } },
  { key: "analytics.viewsCount", category: "analytics", description: "Views count suffix", variables: ["count"], values: { fr: "{count} vues", en: "{count} views", ar: "{count} مشاهدات", darija: "{count} مشاهدات" } },
  { key: "analytics.noData.title", category: "analytics", description: "No analytics data", values: { fr: "Pas encore de données", en: "No data yet", ar: "لا توجد بيانات بعد", darija: "مازال ما كايناش معطيات" } },
  { key: "analytics.noData.description", category: "analytics", description: "No analytics data help", values: { fr: "Les statistiques apparaissent dès que vos clients consultent votre menu.", en: "Stats appear once customers view your menu.", ar: "تظهر الإحصائيات عندما يطلع العملاء على قائمتك.", darija: "الإحصائيات كيبانوا منين الزبناء يشوفو المنيو." } },
  { key: "analytics.loadFailed", category: "analytics", description: "Analytics load failed", values: { fr: "Impossible de charger les statistiques.", en: "Could not load analytics.", ar: "تعذر تحميل التحليلات.", darija: "ما قدرناش نchargiw الإحصائيات." } },
  { key: "analytics.changePoints", category: "analytics", description: "Change points suffix", values: { fr: " pts", en: " pts", ar: " نقطة", darija: " نقطة" } },

  // QR extras
  { key: "qr.subtitle", category: "qr", description: "QR page subtitle full", values: { fr: "Générez et téléchargez votre QR code pour le partager en salle.", en: "Generate and download your QR code to share in your venue.", ar: "أنشئ وحمّل رمز QR لمشاركته في مكانك.", darija: "ولّد و حمّل QR code باش تشاركو فالمطعم." } },
  { key: "qr.subtitleShort", category: "qr", description: "QR page subtitle short", values: { fr: "Générez et téléchargez votre QR code.", en: "Generate and download your QR code.", ar: "أنشئ وحمّل رمز QR.", darija: "ولّد و حمّل QR code." } },
  { key: "qr.loading", category: "qr", description: "QR loading", values: { fr: "Génération de votre QR code...", en: "Generating your QR code...", ar: "جاري إنشاء رمز QR...", darija: "كيتولّد QR code ديالك..." } },
  { key: "qr.empty.title", category: "qr", description: "QR empty title", values: { fr: "Votre QR code apparaîtra ici dès que votre menu sera prêt.", en: "Your QR code will appear here once your menu is ready.", ar: "سيظهر رمز QR هنا عندما تكون قائمتك جاهزة.", darija: "QR code غادي يban هنا منين المنيو يكون واجد." } },
  { key: "qr.scanPreview", category: "qr", description: "Scan preview hint", values: { fr: "Scannez ce QR code pour voir votre menu", en: "Scan this QR code to view your menu", ar: "امسح رمز QR لعرض قائمتك", darija: "سكان هاد QR code باش تشوف المنيو" } },
  { key: "qr.altText", category: "qr", description: "QR image alt", variables: ["restaurantName"], values: { fr: "QR code du menu de {restaurantName}", en: "Menu QR code for {restaurantName}", ar: "رمز QR لقائمة {restaurantName}", darija: "QR code ديال منيو {restaurantName}" } },
  { key: "qr.customization.title", category: "qr", description: "Customization section", values: { fr: "Personnalisation", en: "Customization", ar: "التخصيص", darija: "التخصيص" } },
  { key: "qr.customization.description", category: "qr", description: "Customization help", values: { fr: "La correction d'erreur élevée garde le code lisible même avec un logo au centre.", en: "High error correction keeps the code readable even with a centered logo.", ar: "تصحيح الأخطاء العالي يحافظ على وضوح الرمز حتى مع شعار في الوسط.", darija: "تصحيح الأخطاء العالي كيخلي الكود مقروء حتى مع لوغو فالوسط." } },
  { key: "qr.colorLabel", category: "qr", description: "QR color label", values: { fr: "Couleur du code", en: "Code color", ar: "لون الرمز", darija: "لون الكود" } },
  { key: "qr.sizeLabel", category: "qr", description: "QR size label", values: { fr: "Taille", en: "Size", ar: "الحجم", darija: "الحجم" } },
  { key: "qr.marginLabel", category: "qr", description: "QR margin label", values: { fr: "Marge", en: "Margin", ar: "الهامش", darija: "الهامش" } },
  { key: "qr.logoCenter", category: "qr", description: "Logo center switch", values: { fr: "Logo au centre", en: "Center logo", ar: "شعار في الوسط", darija: "لوغو فالوسط" } },
  { key: "qr.logoCenterDescription", category: "qr", description: "Logo center help", values: { fr: "Intègre la marque MenuFlow dans les fichiers PNG et SVG.", en: "Embeds the MenuFlow brand in PNG and SVG files.", ar: "يدمج علامة MenuFlow في ملفات PNG و SVG.", darija: "كيدمج العلامة MenuFlow فملفات PNG و SVG." } },
  { key: "qr.printCard.title", category: "qr", description: "Print card section", values: { fr: "Carte à imprimer", en: "Print card", ar: "بطاقة للطباعة", darija: "بطاقة للطبع" } },
  { key: "qr.printCard.description", category: "qr", description: "Print card help", values: { fr: "Aperçu du chevalet à poser sur les tables.", en: "Preview of the table tent to place on tables.", ar: "معاينة اللوحة الموضوعة على الطاولات.", darija: "معاينة البطاقة لي كتحط فالطاولات." } },
  { key: "qr.printCard.scanHint", category: "qr", description: "Print card scan hint", values: { fr: "Scannez pour voir notre menu", en: "Scan to view our menu", ar: "امسح لعرض قائمتنا", darija: "سكان باش تشوف المنيو ديالنا" } },
  { key: "qr.generateFailed", category: "qr", description: "QR generate failed", values: { fr: "Impossible de générer le QR code.", en: "Could not generate QR code.", ar: "تعذر إنشاء رمز QR.", darija: "ما قدرناش نولّدو QR code." } },
  { key: "qr.saveFailed", category: "qr", description: "QR save failed", values: { fr: "Personnalisation non enregistrée.", en: "Customization not saved.", ar: "لم يُحفظ التخصيص.", darija: "ما تحفظش التخصيص." } },
  { key: "qr.copyFailed", category: "qr", description: "Copy link failed", values: { fr: "Copie impossible. Copiez le lien manuellement.", en: "Copy failed. Copy the link manually.", ar: "فشل النسخ. انسخ الرابط يدوياً.", darija: "ما قدرناش ننسخو. نسخ الرابط بيدك." } },
  { key: "qr.downloadSvgSuccess", category: "qr", description: "SVG download success", values: { fr: "QR code SVG téléchargé", en: "QR code SVG downloaded", ar: "تم تحميل رمز QR بصيغة SVG", darija: "QR code SVG تحمّل" } },

  // Subscription extras
  { key: "subscription.noRenewal", category: "subscription", description: "No renewal date", values: { fr: "Sans date de renouvellement", en: "No renewal date", ar: "بدون تاريخ تجديد", darija: "بلا تاريخ تجديد" } },
  { key: "subscription.usageLabel", category: "subscription", description: "Plan usage label", values: { fr: "Utilisation du plan", en: "Plan usage", ar: "استخدام الخطة", darija: "استعمال الخطة" } },
  { key: "subscription.productsLabel", category: "subscription", description: "Products label", values: { fr: "Produits", en: "Products", ar: "المنتجات", darija: "المنتوجات" } },
  { key: "subscription.unlimited", category: "subscription", description: "Unlimited products", values: { fr: "illimités", en: "unlimited", ar: "غير محدود", darija: "بلا حدود" } },
  { key: "subscription.usageProductsLabel", category: "subscription", description: "Product usage progress", values: { fr: "Utilisation des produits", en: "Product usage", ar: "استخدام المنتجات", darija: "استعمال المنتوجات" } },
  { key: "subscription.usagePercent", category: "subscription", description: "Usage percent message", variables: ["percent"], values: { fr: "Vous avez utilisé {percent}% de votre plan.", en: "You have used {percent}% of your plan.", ar: "استخدمت {percent}% من خطتك.", darija: "استعملتي {percent}% من الخطة ديالك." } },
  { key: "subscription.noProductLimit", category: "subscription", description: "No product limit", values: { fr: "Aucune limite de produits sur ce plan.", en: "No product limit on this plan.", ar: "لا حد للمنتجات في هذه الخطة.", darija: "ما كاينش حد للمنتوجات فهاد الخطة." } },
  { key: "subscription.confirmed.title", category: "subscription", description: "Checkout success title", values: { fr: "Abonnement confirmé", en: "Subscription confirmed", ar: "تم تأكيد الاشتراك", darija: "الاشتراك تأكّد" } },
  { key: "subscription.confirmed.description", category: "subscription", description: "Checkout success body", values: { fr: "Votre plan MenuFlow est maintenant actif.", en: "Your MenuFlow plan is now active.", ar: "خطتك MenuFlow نشطة الآن.", darija: "الخطة ديال MenuFlow مفعّلة دابا." } },
  { key: "subscription.status.active", category: "subscription", description: "Active status", values: { fr: "Actif", en: "Active", ar: "نشط", darija: "مفعّل" } },
  { key: "subscription.status.trialing", category: "subscription", description: "Trialing status", values: { fr: "Période d'essai", en: "Trial period", ar: "فترة تجريبية", darija: "فترة تجريبية" } },
  { key: "subscription.status.pastDue", category: "subscription", description: "Past due status", values: { fr: "Paiement en retard", en: "Payment overdue", ar: "الدفع متأخر", darija: "الدفع متأخر" } },
  { key: "subscription.status.cancelled", category: "subscription", description: "Cancelled status", values: { fr: "Annulé", en: "Cancelled", ar: "ملغى", darija: "ملغي" } },
  { key: "subscription.paymentConfirmed", category: "subscription", description: "Payment confirmed toast", values: { fr: "Paiement confirmé. Votre plan est actif.", en: "Payment confirmed. Your plan is active.", ar: "تم تأكيد الدفع. خطتك نشطة.", darija: "الدفع تأكّد. الخطة ديالك مفعّلة." } },
  { key: "subscription.paymentCancelled", category: "subscription", description: "Payment cancelled toast", values: { fr: "Paiement annulé.", en: "Payment cancelled.", ar: "تم إلغاء الدفع.", darija: "الدفع تلغى." } },
  { key: "subscription.planUpdated", category: "subscription", description: "Plan updated toast", values: { fr: "Plan mis à jour", en: "Plan updated", ar: "تم تحديث الخطة", darija: "الخطة تحدّات" } },
  { key: "subscription.changeFailed", category: "subscription", description: "Plan change failed", values: { fr: "Changement de plan impossible.", en: "Could not change plan.", ar: "تعذر تغيير الخطة.", darija: "ما قدرناش نبدّلو الخطة." } },
  { key: "subscription.downgradeTo", category: "subscription", description: "Downgrade CTA", variables: ["plan"], values: { fr: "Revenir au {plan}", en: "Switch to {plan}", ar: "العودة إلى {plan}", darija: "رجّع لـ {plan}" } },
  { key: "subscription.stripeConfigured", category: "subscription", description: "Stripe configured note", values: { fr: "Les paiements sont traités par Stripe Checkout selon la configuration catalogue.", en: "Payments are processed by Stripe Checkout per catalog configuration.", ar: "تُعالج المدفوعات عبر Stripe Checkout حسب إعدادات الكatalog.", darija: "المدفوعات كتدار عبر Stripe Checkout حسب الإعدادات." } },
  { key: "subscription.stripeTestMode", category: "subscription", description: "Stripe test mode note", values: { fr: "Mode test : STRIPE_SECRET_KEY n'est pas configuré, les changements de plan sont appliqués sans paiement.", en: "Test mode: STRIPE_SECRET_KEY is not set; plan changes apply without payment.", ar: "وضع الاختبار: STRIPE_SECRET_KEY غير مُعدّ؛ تُطبّق تغييرات الخطة بدون دفع.", darija: "وضع الاختبار: STRIPE_SECRET_KEY ما مconfiguréش؛ تغييرات الخطة كتطبّق بلا دفع." } },

  // Settings extras
  { key: "settings.description", category: "settings", description: "Settings subtitle", values: { fr: "Gérez votre compte, votre menu et votre sécurité.", en: "Manage your account, menu, and security.", ar: "أدِر حسابك وقائمتك وأمانك.", darija: "سيّر الحساب و المنيو و الأمان ديالك." } },
  { key: "settings.tabs.account", category: "settings", description: "Account tab", values: { fr: "Compte", en: "Account", ar: "الحساب", darija: "الحساب" } },
  { key: "settings.tabs.menu", category: "settings", description: "Menu tab", values: { fr: "Menu", en: "Menu", ar: "القائمة", darija: "المنيو" } },
  { key: "settings.tabs.notifications", category: "settings", description: "Notifications tab", values: { fr: "Notifications", en: "Notifications", ar: "الإشعارات", darija: "الإشعارات" } },
  { key: "settings.tabs.security", category: "settings", description: "Security tab", values: { fr: "Sécurité", en: "Security", ar: "الأمان", darija: "الأمان" } },
  { key: "settings.account.title", category: "settings", description: "Account section", values: { fr: "Compte", en: "Account", ar: "الحساب", darija: "الحساب" } },
  { key: "settings.account.description", category: "settings", description: "Account section help", values: { fr: "Informations de connexion du propriétaire.", en: "Owner sign-in details.", ar: "معلومات تسجيل دخول المالك.", darija: "معلومات الدخول ديال المالك." } },
  { key: "settings.account.fullName", category: "settings", description: "Full name label", values: { fr: "Nom complet", en: "Full name", ar: "الاسم الكامل", darija: "السمية الكاملة" } },
  { key: "settings.restaurant.title", category: "settings", description: "Restaurant section", values: { fr: "Restaurant", en: "Restaurant", ar: "المطعم", darija: "المطعم" } },
  { key: "settings.restaurant.description", category: "settings", description: "Restaurant section help", values: { fr: "Nom, coordonnées, identité visuelle et horaires.", en: "Name, contact, branding, and hours.", ar: "الاسم والتواصل والهوية وساعات العمل.", darija: "الاسم و التواصل و الهوية و ساعات الخدمة." } },
  { key: "settings.restaurant.hint", category: "settings", description: "Restaurant edit hint", values: { fr: "Les informations de votre établissement se modifient depuis la page Restaurant.", en: "Edit venue details from the Restaurant page.", ar: "عدّل معلومات المطعم من صفحة المطعم.", darija: "بدّل معلومات المطعم من صفحة Restaurant." } },
  { key: "settings.appearance.title", category: "settings", description: "Dashboard appearance", values: { fr: "Apparence du tableau de bord", en: "Dashboard appearance", ar: "مظهر لوحة التحكم", darija: "مظهر لوحة التحكم" } },
  { key: "settings.appearance.description", category: "settings", description: "Dashboard appearance help", values: { fr: "Ce réglage ne concerne que votre interface.", en: "This setting applies to your dashboard only.", ar: "هذا الإعداد يخص لوحة التحكم فقط.", darija: "هاد الإعداد غير للوحة التحكم ديالك." } },
  { key: "settings.theme.light", category: "settings", description: "Light theme", values: { fr: "Clair", en: "Light", ar: "فاتح", darija: "فاتح" } },
  { key: "settings.theme.dark", category: "settings", description: "Dark theme", values: { fr: "Sombre", en: "Dark", ar: "داكن", darija: "غامق" } },
  { key: "settings.theme.system", category: "settings", description: "System theme", values: { fr: "Système", en: "System", ar: "النظام", darija: "النظام" } },
  { key: "settings.menu.description", category: "settings", description: "Menu settings help", values: { fr: "Langue, devise et thème du menu public.", en: "Public menu language, currency, and theme.", ar: "لغة وعملة وسمة القائمة العامة.", darija: "اللغة و العملة و الثيم ديال المنيو العام." } },
  { key: "settings.menu.themeLabel", category: "settings", description: "Menu theme label", values: { fr: "Thème du menu", en: "Menu theme", ar: "سمة القائمة", darija: "ثيم المنيو" } },
  { key: "settings.currency.label", category: "settings", description: "Currency label", values: { fr: "Devise", en: "Currency", ar: "العملة", darija: "العملة" } },
  { key: "settings.notifications.description", category: "settings", description: "Notifications help", values: { fr: "Choisissez les alertes que vous souhaitez recevoir.", en: "Choose which alerts you want to receive.", ar: "اختر التنبيهات التي تريد استلامها.", darija: "اختار التنبيهات لي بغيتي توصلك." } },
  { key: "settings.notifications.newOrders", category: "settings", description: "New orders alert", values: { fr: "Nouvelles commandes", en: "New orders", ar: "طلبات جديدة", darija: "طلبات جداد" } },
  { key: "settings.notifications.newOrdersDescription", category: "settings", description: "New orders alert help", values: { fr: "Recevoir une alerte à chaque commande reçue.", en: "Get an alert for each new order.", ar: "تلقّ تنبيهاً عند كل طلب جديد.", darija: "توصلك تنبيه فكل طلب جديد." } },
  { key: "settings.notifications.dailySummary", category: "settings", description: "Daily summary", values: { fr: "Résumé quotidien", en: "Daily summary", ar: "ملخص يومي", darija: "ملخص يومي" } },
  { key: "settings.notifications.dailySummaryDescription", category: "settings", description: "Daily summary help", values: { fr: "Un récapitulatif des scans et commandes chaque soir.", en: "A recap of scans and orders each evening.", ar: "ملخص للمسحات والطلبات كل مساء.", darija: "ملخص ديال المسحات و الطلبات كل ليلة." } },
  { key: "settings.notifications.productAlerts", category: "settings", description: "Product alerts", values: { fr: "Alertes produits", en: "Product alerts", ar: "تنبيهات المنتجات", darija: "تنبيهات المنتوجات" } },
  { key: "settings.notifications.productAlertsDescription", category: "settings", description: "Product alerts help", values: { fr: "Être averti quand un produit est marqué indisponible.", en: "Get notified when a product is marked unavailable.", ar: "تلقّ إشعاراً عند تعيين منتج غير متاح.", darija: "تتبلّغ منين منتوج يتعلّم ما متاحش." } },
  { key: "settings.notifications.autoSave", category: "settings", description: "Auto-save note", values: { fr: "Chaque changement est enregistré immédiatement.", en: "Each change is saved immediately.", ar: "يُحفظ كل تغيير فوراً.", darija: "كل تغيير كيتحفظ مباشرة." } },
  { key: "settings.password.title", category: "settings", description: "Password section", values: { fr: "Mot de passe", en: "Password", ar: "كلمة المرور", darija: "كلمة السر" } },
  { key: "settings.password.description", category: "settings", description: "Password section help", values: { fr: "Utilisez au moins 8 caractères.", en: "Use at least 8 characters.", ar: "استخدم 8 أحرف على الأقل.", darija: "استعمل 8 حروف على الأقل." } },
  { key: "settings.password.current", category: "settings", description: "Current password", values: { fr: "Mot de passe actuel", en: "Current password", ar: "كلمة المرور الحالية", darija: "كلمة السر الحالية" } },
  { key: "settings.password.new", category: "settings", description: "New password", values: { fr: "Nouveau mot de passe", en: "New password", ar: "كلمة مرور جديدة", darija: "كلمة سر جديدة" } },
  { key: "settings.password.confirm", category: "settings", description: "Confirm password", values: { fr: "Confirmer", en: "Confirm", ar: "تأكيد", darija: "أكّد" } },
  { key: "settings.sessions.title", category: "settings", description: "Active sessions", values: { fr: "Sessions actives", en: "Active sessions", ar: "الجلسات النشطة", darija: "الجلسات النشطة" } },
  { key: "settings.sessions.description", category: "settings", description: "Sessions help", values: { fr: "Appareils actuellement connectés à votre compte.", en: "Devices currently signed in to your account.", ar: "الأجهزة المتصلة حالياً بحسابك.", darija: "الأجهزة لي داخلين دابا للحساب ديالك." } },
  { key: "settings.sessions.connectedAt", category: "settings", description: "Connected at", variables: ["date"], values: { fr: "Connecté le {date}", en: "Connected on {date}", ar: "متصل في {date}", darija: "دخل نهار {date}" } },
  { key: "settings.sessions.thisDevice", category: "settings", description: "This device badge", values: { fr: "Cet appareil", en: "This device", ar: "هذا الجهاز", darija: "هاد الجهاز" } },
  { key: "settings.sessions.unknownDevice", category: "settings", description: "Unknown device", values: { fr: "Appareil inconnu", en: "Unknown device", ar: "جهاز غير معروف", darija: "جهاز ما معروفش" } },
  { key: "settings.logout.title", category: "settings", description: "Logout section", values: { fr: "Déconnexion", en: "Sign out", ar: "تسجيل الخروج", darija: "الخروج" } },
  { key: "settings.logout.description", category: "settings", description: "Logout help", values: { fr: "Terminer la session sur cet appareil.", en: "End the session on this device.", ar: "إنهاء الجلسة على هذا الجهاز.", darija: "سد الجلسة فهاد الجهاز." } },
  { key: "settings.accountUpdated", category: "settings", description: "Account updated toast", values: { fr: "Compte mis à jour", en: "Account updated", ar: "تم تحديث الحساب", darija: "الحساب تحدّث" } },
  { key: "settings.menuSaved", category: "settings", description: "Menu prefs saved", values: { fr: "Préférences du menu enregistrées", en: "Menu preferences saved", ar: "تم حفظ تفضيلات القائمة", darija: "تفضيلات المنيو تحفّظو" } },
  { key: "settings.passwordUpdated", category: "settings", description: "Password updated toast", values: { fr: "Mot de passe mis à jour", en: "Password updated", ar: "تم تحديث كلمة المرور", darija: "كلمة السر تحدّات" } },
  { key: "settings.preferenceFailed", category: "settings", description: "Preference save failed", values: { fr: "Préférence non enregistrée.", en: "Preference not saved.", ar: "لم تُحفظ التفضيل.", darija: "ما تحفظش التفضيل." } },
  { key: "settings.sessionsRevoked", category: "settings", description: "Sessions revoked", variables: ["count"], values: { fr: "{count} session(s) déconnectée(s)", en: "{count} session(s) signed out", ar: "تم قطع {count} جلسة", darija: "تقطّع {count} جلسة" } },
  { key: "settings.noOtherSessions", category: "settings", description: "No other sessions", values: { fr: "Aucune autre session active", en: "No other active sessions", ar: "لا توجد جلسات أخرى", darija: "ما كايناش جلسات أخرى" } },
  { key: "settings.errors.nameShort", category: "settings", description: "Name too short", values: { fr: "Nom trop court.", en: "Name too short.", ar: "الاسم قصير جداً.", darija: "السمية قصيرة بزاف." } },
  { key: "settings.errors.passwordRequired", category: "settings", description: "Current password required", values: { fr: "Mot de passe actuel requis.", en: "Current password required.", ar: "كلمة المرور الحالية مطلوبة.", darija: "كلمة السر الحالية ضرورية." } },
  { key: "settings.errors.passwordMin", category: "settings", description: "Password min length", values: { fr: "8 caractères minimum.", en: "Minimum 8 characters.", ar: "8 أحرف على الأقل.", darija: "8 حروف على الأقل." } },
  { key: "settings.errors.passwordMismatch", category: "settings", description: "Password mismatch", values: { fr: "Les mots de passe ne correspondent pas.", en: "Passwords do not match.", ar: "كلمتا المرور غير متطابقتين.", darija: "كلمات السر ما كيتطابقوش." } },

  // Public menu extras
  { key: "publicMenu.welcome", category: "publicMenu", description: "Welcome fallback", values: { fr: "Bienvenue ! Découvrez notre menu", en: "Welcome! Explore our menu", ar: "مرحباً! اكتشف قائمتنا", darija: "مرحبا! كتّشف المنيو ديالنا" } },
  { key: "publicMenu.unavailableToday", category: "publicMenu", description: "Unavailable today", values: { fr: "Indisponible aujourd'hui", en: "Unavailable today", ar: "غير متاح اليوم", darija: "ما متاحش اليوم" } },
  { key: "publicMenu.noDishes.title", category: "publicMenu", description: "No dishes found", values: { fr: "Aucun plat trouvé", en: "No dishes found", ar: "لم يُعثر على أطباق", darija: "ما لقيناش شي طبق" } },
  { key: "publicMenu.noDishes.description", category: "publicMenu", description: "No dishes help", values: { fr: "Essayez un autre mot-clé ou changez de catégorie.", en: "Try another keyword or switch category.", ar: "جرّب كلمة أخرى أو غيّر الفئة.", darija: "جرّب كلمة أخرى ولا بدّل الفئة." } },
  { key: "publicMenu.viewCart", category: "publicMenu", description: "View cart CTA", variables: ["count", "total"], values: { fr: "Voir le panier ({count}) · {total}", en: "View cart ({count}) · {total}", ar: "عرض السلة ({count}) · {total}", darija: "شوف السلة ({count}) · {total}" } },
  { key: "publicMenu.sending", category: "publicMenu", description: "Sending order", values: { fr: "Envoi en cours...", en: "Sending...", ar: "جاري الإرسال...", darija: "كيتصيفط..." } },
  { key: "publicMenu.extrasOptional", category: "publicMenu", description: "Optional extras", values: { fr: "Extras (optionnel)", en: "Extras (optional)", ar: "إضافات (اختياري)", darija: "إضافات (اختياري)" } },
  { key: "publicMenu.quantity", category: "publicMenu", description: "Quantity label", values: { fr: "Quantité", en: "Quantity", ar: "الكمية", darija: "الكمية" } },
  { key: "publicMenu.kitchenNote", category: "publicMenu", description: "Kitchen note label", values: { fr: "Note pour la cuisine (optionnel)", en: "Kitchen note (optional)", ar: "ملاحظة للمطبخ (اختياري)", darija: "ملاحظة للمطبخ (اختياري)" } },
  { key: "publicMenu.addToCart", category: "publicMenu", description: "Add to cart CTA", variables: ["total"], values: { fr: "Ajouter au panier · {total}", en: "Add to cart · {total}", ar: "أضف إلى السلة · {total}", darija: "زيد للسلة · {total}" } },
  { key: "publicMenu.cartSheetTitle", category: "publicMenu", description: "Cart sheet title", variables: ["count"], values: { fr: "Panier ({count})", en: "Cart ({count})", ar: "السلة ({count})", darija: "السلة ({count})" } },
  { key: "publicMenu.yourOrder", category: "publicMenu", description: "Your order heading", values: { fr: "Votre commande", en: "Your order", ar: "طلبك", darija: "الطلب ديالك" } },
  { key: "publicMenu.subtotal", category: "publicMenu", description: "Subtotal", values: { fr: "Sous-total", en: "Subtotal", ar: "المجموع الفرعي", darija: "المجموع الجزئي" } },
  { key: "publicMenu.tax", category: "publicMenu", description: "Tax label", variables: ["rate"], values: { fr: "TVA ({rate}%)", en: "Tax ({rate}%)", ar: "ضريبة ({rate}%)", darija: "الضريبة ({rate}%)" } },
  { key: "publicMenu.service", category: "publicMenu", description: "Service charge label", variables: ["rate"], values: { fr: "Service ({rate}%)", en: "Service ({rate}%)", ar: "خدمة ({rate}%)", darija: "الخدمة ({rate}%)" } },
  { key: "publicMenu.customerName", category: "publicMenu", description: "Customer name field", values: { fr: "Votre nom *", en: "Your name *", ar: "اسمك *", darija: "السمية ديالك *" } },
  { key: "publicMenu.customerNameRequired", category: "publicMenu", description: "Name required error", values: { fr: "Votre nom est requis.", en: "Your name is required.", ar: "اسمك مطلوب.", darija: "السمية ضرورية." } },
  { key: "publicMenu.tableNumber", category: "publicMenu", description: "Table number field", values: { fr: "Numéro de table", en: "Table number", ar: "رقم الطاولة", darija: "رقم الطابلة" } },
  { key: "publicMenu.noWhatsapp", category: "publicMenu", description: "No WhatsApp configured", values: { fr: "Ce restaurant n'a pas encore configuré WhatsApp : votre commande sera enregistrée et affichée en cuisine.", en: "This restaurant has not set up WhatsApp yet; your order will still be recorded for the kitchen.", ar: "لم يُعدّ هذا المطعم واتساب بعد؛ سيُسجَّل طلبك للمطبخ.", darija: "المطعم مازال ما كيخدمش واتساب: الطلب ديالك غادي يتسجّل و يبان فالمطبخ." } },
  { key: "publicMenu.orderSent.title", category: "publicMenu", description: "Order sent sheet title", values: { fr: "Commande envoyée", en: "Order sent", ar: "تم إرسال الطلب", darija: "الطلب تصيفط" } },
  { key: "publicMenu.orderSent.heading", category: "publicMenu", description: "Order recorded heading", values: { fr: "Commande enregistrée", en: "Order recorded", ar: "تم تسجيل الطلب", darija: "الطلب تسجّل" } },
  { key: "publicMenu.orderSent.description", category: "publicMenu", description: "Order sent body", variables: ["orderNumber"], values: { fr: "Votre commande #{orderNumber} a été transmise au restaurant.", en: "Your order #{orderNumber} was sent to the restaurant.", ar: "تم إرسال طلبك #{orderNumber} إلى المطعم.", darija: "الطلب ديالك #{orderNumber} وصل للمطعم." } },

  // Auth extras
  { key: "auth.login.noAccount", category: "authentication", description: "No account prompt", values: { fr: "Pas encore de compte ?", en: "Don't have an account?", ar: "ليس لديك حساب؟", darija: "مازال ما عندكش حساب؟" } },
  { key: "auth.login.googleContinue", category: "authentication", description: "Google sign in", values: { fr: "Continuer avec Google", en: "Continue with Google", ar: "المتابعة مع Google", darija: "كمّل مع Google" } },
  { key: "auth.register.hasAccount", category: "authentication", description: "Already have account", values: { fr: "Déjà un compte ?", en: "Already have an account?", ar: "لديك حساب بالفعل؟", darija: "عندك حساب من قبل؟" } },
  { key: "auth.register.subtitle", category: "authentication", description: "Register subtitle alt", values: { fr: "Pour les restaurants, cafés, snacks et boulangeries.", en: "For restaurants, cafés, snacks, and bakeries.", ar: "للمطاعم والمقاهي والوجبات السريعة والمخابز.", darija: "للمطاعم و المقاهي و السناك و المخابز." } },
  { key: "auth.register.closed.title", category: "authentication", description: "Registration closed", values: { fr: "Inscriptions fermées", en: "Registration closed", ar: "التسجيل مغلق", darija: "التسجيل مسدود" } },
  { key: "auth.register.google", category: "authentication", description: "Google sign up", values: { fr: "S'inscrire avec Google", en: "Sign up with Google", ar: "التسجيل مع Google", darija: "تسجّل مع Google" } },
  { key: "auth.forgotPassword.subtitle", category: "authentication", description: "Forgot password subtitle alt", values: { fr: "Nous vous envoyons un lien pour choisir un nouveau mot de passe.", en: "We'll send you a link to choose a new password.", ar: "سنرسل لك رابطاً لاختيار كلمة مرور جديدة.", darija: "غادي نصيفطولك رابط باش تختار كلمة سر جديدة." } },
  { key: "auth.forgotPassword.backToLogin", category: "authentication", description: "Back to login", values: { fr: "Retour à la connexion", en: "Back to sign in", ar: "العودة لتسجيل الدخول", darija: "رجوع للدخول" } },
  { key: "auth.forgotPassword.checkEmail", category: "authentication", description: "Check email title", values: { fr: "Vérifiez votre boîte mail", en: "Check your inbox", ar: "تحقق من بريدك", darija: "شوف الإيميل ديالك" } },
  { key: "auth.forgotPassword.sentDescription", category: "authentication", description: "Reset email sent", variables: ["email"], values: { fr: "Si un compte existe pour {email}, un lien de réinitialisation valable 60 minutes vient d'être envoyé.", en: "If an account exists for {email}, a reset link valid for 60 minutes was just sent.", ar: "إذا وُجد حساب لـ {email}، فقد أُرسل رابط إعادة تعيين صالح لمدة 60 دقيقة.", darija: "إلا كان كاين حساب لـ {email}، تصيفط رابط باش تبدّل كلمة السر صالح 60 دقيقة." } },
  { key: "auth.forgotPassword.sendFailed", category: "authentication", description: "Send reset failed", values: { fr: "Envoi impossible.", en: "Could not send.", ar: "تعذر الإرسال.", darija: "ما قدرناش نصيفطو." } },
  { key: "auth.resetPassword.title", category: "authentication", description: "Reset password title", values: { fr: "Nouveau mot de passe", en: "New password", ar: "كلمة مرور جديدة", darija: "كلمة سر جديدة" } },
  { key: "auth.resetPassword.description", category: "authentication", description: "Reset password subtitle", values: { fr: "Choisissez un mot de passe pour sécuriser votre compte.", en: "Choose a password to secure your account.", ar: "اختر كلمة مرور لتأمين حسابك.", darija: "اختار كلمة سر باش تحمي الحساب ديالك." } },
  { key: "auth.resetPassword.confirmLabel", category: "authentication", description: "Confirm password label", values: { fr: "Confirmer le mot de passe", en: "Confirm password", ar: "تأكيد كلمة المرور", darija: "أكّد كلمة السر" } },
  { key: "auth.resetPassword.incompleteLink", category: "authentication", description: "Incomplete reset link", values: { fr: "Lien de réinitialisation incomplet.", en: "Incomplete reset link.", ar: "رابط إعادة التعيين غير مكتمل.", darija: "الرابط ديال إعادة التعيين ناقص." } },
  { key: "auth.resetPassword.requestNew", category: "authentication", description: "Request new link", values: { fr: "Demander un nouveau lien", en: "Request a new link", ar: "طلب رابط جديد", darija: "طلب رابط جديد" } },
  { key: "auth.resetPassword.success", category: "authentication", description: "Reset success toast", values: { fr: "Mot de passe mis à jour. Connectez-vous.", en: "Password updated. Please sign in.", ar: "تم تحديث كلمة المرور. سجّل الدخول.", darija: "كلمة السر تحدّات. دخل دابا." } },
  { key: "auth.resetPassword.failed", category: "authentication", description: "Reset failed", values: { fr: "Réinitialisation impossible.", en: "Could not reset password.", ar: "تعذرت إعادة التعيين.", darija: "ما قدرناش نعاودو التعيين." } },

  // Errors extras
  { key: "errors.loadFailed", category: "errors", description: "Load failed", values: { fr: "Chargement impossible.", en: "Could not load.", ar: "تعذر التحميل.", darija: "ما قدرناش نحملو." } },
  { key: "errors.saveFailed", category: "errors", description: "Save failed", values: { fr: "Enregistrement impossible.", en: "Could not save.", ar: "تعذر الحفظ.", darija: "ما قدرناش نحفظو." } },
  { key: "auth.shell.headline", category: "authentication", description: "Auth marketing headline", values: { fr: "Le menu digital pensé pour les restaurants marocains.", en: "The digital menu built for Moroccan restaurants.", ar: "القائمة الرقمية المصممة للمطاعم المغربية.", darija: "المنيو الرقمي لي تصاوب للمطاعم المغربية." } },
  { key: "auth.shell.description", category: "authentication", description: "Auth marketing description", values: { fr: "Créez votre menu, générez votre QR code et recevez vos commandes directement sur WhatsApp.", en: "Create your menu, generate your QR code, and receive orders on WhatsApp.", ar: "أنشئ قائمتك، وولّد رمز QR، واستقبل الطلبات عبر واتساب.", darija: "صاوب المنيو ديالك، خرج QR code، و استقبل الطلبات فواتساب." } },
  { key: "auth.shell.highlight.menu", category: "authentication", description: "Auth highlight menu", values: { fr: "Menu digital prêt en 10 minutes", en: "Digital menu ready in 10 minutes", ar: "قائمة رقمية جاهزة في 10 دقائق", darija: "منيو رقمي واجد فـ 10 دقايق" } },
  { key: "auth.shell.highlight.qr", category: "authentication", description: "Auth highlight QR", values: { fr: "QR code à imprimer pour chaque table", en: "QR code to print for every table", ar: "رمز QR للطباعة لكل طاولة", darija: "QR code تطبعو لكل طابلة" } },
  { key: "auth.shell.highlight.whatsapp", category: "authentication", description: "Auth highlight WhatsApp", values: { fr: "Commandes reçues directement sur WhatsApp", en: "Orders received directly on WhatsApp", ar: "الطلبات تصل مباشرة عبر واتساب", darija: "الطلبات كيوصلو نيشان فواتساب" } },
  { key: "auth.shell.socialProof", category: "authentication", description: "Auth social proof", values: { fr: "Utilisé par des cafés, snacks et restaurants à travers le Maroc.", en: "Used by cafés, snacks, and restaurants across Morocco.", ar: "يستخدمه مقاهٍ ومطاعم في أنحاء المغرب.", darija: "كيستعملوه المقاهي و السناك و المطاعم فالمغريب." } },

  // Public menu status & error states
  { key: "publicMenu.open", category: "publicMenu", description: "Restaurant open badge", values: { fr: "Ouvert", en: "Open", ar: "مفتوح", darija: "محلول" } },
  { key: "publicMenu.closed", category: "publicMenu", description: "Restaurant closed badge", values: { fr: "Fermé", en: "Closed", ar: "مغلق", darija: "مسدود" } },
  { key: "publicMenu.notFound.title", category: "publicMenu", description: "Menu not found title", values: { fr: "Restaurant introuvable", en: "Restaurant not found", ar: "المطعم غير موجود", darija: "المطعم ما لقيناهش" } },
  { key: "publicMenu.notFound.description", category: "publicMenu", description: "Menu not found help", values: { fr: "Ce menu n'est plus disponible ou le lien est incorrect.", en: "This menu is no longer available or the link is incorrect.", ar: "هذه القائمة غير متوفرة أو الرابط غير صحيح.", darija: "هاد المنيو ما بقاش متاح ولا الرابط غالط." } },
  { key: "publicMenu.error.title", category: "publicMenu", description: "Menu error title", values: { fr: "Menu temporairement indisponible", en: "Menu temporarily unavailable", ar: "القائمة غير متوفرة مؤقتاً", darija: "المنيو ما متاحش دابا" } },
  { key: "publicMenu.error.description", category: "publicMenu", description: "Menu error help", values: { fr: "Une erreur est survenue lors du chargement du menu. Réessayez dans un instant.", en: "Something went wrong while loading the menu. Please try again shortly.", ar: "حدث خطأ أثناء تحميل القائمة. حاول مرة أخرى بعد قليل.", darija: "وقع واحد الخطأ فحين كان كيتحمل المنيو. عاود جرّب من بعد شوية." } },

  // Public menu controls & placeholders
  { key: "general.decrease", category: "general", description: "Decrease quantity", values: { fr: "Diminuer", en: "Decrease", ar: "إنقاص", darija: "نقّص" } },
  { key: "general.increase", category: "general", description: "Increase quantity", values: { fr: "Augmenter", en: "Increase", ar: "زيادة", darija: "زيد" } },
  { key: "publicMenu.removeOne", category: "publicMenu", description: "Remove one item", variables: ["name"], values: { fr: "Retirer un {name}", en: "Remove one {name}", ar: "إزالة واحد من {name}", darija: "نقّص واحد من {name}" } },
  { key: "publicMenu.addOne", category: "publicMenu", description: "Add one item", variables: ["name"], values: { fr: "Ajouter un {name}", en: "Add one {name}", ar: "إضافة واحد من {name}", darija: "زيد واحد من {name}" } },
  { key: "publicMenu.notePlaceholder", category: "publicMenu", description: "Kitchen note placeholder", values: { fr: "Sans oignons, bien cuit...", en: "No onions, well cooked...", ar: "بدون بصل، مطبوخ جيداً...", darija: "بلا بصلة، مطيّب مزيان..." } },
  { key: "publicMenu.orderNotePlaceholder", category: "publicMenu", description: "Order note placeholder", values: { fr: "Sans oignons", en: "No onions", ar: "بدون بصل", darija: "بلا بصلة" } },
  { key: "publicMenu.namePlaceholder", category: "publicMenu", description: "Customer name placeholder", values: { fr: "Ahmed", en: "Ahmed", ar: "أحمد", darija: "أحمد" } },
  { key: "publicMenu.chooseOptions", category: "publicMenu", description: "Choose product options", variables: ["name"], values: { fr: "Choisir les options de {name}", en: "Choose options for {name}", ar: "اختر خيارات {name}", darija: "ختار الخيارات ديال {name}" } },
  { key: "publicMenu.addProductToCart", category: "publicMenu", description: "Add product to cart", variables: ["name"], values: { fr: "Ajouter {name} au panier", en: "Add {name} to cart", ar: "أضف {name} إلى السلة", darija: "زيد {name} للسلة" } },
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
