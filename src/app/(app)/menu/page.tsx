"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  Pencil,
  Plus,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { FileUpload } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/components/content/content-provider";
import { LOCALE_META, type Locale } from "@/lib/i18n-locales";
import { formatCurrency } from "@/lib/utils";
import type { Category, Product } from "@/types";

const TRANSLATION_LOCALES = ["en", "ar", "darija"] as const satisfies readonly Locale[];
type TranslationLocale = (typeof TRANSLATION_LOCALES)[number];

type TranslationForm = { name: string; description: string };
type TranslationsState = Record<TranslationLocale, TranslationForm>;

const emptyTranslations = (): TranslationsState => ({
  en: { name: "", description: "" },
  ar: { name: "", description: "" },
  darija: { name: "", description: "" },
});

function translationsToForm(
  translations: { locale: string; name: string; description?: string | null }[],
): TranslationsState {
  const state = emptyTranslations();
  for (const row of translations) {
    if (row.locale === "en" || row.locale === "ar" || row.locale === "darija") {
      state[row.locale] = { name: row.name, description: row.description ?? "" };
    }
  }
  return state;
}

function formToTranslationPayload(form: TranslationsState) {
  return TRANSLATION_LOCALES.filter((locale) => form[locale].name.trim()).map((locale) => ({
    locale,
    name: form[locale].name.trim(),
    description: form[locale].description.trim() || null,
  }));
}

const FLAGS = [
  { key: "isPopular", labelKey: "menu.flags.popular" },
  { key: "isFeatured", labelKey: "menu.flags.featured" },
  { key: "isVegetarian", labelKey: "menu.flags.vegetarian" },
  { key: "isSpicy", labelKey: "menu.flags.spicy" },
  { key: "isNew", labelKey: "menu.flags.new" },
] as const;

type ExtraForm = { name: string; price: string };

type ProductForm = {
  name: string;
  description: string;
  price: string;
  categoryId: string;
  imageUrl: string | null;
  isAvailable: boolean;
  isPopular: boolean;
  isFeatured: boolean;
  isVegetarian: boolean;
  isSpicy: boolean;
  isNew: boolean;
  extras: ExtraForm[];
};

const emptyProduct: ProductForm = {
  name: "",
  description: "",
  price: "",
  categoryId: "",
  imageUrl: null,
  isAvailable: true,
  isPopular: false,
  isFeatured: false,
  isVegetarian: false,
  isSpicy: false,
  isNew: false,
  extras: [],
};

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || "Une erreur est survenue.") as Error & { code?: string };
    error.code = data.code;
    throw error;
  }
  return data;
}

function toastPlanOrError(error: unknown, fallback: string) {
  const code = (error as { code?: string }).code;
  if (code === "PLAN_LIMIT") {
    toast.error(error instanceof Error ? error.message : fallback, {
      action: {
        label: "Upgrade Plan",
        onClick: () => {
          window.location.href = "/subscription";
        },
      },
    });
    return;
  }
  toast.error(error instanceof Error ? error.message : fallback);
}

