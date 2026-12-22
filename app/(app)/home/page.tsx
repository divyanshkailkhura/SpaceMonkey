import { redirect } from "next/navigation"
import { getServerSession } from "next-auth"
import { HomeFeed } from "@/components/HomeFeed"
import { authOptions } from "@/lib/auth"

export default async function HomePage() {
  const session = await getServerSession(authOptions)
  if (!session?.user) redirect("/auth")
  return <HomeFeed />
}
