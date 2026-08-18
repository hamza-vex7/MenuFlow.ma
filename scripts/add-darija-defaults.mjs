/**
 * One-off: add `darija` to every CONTENT_DEFAULTS `values` object.
 * Usage: node scripts/add-darija-defaults.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const file = join(ROOT, "src/content/defaults.ts");
let src = readFileSync(file, "utf8");

/** Explicit Darija (Arabic script) translations — independent from Modern Standard Arabic. */
const DARIJA = {
  "nav.dashboard": "لوحة التحكم",
  "nav.restaurant": "المطعم",
  "nav.menu": "المنيو",
  "nav.orders": "الطلبات",
  "nav.qrCode": "QR Code",
  "nav.customers": "الزبناء",
  "nav.analytics": "الإحصائيات",
  "nav.settings": "الإعدادات",
  "nav.subscription": "الاشتراك",
  "nav.help": "المساعدة و الدعم",
  "nav.logout": "خروج",
  "nav.search.placeholder": "قلّب...",

  "buttons.login": "دخل",
  "buttons.register": "صاوب حساب",
  "buttons.save": "حفظ",
  "buttons.cancel": "إلغاء",
  "buttons.delete": "حيد",
  "buttons.edit": "بدّل",
  "buttons.addProduct": "زيد منتج",
  "buttons.addCategory": "زيد فئة",
  "buttons.whatsappOrder": "طلب عبر واتساب",
  "buttons.manageSubscription": "سيّر الاشتراك ديالي",
  "buttons.download": "حمّل",
  "buttons.print": "طبع",
  "buttons.continue": "كمّل",
  "buttons.back": "رجوع",
  "buttons.confirm": "أكّد",
  "buttons.viewAll": "شوف الكل",
  "buttons.previewMenu": "شوّف المنيو",
  "buttons.export": "صدّر",
  "buttons.copyLink": "نسخ الرابط",

  "auth.login.title": "مرحبا بيك",
  "auth.login.description": "دخل باش تسيّر المطعم ديالك.",
  "auth.login.email": "الإيميل",
  "auth.login.password": "كلمة السر",
  "auth.login.button": "دخل",
  "auth.login.forgotPassword": "نسيتي كلمة السر؟",
  "auth.login.rememberMe": "فكّر فيا",
  "auth.login.createAccount": "صاوب حساب",
  "auth.login.success": "دخلتي مزيان",
  "auth.register.title": "صاوب حساب",
  "auth.register.description": "طلق المنيو الرقمي ديالك فدقائق.",
  "auth.register.button": "صاوب الحساب ديالي",
  "auth.forgotPassword.title": "نسيتي كلمة السر",
  "auth.forgotPassword.description": "دخل الإيميل ديالك باش توصلك لينك باش تبدّل كلمة السر.",

  "dashboard.welcome.title": "مرحبا بيك، {restaurantName}",
  "dashboard.welcome.description": "ها شنو كاين فالمطعم ديالك اليوم.",
  "dashboard.stats.scans": "مسحات QR",
  "dashboard.stats.orders": "الطلبات",
  "dashboard.stats.products": "المنتوجات",
  "dashboard.stats.views": "مشاهدات المنيو",
  "dashboard.scans.title": "المسحات و المشاهدات",
  "dashboard.topProducts.title": "المنتوجات لي كيبانوا بزاف",
  "dashboard.recentOrders.title": "آخر الطلبات",
  "dashboard.subscription.title": "الاشتراك",
  "dashboard.subscription.empty.title": "ما كاينش اشتراك",
  "dashboard.subscription.empty.description": "اختار واحد العرض باش تفعّل جميع الميزات.",
  "dashboard.orders.empty.title": "ما كايناش طلبات",
  "dashboard.orders.empty.description": "الطلبات لي كيجيو من المنيو غادي يبانوا هنا.",

  "onboarding.welcome.title": "مرحبا بيك فـ MenuFlow",
  "onboarding.welcome.description": "غادي نوجدو المطعم ديالك فخطوات قليلة.",
  "onboarding.restaurant.title": "المطعم ديالك",
  "onboarding.restaurant.description": "المعلومات لي غادي تبان فالمنيو العام.",
  "onboarding.branding.title": "الهوية البصرية",
  "onboarding.hours.title": "ساعات الخدمة",
  "onboarding.complete.title": "كلشي واجد!",
  "onboarding.complete.description": "الفضاء ديال المطعم ديالك واجد.",

  "menu.title": "المنيو",
  "menu.description": "سيّر الفئات و المنتوجات.",
  "menu.categories": "الفئات",
  "menu.products": "المنتوجات",
  "menu.empty.title": "المنيو خاوي",
  "menu.empty.description": "زيد فئة من بعد زيد المنتوجات اللولين.",
  "empty.analytics.title": "مازال ما كايناش مسحات",
  "empty.analytics.description": "شارك الـ QR code باش تبدا تجمع الإحصائيات.",
  "empty.products.title": "ما كايناش منتوجات",
  "empty.products.description": "زيد منتوجات باش تبان هنا.",

  "orders.title": "الطلبات",
  "orders.new": "جديدة",
  "orders.preparing": "كتتحضّر",
  "orders.ready": "واجدة",
  "orders.completed": "تسالات",
  "orders.cancelled": "تلغات",
  "orders.empty.title": "ما كايناش الطلبات دابا",
  "orders.empty.description": "الطلبات غادي يبانوا هنا ملي الزبون يدير شي طلب.",
  "orders.customer": "الزبون",
  "orders.total": "المجموع",
  "orders.table": "الطابلة",
  "orders.status": "الحالة",
  "orders.viewDetails": "شوف التفاصيل",

  "qr.title": "QR Code",
  "qr.description": "شارك المنيو الرقمي ديالك مع الزبناء.",
  "qr.scanMessage": "سكاني باش تحل المنيو",
  "qr.downloadPng": "حمّل PNG",
  "qr.downloadSvg": "حمّل SVG",
  "qr.print": "طبع",
  "qr.copyLink": "نسخ الرابط",
  "qr.success": "تم تحديث الـ QR Code",

  "analytics.title": "الإحصائيات",
  "analytics.description": "تابع كيفاش كيدوز المنيو ديالك.",
  "analytics.scans": "المسحات",
  "analytics.views": "المشاهدات",
  "analytics.orders": "الطلبات",
  "analytics.topProducts": "المنتوجات لي كيتشافوا بزاف",

  "subscription.title": "الاشتراك",
  "subscription.description": "اختار العرض لي غادي يناسب المطعم ديالك.",
  "subscription.currentPlan": "الخطة ديالك دابا",
  "subscription.monthly": "/ شهر",
  "subscription.upgrade": "رقّي لـ",
  "subscription.manage": "سيّر الاشتراك ديالي",
  "subscription.renewal": "التجديد نهار {date}",
  "subscription.daysRemaining": "بقاو {count} يوم",
  "subscription.currentBadge": "الخطة الحالية",
  "subscription.recommended": "موصى به",

  "settings.title": "الإعدادات",
  "restaurant.title": "المطعم",
  "customers.title": "الزبناء",
  "customers.empty.title": "ما كايناش زبناء دابا",
  "customers.empty.description": "الزبناء غادي يبانوا من بعد أول طلب ديالهم.",

  "publicMenu.search.placeholder": "قلّب على شي طبق...",
  "publicMenu.cart.title": "السلة ديالك",
  "publicMenu.cart.empty": "السلة خاوية",
  "publicMenu.checkout.title": "كمّل الطلب",
  "publicMenu.whatsapp.button": "صيفط على واتساب",
  "publicMenu.poweredBy": "مدعوم من MenuFlow",

  "errors.generic": "وقع واحد الخطأ. عاود جرّب.",
  "errors.network": "مشكل فالشبكة. عاود جرّب.",
  "errors.unauthorized": "خصّك تدخل.",
  "errors.forbidden": "ما عندكش الإذن.",
  "errors.notFound": "ما لقيناش هاد الشي.",
  "errors.validation": "المعطيات ما صالحاش.",
  "errors.invalidEmail": "الإيميل ما صالحش",
  "errors.invalidPassword": "كلمة السر ضرورية",
  "errors.uploadFailed": "ما قدرناش نرفعو الملف.",
  "errors.productNotFound": "المنتوج ما كاينش.",
  "errors.restaurantNotFound": "المطعم ما كاينش.",
  "errors.orderFailed": "ما قدرناش نصاوبو الطلب.",
  "errors.emailRequired": "الإيميل ضروري",
  "errors.loginFailed": "الدخول ما نجحش",
  "errors.logoutFailed": "ما قدرناش نخرجو. عاود جرّب.",

  "success.saved": "تحفّظ",
  "success.created": "تصاوب مزيان",
  "success.updated": "تحدّث",
  "success.deleted": "تحيّد",
  "success.uploaded": "الملف ترفع",
  "success.orderCreated": "الطلب تصيفط",
  "success.productCreated": "المنتوج تصاوب",
  "success.categoryCreated": "الفئة تصاوبات",
  "success.settingsSaved": "الإعدادات تحفّظو",
  "success.linkCopied": "الرابط تنسخ",

  "confirm.deleteProduct.title": "تحيّد هاد المنتوج؟",
  "confirm.deleteProduct.description": "هاد العملية ما يمكنش ترجع فيها.",
  "confirm.deleteCategory.title": "تحيّد هاد الفئة؟",
  "confirm.deleteCategory.description": "المنتوجات لي مربوطين بيها خاصهم يتبدّلو.",
  "confirm.cancelOrder.title": "تلغي الطلب؟",
  "confirm.cancelOrder.description": "يمكن الزبون يتبلّغ.",

  "emails.welcome.subject": "مرحبا بيك فـ MenuFlow — {restaurantName}",
  "emails.welcome.body": "سلام {userName},\n\nالمطعم ديالك <strong>{restaurantName}</strong> واجد على MenuFlow.",
  "emails.passwordReset.subject": "بدّل كلمة السر ديال MenuFlow",
  "emails.passwordReset.body": "سلام {userName},\n\nبدّل كلمة السر من <a href=\"{resetLink}\">هاد الرابط</a>.",
  "emails.subscriptionStarted.subject": "الاشتراك {planName} تفعّل",
  "emails.subscriptionStarted.body": "سلام {userName},\n\nالخطة ديالك <strong>{planName}</strong> ({price} {currency}) مفعّلة.",

  "marketing.tagline": "صاوب المنيو الرقمي، ولّد QR code، و استقبل الطلبات عبر واتساب.",
  "general.appName": "MenuFlow",
  "admin.content.title": "تدبير المحتوى",
  "admin.content.description": "بدّل جميع النصوص و الترجمات ديال التطبيق.",

  // Extra keys we may add
  "language.label": "اللغة",
  "language.choose": "اختار اللغة",
  "customers.name": "سميت الزبون",
  "customers.phone": "التليفون",
  "customers.orders": "الطلبات",
  "customers.totalSpent": "المجموع لي خلّص",
  "customers.lastOrder": "آخر طلب",
  "customers.history": "تاريخ الطلبات",
  "analytics.customers": "الزبناء",
  "analytics.revenue": "المدخول",
  "analytics.conversion": "نسبة التحويل",
  "analytics.activity": "نشاط الزبناء",
  "analytics.last7": "آخر 7 أيام",
  "analytics.last30": "آخر 30 يوم",
  "menu.available": "متاح",
  "menu.unavailable": "ما متاحش",
  "menu.search": "قلّب",
  "qr.yourMenu": "المنيو ديالك",
  "subscription.free": "Free",
  "subscription.pro": "Pro",
  "subscription.business": "Business",
  "subscription.yearly": "/ عام",
  "whatsapp.template.default":
    "سلام، بغيت ندير هاد الطلب من عند {restaurantName}:\n\n{items}\n\nالمجموع: {total}\nالاسم: {customerName}\nالطابلة: {tableNumber}\nملاحظة: {note}",
};

