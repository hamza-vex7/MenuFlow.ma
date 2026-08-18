"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Loader2,
  MapPin,
  Minus,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { formatCurrency as fmtCurrency } from "@/lib/utils";
import { LogoMark } from "@/components/brand/logo";
import { useLocale, useT } from "@/components/content/content-provider";
import { usePlatform } from "@/components/platform/platform-provider";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";

export type PublicExtra = { id: string; name: string; price: number };

export type PublicProduct = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isAvailable: boolean;
  isPopular: boolean;
  isFeatured: boolean;
  isVegetarian: boolean;
  isSpicy: boolean;
  isNew: boolean;
  extras: PublicExtra[];
};

export type PublicCategory = {
  id: string;
  name: string;
  description: string | null;
  products: PublicProduct[];
};

type Restaurant = {
  name: string;
  slug: string;
  description: string | null;
  address: string | null;
  city: string | null;
  phone: string | null;
  whatsapp: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  primaryColor: string;
  theme: "light" | "dark";
  currency: string;
  taxRate: number;
  serviceCharge: number;
};

type OpenStatus = { isOpen: boolean; label: string; schedule: string | null };

type CartLine = { productId: string; quantity: number; extraIds: string[]; note: string };
type Cart = Record<string, CartLine>;

function lineKey(productId: string, extraIds: string[], note: string) {
  return [productId, [...extraIds].sort().join("+"), note.trim()].join("|");
}

const LIGHT = {
  page: "bg-[#F8FAFC] text-slate-900",
  surface: "bg-white border-slate-200",
  sticky: "bg-[#F8FAFC]/95",
  muted: "text-slate-500",
  faint: "text-slate-400",
  chip: "bg-white text-slate-600 border-slate-200",
  input: "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400",
  divide: "divide-slate-100",
  imageFallback: "bg-slate-100 text-slate-300",
};

const DARK = {
  page: "bg-slate-950 text-slate-50",
  surface: "bg-slate-900 border-slate-800",
  sticky: "bg-slate-950/95",
  muted: "text-slate-400",
  faint: "text-slate-500",
  chip: "bg-slate-900 text-slate-300 border-slate-800",
  input: "bg-slate-900 border-slate-800 text-slate-100 placeholder:text-slate-500",
  divide: "divide-slate-800",
  imageFallback: "bg-slate-800 text-slate-600",
};

