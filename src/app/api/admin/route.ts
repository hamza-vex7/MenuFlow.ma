import { prisma } from "@/lib/db/prisma";
import { requireUser } from "@/lib/auth/session";
import { handleApiError, jsonOk } from "@/lib/api";
import { getSubscriptionPlans, minorToMajor } from "@/services/pricing";

async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "ADMIN") throw new Error("FORBIDDEN");
  return user;
}

export async function GET() {
  try {
    await requireAdmin();

    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [restaurants, activeSubs, newRegistrations, users, restaurantList, subscriptions, catalog] =
      await Promise.all([
        prisma.restaurant.count(),
        prisma.subscription.count({ where: { status: "ACTIVE", plan: { not: "FREE" } } }),
        prisma.user.count({ where: { createdAt: { gte: monthStart } } }),
        prisma.user.count(),
        prisma.restaurant.findMany({
          include: {
            subscription: true,
            members: { include: { user: true }, take: 1 },
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        }),
        prisma.subscription.findMany({
          include: { restaurant: true },
          orderBy: { createdAt: "desc" },
        }),
        getSubscriptionPlans({ activeOnly: false, bypassCache: true }),
      ]);

    const catalogByKey = Object.fromEntries(catalog.map((p) => [p.key, p]));

    // MRR uses locked subscription terms when present; otherwise current catalog price.
    const monthlyRevenue = subscriptions
      .filter((s) => s.status === "ACTIVE")
      .reduce((sum, s) => {
        if (s.priceMinor != null) return sum + minorToMajor(s.priceMinor);
        const plan = catalogByKey[s.plan];
        return sum + (plan?.price ?? 0);
      }, 0);

    return jsonOk({
      stats: {
        restaurants,
        activeSubscriptions: activeSubs,
        monthlyRevenue,
        newRegistrations,
        activeUsers: users,
      },
      restaurants: restaurantList.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        isActive: r.isActive,
        plan: r.subscription?.plan ?? "FREE",
        status: r.subscription?.status ?? "ACTIVE",
        createdAt: r.createdAt,
        owner: r.members[0]?.user?.name ?? "—",
        ownerEmail: r.members[0]?.user?.email ?? "—",
      })),
      subscriptions,
      users: await prisma.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
    });
  } catch (e) {
    return handleApiError(e);
  }
}
