import { redirect } from "next/navigation";

const MAP: Record<string, string> = {
  languages: "/admin/control-center/languages",
  branding: "/admin/control-center/branding",
  theme: "/admin/control-center/theme",
  navigation: "/admin/control-center?section=navigation",
  features: "/admin/control-center?section=features",
  notifications: "/admin/control-center?section=notifications",
  maintenance: "/admin/control-center?section=maintenance",
  announcements: "/admin/control-center?section=announcements",
};

export default async function ControlCenterSectionRedirect({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  redirect(MAP[section] ?? `/admin/control-center?section=${section}`);
}
