import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
  remember: z.boolean().optional(),
});

export const registerSchema = z
  .object({
    ownerName: z.string().min(2, "Nom requis"),
    restaurantName: z.string().min(2, "Nom du restaurant requis"),
    email: z.string().email("Email invalide"),
    password: z.string().min(8, "Minimum 8 caractères"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export const restaurantSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional().nullable(),
  address: z.string().optional().nullable(),
  city: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  whatsapp: z.string().optional().nullable(),
  logoUrl: z.string().optional().nullable(),
  coverUrl: z.string().optional().nullable(),
  primaryColor: z.string().optional(),
  menuTheme: z.enum(["light", "dark"]).optional(),
  currency: z.string().optional(),
  language: z.enum(["fr", "en", "ar"]).optional(),
  taxRate: z.coerce.number().min(0).max(100).optional(),
  serviceCharge: z.coerce.number().min(0).max(100).optional(),
  openingHours: z.record(z.string(), z.any()).optional(),
  onboardingDone: z.boolean().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(1, "Nom requis"),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  isVisible: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export const productSchema = z.object({
  name: z.string().min(1, "Nom requis"),
  description: z.string().optional().nullable(),
  price: z.coerce.number().positive("Prix invalide"),
  categoryId: z.string().min(1),
  imageUrl: z.string().optional().nullable(),
  isAvailable: z.boolean().optional(),
  isPopular: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  isVegetarian: z.boolean().optional(),
  isSpicy: z.boolean().optional(),
  isNew: z.boolean().optional(),
  additionalImages: z.array(z.string()).optional(),
  extras: z
    .array(
      z.object({
        name: z.string().min(1, "Nom du supplément requis"),
        price: z.coerce.number().min(0, "Prix invalide"),
      }),
    )
    .optional(),
});

export const orderItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().int().positive(),
  extraIds: z.array(z.string()).optional(),
  note: z.string().max(200).optional().nullable(),
});

export const createOrderSchema = z.object({
  restaurantSlug: z.string().min(1),
  items: z.array(orderItemSchema).min(1, "Panier vide"),
  customerName: z.string().min(1, "Nom requis"),
  customerPhone: z.string().optional().nullable(),
  tableNumber: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export const accountSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });
