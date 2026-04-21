import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  TreePine, Wind, Leaf, ShoppingCart, AlertTriangle, Clock, TrendingUp, DollarSign, RefreshCw,
  CheckCircle,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useAuth, LandownerUser } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { landownerApi, EmissionCompare } from '@/lib/api';

export function LandownerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const landownerUser = user as LandownerUser | null;

  const isPending = landownerUser?.status === 'pending';
  const isRejected = landownerUser?.status === 'rejected';

  const [summary, setSummary] = useState<EmissionCompare | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  async function fetchSummary() {
    try {
      const res = await landownerApi.compareEmissions();
      setSummary({ total_emitted: res.total_emitted, total_offset: res.total_offset, balance: res.balance });
    } catch (err: unknown) {
      toast({ title: 'Failed to load data', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    if (!isPending && !isRejected) fetchSummary();
  }, [isPending, isRejected]);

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
            <CardDescription>Your landowner registration is under review.</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4 pb-8">
            <p className="text-sm text-muted-foreground">You will gain full access once approved by the government authority.</p>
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
            <CardDescription>Your registration was not approved. Please contact the authority.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const totalEmitted = summary?.total_emitted ?? 0;
  const totalOffset = summary?.total_offset ?? 0;
  const balance = summary?.balance ?? 0;
  const isNetPositive = balance >= 0;
  const ratio = totalOffset / (totalEmitted || 0.001);

  const greenLandSqYard = landownerUser?.greenLandSqYard ?? 0;
  const industrySqYard = landownerUser?.industrySqYard ?? 0;
  const landDistribution = [
    { name: 'Green Land', value: greenLandSqYard, color: '#22c55e' },
    { name: 'Industry', value: industrySqYard, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  const barData = [
    { name: 'Emitted', value: totalEmitted, fill: '#ef4444' },
    { name: 'Offset', value: totalOffset, fill: '#22c55e' },
    { name: 'Balance', value: Math.abs(balance), fill: isNetPositive ? '#3b82f6' : '#f97316' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <TreePine className="h-5 w-5 text-green-600" />
            <span className="text-sm text-muted-foreground font-medium">Landowner Portal</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            {landownerUser?.name || 'Dashboard'}
          </h1>
          {landownerUser?.area && (
            <p className="text-sm text-muted-foreground mt-0.5">{landownerUser.area}</p>
          )}
        </div>
        <div className="flex items-center gap-2.5">
          <Badge className={`px-3 py-1 rounded-full font-semibold ${isNetPositive ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200'}`}>
            {isNetPositive ? 'Carbon Positive' : 'Carbon Deficit'}
          </Badge>
          <Button variant="outline" size="sm" onClick={() => { setRefreshing(true); fetchSummary(); }} disabled={refreshing || loading} className="rounded-xl gap-2">
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4 animate-pulse">
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => <div key={i} className="h-28 bg-gray-200 dark:bg-gray-700 rounded-xl" />)}
          </div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="stat-card-red">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-red-100 text-sm font-medium">CO₂ Emitted</p>
                    <p className="text-3xl font-bold mt-1">{totalEmitted.toFixed(1)}</p>
                    <p className="text-red-200 text-xs mt-0.5">tonnes total</p>
                  </div>
                  <TrendingUp className="h-10 w-10 text-red-200 opacity-70" />
                </div>
              </CardContent>
            </Card>

            <Card className="stat-card-green">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-100 text-sm font-medium">CO₂ Offset</p>
                    <p className="text-3xl font-bold mt-1">{totalOffset.toFixed(1)}</p>
                    <p className="text-green-200 text-xs mt-0.5">tonnes saved</p>
                  </div>
                  <Leaf className="h-10 w-10 text-green-200 opacity-70" />
                </div>
              </CardContent>
            </Card>

            <Card className={`border-0 shadow-lg text-white ${isNetPositive ? 'bg-gradient-to-br from-blue-500 to-blue-700' : 'bg-gradient-to-br from-red-500 to-rose-600'}`}>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm font-medium ${isNetPositive ? 'text-blue-100' : 'text-red-100'}`}>Net Balance</p>
                    <p className="text-3xl font-bold mt-1">{balance >= 0 ? '+' : ''}{balance.toFixed(1)}</p>
                    <p className={`text-xs mt-0.5 ${isNetPositive ? 'text-blue-200' : 'text-red-200'}`}>tonnes</p>
                  </div>
                  {isNetPositive
                    ? <CheckCircle className="h-10 w-10 text-blue-200 opacity-70" />
                    : <AlertTriangle className="h-10 w-10 text-red-200 opacity-70" />
                  }
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Actions */}
          <div className="flex gap-3 flex-wrap">
            {isNetPositive ? (
              <Button
                className="rounded-xl gap-2 bg-gradient-to-r from-green-500 to-emerald-700 text-white hover:opacity-90 font-semibold"
                onClick={() => navigate('/landowner/marketplace')}
              >
                <DollarSign className="h-4 w-4" /> Sell Surplus Credits
              </Button>
            ) : (
              <Button
                className="rounded-xl gap-2 bg-gradient-to-r from-teal-500 to-teal-700 text-white hover:opacity-90 font-semibold"
                onClick={() => navigate('/landowner/marketplace')}
              >
                <ShoppingCart className="h-4 w-4" /> Buy Carbon Credits
              </Button>
            )}
          </div>

          {/* Offset Coverage Progress */}
          <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Wind className="h-4.5 w-4.5 text-blue-500" style={{ width: '18px', height: '18px' }} />
                Offset Coverage
              </CardTitle>
              <CardDescription>How much of your emissions are offset (higher is better)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Coverage ratio: {ratio.toFixed(2)}x</span>
                <Badge className={ratio >= 1 ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700 border-red-200'}>
                  {ratio >= 1 ? 'Adequate' : 'Needs Improvement'}
                </Badge>
              </div>
              <Progress
                value={Math.min(ratio * 50, 100)}
                className={ratio >= 1 ? '[&>div]:bg-green-500' : '[&>div]:bg-red-500'}
              />
              <p className="text-xs text-muted-foreground">
                {ratio >= 1
                  ? `You are carbon-positive — ${(balance).toFixed(1)} tonnes surplus`
                  : `Deficit of ${Math.abs(balance).toFixed(1)} tonnes — purchase more credits to achieve balance`
                }
              </p>
            </CardContent>
          </Card>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card className="lg:col-span-2 border-gray-100 dark:border-gray-800 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Emissions Breakdown</CardTitle>
                <CardDescription>Total emitted vs offset vs balance (tonnes CO₂)</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={barData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} unit="t" />
                    <Tooltip
                      contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                      formatter={(v: number) => [`${v.toFixed(2)} tons`, '']}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                      {barData.map((entry, index) => (
                        <Cell key={index} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Land Distribution</CardTitle>
                <CardDescription>Green vs. industrial area (sq yards)</CardDescription>
              </CardHeader>
              <CardContent>
                {landDistribution.length === 0 ? (
                  <div className="h-[240px] flex flex-col items-center justify-center text-muted-foreground text-sm gap-2">
                    <TreePine className="h-10 w-10 text-gray-200 dark:text-gray-700" />
                    <p>No land data registered</p>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={landDistribution}
                        cx="50%"
                        cy="50%"
                        outerRadius={85}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        labelLine={false}
                      >
                        {landDistribution.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => [`${v.toLocaleString()} sq yd`, '']} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
