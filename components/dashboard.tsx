"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Droplet, Leaf, TrendingDown, Zap } from "lucide-react"

export default function Dashboard() {
  const dailyFootprint = 2847 // liters
  const weeklyGoal = 15000 // liters
  const weeklyUsage = 18500 // liters
  const percentageOfGoal = (weeklyUsage / weeklyGoal) * 100

  const categories = [
    { name: "Household", usage: 8500, percentage: 46, icon: Droplet, color: "bg-primary" },
    { name: "Food & Diet", usage: 6200, percentage: 34, icon: Leaf, color: "bg-accent" },
    { name: "Clothing", usage: 2100, percentage: 11, icon: Zap, color: "bg-secondary" },
    { name: "Other", usage: 1700, percentage: 9, icon: TrendingDown, color: "bg-muted" },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-foreground">Your Water Footprint</h2>
        <p className="text-muted-foreground">Track and reduce your water consumption</p>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-accent/10 border-primary/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Daily Footprint</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="text-4xl font-bold text-primary">{dailyFootprint.toLocaleString()}</div>
              <p className="text-sm text-muted-foreground">liters per day</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-secondary/10 to-primary/10 border-secondary/20">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-muted-foreground">Weekly Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">{weeklyUsage.toLocaleString()} L</span>
                <span className="text-sm text-muted-foreground">{percentageOfGoal.toFixed(0)}% of goal</span>
              </div>
              <Progress value={Math.min(percentageOfGoal, 100)} className="h-2" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Water Usage by Category</CardTitle>
          <CardDescription>This week's breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {categories.map((category) => {
              const Icon = category.icon
              return (
                <div key={category.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className={`w-8 h-8 rounded-lg ${category.color} flex items-center justify-center`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{category.name}</p>
                        <p className="text-sm text-muted-foreground">{category.usage.toLocaleString()} L</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-primary">{category.percentage}%</span>
                  </div>
                  <Progress value={category.percentage} className="h-2" />
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="border-accent/30 bg-accent/5">
        <CardHeader>
          <CardTitle className="text-base">💡 Quick Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-foreground">
            <li>• Take shorter showers (5 min) to save ~25 liters per day</li>
            <li>• Fix leaky faucets - they can waste 3,000+ liters annually</li>
            <li>• Reduce meat consumption - livestock requires significant water</li>
            <li>• Run full loads in washing machines and dishwashers</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
