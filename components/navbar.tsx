"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSession, signOut } from "next-auth/react"
import { LogOut, Menu, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Logo } from "@/components/Logo"
import { MoonGlyph } from "@/components/MoonGlyph"
import { PersonAvatar } from "@/components/PersonAvatar"
import { ThemeToggle } from "@/components/theme-toggle"
import { cn } from "@/lib/utils"

const PUBLIC_LINKS = [
  { name: "Star map", href: "/map" },
  { name: "Community", href: "/community" },
  { name: "Events", href: "/events" },
  { name: "Discover", href: "/search" },
]

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [now, setNow] = useState<Date | null>(null)
  const { data: session, status } = useSession()
  const pathname = usePathname()
  useEffect(() => setNow(new Date()), [])

  const user = session?.user
  const links = user ? [{ name: "Tonight", href: "/home" }, ...PUBLIC_LINKS] : PUBLIC_LINKS
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  const openSearch = () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true }))
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center gap-8 px-5 sm:px-10">
        <Link href={user ? "/home" : "/"} className="flex min-h-11 items-center" aria-label="SpaceMonkey home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden h-full items-stretch gap-7 lg:flex">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
              className={cn(
                "-mb-px flex items-center border-b-2 border-transparent text-muted-foreground transition-colors hover:text-foreground",
                isCurrent(item.href) && "border-mark text-foreground"
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          {now && <MoonGlyph date={now} size={22} className="mx-2 hidden sm:block" />}
          <Button variant="ghost" size="icon" onClick={openSearch} aria-label="Search" title="Search (Ctrl or ⌘ + K)">
            <Search className="size-5" />
          </Button>
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>

          {user ? (
            <div className="hidden items-center lg:flex">
              <Link
                href="/profile"
                aria-label="Your profile"
                title="Your profile"
                className="grid size-11 place-items-center"
              >
                <PersonAvatar
                  person={{ id: user.id, name: user.name ?? null, avatarUrl: null }}
                  className="size-8 rounded-sm"
                />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Sign out"
                title="Sign out"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut className="size-5" />
              </Button>
            </div>
          ) : (
            status !== "loading" && (
              <Button asChild className="hidden lg:inline-flex">
                <Link href="/auth">Sign in</Link>
              </Button>
            )
          )}

          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full p-5 sm:max-w-sm">
              <SheetTitle className="flex min-h-11 items-center"><Logo /></SheetTitle>
              <SheetDescription className="sr-only">Pages, screen light and account</SheetDescription>
              <nav aria-label="Main" className="flex flex-col">
                {[...links, ...(user ? [{ name: "Profile", href: "/profile" }] : [])].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    className="border-b py-4 font-display text-3xl tracking-tight aria-[current]:text-mark"
                  >
                    {item.name}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto space-y-3">
                <ThemeToggle showLabels />
                {user ? (
                  <Button variant="outline" className="w-full" onClick={() => signOut({ callbackUrl: "/" })}>
                    Sign out
                  </Button>
                ) : (
                  <Button asChild className="w-full">
                    <Link href="/auth" onClick={() => setIsOpen(false)}>Sign in</Link>
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
