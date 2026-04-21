import React, { useState, useEffect } from 'react';
import {
  Building2, TreePine, CheckCircle, XCircle, Clock, Search, Users, RefreshCw, Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  govApi,
  IndustrySummary,
  LandownerSummary,
  PendingUser,
  IndustryDetail,
} from '@/lib/api';

export function GovernmentUsers() {
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [industries, setIndustries] = useState<IndustrySummary[]>([]);
  const [landowners, setLandowners] = useState<LandownerSummary[]>([]);
  const [pending, setPending] = useState<PendingUser[]>([]);

  const [detailOpen, setDetailOpen] = useState(false);
  const [detailData, setDetailData] = useState<IndustryDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [indRes, landRes, pendRes] = await Promise.all([
        govApi.getIndustries(),
        govApi.getLandowners(),
        govApi.getPendingApprovals(),
      ]);
      setIndustries(indRes.industries);
      setLandowners(landRes.landowners);
      setPending(pendRes.pending);
    } catch (err: unknown) {
      toast({
        title: 'Failed to load users',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleApproval = async (registration_id: number, approve: boolean, label: string) => {
    try {
      await govApi.updateApproval(registration_id, approve);
      toast({
        title: approve ? 'Approved!' : 'Rejected',
        description: `${label} has been ${approve ? 'approved' : 'rejected'}.`,
        variant: approve ? 'default' : 'destructive',
      });
      await fetchAll();
    } catch (err: unknown) {
      toast({
        title: 'Action failed',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
    }
  };

  const openIndustryDetails = async (industryId: number) => {
    setDetailOpen(true);
    setDetailLoading(true);
    setDetailData(null);
    try {
      const res = await govApi.getIndustryDetails(industryId);
      setDetailData(res.industry);
    } catch (err: unknown) {
      toast({
        title: 'Failed to load details',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'destructive',
      });
      setDetailOpen(false);
    } finally {
      setDetailLoading(false);
    }
  };

  const StatusBadge = ({ kyc_status }: { kyc_status: number }) => {
    const config =
      kyc_status === 1
        ? { label: 'Approved', cls: 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400' }
        : kyc_status === 0
        ? { label: 'Pending', cls: 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400' }
        : { label: 'Rejected', cls: 'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400' };
    return <Badge className={`${config.cls} rounded-full text-xs px-2.5 font-medium`}>{config.label}</Badge>;
  };

  const ApproveRejectButtons = ({ regId, label }: { regId: number; label: string }) => (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        className="h-8 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs gap-1.5"
        onClick={() => handleApproval(regId, true, label)}
      >
        <CheckCircle className="h-3.5 w-3.5" /> Approve
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="h-8 rounded-xl text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/10 text-xs gap-1.5"
        onClick={() => handleApproval(regId, false, label)}
      >
        <XCircle className="h-3.5 w-3.5" /> Reject
      </Button>
    </div>
  );

  const s = search.toLowerCase();
  const filteredPending = pending.filter(
    (p) => (p.email ?? '').toLowerCase().includes(s) || (p.role ?? '').toLowerCase().includes(s),
  );
  const filteredIndustries = industries.filter(
    (i) => (i.industry_name ?? '').toLowerCase().includes(s) || (i.email ?? '').toLowerCase().includes(s),
  );
  const filteredLandowners = landowners.filter(
    (l) => (l.organization_name ?? '').toLowerCase().includes(s) || (l.email ?? '').toLowerCase().includes(s),
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Users className="h-6 w-6 text-blue-600" />
            User Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Review and manage all registered users</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchAll} disabled={loading} className="rounded-xl gap-2">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name, email, or role..."
          className="pl-9 h-10 rounded-xl"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Pending Alert */}
      {pending.length > 0 && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 flex items-center gap-3">
          <Clock className="h-5 w-5 text-amber-500 animate-pulse shrink-0" />
          <p className="text-amber-700 dark:text-amber-400 font-semibold text-sm">
            {pending.length} registration{pending.length !== 1 ? 's' : ''} pending your approval
          </p>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-16 rounded-xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : (
        <Tabs defaultValue="pending">
          <TabsList className="grid grid-cols-3 w-full max-w-md h-10 rounded-xl">
            <TabsTrigger value="pending" className="rounded-lg text-sm gap-1.5">
              Pending
              {pending.length > 0 && (
                <span className="bg-amber-500 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none">
                  {pending.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="industry" className="rounded-lg text-sm">
              Industry ({industries.length})
            </TabsTrigger>
            <TabsTrigger value="landowner" className="rounded-lg text-sm">
              Landowner ({landowners.length})
            </TabsTrigger>
          </TabsList>

          {/* Pending Tab */}
          <TabsContent value="pending" className="space-y-3 mt-5">
            {filteredPending.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground">
                <CheckCircle className="h-14 w-14 mx-auto mb-4 text-green-200 dark:text-green-900" />
                <p className="font-semibold text-base">No pending approvals</p>
                <p className="text-sm mt-1">All registrations have been reviewed.</p>
              </div>
            ) : (
              filteredPending.map((u) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-amber-100 dark:border-amber-800/50 bg-white dark:bg-gray-900 hover:bg-amber-50/50 dark:hover:bg-amber-900/10 transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${u.role === 'industry' ? 'bg-teal-100 dark:bg-teal-900/30' : 'bg-green-100 dark:bg-green-900/30'}`}>
                      {u.role === 'industry'
                        ? <Building2 className="h-5 w-5 text-teal-600" />
                        : <TreePine className="h-5 w-5 text-green-600" />
                      }
                    </div>
                    <div>
                      <p className="font-semibold text-sm capitalize">{u.role}</p>
                      <p className="text-xs text-muted-foreground">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge kyc_status={u.kyc_status} />
                    <ApproveRejectButtons regId={u.id} label={u.email} />
                  </div>
                </div>
              ))
            )}
          </TabsContent>

          {/* Industries Tab */}
          <TabsContent value="industry" className="space-y-3 mt-5">
            {filteredIndustries.length === 0 ? (
              <p className="text-muted-foreground text-center py-10 text-sm">No industry users found.</p>
            ) : (
              filteredIndustries.map((ind) => {
                const pendingEntry = pending.find((p) => p.email === ind.email);
                return (
                  <div
                    key={ind.industry_id}
                    className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                        <Building2 className="h-5 w-5 text-teal-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{ind.industry_name ?? '—'}</p>
                        <p className="text-xs text-muted-foreground">{ind.email}</p>
                        {ind.sector && <p className="text-xs text-muted-foreground capitalize">{ind.sector}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap justify-end">
                      <StatusBadge kyc_status={ind.kyc_status} />
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-xl text-xs gap-1.5"
                        onClick={() => openIndustryDetails(ind.industry_id)}
                      >
                        <Eye className="h-3.5 w-3.5" /> View Details
                      </Button>
                      {ind.kyc_status === 0 && pendingEntry && (
                        <ApproveRejectButtons regId={pendingEntry.id} label={ind.industry_name} />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </TabsContent>

          {/* Landowners Tab */}
          <TabsContent value="landowner" className="space-y-3 mt-5">
            {filteredLandowners.length === 0 ? (
              <p className="text-muted-foreground text-center py-10 text-sm">No landowner users found.</p>
            ) : (
              filteredLandowners.map((land) => {
                const pendingEntry = pending.find((p) => p.email === land.email);
                return (
                  <div
                    key={land.id}
                    className="flex items-center justify-between p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                        <TreePine className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{land.organization_name ?? '—'}</p>
                        <p className="text-xs text-muted-foreground">{land.email}</p>
                        {(land.total_land_area != null || land.location) && (
                          <p className="text-xs text-muted-foreground">
                            {land.total_land_area != null && `Area: ${land.total_land_area}`}
                            {land.green_land_area != null && ` · Green: ${land.green_land_area}`}
                            {land.location && ` · ${land.location}`}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap justify-end">
                      <StatusBadge kyc_status={land.kyc_status} />
                      {land.kyc_status === 0 && pendingEntry && (
                        <ApproveRejectButtons regId={pendingEntry.id} label={land.organization_name} />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </TabsContent>
        </Tabs>
      )}

      {/* Industry Details Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Building2 className="h-5 w-5 text-teal-600" />
              Industry Details
            </DialogTitle>
            <DialogDescription>Full registration information for this industry</DialogDescription>
          </DialogHeader>

          {detailLoading ? (
            <div className="py-10 text-center text-muted-foreground animate-pulse text-sm">Loading details...</div>
          ) : detailData ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
              {Object.entries(detailData)
                .filter(([, v]) => v !== null && v !== undefined && v !== '')
                .map(([key, value]) => (
                  <div key={key} className="rounded-xl border border-gray-100 dark:border-gray-800 p-3 bg-gray-50 dark:bg-gray-800/50">
                    <p className="text-xs text-muted-foreground capitalize font-medium">
                      {key.replace(/_/g, ' ')}
                    </p>
                    <p className="font-semibold text-sm mt-0.5 break-all">
                      {key === 'kyc_status'
                        ? Number(value) === 1 ? 'Approved' : Number(value) === 0 ? 'Pending' : 'Rejected'
                        : String(value)}
                    </p>
                  </div>
                ))}
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
