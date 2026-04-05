import React, { useEffect, useState } from 'react';
import { Shield, Users, Clock, CheckCircle, XCircle, Building2, TreePine } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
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

  const statCards = stats
    ? [
        { label: 'Total Industry', value: stats.total_industries, icon: Building2, color: 'text-teal-600', bg: 'bg-teal-50 dark:bg-teal-900/20' },
        { label: 'Total Landowners', value: stats.total_landowners, icon: TreePine, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
        { label: 'Pending Approval', value: stats.total_pending, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50 dark:bg-amber-900/20' },
        { label: 'Approved Users', value: stats.total_approved, icon: CheckCircle, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
      ]
    : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="text-muted-foreground animate-pulse">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center">
        <p className="text-red-500 font-medium">{error}</p>
        <p className="text-sm text-muted-foreground mt-1">Make sure the backend server is running on port 2000.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <Shield className="h-8 w-8 text-blue-600" />
            Government Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">Administrative overview of the Carbon Credit platform</p>
        </div>
        {pending.length > 0 && (
          <Button
            className="bg-amber-500 hover:bg-amber-600 text-white"
            onClick={() => navigate('/government/users')}
          >
            <Clock className="h-4 w-4 mr-2" />
            {pending.length} Pending Approval
          </Button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className={`p-5 flex items-center gap-4 ${bg} rounded-xl`}>
              <Icon className={`h-10 w-10 ${color}`} />
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className={`text-3xl font-bold ${color}`}>{value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending users quick view */}
      {pending.length > 0 && (
        <Card className="border-amber-300">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-amber-700">
              <Clock className="h-5 w-5 animate-pulse" /> Pending Approvals
            </CardTitle>
            <CardDescription>These registrations require your review</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pending.slice(0, 5).map((u) => (
              <div
                key={u.id}
                className="flex items-center justify-between p-3 rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-200"
              >
                <div className="flex items-center gap-3">
                  {u.role === 'industry' ? (
                    <Building2 className="h-5 w-5 text-teal-600" />
                  ) : (
                    <TreePine className="h-5 w-5 text-green-600" />
                  )}
                  <div>
                    <p className="font-medium text-sm capitalize">{u.role}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={() => navigate('/government/users')}>
                  Review
                </Button>
              </div>
            ))}
            {pending.length > 5 && (
              <Button
                variant="ghost"
                className="w-full text-amber-700"
                onClick={() => navigate('/government/users')}
              >
                View all {pending.length} pending...
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Platform Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-teal-600" /> Industry Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
              <div className="flex items-center gap-2"><CheckCircle className="h-4 w-4 text-green-500" /> Approved</div>
              <span className="font-bold text-green-600">{stats?.total_approved ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
              <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-amber-500" /> Pending</div>
              <span className="font-bold text-amber-600">{stats?.total_pending ?? '—'}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" /> Platform Totals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
              <div className="flex items-center gap-2"><Building2 className="h-4 w-4 text-teal-500" /> Industries</div>
              <span className="font-bold text-teal-600">{stats?.total_industries ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
              <div className="flex items-center gap-2"><TreePine className="h-4 w-4 text-green-500" /> Landowners</div>
              <span className="font-bold text-green-600">{stats?.total_landowners ?? '—'}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

