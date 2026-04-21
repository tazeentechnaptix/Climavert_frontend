import React, { useState, useEffect, useMemo } from 'react';
import {
  AlertCircle, CheckCircle2, Clock, Factory, Leaf, ShoppingCart, TrendingUp, RefreshCw, Send,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { industryApi, EmissionSummary, EmissionLog, OwnedCredit } from '@/lib/api';

function useNow(intervalMs = 1000) {
  const [now, setNow] = React.useState<Date>(() => new Date());
  React.useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function formatDuration(ms: number) {
  if (ms <= 0) return '0s';
  const s = Math.floor(ms / 1000);
  const days = Math.floor(s / 86400);
  const hours = Math.floor((s % 86400) / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (!days && !hours && !minutes) parts.push(`${s % 60}s`);
  return parts.join(' ');
}

function IndustryHome() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [summary, setSummary] = useState<EmissionSummary | null>(null);
  const [history, setHistory] = useState<EmissionLog[]>([]);
  const [credits, setCredits] = useState<OwnedCredit[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [co2Emitted, setCo2Emitted] = useState('');
  const [co2Limit, setCo2Limit] = useState('');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [emRes, credRes] = await Promise.all([
        industryApi.getEmissionDetails(),
        industryApi.getOwnedCredits(),
      ]);
      setSummary(emRes.summary);
      setHistory(emRes.history);
      setCredits(credRes.credits ?? []);
    } catch (err: unknown) {
      toast({
        title: 'Failed to load emission data',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleReportEmissions = async (e: React.FormEvent) => {
    e.preventDefault();
    const emitted = Number(co2Emitted);
    const limit = Number(co2Limit);
    if (!emitted || !limit || emitted <= 0 || limit <= 0) {
      toast({ title: 'Invalid input', description: 'Enter valid positive numbers.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await industryApi.reportEmissions(emitted, limit);
      toast({ title: 'Emissions Reported', description: `Log ID: ${res.emission_log_id}` });
      setCo2Emitted('');
      setCo2Limit('');
      await fetchData();
    } catch (err: unknown) {
      toast({
        title: 'Failed to report emissions',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const totalEmitted = summary?.total_emitted ?? 0;
  const totalOffset = summary?.total_offset ?? 0;
  const balance = summary?.balance ?? 0;
  const industryAllowedRatioTons = 100;
  const requiredOffsetTons = Math.max(0, totalEmitted - industryAllowedRatioTons);

  const deadline = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
  }, []);
  const now = useNow(1000);
  const msRemaining = deadline.getTime() - now.getTime();
  const isOverdue = msRemaining <= 0 && requiredOffsetTons > 0;
  const isAtRisk = msRemaining > 0 && requiredOffsetTons > 0;

  const periodStart = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  }, []);
  const periodTotalMs = deadline.getTime() - periodStart.getTime();
  const periodElapsedMs = Math.min(Math.max(now.getTime() - periodStart.getTime(), 0), periodTotalMs);
  const timeUsedPct = periodTotalMs > 0 ? Math.round((periodElapsedMs / periodTotalMs) * 100) : 100;

  const emitted = Number(co2Emitted);
  const limit = Number(co2Limit);
  const exceedsLimit = emitted > 0 && limit > 0 && emitted > limit;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Factory className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground font-medium">Industry Portal</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Report Emissions</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Submit daily emissions and track your compliance status.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={fetchData} disabled={loading} className="rounded-xl gap-2">
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          {isOverdue ? (
            <Badge variant="destructive" className="gap-1 rounded-full px-3">
              <AlertCircle className="h-3.5 w-3.5" /> Overdue
            </Badge>
          ) : isAtRisk ? (
            <Badge className="gap-1 rounded-full px-3 bg-amber-100 text-amber-700 border-amber-200">
              <Clock className="h-3.5 w-3.5" /> Action Needed
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 rounded-full px-3 text-green-700 border-green-200">
              <CheckCircle2 className="h-3.5 w-3.5" /> Compliant
            </Badge>
          )}
        </div>
      </div>

      {/* Report Form */}
      <Card className="border-gray-100 dark:border-gray-800 shadow-sm card-accent-teal">
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center gap-2 text-base">
            <Send className="h-4 w-4 text-teal-600" /> Report Today's Emissions
          </CardTitle>
          <CardDescription>Submit your daily CO₂ emission data for compliance tracking</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleReportEmissions}>
            <div className="flex flex-col sm:flex-row gap-4 items-end">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="co2emitted" className="text-sm font-medium">CO₂ Emitted (tons)</Label>
                <Input
                  id="co2emitted"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 25.5"
                  value={co2Emitted}
                  onChange={(e) => setCo2Emitted(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="co2limit" className="text-sm font-medium">CO₂ Limit (tons)</Label>
                <Input
                  id="co2limit"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="e.g. 30.0"
                  value={co2Limit}
                  onChange={(e) => setCo2Limit(e.target.value)}
                  required
                  className="h-10 rounded-xl"
                />
              </div>
              <Button
                type="submit"
                className="h-10 bg-gradient-to-r from-teal-500 to-teal-700 hover:opacity-90 text-white rounded-xl font-semibold px-6"
                disabled={submitting}
              >
                {submitting ? 'Submitting...' : 'Submit Report'}
              </Button>
            </div>
            {emitted > 0 && limit > 0 && (
              <div className={`mt-4 rounded-xl p-3 flex items-center gap-2 text-sm border ${
                exceedsLimit
                  ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400 dark:border-red-800'
                  : 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400 dark:border-green-800'
              }`}>
                {exceedsLimit
                  ? <><AlertCircle className="h-4 w-4 shrink-0" /> Over limit by {(emitted - limit).toFixed(2)} tons CO₂</>
                  : <><CheckCircle2 className="h-4 w-4 shrink-0" /> Within limit — {(limit - emitted).toFixed(2)} tons remaining</>
                }
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="stat-card-red">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-100 text-sm font-medium">Total CO₂ Emitted</p>
                <p className="text-3xl font-bold mt-1">{Number(totalEmitted).toFixed(1)}</p>
                <p className="text-red-200 text-xs mt-0.5">tonnes CO₂</p>
              </div>
              <TrendingUp className="h-10 w-10 text-red-200 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card className="stat-card-green">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Total Offset</p>
                <p className="text-3xl font-bold mt-1">{Number(totalOffset).toFixed(1)}</p>
                <p className="text-green-200 text-xs mt-0.5">tonnes CO₂ offset</p>
              </div>
              <Leaf className="h-10 w-10 text-green-200 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card className={`border-0 shadow-lg text-white ${balance >= 0 ? 'bg-gradient-to-br from-teal-500 to-teal-700' : 'bg-gradient-to-br from-red-500 to-rose-600'}`}>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${balance >= 0 ? 'text-teal-100' : 'text-red-100'}`}>Net Balance</p>
                <p className="text-3xl font-bold mt-1">{balance >= 0 ? '+' : ''}{Number(balance).toFixed(1)}</p>
                <p className={`text-xs mt-0.5 ${balance >= 0 ? 'text-teal-200' : 'text-red-200'}`}>tonnes</p>
              </div>
              <CheckCircle2 className="h-10 w-10 opacity-70" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Usage vs Ratio + Deadline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-2 border-gray-100 dark:border-gray-800 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Usage vs Industry Baseline</CardTitle>
            <CardDescription>Track emissions against the allowed baseline of {industryAllowedRatioTons} tons</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border bg-gray-50 dark:bg-gray-800/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">Baseline</p>
                <p className="text-xl font-bold mt-0.5">{industryAllowedRatioTons}</p>
                <p className="text-xs text-muted-foreground">tons</p>
              </div>
              <div className="rounded-xl border bg-gray-50 dark:bg-gray-800/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">Emitted</p>
                <p className="text-xl font-bold mt-0.5">{Number(totalEmitted).toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">tons</p>
              </div>
              <div className="rounded-xl border bg-gray-50 dark:bg-gray-800/50 p-3 text-center">
                <p className="text-xs text-muted-foreground">Required Offset</p>
                <p className="text-xl font-bold mt-0.5 text-amber-600">{requiredOffsetTons.toFixed(1)}</p>
                <p className="text-xs text-muted-foreground">tons</p>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
                <span>Period Progress</span>
                <span className="font-medium">{timeUsedPct}%</span>
              </div>
              <Progress value={timeUsedPct} className="h-2" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Offset Deadline</CardTitle>
            <CardDescription>Complete offsets before period ends</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-xl border bg-gray-50 dark:bg-gray-800/50 p-3 text-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Due date</span>
                <span className="font-semibold">{deadline.toLocaleDateString()}</span>
              </div>
              <Separator />
              {isOverdue ? (
                <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-xs">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                  <span>Past due — action required</span>
                </div>
              ) : requiredOffsetTons > 0 ? (
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 text-xs">
                  <Clock className="h-3.5 w-3.5 shrink-0" />
                  <span>Remaining: <strong>{formatDuration(msRemaining)}</strong></span>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-xs">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                  <span>No offset required</span>
                </div>
              )}
            </div>
            <Button
              className="w-full h-9 rounded-xl text-sm font-semibold bg-gradient-to-r from-teal-500 to-teal-700 text-white hover:opacity-90"
              disabled={requiredOffsetTons === 0}
              onClick={() => navigate('/industry/marketplace')}
            >
              <ShoppingCart className="mr-2 h-4 w-4" />
              {requiredOffsetTons > 0 ? `Buy ${requiredOffsetTons.toFixed(1)} tons` : 'No action needed'}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Emission History */}
      <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Emission History</CardTitle>
          <CardDescription>Your recorded emission logs (most recent first)</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-center py-10 animate-pulse text-sm">Loading...</p>
          ) : history.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Factory className="h-10 w-10 mx-auto mb-3 text-gray-200 dark:text-gray-700" />
              <p className="font-medium text-sm">No emission records yet.</p>
              <p className="text-xs mt-1">Submit your first report above.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-100 dark:border-gray-800">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50 dark:bg-gray-800/50">
                    <TableHead className="font-semibold text-xs">Date</TableHead>
                    <TableHead className="font-semibold text-xs">CO₂ Emitted (t)</TableHead>
                    <TableHead className="font-semibold text-xs">CO₂ Limit (t)</TableHead>
                    <TableHead className="font-semibold text-xs">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((log, i) => {
                    const emittedVal = Number(log.co2_emitted);
                    const limitVal = Number(log.co2_limit);
                    const overLimit = emittedVal > limitVal;
                    return (
                      <TableRow key={i} className="text-sm">
                        <TableCell className="text-muted-foreground">{new Date(log.log_date).toLocaleDateString()}</TableCell>
                        <TableCell className={`font-medium ${overLimit ? 'text-red-600' : ''}`}>
                          {emittedVal.toFixed(2)}
                        </TableCell>
                        <TableCell>{limitVal.toFixed(2)}</TableCell>
                        <TableCell>
                          {overLimit ? (
                            <Badge variant="destructive" className="rounded-full text-xs px-2">Over Limit</Badge>
                          ) : (
                            <Badge className="rounded-full text-xs px-2 bg-green-100 text-green-700 border-green-200">Within Limit</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Owned Carbon Credits */}
      <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <CheckCircle2 className="h-4 w-4 text-teal-600" /> Owned Carbon Credits
          </CardTitle>
          <CardDescription>Carbon credit tokens currently held by your account</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-muted-foreground text-center py-10 animate-pulse text-sm">Loading...</p>
          ) : credits.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <ShoppingCart className="h-10 w-10 mx-auto mb-3 text-gray-200 dark:text-gray-700" />
              <p className="font-medium text-sm">No credits owned yet.</p>
              <Button
                className="mt-3 h-9 rounded-xl text-sm"
                variant="outline"
                onClick={() => navigate('/industry/marketplace')}
              >
                <ShoppingCart className="mr-2 h-4 w-4" /> Browse Marketplace
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {credits.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-teal-100 dark:border-teal-800 bg-teal-50 dark:bg-teal-900/20 p-3.5"
                >
                  <div>
                    <p className="font-semibold text-sm">{c.project_name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{c.amount} credits · ${c.current_price}/unit</p>
                  </div>
                  <p className="text-teal-700 dark:text-teal-400 font-bold text-sm">
                    ${(c.amount * c.current_price).toLocaleString()}
                  </p>
                </div>
              ))}
              <div className="flex justify-between text-xs text-muted-foreground pt-2 border-t border-gray-100 dark:border-gray-800">
                <span>{credits.length} holding(s)</span>
                <span className="font-semibold text-teal-700 dark:text-teal-400">
                  Total: ${credits.reduce((s, c) => s + c.amount * c.current_price, 0).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export { IndustryHome };
export default IndustryHome;
