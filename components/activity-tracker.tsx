"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Droplet, Leaf, Shirt, Zap, Plus, Trash2, Clock } from "lucide-react"

interface Activity {
  id: string
  category: string
  description: string
  liters: number
  timestamp: Date
}

const QUICK_ACTIVITIES = [
  { description: "Shower (5 min)", liters: 95, category: "Household" },
  { description: "Shower (10 min)", liters: 190, category: "Household" },
  { description: "Bath", liters: 300, category: "Household" },
  { description: "Toilet flush", liters: 6, category: "Household" },
  { description: "Beef meal", liters: 1500, category: "Food & Diet" },
  { description: "Chicken meal", liters: 700, category: "Food & Diet" },
  { description: "Vegetarian meal", liters: 300, category: "Food & Diet" },
  { description: "Cotton shirt", liters: 2700, category: "Clothing" },
  { description: "Jeans", liters: 7000, category: "Clothing" },
]

export default function ActivityTracker() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [description, setDescription] = useState("")
  const [liters, setLiters] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("Household")
  const [isLoading, setIsLoading] = useState(true)

  const categories = [
    { name: "Household", icon: Droplet, color: "bg-primary" },
    { name: "Food & Diet", icon: Leaf, color: "bg-accent" },
    { name: "Clothing", icon: Shirt, color: "bg-secondary" },
    { name: "Other", icon: Zap, color: "bg-muted" },
  ]

  useEffect(() => {
    const savedActivities = localStorage.getItem("waterActivities")
    if (savedActivities) {
      try {
        const parsed = JSON.parse(savedActivities)
        setActivities(
          parsed.map((a: any) => ({
            ...a,
            timestamp: new Date(a.timestamp),
          })),
        )
      } catch (e) {
        console.error("Failed to load activities:", e)
      }
    }
    setIsLoading(false)
  }, [])

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("waterActivities", JSON.stringify(activities))
    }
  }, [activities, isLoading])

  const handleAddActivity = () => {
    if (description && liters) {
      const newActivity: Activity = {
        id: Date.now().toString(),
        category: selectedCategory,
        description,
        liters: Number.parseInt(liters),
        timestamp: new Date(),
      }
      setActivities([newActivity, ...activities])
      setDescription("")
      setLiters("")
    }
  }

  const handleQuickAdd = (activity: (typeof QUICK_ACTIVITIES)[0]) => {
    const newActivity: Activity = {
      id: Date.now().toString(),
      category: activity.category,
      description: activity.description,
      liters: activity.liters,
      timestamp: new Date(),
    }
    setActivities([newActivity, ...activities])
  }

  const handleDeleteActivity = (id: string) => {
    setActivities(activities.filter((a) => a.id !== id))
  }

  const totalLiters = activities.reduce((sum, a) => sum + a.liters, 0)
  const todayActivities = activities.filter((a) => {
    const today = new Date()
    const actDate = new Date(a.timestamp)
    return (
      actDate.getDate() === today.getDate() &&
      actDate.getMonth() === today.getMonth() &&
      actDate.getFullYear() === today.getFullYear()
    )
  })
  const todayTotal = todayActivities.reduce((sum, a) => sum + a.liters, 0)

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-foreground">Track Your Activity</h2>
        <p className="text-muted-foreground">Log water-consuming activities to track your footprint</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Quick Add</CardTitle>
          <CardDescription>Common activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {QUICK_ACTIVITIES.map((activity, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => handleQuickAdd(activity)}
                className="text-xs h-auto py-2 flex flex-col items-center gap-1"
              >
                <span className="font-medium">{activity.description}</span>
                <span className="text-muted-foreground text-xs">{activity.liters}L</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Activity Form */}
      <Card>
        <CardHeader>
          <CardTitle>Log New Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Category</Label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {categories.map((cat) => {
                const Icon = cat.icon
                return (
                  <button
                    key={cat.name}
                    onClick={() => setSelectedCategory(cat.name)}
                    className={`p-3 rounded-lg border-2 transition-all flex items-center gap-2 ${
                      selectedCategory === cat.name
                        ? "border-primary bg-primary/10"
                        : "border-border hover:border-primary/50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{cat.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="e.g., Morning shower"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="liters">Liters</Label>
              <Input
                id="liters"
                type="number"
                placeholder="e.g., 95"
                value={liters}
                onChange={(e) => setLiters(e.target.value)}
              />
            </div>
          </div>

          <Button onClick={handleAddActivity} className="w-full gap-2">
            <Plus className="w-4 h-4" />
            Add Activity
          </Button>
        </CardContent>
      </Card>

      {/* Activity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-muted-foreground text-sm mb-2">Today's Total</p>
              <p className="text-4xl font-bold text-primary">{todayTotal.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground mt-1">liters</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-primary/10 border-secondary/20">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-muted-foreground text-sm mb-2">All Time Total</p>
              <p className="text-4xl font-bold text-secondary">{totalLiters.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground mt-1">liters</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activities */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
          <CardDescription>{activities.length} activities logged</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {activities.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No activities logged yet</p>
            ) : (
              activities.map((activity) => {
                const category = categories.find((c) => c.name === activity.category)
                const Icon = category?.icon || Droplet
                return (
                  <div
                    key={activity.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg ${category?.color} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{activity.description}</p>
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {activity.timestamp.toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-primary">{activity.liters} L</span>
                      <button
                        onClick={() => handleDeleteActivity(activity.id)}
                        className="p-1 hover:bg-destructive/10 rounded transition-colors"
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
