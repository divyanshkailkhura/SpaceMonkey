import { redirect } from "next/navigation"

/** The dashboard and the home feed are one page now; old links still land. */
export default function DashboardPage() {
  redirect("/home")
}
