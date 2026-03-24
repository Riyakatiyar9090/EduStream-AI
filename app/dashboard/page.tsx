"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import Dashboard from "@/components/dashboard"

function DashboardContent() {
  const searchParams = useSearchParams()
  const url = searchParams.get("url") || ""

  return <Dashboard initialUrl={url} />
}

export default function DashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
          <span className="text-muted-foreground">Loading dashboard...</span>
        </div>
      </div>
    }>
      <DashboardContent />
    </Suspense>
  )
}
