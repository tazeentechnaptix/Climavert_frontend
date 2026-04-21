import React, { useState, useEffect } from 'react';
import {
  ShoppingCart, DollarSign, TreePine, Leaf, TrendingUp, CheckCircle, RefreshCw, Package,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { landownerApi, MarketplaceListing, LandownerToken, Plantation } from '@/lib/api';

export function LandownerMarketplace() {
  const { toast } = useToast();

  const [buyListings, setBuyListings] = useState<MarketplaceListing[]>([]);
  const [myTokens, setMyTokens] = useState<LandownerToken[]>([]);
  const [plantations, setPlantations] = useState<Plantation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [buyQty, setBuyQty] = useState<Record<number, string>>({});
  const [purchased, setPurchased] = useState<Record<number, boolean>>({});

  const [mintProjectId, setMintProjectId] = useState('');
  const [mintAmount, setMintAmount] = useState('');
  const [mintPrice, setMintPrice] = useState('');
  const [minting, setMinting] = useState(false);

  async function fetchAll() {
    try {
      const [marketRes, tokensRes, plantRes] = await Promise.all([
        landownerApi.getMarketplace(),
        landownerApi.getTokens(),
        landownerApi.getPlantations(),
      ]);
      setBuyListings(marketRes.listings ?? []);
      setMyTokens(tokensRes.tokens ?? []);
      setPlantations(plantRes.plantations ?? []);
    } catch (err: unknown) {
      toast({ title: 'Failed to load data', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => { fetchAll(); }, []);

  const handleBuy = (item: MarketplaceListing) => {
    const qty = Number(buyQty[item.listing_id] || 1);
    if (qty <= 0 || qty > item.amount) {
      toast({ title: 'Invalid quantity', variant: 'destructive' });
      return;
    }
    setPurchased((prev) => ({ ...prev, [item.listing_id]: true }));
    toast({ title: 'Purchase Successful!', description: `${qty} credit(s) from ${item.project_name} for $${(qty * item.price).toFixed(2)}` });
    setTimeout(() => setPurchased((prev) => ({ ...prev, [item.listing_id]: false })), 3000);
  };

  const handleMint = async () => {
    const pid = Number(mintProjectId);
    const amt = Number(mintAmount);
    const price = Number(mintPrice);
    if (!pid || amt <= 0 || price <= 0) {
      toast({ title: 'Invalid input', description: 'Please select a project and enter valid amount and price.', variant: 'destructive' });
      return;
    }
    setMinting(true);
    try {
      await landownerApi.mintTokens(pid, amt, price);
      toast({ title: 'Tokens Minted!', description: `${amt} credits minted at $${price} each.` });
      setMintProjectId('');
      setMintAmount('');
      setMintPrice('');
      fetchAll();
    } catch (err: unknown) {
      toast({ title: 'Mint failed', description: (err as Error).message, variant: 'destructive' });
    } finally {
      setMinting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <TreePine className="h-6 w-6 text-green-600" />
            Landowner Marketplace
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Buy carbon credits or mint & list your own from plantations</p>
        </div>
        <Button variant="outline" onClick={() => { setRefreshing(true); fetchAll(); }} disabled={refreshing || loading} className="rounded-xl gap-2">
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="stat-card-green">
          <CardContent className="p-5 flex items-center gap-4">
            <Leaf className="h-10 w-10 text-green-200 opacity-80" />
            <div>
              <p className="text-green-100 text-sm font-medium">My Carbon Tokens</p>
              <p className="text-3xl font-bold">{myTokens.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card-teal">
          <CardContent className="p-5 flex items-center gap-4">
            <TrendingUp className="h-10 w-10 text-teal-200 opacity-80" />
            <div>
              <p className="text-teal-100 text-sm font-medium">Marketplace Listings</p>
              <p className="text-3xl font-bold">{buyListings.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="stat-card-blue">
          <CardContent className="p-5 flex items-center gap-4">
            <Package className="h-10 w-10 text-blue-200 opacity-80" />
            <div>
              <p className="text-blue-100 text-sm font-medium">My Plantations</p>
              <p className="text-3xl font-bold">{plantations.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="h-48 rounded-2xl bg-gray-100 dark:bg-gray-800 animate-pulse" />
      ) : (
        <Tabs defaultValue="buy">
          <TabsList className="grid grid-cols-3 max-w-md h-10 rounded-xl">
            <TabsTrigger value="buy" className="rounded-lg text-sm">Buy Credits</TabsTrigger>
            <TabsTrigger value="tokens" className="rounded-lg text-sm">My Tokens</TabsTrigger>
            <TabsTrigger value="mint" className="rounded-lg text-sm">Mint Tokens</TabsTrigger>
          </TabsList>

          {/* BUY TAB */}
          <TabsContent value="buy" className="space-y-4 mt-5">
            {buyListings.length === 0 ? (
              <Card className="border-dashed border-2 border-gray-200 dark:border-gray-700">
                <CardContent className="p-14 text-center text-muted-foreground">
                  <ShoppingCart className="h-14 w-14 mx-auto mb-4 text-gray-200 dark:text-gray-700" />
                  <p className="font-semibold">No listings available</p>
                  <p className="text-sm mt-1">Check back later when landowners list credits.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {buyListings.map((item) => (
                  <Card key={item.listing_id} className="border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden">
                    <div className="h-1 bg-gradient-to-r from-green-500 to-teal-500" />
                    <CardHeader className="pb-3 pt-4">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base font-bold">{item.project_name}</CardTitle>
                        {item.project_type && <Badge variant="outline" className="text-xs">{item.project_type}</Badge>}
                      </div>
                      {item.seller_email && (
                        <CardDescription className="text-xs">Seller: {item.seller_email}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="pt-0 pb-4 space-y-3.5">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-gray-50 dark:bg-gray-800/60 rounded-xl p-2.5">
                          <p className="text-xs text-muted-foreground">Available</p>
                          <p className="font-bold text-sm mt-0.5">{item.amount} credits</p>
                        </div>
                        <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl p-2.5">
                          <p className="text-xs text-muted-foreground">Price/credit</p>
                          <p className="font-bold text-teal-700 dark:text-teal-400 text-lg mt-0.5">${item.price}</p>
                        </div>
                      </div>
                      <div className="flex gap-2.5 items-end">
                        <div className="flex-1 space-y-1.5">
                          <Label className="text-xs font-medium">Quantity</Label>
                          <Input
                            type="number"
                            min="1"
                            max={item.amount}
                            placeholder="1"
                            value={buyQty[item.listing_id] || ''}
                            onChange={(e) => setBuyQty((prev) => ({ ...prev, [item.listing_id]: e.target.value }))}
                            className="h-9 rounded-xl text-sm"
                          />
                        </div>
                        <Button
                          size="sm"
                          className={`h-9 rounded-xl font-semibold shrink-0 ${purchased[item.listing_id] ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gradient-to-r from-teal-500 to-teal-700 text-white hover:opacity-90'}`}
                          onClick={() => handleBuy(item)}
                        >
                          {purchased[item.listing_id]
                            ? <><CheckCircle className="h-4 w-4 mr-1.5" /> Bought!</>
                            : <><ShoppingCart className="h-4 w-4 mr-1.5" /> Buy</>
                          }
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* TOKENS TAB */}
          <TabsContent value="tokens" className="mt-5">
            {myTokens.length === 0 ? (
              <Card className="border-dashed border-2 border-gray-200 dark:border-gray-700">
                <CardContent className="p-14 text-center text-muted-foreground">
                  <Package className="h-14 w-14 mx-auto mb-4 text-gray-200 dark:text-gray-700" />
                  <p className="font-semibold">No tokens minted yet</p>
                  <p className="text-sm mt-1">Go to Mint Tokens to create carbon credit tokens from your plantations.</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                        <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Token ID</th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">Project ID</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Amount</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Mint Price</th>
                        <th className="px-4 py-3 text-right text-xs font-semibold text-muted-foreground">Current Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myTokens.map((token, i) => (
                        <tr key={token.id} className={`border-b border-gray-50 dark:border-gray-800/50 ${i % 2 === 0 ? '' : 'bg-gray-50/50 dark:bg-gray-800/20'}`}>
                          <td className="px-4 py-3 font-mono text-xs text-muted-foreground">#{token.id}</td>
                          <td className="px-4 py-3 font-medium">{token.project_id}</td>
                          <td className="px-4 py-3 text-right font-medium">{token.amount}</td>
                          <td className="px-4 py-3 text-right text-muted-foreground">${token.price_at_mint}</td>
                          <td className="px-4 py-3 text-right font-bold text-teal-700 dark:text-teal-400">${token.current_price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* MINT TAB */}
          <TabsContent value="mint" className="mt-5">
            <Card className="border-gray-100 dark:border-gray-800 shadow-sm overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-green-500 to-emerald-700" />
              <CardHeader className="pb-3 pt-5">
                <CardTitle className="flex items-center gap-2 text-base">
                  <DollarSign className="h-4.5 w-4.5 text-green-600" style={{ width: '18px', height: '18px' }} />
                  Mint Carbon Credit Tokens
                </CardTitle>
                <CardDescription>
                  Convert your plantation's CO₂ savings into tradeable tokens on the marketplace.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 pb-5">
                {plantations.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-dashed border-gray-200 dark:border-gray-700">
                    <Leaf className="h-10 w-10 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                    <p className="font-medium text-sm">No registered plantations found.</p>
                    <p className="text-xs mt-1 text-muted-foreground">Register an offset project first to mint tokens.</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">Select Plantation / Project</Label>
                      <Select value={mintProjectId} onValueChange={setMintProjectId}>
                        <SelectTrigger className="h-10 rounded-xl">
                          <SelectValue placeholder="— Select a project —" />
                        </SelectTrigger>
                        <SelectContent>
                          {plantations.map((p) => (
                            <SelectItem key={p.id} value={String(p.id)}>
                              {p.project_name} · CO₂ saved: {p.co2_saved} [{p.verification_status}]
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Amount (credits to mint)</Label>
                        <Input
                          type="number"
                          min="1"
                          placeholder="e.g. 100"
                          value={mintAmount}
                          onChange={(e) => setMintAmount(e.target.value)}
                          className="h-10 rounded-xl"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Price per Credit ($)</Label>
                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="e.g. 45.00"
                          value={mintPrice}
                          onChange={(e) => setMintPrice(e.target.value)}
                          className="h-10 rounded-xl"
                        />
                      </div>
                    </div>
                    {mintAmount && mintPrice && (
                      <div className="p-3.5 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-100 dark:border-green-800">
                        <p className="text-xs text-muted-foreground mb-0.5">Estimated total value</p>
                        <p className="font-bold text-green-700 dark:text-green-400 text-xl">
                          ${(Number(mintAmount) * Number(mintPrice)).toFixed(2)}
                        </p>
                      </div>
                    )}
                    <Button
                      onClick={handleMint}
                      disabled={minting || !mintProjectId || !mintAmount || !mintPrice}
                      className="w-full h-10 rounded-xl font-semibold text-white bg-gradient-to-r from-green-500 to-emerald-700 hover:opacity-90"
                    >
                      {minting ? (
                        <><RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Minting…</>
                      ) : (
                        <><Package className="h-4 w-4 mr-2" /> Mint Tokens</>
                      )}
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
