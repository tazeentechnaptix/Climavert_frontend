import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  TreePine, Wind, Leaf, ShoppingCart, AlertTriangle, Clock, TrendingUp, DollarSign, RefreshCw,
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

  function handleRefresh() {
    setRefreshing(true);
    fetchSummary();
  }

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
            <CardDescription>Your landowner registration is under review.</CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">You will gain full access once approved by the government authority.</p>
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

  // Land distribution from AuthContext (registration data)
  const greenLandSqYard = landownerUser?.greenLandSqYard ?? 0;
  const industrySqYard = landownerUser?.industrySqYard ?? 0;
  const landDistribution = [
    { name: 'Green Land', value: greenLandSqYard, color: '#22c55e' },
    { name: 'Industry', value: industrySqYard, color: '#ef4444' },
  ].filter((d) => d.value > 0);

  // Bar chart data
  const barData = [
    { name: 'Emitted', value: totalEmitted, fill: '#ef4444' },
    { name: 'Offset', value: totalOffset, fill: '#22c55e' },
    { name: 'Balance', value: Math.abs(balance), fill: isNetPositive ? '#3b82f6' : '#f97316' },
  ];

  // ---- MAIN DASHBOARD ----
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <TreePine className="h-8 w-8 text-green-600" />
            {landownerUser?.name || 'Landowner Dashboard'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {landownerUser?.area && `${landownerUser.area} · `}Carbon emissions overview
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge className={isNetPositive ? 'bg-green-100 text-green-700 border-green-300' : 'bg-red-100 text-red-700 border-red-300'}>
            {isNetPositive ? 'Carbon Positive' : 'Carbon Deficit'}
          </Badge>
          <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing || loading}>
            <RefreshCw className={`h-4 w-4 mr-1 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Loading dashboard…</div>
      ) : (
        <>
          {/* KPI cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="border-red-200">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3 text-red-500" /> Total CO₂ Emitted
                </CardDescription>
                <CardTitle className="text-2xl text-red-600">
                  {totalEmitted.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Cumulative emissions reported</p>
              </CardContent>
            </Card>

            <Card className="border-green-200">
              <CardHeader className="pb-2">
                <CardDescription className="flex items-center gap-1">
                  <Leaf className="h-3 w-3 text-green-500" /> Total CO₂ Offset
                </CardDescription>
                <CardTitle className="text-2xl text-green-600">
                  {totalOffset.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Via carbon credits and plantations</p>
              </CardContent>
            </Card>

            <Card className={isNetPositive ? 'border-green-300' : 'border-red-300'}>
              <CardHeader className="pb-2">
                <CardDescription>Net Carbon Balance</CardDescription>
                <CardTitle className={`text-2xl ${isNetPositive ? 'text-green-600' : 'text-red-600'}`}>
                  {balance >= 0 ? '+' : ''}{balance.toFixed(2)} <span className="text-sm font-normal text-muted-foreground">tons</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isNetPositive ? (
                  <Button size="sm" variant="outline" className="text-green-600 border-green-400 w-full text-xs" onClick={() => navigate('/landowner/marketplace')}>
                    <DollarSign className="h-3 w-3 mr-1" /> Sell Surplus Credits
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" className="text-teal-600 border-teal-400 w-full text-xs" onClick={() => navigate('/landowner/marketplace')}>
                    <ShoppingCart className="h-3 w-3 mr-1" /> Buy Credits
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Offset/Emission Ratio */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wind className="h-5 w-5 text-blue-500" />
                Offset-to-Emission Ratio
              </CardTitle>
              <CardDescription>Ratio of CO₂ offset vs emitted (higher is better)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Ratio: {ratio.toFixed(2)}x</span>
                <Badge className={ratio >= 1 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                  {ratio >= 1 ? 'Good' : 'Needs Improvement'}
                </Badge>
              </div>
              <Progress
                value={Math.min(ratio * 50, 100)}
                className={ratio >= 1 ? '[&>div]:bg-green-500' : '[&>div]:bg-red-500'}
              />
            </CardContent>
          </Card>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Bar chart: emissions breakdown */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Emissions Breakdown</CardTitle>
                <CardDescription>Total emitted vs offset vs net balance (tons CO₂)</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={barData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} unit=" t" />
                    <Tooltip formatter={(v: number) => [`${v.toFixed(2)} tons`, '']} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {barData.map((entry, index) => (
                        <Cell key={index} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Pie chart: land distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Land Distribution</CardTitle>
                <CardDescription>Green land vs. industry area (sq yd)</CardDescription>
              </CardHeader>
              <CardContent>
                {landDistribution.length === 0 ? (
                  <div className="h-[260px] flex items-center justify-center text-muted-foreground text-sm">
                    No land data registered
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={landDistribution}
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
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
