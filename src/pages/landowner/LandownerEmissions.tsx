import React, { useEffect, useState } from 'react';
import {
  Activity, AlertTriangle, CheckCircle2, RefreshCw, TrendingUp,
  TrendingDown, Leaf, Zap, Send, BarChart3, Scale,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { landownerApi, EmissionCompare } from '@/lib/api';

export function LandownerEmissions() {
  const { toast } = useToast();

  // Compare state
  const [summary, setSummary] = useState<EmissionCompare | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryRefreshing, setSummaryRefreshing] = useState(false);

  // Emission log form state
  const [industryId, setIndustryId] = useState('');
  const [co2Emitted, setCo2Emitted] = useState('');
  const [co2Limit, setCo2Limit] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastLogId, setLastLogId] = useState<number | null>(null);

  async function fetchSummary() {
    try {
      const res = await landownerApi.compareEmissions();
      setSummary({ total_emitted: res.total_emitted, total_offset: res.total_offset, balance: res.balance });
    } catch (err: unknown) {
      toast({
        title: 'Failed to load emission summary',
        description: (err as Error).message,
        variant: 'destructive',
      });
    } finally {
      setSummaryLoading(false);
      setSummaryRefreshing(false);
    }
  }

  useEffect(() => {
    fetchSummary();
  }, []);

  function handleRefresh() {
    setSummaryRefreshing(true);
    fetchSummary();
  }

  async function handleSubmitLog(e: React.FormEvent) {
    e.preventDefault();
    const id = industryId.trim();
    const emitted = Number(co2Emitted);
    const limit = Number(co2Limit);

    if (!id || !emitted || !limit) {
      toast({ title: 'Invalid input', description: 'Please fill in all fields with valid values.', variant: 'destructive' });
      return;
    }
    if (emitted <= 0 || limit <= 0) {
      toast({ title: 'Values must be positive', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await landownerApi.submitEmissionLog(id, emitted, limit);
      setLastLogId(res.emission_log_id);
      toast({
        title: 'Emission log submitted!',
        description: `Log #${res.emission_log_id} recorded for Industry ID ${id}.`,
      });
      setIndustryId('');
      setCo2Emitted('');
      setCo2Limit('');
      // Refresh comparison after submission
      setSummaryRefreshing(true);
      fetchSummary();
    } catch (err: unknown) {
      toast({
        title: 'Submission failed',
        description: (err as Error).message,
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  }

  const totalEmitted = summary?.total_emitted ?? 0;
  const totalOffset = summary?.total_offset ?? 0;
  const balance = summary?.balance ?? 0;
  const isNetPositive = balance >= 0;
  const offsetRatio = Math.min((totalOffset / (totalEmitted || 0.001)) * 100, 100);

  const emitted = Number(co2Emitted);
  const limit = Number(co2Limit);
  const exceedsLimit = emitted > 0 && limit > 0 && emitted > limit;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Activity className="h-6 w-6 text-orange-500" />
            Emission Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Submit industry emission logs and compare against your CO₂ offsets
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={summaryRefreshing}
          className="rounded-xl gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${summaryRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-0 bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Total Emitted</p>
                {summaryLoading ? (
                  <div className="h-9 w-24 bg-orange-400/50 rounded animate-pulse mt-1" />
                ) : (
                  <>
                    <p className="text-4xl font-bold mt-1">{totalEmitted.toLocaleString()}</p>
                    <p className="text-orange-200 text-xs mt-0.5">tonnes CO₂</p>
                  </>
                )}
              </div>
              <Zap className="h-12 w-12 text-orange-200 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-emerald-100 text-sm font-medium">Total Offset</p>
                {summaryLoading ? (
                  <div className="h-9 w-24 bg-emerald-400/50 rounded animate-pulse mt-1" />
                ) : (
                  <>
                    <p className="text-4xl font-bold mt-1">{totalOffset.toLocaleString()}</p>
                    <p className="text-emerald-200 text-xs mt-0.5">tonnes CO₂ saved</p>
                  </>
                )}
              </div>
              <Leaf className="h-12 w-12 text-emerald-200 opacity-70" />
            </div>
          </CardContent>
        </Card>

        <Card
          className={`border-0 text-white shadow-lg ${
            isNetPositive
              ? 'bg-gradient-to-br from-blue-500 to-indigo-600'
              : 'bg-gradient-to-br from-red-500 to-rose-600'
          }`}
        >
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${isNetPositive ? 'text-blue-100' : 'text-red-100'}`}>
                  Net Balance
                </p>
                {summaryLoading ? (
                  <div className="h-9 w-24 bg-white/30 rounded animate-pulse mt-1" />
                ) : (
                  <>
                    <p className="text-4xl font-bold mt-1">
                      {isNetPositive ? '+' : ''}{balance.toLocaleString()}
                    </p>
                    <p className={`text-xs mt-0.5 ${isNetPositive ? 'text-blue-200' : 'text-red-200'}`}>
                      tonnes
                    </p>
                  </>
                )}
              </div>
              {isNetPositive ? (
                <TrendingUp className="h-12 w-12 text-blue-200 opacity-70" />
              ) : (
                <TrendingDown className="h-12 w-12 text-red-200 opacity-70" />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Emissions vs Offsets Breakdown */}
      {!summaryLoading && summary && (
        <Card className="border border-gray-200 dark:border-gray-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-indigo-500" />
              Emissions vs Offsets Analysis
            </CardTitle>
            <CardDescription>Visual breakdown of your carbon balance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Offset coverage */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-sm font-medium flex items-center gap-1.5 text-muted-foreground">
                  <Leaf className="h-3.5 w-3.5 text-emerald-500" /> Offset Coverage
                </span>
                <span className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {offsetRatio.toFixed(1)}%
                </span>
              </div>
              <Progress value={offsetRatio} className="h-3 bg-orange-100 dark:bg-orange-900/30" />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0 t CO₂</span>
                <span>{Math.max(totalEmitted, totalOffset).toLocaleString()} t CO₂</span>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="bg-orange-50 dark:bg-orange-900/20 rounded-xl p-3">
                <p className="text-xs text-muted-foreground font-medium">Emitted</p>
                <p className="text-xl font-bold text-orange-600 dark:text-orange-400 mt-1">
                  {totalEmitted.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">t CO₂</p>
              </div>
              <div className="flex items-center justify-center">
                <Scale className="h-8 w-8 text-muted-foreground" />
              </div>
              <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-xl p-3">
                <p className="text-xs text-muted-foreground font-medium">Offset</p>
                <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  {totalOffset.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">t CO₂</p>
              </div>
            </div>

            <div
              className={`rounded-xl p-3 flex items-center gap-2 text-sm font-medium ${
                isNetPositive
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400'
                  : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'
              }`}
            >
              {isNetPositive ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" />
              )}
              {isNetPositive
                ? `You are carbon-positive by ${balance.toLocaleString()} tonnes — eligible for additional token minting.`
                : `You are carbon-deficient by ${Math.abs(balance).toLocaleString()} tonnes — consider purchasing more credits.`}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Submit Emission Log Form */}
      <Card className="border border-gray-200 dark:border-gray-700">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Send className="h-5 w-5 text-orange-500" />
            Submit Emission Log
          </CardTitle>
          <CardDescription>
            Record CO₂ emissions for an industry associated with your land
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmitLog} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="industryId" className="text-sm font-medium">
                  Industry ID <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="industryId"
                  type="number"
                  placeholder="e.g. 3"
                  value={industryId}
                  onChange={(e) => setIndustryId(e.target.value)}
                  className="rounded-xl border-gray-200 dark:border-gray-700"
                  min={1}
                  required
                />
                <p className="text-xs text-muted-foreground">ID of the linked industry</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="co2Emitted" className="text-sm font-medium">
                  CO₂ Emitted (tonnes) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="co2Emitted"
                  type="number"
                  placeholder="e.g. 450"
                  value={co2Emitted}
                  onChange={(e) => setCo2Emitted(e.target.value)}
                  className={`rounded-xl border-gray-200 dark:border-gray-700 ${
                    exceedsLimit ? 'border-red-400 focus-visible:ring-red-400' : ''
                  }`}
                  min={0.01}
                  step={0.01}
                  required
                />
                {exceedsLimit && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3" />
                    Exceeds CO₂ limit
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="co2Limit" className="text-sm font-medium">
                  CO₂ Limit (tonnes) <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="co2Limit"
                  type="number"
                  placeholder="e.g. 500"
                  value={co2Limit}
                  onChange={(e) => setCo2Limit(e.target.value)}
                  className="rounded-xl border-gray-200 dark:border-gray-700"
                  min={0.01}
                  step={0.01}
                  required
                />
                <p className="text-xs text-muted-foreground">Allowed emission threshold</p>
              </div>
            </div>

            {/* Inline status preview */}
            {emitted > 0 && limit > 0 && (
              <div
                className={`rounded-xl p-3 flex items-center gap-2 text-sm ${
                  exceedsLimit
                    ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800'
                    : 'bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400 border border-green-200 dark:border-green-800'
                }`}
              >
                {exceedsLimit ? (
                  <>
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    This industry is over limit by {(emitted - limit).toFixed(2)} tonnes CO₂.
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Emission within limit — {(limit - emitted).toFixed(2)} tonnes remaining.
                  </>
                )}
              </div>
            )}

            <div className="flex items-center justify-between flex-wrap gap-3">
              <Button
                type="submit"
                disabled={submitting}
                className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl gap-2 px-6"
              >
                {submitting ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Submit Emission Log
                  </>
                )}
              </Button>

              {lastLogId && (
                <Badge className="bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400 border-green-200 dark:border-green-800 flex items-center gap-1 px-3 py-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Last submitted: Log #{lastLogId}
                </Badge>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
