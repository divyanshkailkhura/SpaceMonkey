import type { Metadata, Viewport } from "next"
import type React from "react"
import { DM_Mono, Funnel_Display, Funnel_Sans } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { SessionProvider } from "@/components/session-provider"
import { Navbar } from "@/components/navbar"
import { SearchProvider } from "@/components/SearchProvider"
import "@/app/globals.css"

const display = Funnel_Display({ subsets: ["latin"], variable: "--font-funnel-display" })
const text = Funnel_Sans({ subsets: ["latin"], variable: "--font-funnel-sans" })
const mono = DM_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-dm-mono" })

export const metadata: Metadata = {
  title: "SpaceMonkey",
  description: "A live star map, an observing log and stargazing communities.",
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f7f5" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0b0d" },
  ],
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${text.variable} ${mono.variable}`}
    >
      {/* Browser extensions add attributes to <body> before React starts; that is not our mismatch to report. */}
      <body suppressHydrationWarning className="min-h-screen bg-background font-sans antialiased">
        <SessionProvider>
          <ThemeProvider
            attribute="class"
            themes={["light", "dark", "red"]}
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <SearchProvider>
              <a
                href="#content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
              >
                Skip to content
              </a>
              <div className="relative flex min-h-screen flex-col">
                <Navbar />
                <main id="content" className="relative flex-1">{children}</main>
              </div>
            </SearchProvider>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
