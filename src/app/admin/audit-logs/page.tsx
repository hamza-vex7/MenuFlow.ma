"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";

type Log = {
  id: string;
  adminUserId: string | null;
  action: string;
  resourceType: string;
  resourceId: string | null;
  createdAt: string;
};

export default function AuditLogsPage() {
  const router = useRouter();
  const [logs, setLogs] = useState<Log[] | null>(null);
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams({ view: "audit", q });
      const res = await fetch(`/api/admin/control-center?${params}`);
      if (res.status === 401 || res.status === 403) {
        router.replace("/forbidden");
        return;
      }
      if (!res.ok) throw new Error("Audit logs unavailable");
      const data = (await res.json()) as { logs: Log[] };
      setLogs(data.logs);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error");
    }
  }, [q, router]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-sidebar px-5 py-4 text-white sm:px-8">
        <div className="mx-auto flex max-w-[1200px] items-center gap-3">
          <LogoMark className="h-8 w-8" />
          <span className="font-semibold">Audit Logs</span>
          <Link href="/admin/control-center" className="ml-auto">
            <Button variant="ghost" className="text-disabled hover:bg-card/10 hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Control Center
            </Button>
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] space-y-4 p-5 sm:p-8">
        <Input
          label="Search"
          placeholder="action, resource…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <Section title="Recent admin actions">
          {!logs ? (
            <Skeleton className="h-40" />
          ) : logs.length === 0 ? (
            <p className="text-sm text-muted">No audit entries yet.</p>
          ) : (
            <ul className="space-y-2">
              {logs.map((log) => (
                <li
                  key={log.id}
                  className="rounded-token border border-divider px-3 py-2 text-sm"
                >
                  <p className="font-medium text-heading">
                    {log.action} · {log.resourceType}
                    {log.resourceId ? ` · ${log.resourceId}` : ""}
                  </p>
                  <p className="text-xs text-muted">
                    {new Date(log.createdAt).toLocaleString("fr-FR")}
                    {log.adminUserId ? ` · admin ${log.adminUserId.slice(0, 8)}…` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </main>
    </div>
  );
}
