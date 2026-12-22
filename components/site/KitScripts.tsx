"use client"

import { useEffect } from "react"

const SCRIPTS = ["/assets/system.js", "/assets/motion/motion.js", "/assets/layout/layout.js"]

/**
 * Loads the landing page's behaviour (menus, hero entrance, moments) once React has hydrated.
 * These modules edit the markup, so running them any earlier would cause a hydration mismatch.
 */
export function KitScripts() {
  useEffect(() => {
    for (const src of SCRIPTS) {
      if (document.querySelector(`script[src="${src}"]`)) continue
      const script = document.createElement("script")
      script.type = "module"
      script.src = src
      document.body.append(script)
    }
  }, [])
  return null
}
