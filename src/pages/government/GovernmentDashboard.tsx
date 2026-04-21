import React, { useEffect, useState } from 'react';
import { Shield, Users, Clock, CheckCircle, XCircle, Building2, TreePine, ArrowRight, BarChart3 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { govApi, GovStats, PendingUser } from '@/lib/api';

export function GovernmentDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState<GovStats | null>(null);
  const [pending, setPending] = useState<PendingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, pendingRes] = await Promise.all([
          govApi.getDashboardStats(),
          govApi.getPendingApprovals(),
        ]);
        setStats(statsRes.stats);
        setPending(pendingRes.pending);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-64 bg-gray-200 dark:bg-gray-700 rounded-xl" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <div key={i} className="h-28 bg-gray-200 dark:bg-gray-700 rounded-xl" />)}
        </div>
        <div className="h-48 bg-gray-200 dark:bg-gray-700 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-6">
        <Card className="max-w-md w-full border-red-200 shadow-lg">
          <CardContent className="p-8 text-center">
            <XCircle className="h-12 w-12 text-red-400 mx-auto mb-3" />
            <p className="text-red-600 font-semibold">{error}</p>
            <p className="text-sm text-muted-foreground mt-2">Make sure the backend server is running on port 2000.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const statCards = stats
    ? [
        { label: 'Total Industries', value: stats.total_industries, icon: Building2, gradient: 'from-teal-500 to-teal-700' },
        { label: 'Total Landowners', value: stats.total_landowners, icon: TreePine, gradient: 'from-green-500 to-emerald-700' },
        { label: 'Pending Approval', value: stats.total_pending, icon: Clock, gradient: 'from-amber-400 to-orange-500' },
        { label: 'Approved Users', value: stats.total_approved, icon: CheckCircle, gradient: 'from-blue-500 to-blue-700' },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Shield className="h-5 w-5 text-blue-600" />
            <span className="text-sm text-muted-foreground font-medium">Government Portal</span>
          </div>
          <h1 className="text-2xl font-bold text-foreground">Platform Overview</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Administrative oversight of the Carbon Credit platform</p>
        </div>
        {pending.length > 0 && (
          <Button
            className="bg-gradient-to-r from-amber-400 to-orange-500 hover:opacity-90 text-white rounded-xl gap-2 font-semibold"
            onClick={() => navigate('/government/users')}
          >
            <Clock className="h-4 w-4" />
            {pending.length} Pending {pending.length === 1 ? 'Approval' : 'Approvals'}
          </Button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, gradient }) => (
          <Card key={label} className={`border-0 shadow-lg bg-gradient-to-br ${gradient} text-white hover:shadow-xl transition-shadow`}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-white/75 text-xs font-medium">{label}</p>
                  <p className="text-4xl font-bold mt-1">{value ?? '—'}</p>
                </div>
                <Icon className="h-10 w-10 text-white/30" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending Approvals */}
      {pending.length > 0 && (
        <Card className="border-amber-200 dark:border-amber-800 shadow-sm overflow-hidden">
          <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500" />
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2 text-base text-amber-700 dark:text-amber-400">
                  <Clock className="h-4 w-4 animate-pulse" /> Pending Approvals
                </CardTitle>
                <CardDescription>These registrations require your review</CardDescription>
              </div>
              <Badge className="bg-amber-100 text-amber-700 border-amber-200 px-2.5 py-1 rounded-full font-bold">
                {pending.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5 pb-4">
            {pending.slice(0, 5).map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${u.role === 'industry' ? 'bg-teal-100 dark:bg-teal-900/30' : 'bg-green-100 dark:bg-green-900/30'}`}>
                    {u.role === 'industry'
                      ? <Building2 className="h-4 w-4 text-teal-600" />
                      : <TreePine className="h-4 w-4 text-green-600" />
                    }
                  </div>
                  <div>
                    <p className="font-semibold text-sm capitalize">{u.role}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="rounded-xl gap-1.5 text-xs border-amber-200 hover:bg-amber-50"
                  onClick={() => navigate('/government/users')}
                >
                  Review <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            ))}
            {pending.length > 5 && (
              <Button
                variant="ghost"
                className="w-full text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/10 rounded-xl text-sm"
                onClick={() => navigate('/government/users')}
              >
                View all {pending.length} pending registrations
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Platform Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-4.5 w-4.5 text-teal-600" style={{ width: '18px', height: '18px' }} />
              Industry Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {[
              { icon: CheckCircle, label: 'Approved', value: stats?.total_approved, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/10' },
              { icon: Clock, label: 'Pending Review', value: stats?.total_pending, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/10' },
            ].map(({ icon: Icon, label, value, color, bg }) => (
              <div key={label} className={`flex items-center justify-between p-3 rounded-xl ${bg}`}>
                <div className="flex items-center gap-2 text-sm">
                  <Icon className={`h-4 w-4 ${color}`} />
                  <span className="font-medium">{label}</span>
                </div>
                <span className={`font-bold text-lg ${color}`}>{value ?? '—'}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <BarChart3 className="h-4.5 w-4.5 text-blue-600" style={{ width: '18px', height: '18px' }} />
              Platform Totals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {[
              { icon: Building2, label: 'Industries', value: stats?.total_industries, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-900/10' },
              { icon: TreePine, label: 'Landowners', value: stats?.total_landowners, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/10' },
            ].map(({ icon: Icon, label, value, color, bg }) => (
              <div key={label} className={`flex items-center justify-between p-3 rounded-xl ${bg}`}>
                <div className="flex items-center gap-2 text-sm">
                  <Icon className={`h-4 w-4 ${color}`} />
                  <span className="font-medium">{label}</span>
                </div>
                <span className={`font-bold text-lg ${color}`}>{value ?? '—'}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="border-gray-100 dark:border-gray-800 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-12 rounded-xl justify-start gap-3 hover:bg-blue-50 dark:hover:bg-blue-900/10 hover:border-blue-300 text-sm font-medium"
              onClick={() => navigate('/government/users')}
            >
              <Users className="h-5 w-5 text-blue-600" />
              Manage Users & Approvals
            </Button>
            <Button
              variant="outline"
              className="h-12 rounded-xl justify-start gap-3 hover:bg-teal-50 dark:hover:bg-teal-900/10 hover:border-teal-300 text-sm font-medium"
              onClick={() => navigate('/government/users')}
            >
              <Shield className="h-5 w-5 text-teal-600" />
              View Platform Activity
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
