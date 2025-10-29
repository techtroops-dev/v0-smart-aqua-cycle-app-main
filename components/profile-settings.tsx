"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { User, Settings, Download, Trash2, Bell, Lock } from "lucide-react"

interface UserProfile {
  name: string
  email: string
  location: string
  householdSize: number
  dailyGoal: number
}

export default function ProfileSettings() {
  const [profile, setProfile] = useState<UserProfile>({
    name: "Water Saver",
    email: "user@example.com",
    location: "United States",
    householdSize: 4,
    dailyGoal: 2143,
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editedProfile, setEditedProfile] = useState(profile)
  const [isLoading, setIsLoading] = useState(true)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

  useEffect(() => {
    const savedProfile = localStorage.getItem("userProfile")
    if (savedProfile) {
      try {
        const parsed = JSON.parse(savedProfile)
        setProfile(parsed)
        setEditedProfile(parsed)
      } catch (e) {
        console.error("Failed to load profile:", e)
      }
    }
    setIsLoading(false)
  }, [])

  const handleSaveProfile = () => {
    setProfile(editedProfile)
    localStorage.setItem("userProfile", JSON.stringify(editedProfile))
    setIsEditing(false)
  }

  const handleExportData = () => {
    const activities = localStorage.getItem("waterActivities") || "[]"
    const goals = localStorage.getItem("waterGoals") || "[]"
    const userProfile = localStorage.getItem("userProfile") || "{}"

    const data = {
      exportDate: new Date().toISOString(),
      profile: JSON.parse(userProfile),
      activities: JSON.parse(activities),
      goals: JSON.parse(goals),
    }

    const dataStr = JSON.stringify(data, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `water-footprint-data-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleClearAllData = () => {
    localStorage.removeItem("waterActivities")
    localStorage.removeItem("waterGoals")
    localStorage.removeItem("userProfile")
    setProfile({
      name: "Water Saver",
      email: "user@example.com",
      location: "United States",
      householdSize: 4,
      dailyGoal: 2143,
    })
    setEditedProfile({
      name: "Water Saver",
      email: "user@example.com",
      location: "United States",
      householdSize: 4,
      dailyGoal: 2143,
    })
    setShowDeleteConfirm(false)
  }

  const getStats = () => {
    const activities = localStorage.getItem("waterActivities")
    const goals = localStorage.getItem("waterGoals")
    const activitiesCount = activities ? JSON.parse(activities).length : 0
    const goalsCount = goals ? JSON.parse(goals).length : 0
    return { activitiesCount, goalsCount }
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>
  }

  const stats = getStats()

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-foreground">Profile & Settings</h2>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Profile Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
                <User className="w-6 h-6 text-primary-foreground" />
              </div>
              <div>
                <CardTitle>{profile.name}</CardTitle>
                <CardDescription>{profile.email}</CardDescription>
              </div>
            </div>
            <Button
              variant={isEditing ? "default" : "outline"}
              onClick={() => {
                if (isEditing) {
                  handleSaveProfile()
                } else {
                  setIsEditing(true)
                }
              }}
            >
              {isEditing ? "Save" : "Edit"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  value={editedProfile.name}
                  onChange={(e) => setEditedProfile({ ...editedProfile, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={editedProfile.email}
                  onChange={(e) => setEditedProfile({ ...editedProfile, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={editedProfile.location}
                  onChange={(e) => setEditedProfile({ ...editedProfile, location: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="household">Household Size</Label>
                <Input
                  id="household"
                  type="number"
                  min="1"
                  value={editedProfile.householdSize}
                  onChange={(e) =>
                    setEditedProfile({ ...editedProfile, householdSize: Number.parseInt(e.target.value) })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="goal">Daily Water Goal (liters)</Label>
                <Input
                  id="goal"
                  type="number"
                  min="1000"
                  value={editedProfile.dailyGoal}
                  onChange={(e) => setEditedProfile({ ...editedProfile, dailyGoal: Number.parseInt(e.target.value) })}
                />
              </div>
              <Button variant="outline" onClick={() => setIsEditing(false)} className="w-full">
                Cancel
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Location</p>
                <p className="font-medium text-foreground">{profile.location}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Household Size</p>
                <p className="font-medium text-foreground">{profile.householdSize} people</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Daily Goal</p>
                <p className="font-medium text-foreground">{profile.dailyGoal.toLocaleString()} L</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Member Since</p>
                <p className="font-medium text-foreground">Today</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Activities Logged</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.activitiesCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Total water tracking entries</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Goals Created</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">{stats.goalsCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Water conservation goals</p>
          </CardContent>
        </Card>
      </div>

      {/* Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Daily Reminders</p>
                <p className="text-sm text-muted-foreground">Get notified to log activities</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              Enable
            </Button>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg border border-border">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-muted-foreground" />
              <div>
                <p className="font-medium text-foreground">Privacy Mode</p>
                <p className="text-sm text-muted-foreground">Hide data from public view</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              Disabled
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Data Management */}
      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>Export or clear your data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button onClick={handleExportData} variant="outline" className="w-full gap-2 bg-transparent">
            <Download className="w-4 h-4" />
            Export Data as JSON
          </Button>

          <Button
            onClick={() => setShowDeleteConfirm(true)}
            variant="outline"
            className="w-full gap-2 text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Data
          </Button>

          {showDeleteConfirm && (
            <div className="p-4 rounded-lg border border-destructive/30 bg-destructive/5 space-y-3">
              <p className="text-sm font-medium text-foreground">Are you sure?</p>
              <p className="text-sm text-muted-foreground">
                This will permanently delete all your activities, goals, and profile data. This action cannot be undone.
              </p>
              <div className="flex gap-2">
                <Button onClick={handleClearAllData} variant="destructive" className="flex-1">
                  Delete Everything
                </Button>
                <Button onClick={() => setShowDeleteConfirm(false)} variant="outline" className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* About */}
      <Card className="border-muted/50">
        <CardHeader>
          <CardTitle className="text-base">About Smart Aqua Cycle</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>Version 1.0.0</p>
          <p>Track your water footprint and make a positive impact on the environment.</p>
          <p className="pt-2">All your data is stored locally on your device for privacy.</p>
        </CardContent>
      </Card>
    </div>
  )
}
