import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import {
  Factory, AlertTriangle, CheckCircle, Clock, ShoppingCart, TrendingUp, TrendingDown, Leaf, RefreshCw,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAuth, IndustryUser } from '@/contexts/AuthContext';
import { industryApi, EmissionSummary, EmissionLog, OwnedCredit } from '@/lib/api';

function useNow(interval: number) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

export function IndustryDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const industryUser = user as IndustryUser | null;

  const isPending = industryUser?.status === 'pending';
  const isRejected = industryUser?.status === 'rejected';

  // Real API state
  const [summary, setSummary] = useState<EmissionSummary | null>(null);
  const [history, setHistory] = useState<EmissionLog[]>([]);
  const [credits, setCredits] = useState<OwnedCredit[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (isPending || isRejected) return;
    const fetchData = async () => {
      setLoading(true);
      try {
        const [emissionsRes, creditsRes] = await Promise.all([
          industryApi.getEmissionDetails(),
          industryApi.getOwnedCredits(),
        ]);
        setSummary(emissionsRes.summary);
        setHistory(emissionsRes.history);
        setCredits(creditsRes.credits);
        setApiError(null);
      } catch (err: unknown) {
        setApiError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [isPending, isRejected]);

  // Derived KPI values from real data
  const totalEmitted = summary?.total_emitted ?? 0;
  const totalOffset = summary?.total_offset ?? 0;
  const totalCreditsOwned = credits.reduce((sum, c) => sum + c.amount, 0);

  // We use a reasonable per-period allowance baseline
  const industryAllowedBaseline = 100; // tons per period (adjust to match your DB)
  const requiredOffset = Math.max(0, totalEmitted - industryAllowedBaseline);
  const remainingOffset = Math.max(0, requiredOffset - totalOffset);

  const emissionProgress = industryAllowedBaseline > 0
    ? Math.min((totalEmitted / industryAllowedBaseline) * 100, 150)
    : 0;
  const isOverLimit = totalEmitted > industryAllowedBaseline;

  // Chart data: transform API history (most recent 6 entries)
  const chartData = [...history]
    .slice(0, 6)
    .reverse()
    .map((log) => ({
      month: new Date(log.log_date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      emissions: Number(log.co2_emitted),
      allowance: Number(log.co2_limit),
    }));

  // Countdown to end of month
  const deadline = useMemo(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59);
  }, []);
  const now = useNow(1000);
  const msRemaining = deadline.getTime() - now.getTime();
  const daysLeft = Math.max(0, Math.floor(msRemaining / (1000 * 60 * 60 * 24)));
  const hoursLeft = Math.max(0, Math.floor((msRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
  const minutesLeft = Math.max(0, Math.floor((msRemaining % (1000 * 60 * 60)) / (1000 * 60)));
  const secondsLeft = Math.max(0, Math.floor((msRemaining % (1000 * 60)) / 1000));
  const isDeadlineClose = daysLeft < 3;

  // ---- PENDING SCREEN ----
  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-lg w-full border-2 border-amber-400 shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center">
              <Clock className="w-10 h-10 text-amber-500 animate-pulse" />
            </div>
            <CardTitle className="text-2xl text-amber-600">Waiting for Approval</CardTitle>
            <CardDescription>Your registration is under review by the government authority.</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              You will receive access to the full dashboard once your application is approved.
            </p>
            <div className="flex justify-center gap-2">
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---- REJECTED SCREEN ----
  if (isRejected) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <Card className="max-w-lg w-full border-2 border-red-400 shadow-xl">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-red-100 dark:bg-red-900 flex items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
            <CardTitle className="text-2xl text-red-600">Registration Rejected</CardTitle>
            <CardDescription>Your registration was not approved.</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-muted-foreground">Please contact the government authority for more information.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ---- LOADING ----
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-muted-foreground animate-pulse">Loading dashboard data...</div>
      </div>
    );
  }

  // ---- MAIN DASHBOARD ----
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Factory className="h-8 w-8 text-teal-600" />
            {industryUser?.companyName || 'Industry Dashboard'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {industryUser?.industryType} · {industryUser?.areaSqYard?.toLocaleString()} sq yards
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={isOverLimit ? 'bg-red-100 text-red-700 border-red-300' : 'bg-green-100 text-green-700 border-green-300'}>
            {isOverLimit ? 'Over Limit' : 'Within Limit'}
          </Badge>
        </div>
      </div>

      {/* API Error banner */}
      {apiError && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
          {apiError} — showing last available data.
        </div>
      )}

      {/* Deadline Alert */}
      {isDeadlineClose && remainingOffset > 0 && (
        <Card className="border-2 border-red-400 bg-red-50 dark:bg-red-900/20">
          <CardContent className="p-4 flex items-center gap-4">
            <AlertTriangle className="h-6 w-6 text-red-600 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-red-700 dark:text-red-400">Deadline Alert!</p>
              <p className="text-sm text-red-600 dark:text-red-300">
                You need to offset <strong>{remainingOffset.toFixed(2)} tons CO₂</strong> within{' '}
                <strong>{daysLeft}d {hoursLeft}h {minutesLeft}m {secondsLeft}s</strong>
              </p>
            </div>
            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white" onClick={() => navigate('/industry/marketplace')}>
              Buy Credits
            </Button>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total CO₂ Emitted</CardDescription>
            <CardTitle className="text-2xl flex items-center gap-2">
              {Number(totalEmitted).toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
              {isOverLimit ? <TrendingUp className="h-4 w-4 text-red-500" /> : <TrendingDown className="h-4 w-4 text-green-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Baseline: {industryAllowedBaseline} tons</span>
                <span>{emissionProgress.toFixed(0)}%</span>
              </div>
              <Progress value={Math.min(emissionProgress, 100)} className={isOverLimit ? 'bg-red-100 [&>div]:bg-red-500' : ''} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Offset Required</CardDescription>
            <CardTitle className="text-2xl text-orange-600">
              {requiredOffset.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              {requiredOffset === 0 ? 'No offset needed — within allowance' : 'Must purchase carbon credits to offset'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Credits Owned</CardDescription>
            <CardTitle className="text-2xl text-teal-600">
              {totalCreditsOwned} <span className="text-sm font-normal text-muted-foreground">units</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">{credits.length} token(s) holding</p>
          </CardContent>
        </Card>

        <Card className={remainingOffset > 0 ? 'border-red-300' : 'border-green-300'}>
          <CardHeader className="pb-2">
            <CardDescription>Remaining to Offset</CardDescription>
            <CardTitle className={`text-2xl ${remainingOffset > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {remainingOffset.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {remainingOffset > 0 ? (
              <Button size="sm" variant="outline" className="text-teal-600 border-teal-400 w-full" onClick={() => navigate('/industry/marketplace')}>
                <ShoppingCart className="h-3 w-3 mr-1" /> Buy Credits
              </Button>
            ) : (
              <div className="flex items-center gap-1 text-green-600 text-xs">
                <CheckCircle className="h-3 w-3" /> Fully offset
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Countdown */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Clock className={`h-5 w-5 ${isDeadlineClose ? 'text-red-500 animate-pulse' : 'text-teal-600'}`} />
            Compliance Deadline
          </CardTitle>
          <CardDescription>Time remaining to purchase required carbon credits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 text-center">
            {[
              { label: 'Days', value: daysLeft },
              { label: 'Hours', value: hoursLeft },
              { label: 'Minutes', value: minutesLeft },
              { label: 'Seconds', value: secondsLeft },
            ].map(({ label, value }) => (
              <div key={label} className={`p-4 rounded-xl ${isDeadlineClose ? 'bg-red-50 dark:bg-red-900/20' : 'bg-teal-50 dark:bg-teal-900/20'}`}>
                <div className={`text-3xl font-bold ${isDeadlineClose ? 'text-red-600' : 'text-teal-600'}`}>
                  {String(value).padStart(2, '0')}
                </div>
                <div className="text-xs text-muted-foreground mt-1">{label}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Emission Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-teal-600" />
            CO₂ Emissions vs Limit — Recent Logs
          </CardTitle>
          <CardDescription>
            {chartData.length > 0 ? `Last ${chartData.length} emission records` : 'No emission records found'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Leaf className="h-12 w-12 mx-auto mb-3 text-gray-300" />
              <p>No emission logs recorded yet.</p>
              <Button className="mt-4" variant="outline" onClick={() => navigate('/industry/emissions')}>
                Report Emissions
              </Button>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} unit=" t" />
                <Tooltip formatter={(v: number) => [`${Number(v).toFixed(2)} tons`, '']} />
                <Legend />
                <Bar dataKey="emissions" name="Emissions" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="allowance" name="Limit" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Owned Credits Table */}
      {credits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-teal-600" /> Owned Carbon Credits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {credits.map((c) => (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-lg bg-teal-50 dark:bg-teal-900/20 border border-teal-200">
                  <div>
                    <p className="font-medium text-sm">{c.project_name}</p>
                    <p className="text-xs text-muted-foreground">{c.amount} credits @ ${c.current_price}/unit</p>
                  </div>
                  <p className="text-teal-700 font-bold">${(c.amount * c.current_price).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}


