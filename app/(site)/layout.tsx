import type { Metadata, Viewport } from "next"
import type React from "react"
import { Funnel_Display, Funnel_Sans } from "next/font/google"
import { KitScripts } from "@/components/site/KitScripts"
import { siteCss } from "./site-css"

const display = Funnel_Display({ subsets: ["latin"] })
const text = Funnel_Sans({ subsets: ["latin"] })

const title = "SpaceMonkey: star map and observing log for stargazers"
const description =
  "See the real sky over any place on Earth, log what you observed and compare notes with other stargazers. The map needs no account."

// Link previews need an absolute address. Render sets RENDER_EXTERNAL_URL to the service's public one.
const siteUrl = process.env.RENDER_EXTERNAL_URL || process.env.NEXTAUTH_URL

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title,
  description,
  icons: { icon: { url: "/favicon.svg", type: "image/svg+xml" } },
  openGraph: { type: "website", title, description: "A live star map, a log for what you see, and people to share it with.", images: ["/share.jpg"] },
  twitter: { card: "summary_large_image" },
  other: { "site-kind": "software", "page-type": "software" },
}

export const viewport: Viewport = { themeColor: "#f7f7f5", viewportFit: "cover" }

// The design kit is served as plain files, apart from the Tailwind the app uses.
const STYLES = ["system.css", "ui/cards.css", "motion/motion.css", "layout/layout.css", "icons/icon.css"]
const MOMENTS = ["moments.js", "lib.js", "letters-assemble/moment.js", "line-carries-colour/moment.js"]

// Before the first paint: the hero's words wait for their entrance, and the moments for theirs, with a time limit on both.
const guard =
  "var c=document.documentElement.classList;c.add('m-enter');setTimeout(function(){c.add('m-enter-done')},700);c.add('mo-js');setTimeout(function(){c.add('mo-safe')},2500)"

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-type="software"
      data-radius="soft"
      data-ground="sand"
      data-buttons="arrow"
      data-motion="full"
      suppressHydrationWarning
    >
      <head>
        {STYLES.map((file) => <link key={file} rel="stylesheet" href={`/assets/${file}`} />)}
        <style dangerouslySetInnerHTML={{ __html: siteCss }} />
        <script dangerouslySetInnerHTML={{ __html: guard }} />
        {MOMENTS.map((file) => <link key={file} rel="modulepreload" href={`/assets/moments/${file}`} />)}
      </head>
      {/* Browser extensions add attributes to <body> before React starts; that is not our mismatch to report. */}
      <body suppressHydrationWarning className={`${display.className} ${text.className}`} style={{ fontFamily: "var(--font-text)" }}>
        {children}
        <KitScripts />
      </body>
    </html>
  )
}
