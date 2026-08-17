import { redirect } from "next/navigation";

/** Convenience route that triggers a JSON export download. */
export default function AdminContentExportPage() {
  redirect("/api/admin/content?locale=fr&format=json");
}
