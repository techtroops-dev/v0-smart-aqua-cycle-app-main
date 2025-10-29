"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { CheckCircle2, Circle, Plus, Trash2, Target, Award, Zap } from "lucide-react"

interface Goal {
  id: string
  title: string
  target: number
  current: number
  category: string
  completed: boolean
  createdAt: Date
  completedAt?: Date
}

interface Activity {
  id: string
  category: string
  description: string
  liters: number
  timestamp: Date
}

export default function Goals() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [activities, setActivities] = useState<Activity[]>([])
  const [newGoal, setNewGoal] = useState("")
  const [newTarget, setNewTarget] = useState("")
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const savedGoals = localStorage.getItem("waterGoals")
    const savedActivities = localStorage.getItem("waterActivities")

    if (savedGoals) {
      try {
        const parsed = JSON.parse(savedGoals)
        setGoals(
          parsed.map((g: any) => ({
            ...g,
            createdAt: new Date(g.createdAt),
            completedAt: g.completedAt ? new Date(g.completedAt) : undefined,
          })),
        )
      } catch (e) {
        console.error("Failed to load goals:", e)
      }
    }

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
      localStorage.setItem("waterGoals", JSON.stringify(goals))
    }
  }, [goals, isLoading])

  const handleAddGoal = () => {
    if (newGoal && newTarget) {
      const goal: Goal = {
        id: Date.now().toString(),
        title: newGoal,
        target: Number.parseInt(newTarget),
        current: 0,
        category: "General",
        completed: false,
        createdAt: new Date(),
      }
      setGoals([...goals, goal])
      setNewGoal("")
      setNewTarget("")
    }
  }

  const handleToggleGoal = (id: string) => {
    setGoals(
      goals.map((g) =>
        g.id === id
          ? {
              ...g,
              completed: !g.completed,
              completedAt: !g.completed ? new Date() : undefined,
            }
          : g,
      ),
    )
  }

  const handleUpdateProgress = (id: string, newProgress: number) => {
    setGoals(
      goals.map((g) =>
        g.id === id
          ? {
              ...g,
              current: Math.min(newProgress, g.target),
              completed: newProgress >= g.target,
              completedAt: newProgress >= g.target ? new Date() : g.completedAt,
            }
          : g,
      ),
    )
  }

  const handleDeleteGoal = (id: string) => {
    setGoals(goals.filter((g) => g.id !== id))
  }

  const getRecommendedGoals = () => {
    const weekActivities = activities.filter((a) => {
      const date = new Date()
      date.setDate(date.getDate() - 7)
      return new Date(a.timestamp) >= date
    })

    const recommendations = []

    const householdUsage = weekActivities
      .filter((a) => a.category === "Household")
      .reduce((sum, a) => sum + a.liters, 0)
    if (householdUsage > 5000) {
      recommendations.push({
        title: "Reduce shower time to 5 minutes",
        description: "Your household usage is high. Shorter showers can save ~475L/week",
        savings: 475,
      })
    }

    const foodUsage = weekActivities.filter((a) => a.category === "Food & Diet").reduce((sum, a) => sum + a.liters, 0)
    if (foodUsage > 3000) {
      recommendations.push({
        title: "Reduce meat consumption to 3 days/week",
        description: "Livestock requires significant water. This can save ~4,200L/week",
        savings: 4200,
      })
    }

    const clothingUsage = weekActivities.filter((a) => a.category === "Clothing").reduce((sum, a) => sum + a.liters, 0)
    if (clothingUsage > 1000) {
      recommendations.push({
        title: "Buy fewer new clothes",
        description: "Clothing production is water-intensive. Buy less and wear longer",
        savings: 1000,
      })
    }

    if (recommendations.length === 0) {
      recommendations.push({
        title: "Fix household leaks",
        description: "Even small leaks can waste 3,000+ liters annually",
        savings: 3000,
      })
      recommendations.push({
        title: "Install low-flow showerheads",
        description: "Reduces water usage by up to 50% without sacrificing comfort",
        savings: 2000,
      })
    }

    return recommendations
  }

  const completedGoals = goals.filter((g) => g.completed).length
  const completionRate = goals.length > 0 ? (completedGoals / goals.length) * 100 : 0
  const recommendedGoals = getRecommendedGoals()

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-foreground">Water Reduction Goals</h2>
        <p className="text-muted-foreground">Set and track your water conservation targets</p>
      </div>

      {/* Progress Overview */}
      <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-muted-foreground">Overall Progress</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-2xl font-bold text-primary">
              {completedGoals}/{goals.length}
            </span>
            <span className="text-sm text-muted-foreground">Goals completed</span>
          </div>
          <Progress value={completionRate} className="h-2" />
          <p className="text-sm text-muted-foreground">{completionRate.toFixed(0)}% complete</p>
        </CardContent>
      </Card>

      {/* Add New Goal */}
      <Card>
        <CardHeader>
          <CardTitle>Create New Goal</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="goal-title">Goal Title</Label>
            <Input
              id="goal-title"
              placeholder="e.g., Reduce daily showers to 5 minutes"
              value={newGoal}
              onChange={(e) => setNewGoal(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="goal-target">Target (% or days)</Label>
            <Input
              id="goal-target"
              type="number"
              placeholder="e.g., 100"
              value={newTarget}
              onChange={(e) => setNewTarget(e.target.value)}
            />
          </div>
          <Button onClick={handleAddGoal} className="w-full gap-2">
            <Plus className="w-4 h-4" />
            Add Goal
          </Button>
        </CardContent>
      </Card>

      {/* Goals List */}
      <Card>
        <CardHeader>
          <CardTitle>Your Goals</CardTitle>
          <CardDescription>{goals.length} goals in progress</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {goals.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">No goals yet. Create one to get started!</p>
            ) : (
              goals.map((goal) => (
                <div
                  key={goal.id}
                  className={`p-4 rounded-lg border transition-all ${
                    goal.completed ? "border-primary/30 bg-primary/5" : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <button onClick={() => handleToggleGoal(goal.id)} className="mt-1 flex-shrink-0">
                      {goal.completed ? (
                        <CheckCircle2 className="w-6 h-6 text-primary" />
                      ) : (
                        <Circle className="w-6 h-6 text-muted-foreground hover:text-primary transition-colors" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`font-medium ${goal.completed ? "line-through text-muted-foreground" : "text-foreground"}`}
                      >
                        {goal.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{goal.category}</p>
                      <div className="mt-3 space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-semibold text-primary">{goal.current}%</span>
                        </div>
                        <Progress value={goal.current} className="h-1.5" />
                        <div className="flex gap-1 mt-2">
                          {[25, 50, 75, 100].map((val) => (
                            <button
                              key={val}
                              onClick={() => handleUpdateProgress(goal.id, val)}
                              className={`text-xs px-2 py-1 rounded transition-colors ${
                                goal.current === val
                                  ? "bg-primary text-primary-foreground"
                                  : "bg-muted hover:bg-muted/80"
                              }`}
                            >
                              {val}%
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteGoal(goal.id)}
                      className="p-1 hover:bg-destructive/10 rounded transition-colors flex-shrink-0"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recommended Goals */}
      <Card className="border-accent/30 bg-accent/5">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Target className="w-5 h-5" />
            Recommended Goals
          </CardTitle>
          <CardDescription>Based on your usage patterns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recommendedGoals.map((rec, idx) => (
              <div key={idx} className="flex items-start justify-between gap-3 p-3 rounded-lg bg-background/50">
                <div className="flex-1">
                  <p className="font-medium text-foreground">{rec.title}</p>
                  <p className="text-sm text-muted-foreground mt-1">{rec.description}</p>
                  <div className="flex items-center gap-1 mt-2 text-xs text-primary font-semibold">
                    <Zap className="w-3 h-3" />
                    Save ~{rec.savings.toLocaleString()}L/week
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    const goal: Goal = {
                      id: Date.now().toString(),
                      title: rec.title,
                      target: 100,
                      current: 0,
                      category: "Recommendation",
                      completed: false,
                      createdAt: new Date(),
                    }
                    setGoals([...goals, goal])
                  }}
                  className="flex-shrink-0"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Achievements */}
      {completedGoals > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="w-5 h-5" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {completedGoals >= 1 && (
                <div className="text-center p-3 rounded-lg bg-background/50">
                  <div className="text-2xl mb-1">🎯</div>
                  <p className="text-xs font-medium">First Goal</p>
                </div>
              )}
              {completedGoals >= 3 && (
                <div className="text-center p-3 rounded-lg bg-background/50">
                  <div className="text-2xl mb-1">🌱</div>
                  <p className="text-xs font-medium">Growing</p>
                </div>
              )}
              {completedGoals >= 5 && (
                <div className="text-center p-3 rounded-lg bg-background/50">
                  <div className="text-2xl mb-1">💧</div>
                  <p className="text-xs font-medium">Water Saver</p>
                </div>
              )}
              {completedGoals >= 10 && (
                <div className="text-center p-3 rounded-lg bg-background/50">
                  <div className="text-2xl mb-1">🏆</div>
                  <p className="text-xs font-medium">Champion</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