// Insert darija into values blocks that have fr/en/ar but no darija yet.
src = src.replace(
  /values:\s*\{\s*fr:\s*((?:`(?:\\`|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))\s*,\s*en:\s*((?:`(?:\\`|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))\s*,\s*ar:\s*((?:`(?:\\`|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))\s*,?\s*\}/gs,
  (match, fr, en, ar) => {
    if (match.includes("darija:")) return match;
    // Find the key preceding this values block within a reasonable window.
    const idx = src.indexOf(match);
    const before = src.slice(Math.max(0, idx - 400), idx);
    const keyMatch = before.match(/key:\s*"([^"]+)"\s*,[^}]*$/s) || before.match(/key:\s*"([^"]+)"/);
    const key = keyMatch?.[1];
    let darija = key && DARIJA[key] ? DARIJA[key] : null;
    if (!darija) {
      // Fallback: strip quotes from ar value and use as temporary (admin can edit).
      darija = ar.slice(1, -1).replace(/\\"/g, '"').replace(/\\n/g, "\n").replace(/\\`/g, "`");
    }
    const escaped = JSON.stringify(darija);
    return `values: { fr: ${fr}, en: ${en}, ar: ${ar}, darija: ${escaped} }`;
  },
);

// Multiline values blocks (with newlines inside)
src = src.replace(
  /values:\s*\{\s*\n\s*fr:\s*((?:`(?:\\`|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))\s*,\s*\n\s*en:\s*((?:`(?:\\`|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))\s*,\s*\n\s*ar:\s*((?:`(?:\\`|[^`])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))\s*,?\s*\n\s*\}/gs,
  (match, fr, en, ar) => {
    if (match.includes("darija:")) return match;
    const idx = src.indexOf(match);
    const before = src.slice(Math.max(0, idx - 500), idx);
    const keyMatch = before.match(/key:\s*"([^"]+)"/);
    const key = keyMatch?.[1];
    let darija = key && DARIJA[key] ? DARIJA[key] : null;
    if (!darija) {
      darija = ar.slice(1, -1);
    }
    const escaped = JSON.stringify(darija);
    return `values: {\n      fr: ${fr},\n      en: ${en},\n      ar: ${ar},\n      darija: ${escaped},\n    }`;
  },
);

writeFileSync(file, src);

// Append extra keys if missing
if (!src.includes('"language.label"')) {
  const insert = `
  // Language
  { key: "language.label", category: "general", description: "Language label", values: { fr: "Langue", en: "Language", ar: "اللغة", darija: ${JSON.stringify(DARIJA["language.label"])} } },
  { key: "language.choose", category: "general", description: "Choose language", values: { fr: "Choisir la langue", en: "Choose language", ar: "اختر اللغة", darija: ${JSON.stringify(DARIJA["language.choose"])} } },

  // Customers extras
  { key: "customers.name", category: "customers", description: "Customer name", values: { fr: "Nom du client", en: "Customer name", ar: "اسم العميل", darija: ${JSON.stringify(DARIJA["customers.name"])} } },
  { key: "customers.phone", category: "customers", description: "Phone", values: { fr: "Téléphone", en: "Phone", ar: "الهاتف", darija: ${JSON.stringify(DARIJA["customers.phone"])} } },
  { key: "customers.orders", category: "customers", description: "Orders count", values: { fr: "Commandes", en: "Orders", ar: "الطلبات", darija: ${JSON.stringify(DARIJA["customers.orders"])} } },
  { key: "customers.totalSpent", category: "customers", description: "Total spent", values: { fr: "Total dépensé", en: "Total spent", ar: "إجمالي الإنفاق", darija: ${JSON.stringify(DARIJA["customers.totalSpent"])} } },
  { key: "customers.lastOrder", category: "customers", description: "Last order", values: { fr: "Dernière commande", en: "Last order", ar: "آخر طلب", darija: ${JSON.stringify(DARIJA["customers.lastOrder"])} } },
  { key: "customers.history", category: "customers", description: "Order history", values: { fr: "Historique des commandes", en: "Order history", ar: "سجل الطلبات", darija: ${JSON.stringify(DARIJA["customers.history"])} } },

  // Analytics extras
  { key: "analytics.customers", category: "analytics", description: "Customers metric", values: { fr: "Clients", en: "Customers", ar: "العملاء", darija: ${JSON.stringify(DARIJA["analytics.customers"])} } },
  { key: "analytics.revenue", category: "analytics", description: "Revenue", values: { fr: "Revenu", en: "Revenue", ar: "الإيرادات", darija: ${JSON.stringify(DARIJA["analytics.revenue"])} } },
  { key: "analytics.conversion", category: "analytics", description: "Conversion rate", values: { fr: "Taux de conversion", en: "Conversion rate", ar: "معدل التحويل", darija: ${JSON.stringify(DARIJA["analytics.conversion"])} } },
  { key: "analytics.activity", category: "analytics", description: "Customer activity", values: { fr: "Activité clients", en: "Customer activity", ar: "نشاط العملاء", darija: ${JSON.stringify(DARIJA["analytics.activity"])} } },
  { key: "analytics.last7", category: "analytics", description: "Last 7 days", values: { fr: "7 derniers jours", en: "Last 7 days", ar: "آخر 7 أيام", darija: ${JSON.stringify(DARIJA["analytics.last7"])} } },
  { key: "analytics.last30", category: "analytics", description: "Last 30 days", values: { fr: "30 derniers jours", en: "Last 30 days", ar: "آخر 30 يوماً", darija: ${JSON.stringify(DARIJA["analytics.last30"])} } },

  // Menu extras
  { key: "menu.available", category: "menu", description: "Available", values: { fr: "Disponible", en: "Available", ar: "متاح", darija: ${JSON.stringify(DARIJA["menu.available"])} } },
  { key: "menu.unavailable", category: "menu", description: "Unavailable", values: { fr: "Indisponible", en: "Unavailable", ar: "غير متاح", darija: ${JSON.stringify(DARIJA["menu.unavailable"])} } },
  { key: "menu.search", category: "menu", description: "Search", values: { fr: "Rechercher", en: "Search", ar: "بحث", darija: ${JSON.stringify(DARIJA["menu.search"])} } },
  { key: "qr.yourMenu", category: "qr", description: "Your menu", values: { fr: "Votre menu", en: "Your menu", ar: "قائمتك", darija: ${JSON.stringify(DARIJA["qr.yourMenu"])} } },
  { key: "subscription.yearly", category: "subscription", description: "Per year", values: { fr: "/ an", en: "/ year", ar: "/ سنة", darija: ${JSON.stringify(DARIJA["subscription.yearly"])} } },
  { key: "whatsapp.template.default", category: "whatsapp", description: "Default WhatsApp order template", variables: ["restaurantName", "items", "total", "customerName", "tableNumber", "note", "phone"], values: { fr: "Bonjour, je souhaite commander chez {restaurantName}:\\n\\n{items}\\n\\nTotal: {total}\\nNom: {customerName}\\nTable: {tableNumber}\\nNote: {note}", en: "Hello, I would like to order from {restaurantName}:\\n\\n{items}\\n\\nTotal: {total}\\nName: {customerName}\\nTable: {tableNumber}\\nNote: {note}", ar: "مرحباً، أرغب في الطلب من {restaurantName}:\\n\\n{items}\\n\\nالإجمالي: {total}\\nالاسم: {customerName}\\nالطاولة: {tableNumber}\\nملاحظة: {note}", darija: ${JSON.stringify(DARIJA["whatsapp.template.default"])} } },
`;
  src = readFileSync(file, "utf8");
  src = src.replace(
    /\{ key: "admin\.content\.description"[^}]+\},?\n\];/,
    (m) => m.replace(/\],?\s*$/, "") + ",\n" + insert + "\n];",
  );
  // Simpler: insert before the closing of CONTENT_DEFAULTS
  if (!src.includes('"language.label"')) {
    src = src.replace(
      /(\{ key: "admin\.content\.description".*?\}),\n\];/s,
      `$1,\n${insert}];`,
    );
    writeFileSync(file, src);
  }
}

console.log("Darija values added to content defaults.");
