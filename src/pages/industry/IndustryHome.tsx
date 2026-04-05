"use client"

import React, { useState, useEffect, useMemo } from "react"
import { AlertCircle, CheckCircle2, Clock, Factory, Leaf, ShoppingCart, TrendingUp, RefreshCw } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useNavigate } from "react-router-dom"
import { useToast } from "@/hooks/use-toast"
import { industryApi, EmissionSummary, EmissionLog, OwnedCredit } from "@/lib/api"

function useNow(intervalMs = 1000) {
  const [now, setNow] = React.useState<Date>(() => new Date())
  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])
  return now
}

function formatDuration(ms: number) {
  if (ms <= 0) return "0s"
  const s = Math.floor(ms / 1000)
  const days = Math.floor(s / 86400)
  const hours = Math.floor((s % 86400) / 3600)
  const minutes = Math.floor((s % 3600) / 60)
  const parts = []
  if (days) parts.push(`${days}d`)
  if (hours) parts.push(`${hours}h`)
  if (minutes) parts.push(`${minutes}m`)
  if (!days && !hours && !minutes) parts.push(`${s % 60}s`)
  return parts.join(" ")
}

function IndustryHome() {
  const navigate = useNavigate()
  const { toast } = useToast()

  const [summary, setSummary] = useState<EmissionSummary | null>(null)
  const [history, setHistory] = useState<EmissionLog[]>([])
  const [credits, setCredits] = useState<OwnedCredit[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Report form state
  const [co2Emitted, setCo2Emitted] = useState("")
  const [co2Limit, setCo2Limit] = useState("")

  const fetchData = async () => {
    setLoading(true)
    try {
      const [emRes, credRes] = await Promise.all([
        industryApi.getEmissionDetails(),
        industryApi.getOwnedCredits(),
      ])
      setSummary(emRes.summary)
      setHistory(emRes.history)
      setCredits(credRes.credits ?? [])
    } catch (err: unknown) {
      toast({
        title: "Failed to load emission data",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleReportEmissions = async (e: React.FormEvent) => {
    e.preventDefault()
    const emitted = Number(co2Emitted)
    const limit = Number(co2Limit)
    if (!emitted || !limit || emitted <= 0 || limit <= 0) {
      toast({ title: "Invalid input", description: "Enter valid positive numbers.", variant: "destructive" })
      return
    }
    setSubmitting(true)
    try {
      const res = await industryApi.reportEmissions(emitted, limit)
      toast({ title: "Emissions Reported", description: `Log ID: ${res.emission_log_id}` })
      setCo2Emitted("")
      setCo2Limit("")
      await fetchData()
    } catch (err: unknown) {
      toast({
        title: "Failed to report emissions",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  // Derived data
  const totalEmitted = summary?.total_emitted ?? 0
  const totalOffset = summary?.total_offset ?? 0
  const balance = summary?.balance ?? 0
  const industryAllowedRatioTons = 100 // adjust to match your business logic
  const requiredOffsetTons = Math.max(0, totalEmitted - industryAllowedRatioTons)

  const deadline = useMemo(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59)
  }, [])
  const now = useNow(1000)
  const msRemaining = deadline.getTime() - now.getTime()
  const isOverdue = msRemaining <= 0 && requiredOffsetTons > 0
  const isAtRisk = msRemaining > 0 && requiredOffsetTons > 0

  const periodStart = useMemo(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  }, [])
  const periodTotalMs = deadline.getTime() - periodStart.getTime()
  const periodElapsedMs = Math.min(Math.max(now.getTime() - periodStart.getTime(), 0), periodTotalMs)
  const timeUsedPct = periodTotalMs > 0 ? Math.round((periodElapsedMs / periodTotalMs) * 100) : 100

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Factory className="h-5 w-5 text-muted-foreground" />
                <Badge variant="secondary" className="rounded-full">Industry Home</Badge>
              </div>
              <h1 className="text-2xl font-semibold text-foreground md:text-3xl">
                Emissions Overview
              </h1>
              <p className="text-sm text-muted-foreground">
                Report daily emissions and track your compliance status.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={fetchData} disabled={loading}>
                <RefreshCw className={`h-4 w-4 mr-1 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </Button>
              {isOverdue ? (
                <Badge variant="destructive" className="gap-1">
                  <AlertCircle className="h-4 w-4" /> Overdue Offset
                </Badge>
              ) : isAtRisk ? (
                <Badge className="gap-1">
                  <Clock className="h-4 w-4" /> Action Needed
                </Badge>
              ) : (
                <Badge variant="outline" className="gap-1">
                  <CheckCircle2 className="h-4 w-4" /> All Good
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-6 md:px-6 lg:px-8 space-y-6">
        {/* Report Emissions Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="h-5 w-5 text-teal-600" /> Report Today's Emissions
            </CardTitle>
            <CardDescription>Submit your daily CO₂ emission data</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleReportEmissions} className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1 space-y-1">
                <Label htmlFor="co2emitted">CO₂ Emitted (tons)</Label>
                <Input
                  id="co2emitted"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 25.5"
                  value={co2Emitted}
                  onChange={(e) => setCo2Emitted(e.target.value)}
                  required
                />
              </div>
              <div className="flex-1 space-y-1">
                <Label htmlFor="co2limit">CO₂ Limit (tons)</Label>
                <Input
                  id="co2limit"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 30.0"
                  value={co2Limit}
                  onChange={(e) => setCo2Limit(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="bg-teal-600 hover:bg-teal-700 text-white" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Report"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total CO₂ Emitted</CardDescription>
              <CardTitle className="text-2xl text-red-600">
                {Number(totalEmitted).toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total Offset (Retired Credits)</CardDescription>
              <CardTitle className="text-2xl text-green-600">
                {Number(totalOffset).toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Net Balance (Offset − Emissions)</CardDescription>
              <CardTitle className={`text-2xl ${balance >= 0 ? "text-teal-600" : "text-red-600"}`}>
                {Number(balance).toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
              </CardTitle>
            </CardHeader>
          </Card>
        </div>

        {/* Usage vs Ratio + Deadline */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Usage vs Industry Ratio</CardTitle>
              <CardDescription>Track emissions against the allowed baseline.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg border bg-card p-4">
                <div className="text-sm text-muted-foreground">Industry Baseline</div>
                <div className="mt-1 text-2xl font-semibold">{industryAllowedRatioTons} tons</div>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <div className="text-sm text-muted-foreground">Total Emitted</div>
                <div className="mt-1 text-2xl font-semibold">{Number(totalEmitted).toFixed(1)} tons</div>
              </div>
              <div className="rounded-lg border bg-card p-4">
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">Required Offset</div>
                  <Badge variant={requiredOffsetTons > 0 ? "secondary" : "outline"} className="rounded-full">
                    {requiredOffsetTons > 0 ? "Needed" : "0 Needed"}
                  </Badge>
                </div>
                <div className="mt-1 text-2xl font-semibold">{requiredOffsetTons.toFixed(1)} tons</div>
              </div>
              <div className="md:col-span-3">
                <div className="mb-2 flex justify-between text-sm text-muted-foreground">
                  <span>Period Progress</span>
                  <span>{timeUsedPct}%</span>
                </div>
                <Progress value={timeUsedPct} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Offset Deadline</CardTitle>
              <CardDescription>Complete offsets before the period ends.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border bg-card p-4 text-sm">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-muted-foreground">Deadline</span>
                  <span className="font-medium">{deadline.toLocaleDateString()}</span>
                </div>
                {isOverdue ? (
                  <div className="flex items-start gap-2 text-destructive mt-2">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    <span>Past due — immediate action required.</span>
                  </div>
                ) : requiredOffsetTons > 0 ? (
                  <div className="flex items-start gap-2 mt-2">
                    <Clock className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-muted-foreground">
                      Time remaining: <span className="font-medium text-foreground">{formatDuration(msRemaining)}</span>
                    </span>
                  </div>
                ) : (
                  <div className="flex items-start gap-2 mt-2">
                    <CheckCircle2 className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <span className="text-muted-foreground">No offset required.</span>
                  </div>
                )}
              </div>
              <Button
                className="w-full"
                disabled={requiredOffsetTons === 0}
                onClick={() => navigate("/industry/marketplace")}
              >
                <ShoppingCart className="mr-2 h-4 w-4" />
                {requiredOffsetTons > 0 ? `Buy ${requiredOffsetTons.toFixed(1)} tons` : "No action needed"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Emission History */}
        <Card>
          <CardHeader>
            <CardTitle>Emission History</CardTitle>
            <CardDescription>Your recorded emission logs (most recent first)</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground text-center py-8 animate-pulse">Loading...</p>
            ) : history.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No emission records yet. Submit your first report above.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>CO₂ Emitted (tons)</TableHead>
                      <TableHead>CO₂ Limit (tons)</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {history.map((log, i) => {
                      const emitted = Number(log.co2_emitted)
                      const limit = Number(log.co2_limit)
                      const overLimit = emitted > limit
                      return (
                        <TableRow key={i}>
                          <TableCell>{new Date(log.log_date).toLocaleDateString()}</TableCell>
                          <TableCell className={overLimit ? "text-red-600 font-medium" : ""}>
                            {emitted.toFixed(2)}
                          </TableCell>
                          <TableCell>{limit.toFixed(2)}</TableCell>
                          <TableCell>
                            {overLimit ? (
                              <Badge variant="destructive" className="rounded-full">Over Limit</Badge>
                            ) : (
                              <Badge variant="outline" className="rounded-full text-green-600 border-green-300">Within Limit</Badge>
                            )}
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Owned Carbon Credits */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-teal-600" /> Owned Carbon Credits
            </CardTitle>
            <CardDescription>Carbon credit tokens currently held by your account</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-muted-foreground text-center py-8 animate-pulse">Loading…</p>
            ) : credits.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p className="font-medium">No credits owned yet.</p>
                <Button
                  className="mt-4"
                  variant="outline"
                  onClick={() => navigate("/industry/marketplace")}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" /> Browse Marketplace
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {credits.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl border bg-teal-50 dark:bg-teal-900/20 border-teal-200 p-4"
                  >
                    <div>
                      <p className="font-semibold text-sm">{c.project_name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {c.amount} credits · ${c.current_price}/unit
                      </p>
                    </div>
                    <p className="text-teal-700 font-bold text-sm">
                      ${(c.amount * c.current_price).toLocaleString()}
                    </p>
                  </div>
                ))}
                <div className="flex justify-between text-xs text-muted-foreground pt-2 border-t">
                  <span>{credits.length} holding(s)</span>
                  <span className="font-semibold text-teal-700">
                    Total: ${credits.reduce((s, c) => s + c.amount * c.current_price, 0).toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  )
}

export { IndustryHome }
export default IndustryHome
