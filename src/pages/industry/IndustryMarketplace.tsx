import React, { useState, useEffect } from 'react';
import { ShoppingCart, Leaf, DollarSign, CheckCircle, TreePine, RefreshCw, MapPin } from 'lucide-react';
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <ShoppingCart className="h-8 w-8 text-teal-600" />
            Carbon Credit Marketplace
          </h1>
          <p className="text-muted-foreground mt-1">Purchase verified carbon credits to offset your emissions</p>
        </div>
        <Button variant="outline" onClick={handleRefresh} disabled={refreshing}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Summary bar */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="bg-teal-50 dark:bg-teal-900/20 border-teal-200">
          <CardContent className="p-4 flex items-center gap-3">
            <Leaf className="h-8 w-8 text-teal-600" />
            <div>
              <p className="text-xs text-muted-foreground">Available Listings</p>
              <p className="text-2xl font-bold text-teal-700">{listings.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-200">
          <CardContent className="p-4 flex items-center gap-3">
            <TreePine className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-xs text-muted-foreground">Total Credits Available</p>
              <p className="text-2xl font-bold text-green-700">{totalCredits.toLocaleString()} credits</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
          <CardContent className="p-4 flex items-center gap-3">
            <DollarSign className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-xs text-muted-foreground">Price Range</p>
              <p className="text-2xl font-bold text-blue-700">
                {listings.length ? `$${minPrice} – $${maxPrice}/credit` : '—'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Listings */}
      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading marketplace…</div>
      ) : listings.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p className="font-medium">No listings available</p>
            <p className="text-sm mt-1">Check back later or contact landowners to list credits.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {listings.map((listing) => (
            <Card key={listing.listing_id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{listing.project_name}</CardTitle>
                    {listing.location && (
                      <CardDescription className="flex items-center gap-1 mt-1">
                        <MapPin className="h-3 w-3" /> {listing.location}
                      </CardDescription>
                    )}
                  </div>
                  {listing.co2_saved != null && (
                    <Badge className="bg-green-100 text-green-700 border-green-300">
                      <CheckCircle className="h-3 w-3 mr-1" /> {listing.co2_saved} CO₂ saved
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
                    <p className="text-muted-foreground text-xs">Available</p>
                    <p className="font-medium">{listing.amount} credits</p>
                  </div>
                  <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-3">
                    <p className="text-muted-foreground text-xs">Price per credit</p>
                    <p className="font-bold text-teal-700 text-lg">${listing.price}</p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 col-span-2">
                    <p className="text-muted-foreground text-xs">Total value (at entered qty)</p>
                    <p className="font-medium">
                      ${(Number(quantities[listing.listing_id] || 1) * listing.price).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 items-end">
                  <div className="flex-1 space-y-1">
                    <Label className="text-xs">Quantity</Label>
                    <Input
                      type="number"
                      min="1"
                      max={listing.amount}
                      placeholder="1"
                      value={quantities[listing.listing_id] || ''}
                      onChange={(e) => setQuantities((prev) => ({ ...prev, [listing.listing_id]: e.target.value }))}
                    />
                  </div>
                  <Button
                    className={`${purchased[listing.listing_id] ? 'bg-green-600 hover:bg-green-700' : 'bg-teal-600 hover:bg-teal-700'} text-white`}
                    onClick={() => handleBuy(listing)}
                  >
                    {purchased[listing.listing_id] ? (
                      <><CheckCircle className="h-4 w-4 mr-1" /> Purchased</>
                    ) : (
                      <><ShoppingCart className="h-4 w-4 mr-1" /> Buy</>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
