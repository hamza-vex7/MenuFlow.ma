"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Building2, CreditCard, ExternalLink, LogOut, TrendingUp, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/logo";
import { StatsCard } from "@/components/dashboard/stats-card";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs } from "@/components/ui/tabs";
import { formatCurrency } from "@/lib/utils";

const dateFormatter = new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", year: "numeric" });

const PLAN_BADGE: Record<string, string> = {
  FREE: "bg-slate-100 text-slate-600",
  PRO: "bg-red-50 text-[#E53935]",
  BUSINESS: "bg-slate-900 text-white",
};

type AdminData = {
  stats: {
    restaurants: number;
    activeSubscriptions: number;
    monthlyRevenue: number;
    newRegistrations: number;
    activeUsers: number;
  };
  restaurants: {
    id: string;
    name: string;
    slug: string;
    isActive: boolean;
    owner: string;
    ownerEmail: string;
    plan: string;
    status: string;
    createdAt: string;
  }[];
  users: { id: string; name: string; email: string; role: string; createdAt: string }[];
  subscriptions: {
    id: string;
    plan: string;
    status: string;
    renewalDate: string | null;
    restaurant: { name: string };
  }[];
};

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminData | null>(null);
  const [tab, setTab] = useState("restaurants");

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin");
      if (res.status === 401 || res.status === 403) {
        router.replace("/forbidden");
        return;
      }
      if (!res.ok) throw new Error("Administration indisponible.");
      setData((await res.json()) as AdminData);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Une erreur est survenue.");
    }
  }, [router]);

  useEffect(() => {
    void load();
  }, [load]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950">
      <header className="bg-[#0F172A] px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold">
            MenuFlow <span className="text-slate-400">Admin</span>
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/admin/content">
              <Button variant="ghost" className="text-slate-300 hover:bg-white/10 hover:text-white">
                Contenu
              </Button>
            </Link>
            <Link href="/admin/pricing">
              <Button variant="ghost" className="text-slate-300 hover:bg-white/10 hover:text-white">
                Tarifs
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" className="text-slate-300 hover:bg-white/10 hover:text-white">
                Tableau de bord
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="text-slate-300 hover:bg-white/10 hover:text-white"
              onClick={() => void logout()}
            >
              <LogOut className="h-4 w-4" />
              Déconnexion
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] space-y-5 p-5 sm:p-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Administration</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Pilotage global de la plateforme.</p>
        </div>

        {!data ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-[122px] rounded-2xl" />
              ))}
            </div>
            <Skeleton className="h-96 rounded-2xl" />
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              <StatsCard title="Restaurants" value={data.stats.restaurants} icon={Building2} tone="red" />
              <StatsCard
                title="Abonnements actifs"
                value={data.stats.activeSubscriptions}
                icon={CreditCard}
                tone="green"
              />
              <StatsCard
                title="Revenu mensuel"
                value={formatCurrency(data.stats.monthlyRevenue, "DH")}
                icon={TrendingUp}
                tone="amber"
              />
              <StatsCard
                title="Inscriptions ce mois"
                value={data.stats.newRegistrations}
                icon={UserPlus}
                tone="slate"
              />
              <StatsCard title="Utilisateurs" value={data.stats.activeUsers} icon={Users} tone="red" />
            </div>

            <Tabs
              value={tab}
              onChange={setTab}
              tabs={[
                { value: "restaurants", label: "Restaurants", count: data.restaurants.length },
                { value: "users", label: "Utilisateurs", count: data.users.length },
                { value: "subscriptions", label: "Abonnements", count: data.subscriptions.length },
              ]}
            />

            {tab === "restaurants" ? (
              <Section title="Restaurants" description="50 derniers restaurants créés." bodyClassName="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-sm">
                    <Head columns={["Restaurant", "Propriétaire", "Offre", "Statut", "Inscription", "Menu"]} />
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {data.restaurants.map((restaurant) => (
                        <tr key={restaurant.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">{restaurant.name}</td>
                          <td className="px-5 py-3">
                            <p className="text-slate-700 dark:text-slate-200">{restaurant.owner}</p>
                            <p className="text-xs text-slate-400">{restaurant.ownerEmail}</p>
                          </td>
                          <td className="px-5 py-3">
                            <Badge plan={restaurant.plan} />
                          </td>
                          <td className="px-5 py-3 text-slate-600 dark:text-slate-300">
                            {restaurant.isActive ? "Actif" : "Suspendu"}
                          </td>
                          <td className="px-5 py-3 text-slate-500">
                            {dateFormatter.format(new Date(restaurant.createdAt))}
                          </td>
                          <td className="px-5 py-3">
                            <Link
                              href={`/menu/${restaurant.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[#E53935] hover:underline"
                            >
                              Voir
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>
            ) : null}

            {tab === "users" ? (
              <Section title="Utilisateurs" description="Comptes enregistrés sur la plateforme." bodyClassName="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-sm">
                    <Head columns={["Nom", "Email", "Rôle", "Inscription"]} />
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {data.users.map((user) => (
                        <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">{user.name}</td>
                          <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{user.email}</td>
                          <td className="px-5 py-3">
                            <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                              {user.role}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-500">
                            {dateFormatter.format(new Date(user.createdAt))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>
            ) : null}

            {tab === "subscriptions" ? (
              <Section title="Abonnements" description="Suivi des offres et renouvellements." bodyClassName="p-0">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-sm">
                    <Head columns={["Restaurant", "Offre", "Statut", "Renouvellement"]} />
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {data.subscriptions.map((subscription) => (
                        <tr key={subscription.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="px-5 py-3 font-medium text-slate-900 dark:text-white">
                            {subscription.restaurant.name}
                          </td>
                          <td className="px-5 py-3">
                            <Badge plan={subscription.plan} />
                          </td>
                          <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{subscription.status}</td>
                          <td className="px-5 py-3 text-slate-500">
                            {subscription.renewalDate
                              ? dateFormatter.format(new Date(subscription.renewalDate))
                              : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Section>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}

function Head({ columns }: { columns: string[] }) {
  return (
    <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
      <tr>
        {columns.map((column) => (
          <th key={column} className="px-5 py-3 font-medium">
            {column}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function Badge({ plan }: { plan: string }) {
  return (
    <span className={`rounded-lg px-2 py-1 text-xs font-semibold ${PLAN_BADGE[plan] ?? PLAN_BADGE.FREE}`}>
      {plan}
    </span>
  );
}
