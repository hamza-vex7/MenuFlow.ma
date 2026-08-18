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
  FREE: "bg-surface text-secondary-text",
  PRO: "bg-danger-bg text-primary",
  BUSINESS: "bg-sidebar text-sidebar-active-fg",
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
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1400px] items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold">
            MenuFlow <span className="text-muted">Admin</span>
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Link href="/admin/control-center">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                Control Center
              </Button>
            </Link>
            <Link href="/admin/control-center/theme">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                Thème
              </Button>
            </Link>
            <Link href="/admin/content">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                Contenu
              </Button>
            </Link>
            <Link href="/admin/pricing">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                Tarifs
              </Button>
            </Link>
            <Link href="/admin/subscriptions">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                Abonnements
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
                Tableau de bord
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="text-disabled hover:bg-card/10 hover:text-white"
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
          <h1 className="text-2xl font-bold tracking-tight text-heading">Administration</h1>
          <p className="mt-1 text-sm text-muted">Pilotage global de la plateforme.</p>
        </div>

        {!data ? (
          <div className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {[0, 1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-[122px] rounded-card" />
              ))}
            </div>
            <Skeleton className="h-96 rounded-card" />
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
                    <tbody className="divide-y divide-divider">
                      {data.restaurants.map((restaurant) => (
                        <tr key={restaurant.id} className="hover:bg-card-hover">
                          <td className="px-5 py-3 font-medium text-heading">{restaurant.name}</td>
                          <td className="px-5 py-3">
                            <p className="text-secondary-text">{restaurant.owner}</p>
                            <p className="text-xs text-muted">{restaurant.ownerEmail}</p>
                          </td>
                          <td className="px-5 py-3">
                            <Badge plan={restaurant.plan} />
                          </td>
                          <td className="px-5 py-3 text-secondary-text">
                            {restaurant.isActive ? "Actif" : "Suspendu"}
                          </td>
                          <td className="px-5 py-3 text-muted">
                            {dateFormatter.format(new Date(restaurant.createdAt))}
                          </td>
                          <td className="px-5 py-3">
                            <Link
                              href={`/menu/${restaurant.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-primary hover:underline"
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
                    <tbody className="divide-y divide-divider">
                      {data.users.map((user) => (
                        <tr key={user.id} className="hover:bg-card-hover">
                          <td className="px-5 py-3 font-medium text-heading">{user.name}</td>
                          <td className="px-5 py-3 text-secondary-text">{user.email}</td>
                          <td className="px-5 py-3">
                            <span className="rounded-lg bg-surface px-2 py-1 text-xs font-medium text-secondary-text">
                              {user.role}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-muted">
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
                    <tbody className="divide-y divide-divider">
                      {data.subscriptions.map((subscription) => (
                        <tr key={subscription.id} className="hover:bg-card-hover">
                          <td className="px-5 py-3 font-medium text-heading">
                            {subscription.restaurant.name}
                          </td>
                          <td className="px-5 py-3">
                            <Badge plan={subscription.plan} />
                          </td>
                          <td className="px-5 py-3 text-secondary-text">{subscription.status}</td>
                          <td className="px-5 py-3 text-muted">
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
    <thead className="bg-surface text-start text-xs uppercase tracking-wide text-muted">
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
