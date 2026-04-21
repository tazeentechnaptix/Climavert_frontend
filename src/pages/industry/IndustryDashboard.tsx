import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  LineChart, Line,
} from 'recharts';
import {
  Factory, AlertTriangle, CheckCircle, Clock, ShoppingCart, TrendingUp, TrendingDown,
  Leaf, RefreshCw, ArrowRight, BarChart2, X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAuth, IndustryUser } from '@/contexts/AuthContext';
import { industryApi, EmissionSummary, EmissionLog, OwnedCredit, ForecastPoint } from '@/lib/api';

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

  const [summary, setSummary] = useState<EmissionSummary | null>(null);
  const [history, setHistory] = useState<EmissionLog[]>([]);
  const [credits, setCredits] = useState<OwnedCredit[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);

  // Forecast modal state
  const [showForecast, setShowForecast] = useState(false);
  const [forecastData, setForecastData] = useState<ForecastPoint[]>([]);
  const [forecastLoading, setForecastLoading] = useState(false);
  const [forecastError, setForecastError] = useState<string | null>(null);

  const handleOpenForecast = async () => {
    setShowForecast(true);
    if (forecastData.length > 0) return; // already loaded
    setForecastLoading(true);
    setForecastError(null);
    try {
      const data = await industryApi.getEmissionForecast();
      setForecastData(data);
    } catch (err: unknown) {
      setForecastError(err instanceof Error ? err.message : 'Forecast failed');
    } finally {
      setForecastLoading(false);
    }
  };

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

  const totalEmitted = summary?.total_emitted ?? 0;
  const totalOffset = summary?.total_offset ?? 0;
  const totalCreditsOwned = credits.reduce((sum, c) => sum + c.amount, 0);
  const industryAllowedBaseline = 100;
  const requiredOffset = Math.max(0, totalEmitted - industryAllowedBaseline);
  const remainingOffset = Math.max(0, requiredOffset - totalOffset);
  const emissionProgress = industryAllowedBaseline > 0
    ? Math.min((totalEmitted / industryAllowedBaseline) * 100, 150)
    : 0;
  const isOverLimit = totalEmitted > industryAllowedBaseline;

  const chartData = [...history]
    .slice(0, 6)
    .reverse()
    .map((log) => ({
      month: new Date(log.log_date).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      emissions: Number(log.co2_emitted),
      allowance: Number(log.co2_limit),
    }));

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

  if (isPending) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <Card className="max-w-md w-full border-amber-200 dark:border-amber-800 shadow-xl overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-amber-400 to-orange-500" />
          <CardHeader className="text-center pt-8">
            <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
              <Clock className="w-10 h-10 text-amber-500 animate-pulse" />
            </div>
            <CardTitle className="text-2xl text-amber-600 dark:text-amber-400">Awaiting Approval</CardTitle>
            <CardDescription>Your registration is under review by the government authority.</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4 pb-8">
            <p className="text-sm text-muted-foreground">
              You will receive access to the full dashboard once your application is approved. This usually takes 1–2 business days.
            </p>
            <div className="flex justify-center gap-1.5">
              {[0, 150, 300].map((delay) => (
                <div key={delay} className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: `${delay}ms` }} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isRejected) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <Card className="max-w-md w-full border-red-200 dark:border-red-800 shadow-xl overflow-hidden">
          <div className="h-1.5 bg-gradient-to-r from-red-500 to-rose-600" />
          <CardHeader className="text-center pt-8">
            <div className="mx-auto mb-4 w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <AlertTriangle className="w-10 h-10 text-red-500" />
            </div>
            <CardTitle className="text-2xl text-red-600 dark:text-red-400">Registration Rejected</CardTitle>
            <CardDescription>Your registration was not approved by the government authority.</CardDescription>
          </CardHeader>
          <CardContent className="text-center pb-8">
            <p className="text-sm text-muted-foreground">Please contact the government authority for more information about your application status.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 bg-gray-200 dark:bg-gray-700 rounded-xl" />)}
        </div>
        <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        <div className="h-72 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Factory className="h-5 w-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">{industryUser?.industryType}</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {industryUser?.companyName || 'Industry Dashboard'}
          </h1>
          {industryUser?.areaSqYard && (
            <p className="text-sm text-muted-foreground mt-0.5">
              {industryUser.areaSqYard.toLocaleString()} sq yards facility
            </p>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Badge className={`px-3 py-1 rounded-full font-semibold ${isOverLimit ? 'bg-red-100 text-red-700 border-red-200' : 'bg-green-100 text-green-700 border-green-200'}`}>
            {isOverLimit ? 'Over Emission Limit' : 'Within Limit'}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl gap-1.5 text-xs border-teal-200 text-teal-700 hover:bg-teal-50"
            onClick={handleOpenForecast}
          >
            <BarChart2 className="h-3.5 w-3.5" /> View Forecast
          </Button>
        </div>
      </div>

      {/* API Error */}
      {apiError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          {apiError}
        </div>
      )}

      {/* Deadline Alert */}
      {isDeadlineClose && remainingOffset > 0 && (
        <Card className="border-2 border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20">
          <CardContent className="p-4 flex items-center gap-4">
            <AlertTriangle className="h-6 w-6 text-red-600 shrink-0" />
            <div className="flex-1">
              <p className="font-semibold text-red-700 dark:text-red-400 text-sm">Compliance Deadline Approaching!</p>
              <p className="text-xs text-red-600 dark:text-red-300 mt-0.5">
                Offset <strong>{remainingOffset.toFixed(2)} tons CO₂</strong> in{' '}
                <strong>{daysLeft}d {hoursLeft}h {minutesLeft}m</strong>
              </p>
            </div>
            <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white rounded-xl gap-1.5 shrink-0" onClick={() => navigate('/industry/marketplace')}>
              <ShoppingCart className="h-3.5 w-3.5" /> Buy Credits
            </Button>
          </CardContent>
        </Card>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardDescription className="text-xs font-medium flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-red-500" /> Total CO₂ Emitted
            </CardDescription>
            <CardTitle className={`text-2xl font-bold ${isOverLimit ? 'text-red-600' : 'text-foreground'}`}>
              {Number(totalEmitted).toFixed(1)}
              <span className="text-sm font-normal text-muted-foreground ml-1">tons</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4 px-4">
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Baseline: {industryAllowedBaseline}t</span>
                <span className={isOverLimit ? 'text-red-600 font-semibold' : ''}>{emissionProgress.toFixed(0)}%</span>
              </div>
              <Progress
                value={Math.min(emissionProgress, 100)}
                className={isOverLimit ? '[&>div]:bg-red-500' : '[&>div]:bg-teal-500'}
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardDescription className="text-xs font-medium">Offset Required</CardDescription>
            <CardTitle className="text-2xl font-bold text-amber-600">
              {requiredOffset.toFixed(1)}
              <span className="text-sm font-normal text-muted-foreground ml-1">tons</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4 px-4">
            <p className="text-xs text-muted-foreground">
              {requiredOffset === 0 ? 'Within allowance — no offset needed' : 'Must purchase carbon credits'}
            </p>
          </CardContent>
        </Card>

        <Card className="border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardDescription className="text-xs font-medium flex items-center gap-1.5">
              <CheckCircle className="h-3.5 w-3.5 text-teal-500" /> Credits Owned
            </CardDescription>
            <CardTitle className="text-2xl font-bold text-teal-600">
              {totalCreditsOwned}
              <span className="text-sm font-normal text-muted-foreground ml-1">units</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4 px-4">
            <p className="text-xs text-muted-foreground">{credits.length} token(s) in portfolio</p>
          </CardContent>
        </Card>

        <Card className={`shadow-sm hover:shadow-md transition-shadow ${remainingOffset > 0 ? 'border-red-200 dark:border-red-800' : 'border-green-200 dark:border-green-800'}`}>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardDescription className="text-xs font-medium">Remaining to Offset</CardDescription>
            <CardTitle className={`text-2xl font-bold ${remainingOffset > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {remainingOffset.toFixed(1)}
              <span className="text-sm font-normal text-muted-foreground ml-1">tons</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pb-4 px-4">
            {remainingOffset > 0 ? (
              <Button
                size="sm"
                className="w-full h-8 rounded-lg text-xs bg-gradient-to-r from-teal-500 to-teal-700 text-white hover:opacity-90"
                onClick={() => navigate('/industry/marketplace')}
              >
                <ShoppingCart className="h-3 w-3 mr-1" /> Buy Credits
              </Button>
            ) : (
              <div className="flex items-center gap-1.5 text-green-600 text-xs font-medium">
                <CheckCircle className="h-3.5 w-3.5" /> Fully offset
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Countdown Timer */}
      <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className={`h-4.5 w-4.5 ${isDeadlineClose ? 'text-red-500 animate-pulse' : 'text-teal-600'}`} style={{ width: '18px', height: '18px' }} />
            Compliance Countdown
          </CardTitle>
          <CardDescription>Time remaining until end of compliance period</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: 'Days', value: daysLeft },
              { label: 'Hours', value: hoursLeft },
              { label: 'Minutes', value: minutesLeft },
              { label: 'Seconds', value: secondsLeft },
            ].map(({ label, value }) => (
              <div
                key={label}
                className={`text-center p-4 rounded-xl ${
                  isDeadlineClose
                    ? 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                    : 'bg-teal-50 dark:bg-teal-900/20 border border-teal-100 dark:border-teal-800'
                }`}
              >
                <div className={`text-3xl font-bold tabular-nums ${isDeadlineClose ? 'text-red-600 dark:text-red-400' : 'text-teal-600 dark:text-teal-400'}`}>
                  {String(value).padStart(2, '0')}
                </div>
                <div className="text-xs text-muted-foreground mt-1 font-medium">{label}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Emission Chart */}
      <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <Leaf className="h-4 w-4 text-teal-600" />
                CO₂ Emissions vs Limit
              </CardTitle>
              <CardDescription className="mt-0.5">
                {chartData.length > 0 ? `Last ${chartData.length} emission records` : 'No emission records yet'}
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" className="rounded-xl gap-1.5 text-xs" onClick={() => navigate('/industry/emissions')}>
              Report Emissions <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <div className="text-center py-14 text-muted-foreground">
              <Leaf className="h-12 w-12 mx-auto mb-3 text-gray-200 dark:text-gray-700" />
              <p className="font-medium text-sm">No emission logs recorded yet.</p>
              <p className="text-xs mt-1">Submit your first emission report to see data here.</p>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} unit="t" />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(v: number) => [`${Number(v).toFixed(2)} tons`, '']}
                />
                <Legend />
                <Bar dataKey="emissions" name="Emissions" fill="#ef4444" radius={[6, 6, 0, 0]} />
                <Bar dataKey="allowance" name="Limit" fill="#14b8a6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Owned Credits */}
      {credits.length > 0 && (
        <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CheckCircle className="h-4 w-4 text-teal-600" /> Owned Carbon Credits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {credits.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-teal-100 dark:border-teal-800 bg-teal-50 dark:bg-teal-900/20"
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
            </div>
          </CardContent>
        </Card>
      )}

      {/* Emission Forecast Modal */}
      {showForecast && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-gray-100 dark:border-gray-800">
            {/* Modal header */}
            <div className="flex items-center justify-between p-5 border-b border-gray-100 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-900/20 flex items-center justify-center">
                  <BarChart2 className="h-5 w-5 text-teal-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">7-Day Emission Forecast</h2>
                  <p className="text-xs text-muted-foreground">SARIMA-based CO₂ prediction for next 7 days</p>
                </div>
              </div>
              <button
                onClick={() => setShowForecast(false)}
                className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-5">
              {forecastLoading && (
                <div className="flex flex-col items-center justify-center py-16 gap-3">
                  <div className="w-10 h-10 rounded-full border-4 border-teal-500 border-t-transparent animate-spin" />
                  <p className="text-sm text-muted-foreground">Generating forecast…</p>
                </div>
              )}

              {forecastError && (
                <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Forecast unavailable</p>
                    <p className="mt-0.5">{forecastError}</p>
                    <p className="mt-1 text-xs text-red-400">At least 20 emission records are required to generate a forecast.</p>
                  </div>
                </div>
              )}

              {!forecastLoading && !forecastError && forecastData.length > 0 && (
                <>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={forecastData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        tickFormatter={(v: string) => new Date(v).toLocaleDateString('en', { month: 'short', day: 'numeric' })}
                      />
                      <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} unit="t" />
                      <Tooltip
                        contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        formatter={(v: number) => [`${Number(v).toFixed(2)} tons`, 'Predicted CO₂']}
                        labelFormatter={(label: string) => new Date(label).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="predicted_co2_emitted"
                        name="Predicted CO₂ (tons)"
                        stroke="#14b8a6"
                        strokeWidth={2.5}
                        dot={{ r: 5, fill: '#14b8a6' }}
                        activeDot={{ r: 7 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>

                  {/* Table */}
                  <div className="mt-4 rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 dark:bg-gray-800">
                        <tr>
                          <th className="text-left px-4 py-2.5 text-xs font-semibold text-muted-foreground">Date</th>
                          <th className="text-right px-4 py-2.5 text-xs font-semibold text-muted-foreground">Predicted CO₂ (tons)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {forecastData.map((row, idx) => (
                          <tr key={row.date} className={idx % 2 === 0 ? '' : 'bg-gray-50 dark:bg-gray-800/50'}>
                            <td className="px-4 py-2.5 text-sm">
                              {new Date(row.date).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold text-teal-700 dark:text-teal-400">
                              {row.predicted_co2_emitted.toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