export default function MenuPage() {
  const t = useT();
  const [tab, setTab] = useState("categories");
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [slug, setSlug] = useState("");
  const [currency, setCurrency] = useState("DH");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [categoryModal, setCategoryModal] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryForm, setCategoryForm] = useState({ name: "", description: "", imageUrl: null as string | null, isVisible: true });
  const [categoryError, setCategoryError] = useState("");

  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState<ProductForm>(emptyProduct);
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});

  const [categoryTranslations, setCategoryTranslations] = useState<TranslationsState>(emptyTranslations);
  const [productTranslations, setProductTranslations] = useState<TranslationsState>(emptyTranslations);
  const [translationTab, setTranslationTab] = useState<TranslationLocale>("en");

  const [pendingDelete, setPendingDelete] = useState<{ kind: "categories" | "products"; id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const dragIndex = useRef<number | null>(null);

  const load = useCallback(async () => {
    try {
      const [categoryRes, productRes, meRes] = await Promise.all([
        api("/api/categories", "GET"),
        api("/api/products", "GET"),
        api("/api/auth/me", "GET"),
      ]);
      setCategories(categoryRes.categories ?? []);
      setProducts(productRes.products ?? []);
      setSlug(meRes.restaurant?.slug ?? "");
      setCurrency(meRes.restaurant?.currency ?? "DH");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Chargement impossible.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function openCategory(category?: Category) {
    setEditingCategory(category ?? null);
    setCategoryError("");
    setCategoryForm({
      name: category?.name ?? "",
      description: category?.description ?? "",
      imageUrl: category?.imageUrl ?? null,
      isVisible: category?.isVisible ?? true,
    });
    setCategoryTranslations(emptyTranslations());
    setTranslationTab("en");
    setCategoryModal(true);

    if (category) {
      try {
        const res = await api(`/api/categories/${category.id}/translations`, "GET");
        setCategoryTranslations(translationsToForm(res.translations ?? []));
      } catch {
        toast.error("Impossible de charger les traductions.");
      }
    }
  }

  async function openProduct(product?: Product) {
    setEditingProduct(product ?? null);
    setProductErrors({});
    setProductForm(
      product
        ? {
            name: product.name,
            description: product.description ?? "",
            price: String(product.price),
            categoryId: product.categoryId,
            imageUrl: product.imageUrl,
            isAvailable: product.isAvailable,
            isPopular: product.isPopular,
            isFeatured: product.isFeatured,
            isVegetarian: product.isVegetarian,
            isSpicy: product.isSpicy,
            isNew: product.isNew,
            extras: (product.extras ?? []).map((extra) => ({ name: extra.name, price: String(extra.price) })),
          }
        : { ...emptyProduct, categoryId: categories[0]?.id ?? "" },
    );
    setProductTranslations(emptyTranslations());
    setTranslationTab("en");
    setProductModal(true);

    if (product) {
      try {
        const res = await api(`/api/products/${product.id}/translations`, "GET");
        setProductTranslations(translationsToForm(res.translations ?? []));
      } catch {
        toast.error("Impossible de charger les traductions.");
      }
    }
  }

  async function saveCategory() {
    if (categoryForm.name.trim().length < 1) {
      setCategoryError("Le nom est requis.");
      return;
    }
    setSaving(true);
    try {
      const res = await api(
        editingCategory ? `/api/categories/${editingCategory.id}` : "/api/categories",
        editingCategory ? "PATCH" : "POST",
        { ...categoryForm, name: categoryForm.name.trim() },
      );
      const categoryId = editingCategory?.id ?? res.category?.id;
      const translationPayload = formToTranslationPayload(categoryTranslations);
      if (categoryId && translationPayload.length) {
        await api(`/api/categories/${categoryId}/translations`, "PUT", translationPayload);
      }
      toast.success(editingCategory ? "Catégorie mise à jour" : "Catégorie créée");
      setCategoryModal(false);
      await load();
    } catch (error) {
      toastPlanOrError(error, "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  }

  async function saveProduct() {
    const errors: Record<string, string> = {};
    if (!productForm.name.trim()) errors.name = "Le nom est requis.";
    const price = Number(productForm.price);
    if (!productForm.price || Number.isNaN(price) || price <= 0) errors.price = "Prix invalide.";
    if (!productForm.categoryId) errors.categoryId = "Choisissez une catégorie.";

    const extras = productForm.extras
      .map((extra) => ({ name: extra.name.trim(), price: Number(extra.price || 0) }))
      .filter((extra) => extra.name.length > 0);
    if (extras.some((extra) => Number.isNaN(extra.price) || extra.price < 0)) {
      errors.extras = "Prix d'extra invalide.";
    }

    setProductErrors(errors);
    if (Object.keys(errors).length) return;

    setSaving(true);
    try {
      const res = await api(
        editingProduct ? `/api/products/${editingProduct.id}` : "/api/products",
        editingProduct ? "PATCH" : "POST",
        { ...productForm, name: productForm.name.trim(), price, extras },
      );
      const productId = editingProduct?.id ?? res.product?.id;
      const translationPayload = formToTranslationPayload(productTranslations);
      if (productId && translationPayload.length) {
        await api(`/api/products/${productId}/translations`, "PUT", translationPayload);
      }
      toast.success(editingProduct ? "Produit mis à jour" : "Produit ajouté");
      setProductModal(false);
      await load();
    } catch (error) {
      toastPlanOrError(error, "Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  }

  async function duplicateProduct(product: Product) {
    try {
      await api("/api/products", "POST", {
        name: `${product.name} (copie)`,
        description: product.description,
        price: product.price,
        categoryId: product.categoryId,
        imageUrl: product.imageUrl,
        isAvailable: product.isAvailable,
        isPopular: product.isPopular,
        isFeatured: product.isFeatured,
        isVegetarian: product.isVegetarian,
        isSpicy: product.isSpicy,
        isNew: product.isNew,
        extras: (product.extras ?? []).map((extra) => ({ name: extra.name, price: extra.price })),
      });
      toast.success("Produit dupliqué");
      await load();
    } catch (error) {
      toastPlanOrError(error, "Duplication impossible.");
    }
  }

  async function toggleProduct(product: Product) {
    setProducts((current) =>
      current.map((p) => (p.id === product.id ? { ...p, isAvailable: !p.isAvailable } : p)),
    );
    try {
      await api(`/api/products/${product.id}`, "PATCH", { isAvailable: !product.isAvailable });
      toast.success(product.isAvailable ? "Produit marqué indisponible" : "Produit disponible");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Mise à jour impossible.");
      await load();
    }
  }

  async function toggleCategory(category: Category) {
    setCategories((current) =>
      current.map((c) => (c.id === category.id ? { ...c, isVisible: !c.isVisible } : c)),
    );
    try {
      await api(`/api/categories/${category.id}`, "PATCH", { isVisible: !category.isVisible });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Mise à jour impossible.");
      await load();
    }
  }

  async function confirmDelete() {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await api(`/api/${pendingDelete.kind}/${pendingDelete.id}`, "DELETE");
      toast.success("Supprimé");
      setPendingDelete(null);
      await load();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Suppression impossible.");
    } finally {
      setDeleting(false);
    }
  }

  async function persistOrder(next: Category[]) {
    setCategories(next);
    try {
      await api("/api/categories/reorder", "POST", { orderedIds: next.map((c) => c.id) });
    } catch {
      toast.error("Réorganisation impossible.");
      await load();
    }
  }

  function moveCategory(from: number, to: number) {
    if (to < 0 || to >= categories.length || from === to) return;
    const next = [...categories];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    void persistOrder(next);
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title={t("menu.manageTitle")}
        subtitle={t("menu.manageDescription")}
        actions={
          <>
            {slug ? (
              <Link href={`/menu/${slug}`} target="_blank" rel="noopener noreferrer">
                <Button variant="outline">
                  <Eye className="h-4 w-4" />
                  {t("buttons.previewMenu")}
                </Button>
              </Link>
            ) : null}
            <Button onClick={() => (tab === "categories" ? openCategory() : openProduct())}>
              <Plus className="h-4 w-4" />
              {tab === "categories" ? t("buttons.addCategory") : t("buttons.addProduct")}
            </Button>
          </>
        }
      />

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "categories", label: t("menu.categories"), count: categories.length },
          { value: "products", label: t("menu.products"), count: products.length },
        ]}
      />

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[76px] rounded-card" />
          ))}
        </div>
      ) : tab === "categories" ? (
        categories.length ? (
          <ul className="divide-y divide-divider overflow-hidden rounded-card border border-line bg-card">
            {categories.map((category, index) => (
              <li
                key={category.id}
                draggable
                onDragStart={() => {
                  dragIndex.current = index;
                }}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex.current !== null) moveCategory(dragIndex.current, index);
                  dragIndex.current = null;
                }}
                className="flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-card-hover"
              >
                <span className="cursor-grab text-disabled active:cursor-grabbing" aria-hidden>
                  <GripVertical className="h-4 w-4" />
                </span>

                {category.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={category.imageUrl} alt={category.name} className="h-11 w-11 rounded-token object-cover" />
                ) : (
                  <span className="flex h-11 w-11 items-center justify-center rounded-token bg-danger-bg text-primary">
                    <UtensilsCrossed className="h-5 w-5" />
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-heading">{category.name}</p>
                  <p className="text-sm text-muted">
                    {t("menu.productsCount", { count: category._count?.products ?? 0 })}
                    {category.isVisible ? "" : ` · ${t("menu.hidden")}`}
                  </p>
                </div>

                <div className="flex items-center gap-0.5">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => void toggleCategory(category)}
                    aria-label={category.isVisible ? "Masquer la catégorie" : "Afficher la catégorie"}
                  >
                    {category.isVisible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => openCategory(category)} aria-label="Modifier">
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => setPendingDelete({ kind: "categories", id: category.id, name: category.name })}
                    aria-label="Supprimer"
                    className="text-primary"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                  <div className="ml-1 hidden flex-col sm:flex">
                    <button
                      type="button"
                      onClick={() => moveCategory(index, index - 1)}
                      disabled={index === 0}
                      aria-label="Monter la catégorie"
                      className="px-1 text-[10px] text-muted hover:text-secondary-text disabled:opacity-30"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      onClick={() => moveCategory(index, index + 1)}
                      disabled={index === categories.length - 1}
                      aria-label="Descendre la catégorie"
                      className="px-1 text-[10px] text-muted hover:text-secondary-text disabled:opacity-30"
                    >
                      ▼
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={UtensilsCrossed}
            title={t("menu.empty.title")}
            description={t("menu.empty.categoryDescription")}
            actionLabel={t("buttons.addCategory")}
            onAction={() => openCategory()}
          />
        )
      ) : products.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => (
            <article
              key={product.id}
              className="flex flex-col overflow-hidden rounded-card border border-line bg-card shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <div className="relative h-40 bg-surface">
                {product.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={product.imageUrl} alt={product.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-muted">
                    <UtensilsCrossed className="h-7 w-7" />
                  </span>
                )}
                <div className="absolute left-2 top-2 flex flex-wrap gap-1">
                  {product.isPopular ? <Tag>{t("menu.flags.popular")}</Tag> : null}
                  {product.isNew ? <Tag>{t("menu.flags.new")}</Tag> : null}
                </div>
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-heading">{product.name}</h3>
                  <span className="shrink-0 font-bold text-primary">
                    {formatCurrency(product.price, currency)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-muted">
                  {product.description || t("menu.noDescription")}
                </p>
                <p className="mt-2 text-xs text-muted">{product.category?.name}</p>

                <button
                  type="button"
                  onClick={() => void toggleProduct(product)}
                  className={`mt-3 self-start rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                    product.isAvailable
                      ? "bg-success-bg text-success hover:bg-success-bg"
                      : "bg-surface text-muted hover:bg-surface-hover"
                  }`}
                >
                  {product.isAvailable ? t("menu.available") : t("menu.unavailable")}
                </button>

                <div className="mt-4 flex gap-2 border-t border-divider pt-3">
                  <Button variant="outline" size="sm" className="flex-1" onClick={() => openProduct(product)}>
                    <Pencil className="h-3.5 w-3.5" />
                    {t("buttons.edit")}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void duplicateProduct(product)}
                    aria-label="Dupliquer le produit"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary"
                    onClick={() => setPendingDelete({ kind: "products", id: product.id, name: product.name })}
                    aria-label="Supprimer le produit"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          branded
          title={t("empty.products.title")}
          description={
            categories.length
              ? t("menu.empty.productsWithCategories")
              : t("menu.empty.productsNoCategories")
          }
          actionLabel={categories.length ? t("buttons.addProduct") : t("buttons.addCategory")}
          onAction={() => (categories.length ? openProduct() : openCategory())}
        />
      )}

      <Modal
        open={categoryModal}
        onClose={() => setCategoryModal(false)}
        title={editingCategory ? "Modifier la catégorie" : "Nouvelle catégorie"}
        description="Les catégories structurent votre menu public."
      >
        <div className="space-y-4">
          <Input
            label="Nom de la catégorie"
            placeholder="Pizzas"
            value={categoryForm.name}
            error={categoryError}
            onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
          />
          <Textarea
            label="Description"
            placeholder="Pâte maison, cuisson à la minute"
            value={categoryForm.description}
            onChange={(e) => setCategoryForm({ ...categoryForm, description: e.target.value })}
          />
          <FileUpload
            folder="categories"
            label="Image de la catégorie"
            value={categoryForm.imageUrl}
            onChange={(url) => setCategoryForm({ ...categoryForm, imageUrl: url })}
          />
          <Switch
            label="Visible sur le menu public"
            checked={categoryForm.isVisible}
            onChange={(checked) => setCategoryForm({ ...categoryForm, isVisible: checked })}
          />
          <CatalogTranslationFields
            title="Traductions"
            hint="Le français reste la langue de base (champs ci-dessus). Ajoutez ici les autres langues."
            tab={translationTab}
            onTabChange={setTranslationTab}
            form={categoryTranslations}
            onChange={setCategoryTranslations}
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCategoryModal(false)} disabled={saving}>
              Annuler
            </Button>
            <Button loading={saving} onClick={() => void saveCategory()}>
              {editingCategory ? "Enregistrer" : "Créer la catégorie"}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        open={productModal}
        onClose={() => setProductModal(false)}
        title={editingProduct ? "Modifier le produit" : "Nouveau produit"}
        description="Ces informations apparaissent sur votre menu public."
        className="sm:max-w-2xl"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Nom du produit"
            placeholder="Margherita"
            value={productForm.name}
            error={productErrors.name}
            onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
          />
          <Input
            label={`Prix (${currency})`}
            type="number"
            min="0"
            step="0.5"
            placeholder="35"
            value={productForm.price}
            error={productErrors.price}
            onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
          />
          <Select
            label="Catégorie"
            value={productForm.categoryId}
            error={productErrors.categoryId}
            onChange={(e) => setProductForm({ ...productForm, categoryId: e.target.value })}
            options={[
              { value: "", label: "Choisir une catégorie" },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
          <Textarea
            label="Description"
            placeholder="Sauce tomate, mozzarella, basilic"
            value={productForm.description}
            onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
          />
          <FileUpload
            className="sm:col-span-2"
            folder="products"
            label="Photo du produit"
            value={productForm.imageUrl}
            onChange={(url) => setProductForm({ ...productForm, imageUrl: url })}
          />

          <Switch
            className="sm:col-span-2"
            label="Disponible à la commande"
            description="Les produits indisponibles restent visibles mais ne peuvent pas être commandés."
            checked={productForm.isAvailable}
            onChange={(checked) => setProductForm({ ...productForm, isAvailable: checked })}
          />

          <div className="grid gap-2 sm:col-span-2 sm:grid-cols-2">
            {FLAGS.map((flag) => (
              <Switch
                key={flag.key}
                label={t(flag.labelKey)}
                checked={productForm[flag.key]}
                onChange={(checked) => setProductForm({ ...productForm, [flag.key]: checked })}
              />
            ))}
          </div>

          <div className="sm:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-secondary-text">Extras / suppléments</p>
                <p className="text-xs text-muted">
                  Options que le client peut ajouter depuis le menu (fromage, sauce, portion…).
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setProductForm({ ...productForm, extras: [...productForm.extras, { name: "", price: "" }] })
                }
              >
                <Plus className="h-4 w-4" />
                Ajouter
              </Button>
            </div>

            {productForm.extras.length ? (
              <ul className="mt-3 space-y-2">
                {productForm.extras.map((extra, index) => (
                  <li key={index} className="flex items-end gap-2">
                    <Input
                      className="flex-1"
                      label={index === 0 ? "Nom" : undefined}
                      placeholder="Extra fromage"
                      value={extra.name}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          extras: productForm.extras.map((item, i) =>
                            i === index ? { ...item, name: e.target.value } : item,
                          ),
                        })
                      }
                    />
                    <Input
                      className="w-28"
                      label={index === 0 ? `Prix (${currency})` : undefined}
                      type="number"
                      min="0"
                      step="0.5"
                      placeholder="5"
                      value={extra.price}
                      onChange={(e) =>
                        setProductForm({
                          ...productForm,
                          extras: productForm.extras.map((item, i) =>
                            i === index ? { ...item, price: e.target.value } : item,
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProductForm({
                          ...productForm,
                          extras: productForm.extras.filter((_, i) => i !== index),
                        })
                      }
                      aria-label={`Retirer l'extra ${extra.name || index + 1}`}
                      className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-token text-muted transition-colors hover:bg-danger-bg hover:text-primary"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            {productErrors.extras ? (
              <p className="mt-2 text-xs text-danger">{productErrors.extras}</p>
            ) : null}
          </div>

          <CatalogTranslationFields
            className="sm:col-span-2"
            title="Traductions"
            hint="Le français reste la langue de base (champs ci-dessus). Ajoutez ici les autres langues."
            tab={translationTab}
            onTabChange={setTranslationTab}
            form={productTranslations}
            onChange={setProductTranslations}
          />

          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="outline" onClick={() => setProductModal(false)} disabled={saving}>
              Annuler
            </Button>
            <Button loading={saving} onClick={() => void saveProduct()}>
              {editingProduct ? "Enregistrer le produit" : "Ajouter le produit"}
            </Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
        loading={deleting}
        danger
        title={`Supprimer « ${pendingDelete?.name ?? ""} » ?`}
        description={
          pendingDelete?.kind === "categories"
            ? "Les produits de cette catégorie seront également supprimés. Cette action est définitive."
            : "Ce produit sera retiré de votre menu. Cette action est définitive."
        }
        confirmLabel="Supprimer"
      />
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-lg bg-card/95 px-2 py-0.5 text-[11px] font-semibold text-primary shadow-sm">
      {children}
    </span>
  );
}

function CatalogTranslationFields({
  title,
  hint,
  tab,
  onTabChange,
  form,
  onChange,
  className,
}: {
  title: string;
  hint: string;
  tab: TranslationLocale;
  onTabChange: (locale: TranslationLocale) => void;
  form: TranslationsState;
  onChange: (next: TranslationsState) => void;
  className?: string;
}) {
  const active = form[tab];

  return (
    <div className={className}>
      <div className="mb-3">
        <p className="text-sm font-medium text-secondary-text">{title}</p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      <Tabs
        variant="pill"
        value={tab}
        onChange={(value) => onTabChange(value as TranslationLocale)}
        tabs={TRANSLATION_LOCALES.map((locale) => ({
          value: locale,
          label: LOCALE_META[locale].nativeName,
        }))}
      />
      <div className="mt-3 space-y-3" dir={LOCALE_META[tab].direction}>
        <Input
          label={`Nom (${LOCALE_META[tab].nativeName})`}
          placeholder={LOCALE_META[tab].nativeName}
          value={active.name}
          onChange={(e) =>
            onChange({
              ...form,
              [tab]: { ...active, name: e.target.value },
            })
          }
        />
        <Textarea
          label={`Description (${LOCALE_META[tab].nativeName})`}
          value={active.description}
          onChange={(e) =>
            onChange({
              ...form,
              [tab]: { ...active, description: e.target.value },
            })
          }
        />
      </div>
    </div>
  );
}
