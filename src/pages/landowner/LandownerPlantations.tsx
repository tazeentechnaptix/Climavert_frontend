import React, { useEffect, useState } from 'react';
import {
  TreePine, RefreshCw, CheckCircle, Clock, XCircle, Leaf, BarChart3,
  Search, Filter, SlidersHorizontal,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { landownerApi, Plantation } from '@/lib/api';

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  verified: {
    label: 'Verified',
    color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
    icon: <CheckCircle className="h-3.5 w-3.5" />,
  },
  pending: {
    label: 'Pending',
    color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400 border-amber-200 dark:border-amber-800',
    icon: <Clock className="h-3.5 w-3.5" />,
  },
  rejected: {
    label: 'Rejected',
    color: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-400 border-red-200 dark:border-red-800',
    icon: <XCircle className="h-3.5 w-3.5" />,
  },
};

export function LandownerPlantations() {
  const { toast } = useToast();
  const [plantations, setPlantations] = useState<Plantation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  async function fetchPlantations() {
    try {
      const res = await landownerApi.getPlantations();
      setPlantations(res.plantations ?? []);
    } catch (err: unknown) {
      toast({
        title: 'Failed to load plantations',
        description: (err as Error).message,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    fetchPlantations();
  }, []);

  function handleRefresh() {
    setRefreshing(true);
    fetchPlantations();
  }

  const filtered = plantations.filter((p) => {
    const matchesSearch = p.project_name.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.verification_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalCO2 = plantations.reduce((acc, p) => acc + (p.co2_saved ?? 0), 0);
  const verifiedCO2 = plantations
    .filter((p) => p.verification_status === 'verified')
    .reduce((acc, p) => acc + (p.co2_saved ?? 0), 0);
  const verifiedCount = plantations.filter((p) => p.verification_status === 'verified').length;
  const pendingCount = plantations.filter((p) => p.verification_status === 'pending').length;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-10 w-64 bg-gray-200 dark:bg-gray-700 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-44 bg-gray-200 dark:bg-gray-700 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <TreePine className="h-6 w-6 text-green-600" />
            My Plantations
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage and monitor all your registered plantation projects
          </p>
        </div>
        <Button
          variant="outline"
          onClick={handleRefresh}
          disabled={refreshing}
          className="rounded-xl gap-2"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-0 bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Total Projects</p>
                <p className="text-4xl font-bold mt-1">{plantations.length}</p>
              </div>
              <TreePine className="h-12 w-12 text-green-200 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-teal-500 to-cyan-600 text-white shadow-lg">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-teal-100 text-sm font-medium">Verified</p>
                <p className="text-4xl font-bold mt-1">{verifiedCount}</p>
              </div>
              <CheckCircle className="h-12 w-12 text-teal-200 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-amber-100 text-sm font-medium">Pending Review</p>
                <p className="text-4xl font-bold mt-1">{pendingCount}</p>
              </div>
              <Clock className="h-12 w-12 text-amber-200 opacity-80" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total CO₂ Saved</p>
                <p className="text-3xl font-bold mt-1">{totalCO2.toLocaleString()}</p>
                <p className="text-blue-200 text-xs mt-0.5">tonnes</p>
              </div>
              <Leaf className="h-12 w-12 text-blue-200 opacity-80" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Verified CO2 Progress */}
      {totalCO2 > 0 && (
        <Card className="border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-900/20">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <BarChart3 className="h-4 w-4" />
                Verified CO₂ Offset Progress
              </p>
              <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                {verifiedCO2.toLocaleString()} / {totalCO2.toLocaleString()} t
              </span>
            </div>
            <Progress value={(verifiedCO2 / (totalCO2 || 1)) * 100} className="h-3" />
            <p className="text-xs text-muted-foreground mt-1.5">
              {((verifiedCO2 / (totalCO2 || 1)) * 100).toFixed(1)}% of your CO₂ savings are from verified projects
            </p>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search plantations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 rounded-xl border-gray-200 dark:border-gray-700"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44 rounded-xl border-gray-200 dark:border-gray-700">
            <SlidersHorizontal className="h-4 w-4 mr-2 text-muted-foreground" />
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="verified">Verified</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        {(search || statusFilter !== 'all') && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setSearch(''); setStatusFilter('all'); }}
            className="text-muted-foreground rounded-xl"
          >
            <Filter className="h-4 w-4 mr-1" /> Clear
          </Button>
        )}
      </div>

      {/* Plantation Grid */}
      {filtered.length === 0 ? (
        <Card className="border-dashed border-2 border-gray-200 dark:border-gray-700">
          <CardContent className="py-16 flex flex-col items-center justify-center gap-3 text-center">
            <TreePine className="h-14 w-14 text-gray-300 dark:text-gray-600" />
            <p className="text-lg font-semibold text-muted-foreground">
              {plantations.length === 0 ? 'No plantations registered yet' : 'No results match your filters'}
            </p>
            <p className="text-sm text-muted-foreground max-w-sm">
              {plantations.length === 0
                ? 'Your plantation projects will appear here once registered.'
                : 'Try adjusting your search or filter criteria.'}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((plantation) => {
            const status = statusConfig[plantation.verification_status] ?? statusConfig.pending;
            return (
              <Card
                key={plantation.id}
                className="group hover:shadow-lg transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-700 rounded-2xl overflow-hidden"
              >
                {/* Color strip */}
                <div
                  className={`h-1.5 w-full ${
                    plantation.verification_status === 'verified'
                      ? 'bg-gradient-to-r from-emerald-400 to-teal-500'
                      : plantation.verification_status === 'pending'
                      ? 'bg-gradient-to-r from-amber-400 to-orange-400'
                      : 'bg-gradient-to-r from-red-400 to-rose-500'
                  }`}
                />
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-green-100 dark:bg-green-900/40 rounded-lg">
                        <TreePine className="h-5 w-5 text-green-600 dark:text-green-400" />
                      </div>
                      <div>
                        <CardTitle className="text-base leading-tight group-hover:text-green-700 dark:group-hover:text-green-400 transition-colors">
                          {plantation.project_name}
                        </CardTitle>
                        <CardDescription className="text-xs mt-0.5">ID #{plantation.id}</CardDescription>
                      </div>
                    </div>
                    <Badge
                      className={`shrink-0 text-xs font-medium flex items-center gap-1 border ${status.color}`}
                    >
                      {status.icon}
                      {status.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-3 flex items-center justify-between">
                      <span className="text-xs text-muted-foreground font-medium flex items-center gap-1.5">
                        <Leaf className="h-3.5 w-3.5 text-green-500" />
                        CO₂ Saved
                      </span>
                      <div className="text-right">
                        <span className="text-lg font-bold text-green-600 dark:text-green-400">
                          {(plantation.co2_saved ?? 0).toLocaleString()}
                        </span>
                        <span className="text-xs text-muted-foreground ml-1">tonnes</span>
                      </div>
                    </div>

                    {plantation.verification_status === 'verified' && (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg p-2">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Eligible for token minting
                      </div>
                    )}
                    {plantation.verification_status === 'pending' && (
                      <div className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-lg p-2">
                        <Clock className="h-3.5 w-3.5" />
                        Awaiting government verification
                      </div>
                    )}
                    {plantation.verification_status === 'rejected' && (
                      <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded-lg p-2">
                        <XCircle className="h-3.5 w-3.5" />
                        Verification was rejected
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Footer count */}
      {filtered.length > 0 && (
        <p className="text-sm text-muted-foreground text-right">
          Showing {filtered.length} of {plantations.length} plantations
        </p>
      )}
    </div>
  );
}
