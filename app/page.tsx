"use client"

import { useState } from "react"
import Dashboard from "@/components/dashboard"
import ActivityTracker from "@/components/activity-tracker"
import Analytics from "@/components/analytics"
import Goals from "@/components/goals"
import ProfileSettings from "@/components/profile-settings"
import Navigation from "@/components/navigation"

export default function Home() {
  const [activeTab, setActiveTab] = useState("dashboard")

  return (
    <div className="min-h-screen bg-background">
      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="container mx-auto px-4 py-8">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "track" && <ActivityTracker />}
        {activeTab === "analytics" && <Analytics />}
        {activeTab === "goals" && <Goals />}
        {activeTab === "profile" && <ProfileSettings />}
      </main>
    </div>
  )
}