export function PublicMenuClient({
  restaurant,
  categories,
  openStatus,
}: {
  restaurant: Restaurant;
  categories: PublicCategory[];
  openStatus: OpenStatus;
}) {
  const t = useT();
  const { locale } = useLocale();
  const { platform } = usePlatform();
  const money = (amount: number) => fmtCurrency(amount, restaurant.currency, locale);
  const publicMenu = platform?.publicMenu;
  const s = restaurant.theme === "dark" ? DARK : LIGHT;
  const brand = restaurant.primaryColor || "#E53935";
  const storageKey = `menuflow-cart-${restaurant.slug}`;

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [cart, setCart] = useState<Cart>({});
  const [detail, setDetail] = useState<PublicProduct | null>(null);
  const [detailQty, setDetailQty] = useState(1);
  const [detailNote, setDetailNote] = useState("");
  const [detailExtras, setDetailExtras] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [placed, setPlaced] = useState<{ orderNumber: string; whatsappUrl: string | null } | null>(null);
  const [form, setForm] = useState({ customerName: "", customerPhone: "", tableNumber: "", notes: "" });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const cartTracked = useRef(false);

  const allProducts = useMemo(() => categories.flatMap((category) => category.products), [categories]);

  const track = useCallback(
    (type: string, productId?: string) => {
      let visitor = "";
      try {
        visitor = localStorage.getItem("menuflow-visitor") || crypto.randomUUID();
        localStorage.setItem("menuflow-visitor", visitor);
      } catch {
        visitor = "anonymous";
      }
      void fetch("/api/analytics/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantSlug: restaurant.slug,
          type,
          productId: productId ?? null,
          metadata: { visitor },
        }),
        keepalive: true,
      }).catch(() => {});
    },
    [restaurant.slug],
  );

  // One arrival event per session: qr_scan when the visitor came from a printed code.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const type = params.get("src") === "qr" ? "qr_scan" : "menu_view";
    const key = `menuflow-seen-${restaurant.slug}-${type}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    track(type);
  }, [restaurant.slug, track]);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (!saved) return;
      const parsed = JSON.parse(saved) as Record<string, unknown>;
      const restored: Cart = {};
      for (const [key, value] of Object.entries(parsed)) {
        if (!value || typeof value !== "object") continue;
        const line = value as Partial<CartLine>;
        if (!line.productId || !line.quantity) continue;
        restored[key] = {
          productId: line.productId,
          quantity: line.quantity,
          extraIds: Array.isArray(line.extraIds) ? line.extraIds : [],
          note: typeof line.note === "string" ? line.note : "",
        };
      }
      setCart(restored);
    } catch {
      // ignore unreadable cart
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(cart));
    } catch {
      // ignore quota errors
    }
  }, [cart, storageKey]);

  const lines = useMemo(() => {
    const byId = new Map(allProducts.map((product) => [product.id, product]));
    return Object.entries(cart).flatMap(([key, line]) => {
      const product = byId.get(line.productId);
      if (!product) return [];
      const chosen = line.extraIds
        .map((extraId) => product.extras.find((extra) => extra.id === extraId))
        .filter((extra): extra is PublicExtra => Boolean(extra));
      const unitPrice = product.price + chosen.reduce((sum, extra) => sum + extra.price, 0);
      return [{ key, product, quantity: line.quantity, extras: chosen, note: line.note, unitPrice }];
    });
  }, [allProducts, cart]);

  const quantityByProduct = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const line of lines) {
      totals[line.product.id] = (totals[line.product.id] ?? 0) + line.quantity;
    }
    return totals;
  }, [lines]);

  const subtotal = lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const feeRate = (restaurant.taxRate + restaurant.serviceCharge) / 100;
  const total = Math.round(subtotal * (1 + feeRate) * 100) / 100;
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return categories
      .filter((category) => activeCategory === "all" || category.id === activeCategory)
      .map((category) => ({
        ...category,
        products: needle
          ? category.products.filter((product) =>
              `${product.name} ${product.description ?? ""}`.toLowerCase().includes(needle),
            )
          : category.products,
      }))
      .filter((category) => category.products.length > 0);
  }, [categories, query, activeCategory]);

  function addToCart(
    product: PublicProduct,
    quantity = 1,
    options: { extraIds?: string[]; note?: string } = {},
  ) {
    if (!product.isAvailable) return;
    if (!cartTracked.current) {
      cartTracked.current = true;
      track("cart_created", product.id);
    }
    const extraIds = options.extraIds ?? [];
    const note = options.note ?? "";
    const key = lineKey(product.id, extraIds, note);
    setCart((current) => {
      const next = Math.max(0, (current[key]?.quantity ?? 0) + quantity);
      const updated = { ...current };
      if (next === 0) delete updated[key];
      else updated[key] = { productId: product.id, quantity: next, extraIds, note };
      return updated;
    });
  }

  function changeLineQuantity(key: string, delta: number) {
    setCart((current) => {
      const line = current[key];
      if (!line) return current;
      const next = line.quantity + delta;
      const updated = { ...current };
      if (next <= 0) delete updated[key];
      else updated[key] = { ...line, quantity: next };
      return updated;
    });
  }

  function openDetail(product: PublicProduct) {
    setDetail(product);
    setDetailQty(1);
    setDetailNote("");
    setDetailExtras([]);
    track("product_view", product.id);
  }

  async function submitOrder() {
    const errors: Record<string, string> = {};
    if (!form.customerName.trim()) errors.customerName = t("publicMenu.customerNameRequired");
    if (!lines.length) errors.cart = t("publicMenu.cart.empty");
    setFormErrors(errors);
    if (Object.keys(errors).length) return;

    setSending(true);
    try {
      const res = await fetch("/api/orders/public", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantSlug: restaurant.slug,
          locale,
          items: lines.map((line) => ({
            productId: line.product.id,
            quantity: line.quantity,
            extraIds: line.extras.map((extra) => extra.id),
            note: line.note || null,
          })),
          customerName: form.customerName.trim(),
          customerPhone: form.customerPhone.trim() || null,
          tableNumber: form.tableNumber.trim() || null,
          notes: form.notes.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || t("errors.orderFailed"));

      setPlaced({ orderNumber: data.order.orderNumber, whatsappUrl: data.whatsappUrl });
      setCart({});
      if (data.whatsappUrl) window.open(data.whatsappUrl, "_blank", "noopener,noreferrer");
    } catch (error) {
      setFormErrors({ form: error instanceof Error ? error.message : t("errors.generic") });
    } finally {
      setSending(false);
    }
  }

  const categoryChips = [{ id: "all", name: t("general.all") }, ...categories.map((c) => ({ id: c.id, name: c.name }))];

  const detailUnitPrice = detail
    ? detail.price +
      detail.extras
        .filter((extra) => detailExtras.includes(extra.id))
        .reduce((sum, extra) => sum + extra.price, 0)
    : 0;

  return (
    <div className={`min-h-screen ${s.page} ${itemCount ? "pb-28" : "pb-10"}`}>
      <header className="relative">
        <div className="relative h-56 overflow-hidden bg-slate-900 sm:h-64">
          {restaurant.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={restaurant.coverUrl} alt="" className="h-full w-full object-cover" />
          ) : null}
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/70 to-slate-950/90" />

          <div className="absolute inset-x-0 bottom-0 px-5 pb-8 text-center">
            {restaurant.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={restaurant.logoUrl}
                alt=""
                className="mx-auto mb-3 h-14 w-14 rounded-2xl border-2 border-white/80 object-cover shadow-lg"
              />
            ) : null}
            <h1 className="text-[26px] font-bold leading-tight text-white sm:text-3xl">{restaurant.name}</h1>
            <p className="mt-1 text-sm text-white/80">
              {restaurant.description || t("publicMenu.welcome")}
            </p>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold ${
                  openStatus.isOpen ? "bg-emerald-500/90 text-white" : "bg-slate-500/80 text-white"
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-white" />
                {openStatus.isOpen ? t("publicMenu.open") : t("publicMenu.closed")}
              </span>
              {openStatus.schedule ? (
                <span className="rounded-full bg-white/15 px-2.5 py-1 text-white/90">{openStatus.schedule}</span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mx-auto -mt-6 max-w-2xl px-4">
          <div className="mb-3 flex justify-end">
            <LanguageSwitcher compact />
          </div>
          {publicMenu?.allowSearch !== false ? (
            <div className={`relative rounded-2xl border ${s.surface} shadow-lg`}>
              <Search className={`pointer-events-none absolute start-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 ${s.faint}`} />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("publicMenu.search.placeholder")}
                aria-label={t("publicMenu.search.placeholder")}
                className={`h-12 w-full rounded-2xl border-0 bg-transparent ps-11 pe-4 text-sm outline-none ${
                  restaurant.theme === "dark" ? "text-slate-100 placeholder:text-slate-500" : "text-slate-900 placeholder:text-slate-400"
                }`}
              />
            </div>
          ) : null}
        </div>
      </header>

      <div className={`sticky top-0 z-20 mt-4 ${s.sticky} backdrop-blur`}>
        <div className="mx-auto max-w-2xl px-4 py-3">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {categoryChips.map((chip) => {
              const active = activeCategory === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setActiveCategory(chip.id)}
                  aria-pressed={active}
                  className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    active ? "border-transparent text-white shadow-sm" : s.chip
                  }`}
                  style={active ? { backgroundColor: brand } : undefined}
                >
                  {chip.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-2xl space-y-7 px-4 py-4">
        {filtered.length ? (
          filtered.map((category) => (
            <section key={category.id} aria-labelledby={`cat-${category.id}`}>
              <h2 id={`cat-${category.id}`} className="text-xl font-bold">
                {category.name}
              </h2>
              {category.description ? <p className={`mt-0.5 text-sm ${s.muted}`}>{category.description}</p> : null}

              <ul className="mt-3 space-y-3">
                {category.products.map((product) => (
                  <li key={product.id}>
                    <article
                      className={`flex items-stretch gap-3 rounded-2xl border p-3 ${s.surface} ${
                        product.isAvailable ? "" : "opacity-60"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => openDetail(product)}
                        className="min-w-0 flex-1 text-start"
                      >
                        <div className="flex flex-wrap gap-1">
                          {product.isPopular ? <Tag brand={brand}>{t("menu.flags.popular")}</Tag> : null}
                          {product.isNew ? <Tag brand={brand}>{t("menu.flags.new")}</Tag> : null}
                          {product.isVegetarian ? <Tag brand={brand}>{t("menu.flags.vegShort")}</Tag> : null}
                          {product.isSpicy ? <Tag brand={brand}>{t("menu.flags.spicy")}</Tag> : null}
                        </div>
                        <h3 className="mt-1 font-semibold leading-snug">{product.name}</h3>
                        <p className={`mt-0.5 line-clamp-2 text-[13px] ${s.muted}`}>{product.description}</p>
                        <p className="mt-1.5 font-bold" style={{ color: brand }} dir="ltr">
                          {money(product.price)}
                        </p>
                        {!product.isAvailable ? (
                          <p className={`mt-1 text-xs ${s.faint}`}>{t("publicMenu.unavailableToday")}</p>
                        ) : null}
                      </button>

                      <div className="relative shrink-0">
                        {product.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            loading="lazy"
                            className="h-[86px] w-[86px] rounded-xl object-cover"
                          />
                        ) : (
                          <span
                            className={`flex h-[86px] w-[86px] items-center justify-center rounded-xl ${s.imageFallback}`}
                          >
                            <UtensilsCrossed className="h-6 w-6" />
                          </span>
                        )}
                        {product.isAvailable ? (
                          <button
                            type="button"
                            onClick={() => (product.extras.length ? openDetail(product) : addToCart(product))}
                            aria-label={
                              product.extras.length
                                ? t("publicMenu.chooseOptions", { name: product.name })
                                : t("publicMenu.addProductToCart", { name: product.name })
                            }
                            className="absolute -bottom-1.5 -right-1.5 flex h-8 w-8 items-center justify-center rounded-full text-white shadow-md"
                            style={{ backgroundColor: brand }}
                          >
                            {quantityByProduct[product.id] ? (
                              <span className="text-xs font-bold">{quantityByProduct[product.id]}</span>
                            ) : (
                              <Plus className="h-4 w-4" />
                            )}
                          </button>
                        ) : null}
                      </div>
                    </article>
                  </li>
                ))}
              </ul>
            </section>
          ))
        ) : (
          <div className={`rounded-2xl border border-dashed p-10 text-center ${s.surface}`}>
            <Search className={`mx-auto mb-2 h-6 w-6 ${s.faint}`} />
            <p className="font-medium">{t("publicMenu.noDishes.title")}</p>
            <p className={`mt-1 text-sm ${s.muted}`}>{t("publicMenu.noDishes.description")}</p>
          </div>
        )}

        <footer className={`border-t pt-5 text-center text-xs ${s.divide} ${s.faint}`}>
          {publicMenu?.showAddress !== false && (restaurant.address || restaurant.city) ? (
            <p className="flex items-center justify-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" />
              {[restaurant.address, restaurant.city].filter(Boolean).join(", ")}
            </p>
          ) : null}
          {publicMenu?.showPhone !== false && restaurant.phone ? (
            <a href={`tel:${restaurant.phone}`} className="mt-1.5 flex items-center justify-center gap-1.5">
              <Phone className="h-3.5 w-3.5" />
              {restaurant.phone}
            </a>
          ) : null}
          {publicMenu?.showPoweredBy !== false ? (
            <p className="mt-3 inline-flex items-center justify-center gap-1.5">
              <LogoMark className="h-4 w-4 rounded" />
              {t("publicMenu.poweredBy")}
            </p>
          ) : null}
        </footer>
      </main>

      {itemCount > 0 && !placed && publicMenu?.allowCart !== false ? (
        <div className="fixed inset-x-0 bottom-0 z-30 p-4">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="mx-auto flex w-full max-w-2xl items-center justify-center gap-2 rounded-2xl px-5 py-4 text-[15px] font-semibold text-white shadow-xl transition-transform active:scale-[0.99]"
            style={{ backgroundColor: brand }}
          >
            <ShoppingBag className="h-5 w-5" />
            {t("publicMenu.viewCart", { count: itemCount, total: money(total) })}
          </button>
        </div>
      ) : null}

      {detail ? (
        <Sheet onClose={() => setDetail(null)} theme={restaurant.theme} title={detail.name}>
          {detail.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={detail.imageUrl} alt={detail.name} className="h-52 w-full rounded-2xl object-cover" />
          ) : null}
          <h3 className="mt-4 text-xl font-bold">{detail.name}</h3>
          <p className={`mt-1 text-sm ${s.muted}`}>{detail.description}</p>
          <p className="mt-3 text-lg font-bold" style={{ color: brand }} dir="ltr">
            {money(detail.price)}
          </p>

          {detail.extras.length ? (
            <fieldset className="mt-4">
              <legend className="text-sm font-medium">{t("publicMenu.extrasOptional")}</legend>
              <ul className={`mt-2 divide-y rounded-2xl border ${s.surface} ${s.divide}`}>
                {detail.extras.map((extra) => {
                  const checked = detailExtras.includes(extra.id);
                  return (
                    <li key={extra.id}>
                      <label className="flex cursor-pointer items-center gap-3 px-3.5 py-3">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setDetailExtras((current) =>
                              checked ? current.filter((id) => id !== extra.id) : [...current, extra.id],
                            )
                          }
                          className="h-4 w-4 rounded border-slate-300"
                          style={{ accentColor: brand }}
                        />
                        <span className="min-w-0 flex-1 truncate text-sm">{extra.name}</span>
                        <span className={`text-sm ${s.muted}`} dir="ltr">
                          + {money(extra.price)}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </fieldset>
          ) : null}

          <div className="mt-4 flex items-center gap-3">
            <span className="text-sm font-medium">{t("publicMenu.quantity")}</span>
            <div className={`flex items-center gap-1 rounded-xl border p-1 ${s.surface}`}>
              <IconButton onClick={() => setDetailQty((q) => Math.max(1, q - 1))} label={t("general.decrease")}>
                <Minus className="h-4 w-4" />
              </IconButton>
              <span className="w-8 text-center text-sm font-semibold">{detailQty}</span>
              <IconButton onClick={() => setDetailQty((q) => q + 1)} label={t("general.increase")}>
                <Plus className="h-4 w-4" />
              </IconButton>
            </div>
          </div>

          <label className="mt-4 block">
            <span className="text-sm font-medium">{t("publicMenu.kitchenNote")}</span>
            <textarea
              value={detailNote}
              onChange={(e) => setDetailNote(e.target.value)}
              rows={2}
              placeholder={t("publicMenu.notePlaceholder")}
              className={`mt-1.5 w-full rounded-xl border px-3 py-2 text-sm outline-none ${s.input}`}
            />
          </label>

          <button
            type="button"
            disabled={!detail.isAvailable}
            onClick={() => {
              addToCart(detail, detailQty, { extraIds: detailExtras, note: detailNote.trim() });
              setDetail(null);
            }}
            className="mt-5 w-full rounded-2xl px-5 py-3.5 font-semibold text-white disabled:opacity-50"
            style={{ backgroundColor: brand }}
          >
            {detail.isAvailable
              ? t("publicMenu.addToCart", {
                  total: money(detailUnitPrice * detailQty),
                })
              : t("menu.unavailable")}
          </button>
        </Sheet>
      ) : null}

      {cartOpen && !placed ? (
        <Sheet onClose={() => setCartOpen(false)} theme={restaurant.theme} title={t("publicMenu.cartSheetTitle", { count: itemCount })}>
          <h3 className="text-lg font-bold">{t("publicMenu.yourOrder")}</h3>

          <ul className={`mt-3 divide-y ${s.divide}`}>
            {lines.map((line) => (
              <li key={line.key} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{line.product.name}</p>
                  {line.extras.length ? (
                    <p className={`truncate text-xs ${s.muted}`}>
                      + {line.extras.map((extra) => extra.name).join(", ")}
                    </p>
                  ) : null}
                  {line.note ? <p className={`truncate text-xs italic ${s.faint}`}>{line.note}</p> : null}
                  <p className={`text-xs ${s.muted}`} dir="ltr">
                    {money(line.unitPrice)} × {line.quantity}
                  </p>
                </div>
                <div className={`flex items-center gap-1 rounded-xl border p-1 ${s.surface}`}>
                  <IconButton
                    onClick={() => changeLineQuantity(line.key, -1)}
                    label={t("publicMenu.removeOne", { name: line.product.name })}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </IconButton>
                  <span className="w-6 text-center text-sm font-semibold">{line.quantity}</span>
                  <IconButton
                    onClick={() => changeLineQuantity(line.key, 1)}
                    label={t("publicMenu.addOne", { name: line.product.name })}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </IconButton>
                </div>
                <span className="w-20 shrink-0 text-end text-sm font-semibold" dir="ltr">
                  {money(line.unitPrice * line.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className={`mt-3 space-y-1.5 border-t pt-3 text-sm ${s.divide}`}>
            <div className="flex justify-between">
              <span className={s.muted}>{t("publicMenu.subtotal")}</span>
              <span dir="ltr">{money(subtotal)}</span>
            </div>
            {restaurant.taxRate > 0 ? (
              <div className="flex justify-between">
                <span className={s.muted}>{t("publicMenu.tax", { rate: restaurant.taxRate })}</span>
                <span dir="ltr">{money(Math.round(subtotal * (restaurant.taxRate / 100) * 100) / 100)}</span>
              </div>
            ) : null}
            {restaurant.serviceCharge > 0 ? (
              <div className="flex justify-between">
                <span className={s.muted}>{t("publicMenu.service", { rate: restaurant.serviceCharge })}</span>
                <span dir="ltr">
                  {money(Math.round(subtotal * (restaurant.serviceCharge / 100) * 100) / 100)}
                </span>
              </div>
            ) : null}
            <div className="flex justify-between pt-1.5 text-base font-bold">
              <span>{t("orders.total")}</span>
              <span style={{ color: brand }} dir="ltr">{money(total)}</span>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            <Field
              label={t("publicMenu.customerName")}
              value={form.customerName}
              onChange={(value) => setForm({ ...form, customerName: value })}
              error={formErrors.customerName}
              placeholder={t("publicMenu.namePlaceholder")}
              className={s.input}
            />
            <Field
              label={t("customers.phone")}
              value={form.customerPhone}
              onChange={(value) => setForm({ ...form, customerPhone: value })}
              placeholder="06 12 34 56 78"
              type="tel"
              className={s.input}
            />
            <Field
              label={t("publicMenu.tableNumber")}
              value={form.tableNumber}
              onChange={(value) => setForm({ ...form, tableNumber: value })}
              placeholder="4"
              className={s.input}
            />
            <label className="block">
              <span className="text-sm font-medium">{t("orders.note")}</span>
              <textarea
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2}
                placeholder={t("publicMenu.orderNotePlaceholder")}
                className={`mt-1.5 w-full rounded-xl border px-3 py-2 text-sm outline-none ${s.input}`}
              />
            </label>
          </div>

          {formErrors.form ? <p className="mt-3 text-sm text-[#E53935]">{formErrors.form}</p> : null}
          {!restaurant.whatsapp ? (
            <p className={`mt-3 text-xs ${s.muted}`}>
              {t("publicMenu.noWhatsapp")}
            </p>
          ) : null}

          <button
            type="button"
            onClick={() => void submitOrder()}
            disabled={sending}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: brand }}
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingBag className="h-4 w-4" />}
            {sending ? t("publicMenu.sending") : t("buttons.whatsappOrder")}
          </button>
        </Sheet>
      ) : null}

      {placed ? (
        <Sheet
          onClose={() => {
            setPlaced(null);
            setCartOpen(false);
          }}
          theme={restaurant.theme}
          title={t("publicMenu.orderSent.title")}
        >
          <div className="py-4 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <Check className="h-7 w-7" />
            </span>
            <h3 className="mt-4 text-xl font-bold">{t("publicMenu.orderSent.heading")}</h3>
            <p className={`mt-1 text-sm ${s.muted}`}>
              {t("publicMenu.orderSent.description", {
                orderNumber: placed.orderNumber.replace(/^MF-/, ""),
              })}
            </p>

            {placed.whatsappUrl ? (
              <a
                href={placed.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 font-semibold text-white"
              >
                {t("buttons.openWhatsapp")}
              </a>
            ) : null}

            <button
              type="button"
              onClick={() => {
                setPlaced(null);
                setCartOpen(false);
              }}
              className={`mt-2 w-full rounded-2xl border px-5 py-3 text-sm font-medium ${s.surface}`}
            >
              {t("buttons.backToMenu")}
            </button>
          </div>
        </Sheet>
      ) : null}
    </div>
  );
}

function Sheet({
  children,
  onClose,
  theme,
  title,
}: {
  children: React.ReactNode;
  onClose: () => void;
  theme: "light" | "dark";
  title: string;
}) {
  const t = useT();
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const surface = theme === "dark" ? "bg-slate-900 text-slate-50" : "bg-white text-slate-900";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button type="button" aria-label={t("general.close")} className="absolute inset-0 bg-slate-950/60" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-3xl p-5 shadow-2xl sm:max-w-lg sm:rounded-3xl ${surface}`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t("general.close")}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  error,
  type = "text",
  className,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: string;
  type?: string;
  className?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`mt-1.5 h-11 w-full rounded-xl border px-3 text-sm outline-none ${className} ${
          error ? "border-[#E53935]" : ""
        }`}
      />
      {error ? <span className="mt-1 block text-xs text-[#E53935]">{error}</span> : null}
    </label>
  );
}

function IconButton({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
    >
      {children}
    </button>
  );
}

function Tag({ children, brand }: { children: React.ReactNode; brand: string }) {
  return (
    <span
      className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
      style={{ backgroundColor: `${brand}1a`, color: brand }}
    >
      {children}
    </span>
  );
}
