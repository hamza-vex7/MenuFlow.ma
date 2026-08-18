import { redirect } from "next/navigation";

/** Canonical admin plan manager lives at /admin/pricing. */
export default function AdminPlansRedirect() {
  redirect("/admin/pricing");
}
