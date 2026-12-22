"use client"

import type React from "react"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { signIn } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { usePageTitle } from "@/lib/page-title"

/** Where the visitor was going when the middleware sent them here, if that is a page of this site. */
function destination() {
  const target = new URLSearchParams(window.location.search).get("callbackUrl")
  if (!target) return "/home"
  try {
    const url = new URL(target, window.location.origin)
    if (url.origin === window.location.origin) return url.pathname + url.search
  } catch {}
  return "/home"
}

export default function AuthPage() {
  usePageTitle("Sign in - SpaceMonkey")
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const registering = mode === "register"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    try {
      if (registering) {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, name }),
        })
        if (!res.ok) {
          const data = await res.json()
          throw new Error(data.error ?? "The account was not created. Try again.")
        }
      }
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) throw new Error("That email and password do not match an account.")
      router.push(destination())
      router.refresh()
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.")
    } finally {
      setIsLoading(false)
    }
  }

  // One form for both tabs: what was typed in one is still there in the other.
  const form = (
    <form onSubmit={handleSubmit} className="space-y-5 pt-4">
      {registering && (
        <div className="space-y-2">
          <Label htmlFor="name">Name</Label>
          <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          autoComplete={registering ? "new-password" : "current-password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      {error && <p role="alert" className="text-destructive">{error}</p>}
      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        {registering
          ? isLoading ? "Creating account…" : "Create account"
          : isLoading ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  )

  return (
    <div className="grid min-h-[calc(100svh-65px)] lg:grid-cols-2">
      <div className="flex flex-col justify-center px-5 py-14 sm:px-10 lg:px-20">
        <div className="mx-auto w-full max-w-md">
          <h1>{registering ? "Start an observing log" : "Open your observing log"}</h1>
          <p className="mt-4 mb-10 text-lg text-muted-foreground">
            {registering
              ? "An account keeps your logs, favourites and communities. The star map works without one."
              : "Your logs, favourites and communities are where you left them."}
          </p>
          <Tabs value={mode} onValueChange={(value) => { setMode(value); setError(null) }}>
            <TabsList>
              <TabsTrigger value="login">Sign in</TabsTrigger>
              <TabsTrigger value="register">Create account</TabsTrigger>
            </TabsList>
            <TabsContent value="login">{form}</TabsContent>
            <TabsContent value="register">{form}</TabsContent>
          </Tabs>
        </div>
      </div>
      <div className="relative hidden overflow-hidden bg-[#0a0d14] lg:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/img/sky-orion-tall.webp"
          alt="Orion standing over a field, as the star map draws it"
          className="absolute inset-0 size-full object-cover"
        />
      </div>
    </div>
  )
}
