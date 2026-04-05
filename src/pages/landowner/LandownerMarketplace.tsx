import React, { useState, useEffect } from 'react';
import { ShoppingCart, DollarSign, TreePine, Leaf, TrendingUp, CheckCircle, RefreshCw, Package } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { landownerApi, MarketplaceListing, LandownerToken, Plantation } from '@/lib/api';

export function LandownerMarketplace() {
  const { toast } = useToast();

  const [buyListings, setBuyListings] = useState<MarketplaceListing[]>([]);
  const [myTokens, setMyTokens] = useState<LandownerToken[]>([]);
  const [plantations, setPlantations] = useState<Plantation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Buy tab state
  const [buyQty, setBuyQty] = useState<Record<number, string>>({});
  const [purchased, setPurchased] = useState<Record<number, boolean>>({});

  // Mint tab state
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

  function handleRefresh() {
    setRefreshing(true);
    fetchAll();
  }

  const handleBuy = (item: MarketplaceListing) => {
    const qty = Number(buyQty[item.listing_id] || 1);
    if (qty <= 0 || qty > item.amount) {
      toast({ title: 'Invalid quantity', variant: 'destructive' });
      return;
    }
    setPurchased((prev) => ({ ...prev, [item.listing_id]: true }));
    toast({ title: 'Purchased!', description: `${qty} credit(s) from ${item.project_name} for $${(qty * item.price).toFixed(2)}` });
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
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <TreePine className="h-8 w-8 text-green-600" />
            Landowner Marketplace
          </h1>
          <p className="text-muted-foreground mt-1">Buy carbon credits or mint & list your own</p>
        </div>
        <Button variant="outline" onClick={handleRefresh} disabled={refreshing || loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="bg-green-50 dark:bg-green-900/20 border-green-200">
          <CardContent className="p-4 flex items-center gap-3">
            <Leaf className="h-8 w-8 text-green-600" />
            <div>
              <p className="text-xs text-muted-foreground">My Carbon Tokens</p>
              <p className="text-2xl font-bold text-green-700">{myTokens.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-teal-50 dark:bg-teal-900/20 border-teal-200">
          <CardContent className="p-4 flex items-center gap-3">
            <TrendingUp className="h-8 w-8 text-teal-600" />
            <div>
              <p className="text-xs text-muted-foreground">Marketplace Listings</p>
              <p className="text-2xl font-bold text-teal-700">{buyListings.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card className="bg-blue-50 dark:bg-blue-900/20 border-blue-200">
          <CardContent className="p-4 flex items-center gap-3">
            <Package className="h-8 w-8 text-blue-600" />
            <div>
              <p className="text-xs text-muted-foreground">Registered Plantations</p>
              <p className="text-2xl font-bold text-blue-700">{plantations.length}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {loading ? (
        <div className="text-center py-16 text-muted-foreground">Loading marketplace…</div>
      ) : (
        <Tabs defaultValue="buy">
          <TabsList className="grid grid-cols-3 w-80">
            <TabsTrigger value="buy">Buy Credits</TabsTrigger>
            <TabsTrigger value="tokens">My Tokens</TabsTrigger>
            <TabsTrigger value="mint">Mint Tokens</TabsTrigger>
          </TabsList>

          {/* BUY TAB */}
          <TabsContent value="buy" className="space-y-4 mt-4">
            {buyListings.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center text-muted-foreground">
                  <ShoppingCart className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p className="font-medium">No listings available</p>
                  <p className="text-sm mt-1">Check back later when landowners list credits.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {buyListings.map((item) => (
                  <Card key={item.listing_id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <CardTitle className="text-base">{item.project_name}</CardTitle>
                        {item.project_type && <Badge variant="outline">{item.project_type}</Badge>}
                      </div>
                      {item.seller_email && (
                        <CardDescription className="text-xs">Seller: {item.seller_email}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                          <p className="text-xs text-muted-foreground">Available</p>
                          <p className="font-medium">{item.amount} credits</p>
                        </div>
                        <div className="bg-teal-50 dark:bg-teal-900/20 rounded-lg p-2">
                          <p className="text-xs text-muted-foreground">Price/credit</p>
                          <p className="font-bold text-teal-700">${item.price}</p>
                        </div>
                      </div>
                      <div className="flex gap-2 items-end">
                        <div className="flex-1 space-y-1">
                          <Label className="text-xs">Quantity</Label>
                          <Input
                            type="number"
                            min="1"
                            max={item.amount}
                            placeholder="1"
                            value={buyQty[item.listing_id] || ''}
                            onChange={(e) => setBuyQty((prev) => ({ ...prev, [item.listing_id]: e.target.value }))}
                          />
                        </div>
                        <Button
                          size="sm"
                          className={`${purchased[item.listing_id] ? 'bg-green-600 hover:bg-green-700' : 'bg-teal-600 hover:bg-teal-700'} text-white`}
                          onClick={() => handleBuy(item)}
                        >
                          {purchased[item.listing_id] ? <CheckCircle className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* MY TOKENS TAB */}
          <TabsContent value="tokens" className="mt-4">
            {myTokens.length === 0 ? (
              <Card>
                <CardContent className="p-12 text-center text-muted-foreground">
                  <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                  <p className="font-medium">No tokens minted yet</p>
                  <p className="text-sm mt-1">Go to Mint Tokens to create carbon credit tokens from your plantations.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="rounded-xl border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-3 text-left font-medium">Token ID</th>
                      <th className="px-4 py-3 text-left font-medium">Project ID</th>
                      <th className="px-4 py-3 text-right font-medium">Amount</th>
                      <th className="px-4 py-3 text-right font-medium">Mint Price</th>
                      <th className="px-4 py-3 text-right font-medium">Current Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myTokens.map((token, i) => (
                      <tr key={token.id} className={i % 2 === 0 ? 'bg-background' : 'bg-muted/30'}>
                        <td className="px-4 py-3 font-mono text-xs">#{token.id}</td>
                        <td className="px-4 py-3">{token.project_id}</td>
                        <td className="px-4 py-3 text-right">{token.amount}</td>
                        <td className="px-4 py-3 text-right">${token.price_at_mint}</td>
                        <td className="px-4 py-3 text-right font-semibold">${token.current_price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </TabsContent>

          {/* MINT TOKENS TAB */}
          <TabsContent value="mint" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-green-600" /> Mint Carbon Credit Tokens
                </CardTitle>
                <CardDescription>
                  Convert your plantation's CO₂ savings into tradeable tokens on the marketplace.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {plantations.length === 0 ? (
                  <div className="p-6 text-center text-muted-foreground rounded-xl bg-gray-50 dark:bg-gray-800">
                    <Leaf className="h-10 w-10 mx-auto mb-2 text-gray-400" />
                    <p>No registered plantations found.</p>
                    <p className="text-sm mt-1">Register an offset project first to mint tokens.</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label>Select Plantation / Project</Label>
                      <select
                        className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        value={mintProjectId}
                        onChange={(e) => setMintProjectId(e.target.value)}
                      >
                        <option value="">— Select a project —</option>
                        {plantations.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.project_name} (CO₂ saved: {p.co2_saved}) [{p.verification_status}]
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Amount (credits to mint)</Label>
                        <Input
                          type="number"
                          min="1"
                          placeholder="e.g. 100"
                          value={mintAmount}
                          onChange={(e) => setMintAmount(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Price per Credit ($)</Label>
                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="e.g. 45.00"
                          value={mintPrice}
                          onChange={(e) => setMintPrice(e.target.value)}
                        />
                      </div>
                    </div>
                    {mintAmount && mintPrice && (
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-xl text-sm">
                        <p className="text-muted-foreground text-xs mb-1">Estimated total value</p>
                        <p className="font-bold text-green-700 text-lg">
                          ${(Number(mintAmount) * Number(mintPrice)).toFixed(2)}
                        </p>
                      </div>
                    )}
                    <Button
                      onClick={handleMint}
                      disabled={minting}
                      className="bg-teal-600 hover:bg-teal-700 text-white w-full"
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
