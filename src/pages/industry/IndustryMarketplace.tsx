import React, { useState, useEffect } from 'react';
import { ShoppingCart, Leaf, DollarSign, CheckCircle, TreePine, RefreshCw, MapPin, TrendingDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { industryApi, MarketplaceListing } from '@/lib/api';

export function IndustryMarketplace() {
  const { toast } = useToast();
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [quantities, setQuantities] = useState<Record<number, string>>({});
  const [purchased, setPurchased] = useState<Record<number, boolean>>({});

  async function fetchListings() {
    try {
      const res = await industryApi.getMarketplace();
      setListings(res.listings ?? []);
    } catch (err: unknown) {
      toast({ title: 'Failed to load marketplace', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { fetchListings(); }, []);

  function handleRefresh() {
    setRefreshing(true);
    fetchListings();
  }

  const handleBuy = (listing: MarketplaceListing) => {
    const qty = Number(quantities[listing.listing_id] || 1);
    if (qty <= 0 || qty > listing.amount) {
      toast({ title: 'Invalid quantity', description: `Enter between 1 and ${listing.amount}`, variant: 'destructive' });
      return;
    }
    const total = qty * listing.price;
    setPurchased((prev) => ({ ...prev, [listing.listing_id]: true }));
    toast({
      title: 'Purchase Successful!',
      description: `Bought ${qty} credit(s) from ${listing.project_name} for $${total.toFixed(2)}`,
    });
    setTimeout(() => setPurchased((prev) => ({ ...prev, [listing.listing_id]: false })), 3000);
  };

  const totalCredits = listings.reduce((a, l) => a + l.amount, 0);
  const minPrice = listings.length ? Math.min(...listings.map((l) => l.price)) : 0;
  const maxPrice = listings.length ? Math.max(...listings.map((l) => l.price)) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-teal-600" />
            Carbon Credit Marketplace
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Purchase verified carbon credits to offset your emissions</p>
        </div>
        <Button variant="outline" onClick={handleRefresh} disabled={refreshing} className="rounded-xl gap-2">
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="stat-card-teal">
          <CardContent className="p-5 flex items-center gap-4">
            <Leaf className="h-10 w-10 text-teal-200 opacity-80" />
            <div>
              <p className="text-teal-100 text-sm font-medium">Available Listings</p>
              <p className="text-3xl font-bold">{listings.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card-green">
          <CardContent className="p-5 flex items-center gap-4">
            <TreePine className="h-10 w-10 text-green-200 opacity-80" />
            <div>
              <p className="text-green-100 text-sm font-medium">Total Credits Available</p>
              <p className="text-3xl font-bold">{totalCredits.toLocaleString()}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card-blue">
          <CardContent className="p-5 flex items-center gap-4">
            <DollarSign className="h-10 w-10 text-blue-200 opacity-80" />
            <div>
              <p className="text-blue-100 text-sm font-medium">Price Range</p>
              <p className="text-2xl font-bold">
                {listings.length ? `$${minPrice}–$${maxPrice}` : '—'}
              </p>
              {listings.length > 0 && <p className="text-blue-200 text-xs mt-0.5">per credit</p>}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Listings */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
          ))}
        </div>
      ) : listings.length === 0 ? (
        <Card className="border-dashed border-2 border-gray-200 dark:border-gray-700">
          <CardContent className="p-14 text-center text-muted-foreground">
            <ShoppingCart className="h-14 w-14 mx-auto mb-4 text-gray-200 dark:text-gray-700" />
            <p className="font-semibold text-base">No listings available</p>
            <p className="text-sm mt-1.5">Check back later or contact landowners to list credits.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {listings.map((listing) => {
            const qty = Number(quantities[listing.listing_id] || 1);
            const totalVal = qty * listing.price;
            const isPurchased = purchased[listing.listing_id];

            return (
              <Card
                key={listing.listing_id}
                className="border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 overflow-hidden"
              >
                <div className="h-1 bg-gradient-to-r from-teal-500 to-green-500" />
                <CardHeader className="pb-3 pt-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <CardTitle className="text-base font-bold">{listing.project_name}</CardTitle>
                      {listing.location && (
                        <CardDescription className="flex items-center gap-1 mt-1 text-xs">
                          <MapPin className="h-3 w-3" /> {listing.location}
                        </CardDescription>
                      )}
                    </div>
                    {listing.co2_saved != null && (
                      <Badge className="bg-green-100 text-green-700 border-green-200 text-xs shrink-0">
                        <TrendingDown className="h-3 w-3 mr-1" /> {listing.co2_saved} t CO₂
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-0 pb-4 space-y-4">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-3">
                      <p className="text-xs text-muted-foreground">Available</p>
                      <p className="font-bold text-sm mt-0.5">{listing.amount} credits</p>
                    </div>
                    <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-3">
                      <p className="text-xs text-muted-foreground">Price per credit</p>
                      <p className="font-bold text-teal-700 dark:text-teal-400 text-lg mt-0.5">${listing.price}</p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-end">
                    <div className="flex-1 space-y-1.5">
                      <Label className="text-xs font-medium">Quantity (max {listing.amount})</Label>
                      <Input
                        type="number"
                        min="1"
                        max={listing.amount}
                        placeholder="1"
                        value={quantities[listing.listing_id] || ''}
                        onChange={(e) => setQuantities((prev) => ({ ...prev, [listing.listing_id]: e.target.value }))}
                        className="h-9 rounded-xl text-sm"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-muted-foreground mb-1">Total</p>
                      <p className="text-sm font-bold text-teal-700 dark:text-teal-400">${totalVal.toFixed(2)}</p>
                    </div>
                    <Button
                      className={`h-9 rounded-xl font-semibold text-sm shrink-0 ${
                        isPurchased
                          ? 'bg-green-600 hover:bg-green-700 text-white'
                          : 'bg-gradient-to-r from-teal-500 to-teal-700 text-white hover:opacity-90'
                      }`}
                      onClick={() => handleBuy(listing)}
                    >
                      {isPurchased ? (
                        <><CheckCircle className="h-4 w-4 mr-1.5" /> Bought!</>
                      ) : (
                        <><ShoppingCart className="h-4 w-4 mr-1.5" /> Buy</>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
