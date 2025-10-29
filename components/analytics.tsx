"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { TrendingUp, TrendingDown, Calendar } from "lucide-react"

interface Activity {
  id: string
  category: string
  description: string
  liters: number
  timestamp: Date
}

export default function Analytics() {
  const [activities, setActivities] = useState<Activity[]>([])
  const [timeRange, setTimeRange] = useState<"week" | "month">("week")
  const [isLoading, setIsLoading] = useState(true)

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

  const getDateRange = () => {
    const today = new Date()
    const startDate = new Date()
    if (timeRange === "week") {
      startDate.setDate(today.getDate() - 7)
    } else {
      startDate.setMonth(today.getMonth() - 1)
    }
    return { startDate, endDate: today }
  }

  const filterActivitiesByRange = (activities: Activity[]) => {
    const { startDate, endDate } = getDateRange()
    return activities.filter((a) => {
      const actDate = new Date(a.timestamp)
      return actDate >= startDate && actDate <= endDate
    })
  }

  const generateWeeklyData = () => {
    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    const data = days.map((day, idx) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - idx))
      const dayActivities = activities.filter((a) => {
        const actDate = new Date(a.timestamp)
        return (
          actDate.getDate() === date.getDate() &&
          actDate.getMonth() === date.getMonth() &&
          actDate.getFullYear() === date.getFullYear()
        )
      })
      const usage = dayActivities.reduce((sum, a) => sum + a.liters, 0)
      return { day, usage, goal: 2143 }
    })
    return data
  }

  const generateMonthlyData = () => {
    const data = []
    for (let i = 0; i < 6; i++) {
      const date = new Date()
      date.setMonth(date.getMonth() - i)
      const monthName = date.toLocaleString("default", { month: "short" })
      const monthActivities = activities.filter((a) => {
        const actDate = new Date(a.timestamp)
        return actDate.getMonth() === date.getMonth() && actDate.getFullYear() === date.getFullYear()
      })
      const average =
        monthActivities.length > 0 ? Math.round(monthActivities.reduce((sum, a) => sum + a.liters, 0) / 30) : 0
      data.unshift({ month: monthName, average })
    }
    return data
  }

  const getCategoryData = () => {
    const rangeActivities = filterActivitiesByRange(activities)
    const categoryMap: { [key: string]: number } = {}
    rangeActivities.forEach((a) => {
      categoryMap[a.category] = (categoryMap[a.category] || 0) + a.liters
    })
    const total = Object.values(categoryMap).reduce((sum, val) => sum + val, 0)
    return Object.entries(categoryMap).map(([name, value]) => ({
      name,
      value: total > 0 ? Math.round((value / total) * 100) : 0,
      liters: value,
    }))
  }

  const getColorForCategory = (category: string) => {
    const colors: { [key: string]: string } = {
      Household: "hsl(var(--primary))",
      "Food & Diet": "hsl(var(--accent))",
      Clothing: "hsl(var(--secondary))",
      Other: "hsl(var(--muted))",
    }
    return colors[category] || "hsl(var(--muted))"
  }

  const calculateStats = () => {
    const rangeActivities = filterActivitiesByRange(activities)
    const totalUsage = rangeActivities.reduce((sum, a) => sum + a.liters, 0)
    const avgDaily = rangeActivities.length > 0 ? Math.round(totalUsage / (timeRange === "week" ? 7 : 30)) : 0
    const goal = timeRange === "week" ? 15000 : 64290
    const percentOfGoal = goal > 0 ? Math.round((totalUsage / goal) * 100) : 0

    return { totalUsage, avgDaily, goal, percentOfGoal }
  }

  if (isLoading) {
    return <div className="text-center py-8">Loading...</div>
  }

  const weeklyData = generateWeeklyData()
  const monthlyData = generateMonthlyData()
  const categoryData = getCategoryData()
  const stats = calculateStats()

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-foreground">Analytics & Insights</h2>
        <p className="text-muted-foreground">Visualize your water consumption patterns</p>
      </div>

      {/* Time Range Selector */}
      <div className="flex gap-2">
        <Button
          variant={timeRange === "week" ? "default" : "outline"}
          onClick={() => setTimeRange("week")}
          className="gap-2"
        >
          <Calendar className="w-4 h-4" />
          This Week
        </Button>
        <Button
          variant={timeRange === "month" ? "default" : "outline"}
          onClick={() => setTimeRange("month")}
          className="gap-2"
        >
          <Calendar className="w-4 h-4" />
          This Month
        </Button>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Usage</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.totalUsage.toLocaleString()} L</div>
            <p className="text-xs text-muted-foreground mt-1">{timeRange === "week" ? "This week" : "This month"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Daily Average</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{stats.avgDaily.toLocaleString()} L</div>
            <p className="text-xs text-muted-foreground mt-1">Per day</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Goal Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.percentOfGoal > 100 ? "text-destructive" : "text-primary"}`}>
              {stats.percentOfGoal}%
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.percentOfGoal > 100 ? "Over goal" : "Under goal"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Usage */}
      <Card>
        <CardHeader>
          <CardTitle>Weekly Usage</CardTitle>
          <CardDescription>Daily water consumption vs. goal</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="day" stroke="var(--muted-foreground)" />
              <YAxis stroke="var(--muted-foreground)" />
              <Tooltip
                contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
                labelStyle={{ color: "var(--foreground)" }}
              />
              <Legend />
              <Bar dataKey="usage" fill="var(--primary)" radius={[8, 8, 0, 0]} />
              <Bar dataKey="goal" fill="var(--muted)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Category Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Category Distribution</CardTitle>
            <CardDescription>Percentage breakdown</CardDescription>
          </CardHeader>
          <CardContent>
            {categoryData.length === 0 ? (
              <div className="text-center text-muted-foreground py-8">No data available</div>
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name} ${value}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getColorForCategory(entry.name)} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
                    labelStyle={{ color: "var(--foreground)" }}
                    formatter={(value, name, props) => [
                      `${value}% (${props.payload.liters.toLocaleString()} L)`,
                      props.payload.name,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle>6-Month Trend</CardTitle>
            <CardDescription>Average daily consumption</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" stroke="var(--muted-foreground)" />
                <YAxis stroke="var(--muted-foreground)" />
                <Tooltip
                  contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)" }}
                  labelStyle={{ color: "var(--foreground)" }}
                />
                <Line
                  type="monotone"
                  dataKey="average"
                  stroke="var(--primary)"
                  strokeWidth={2}
                  dot={{ fill: "var(--primary)", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Insights */}
      <Card className="border-accent/30 bg-accent/5">
        <CardHeader>
          <CardTitle className="text-base">Key Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm text-foreground">
            {categoryData.length > 0 && (
              <>
                <li className="flex items-center gap-2">
                  <span>•</span>
                  <span>
                    {categoryData[0]?.name} is your largest category at {categoryData[0]?.value}% of usage
                  </span>
                </li>
                {stats.percentOfGoal > 100 && (
                  <li className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-destructive" />
                    <span>
                      You're {stats.percentOfGoal - 100}% over your {timeRange} goal
                    </span>
                  </li>
                )}
                {stats.percentOfGoal <= 100 && (
                  <li className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-primary" />
                    <span>
                      Great job! You're {100 - stats.percentOfGoal}% under your {timeRange} goal
                    </span>
                  </li>
                )}
              </>
            )}
            {categoryData.length === 0 && (
              <li>Start logging activities in the Track Activity section to see insights here</li>
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
