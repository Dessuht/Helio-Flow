import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, RefreshCw, Minus, Plus } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface Stock {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  sector: string;
  owned: number;
}

interface PortfolioEntry {
  shares: number;
  avgBuyPrice: number;
}

interface StockMarketAppProps {
  money: number;
  portfolio: Record<string, PortfolioEntry>;
  onBuyStock: (stockId: string, shares: number, totalCost: number, pricePerShare: number) => void;
  onSellStock: (stockId: string, shares: number, totalValue: number) => void;
}

const INITIAL_STOCKS: Stock[] = [
  { id: 'hkse', symbol: 'HKSE', name: 'Hong Kong Stock Exchange', price: 1250, change: 0, changePercent: 0, sector: 'Finance', owned: 0 },
  { id: 'cathay', symbol: 'CPA', name: 'Cathay Pacific Airways', price: 85, change: 0, changePercent: 0, sector: 'Transport', owned: 0 },
  { id: 'hsbc', symbol: 'HSBC', name: 'HSBC Holdings', price: 320, change: 0, changePercent: 0, sector: 'Banking', owned: 0 },
  { id: 'swire', symbol: 'SWR', name: 'Swire Properties', price: 180, change: 0, changePercent: 0, sector: 'Real Estate', owned: 0 },
  { id: 'hutchison', symbol: 'HWL', name: 'Hutchison Whampoa', price: 420, change: 0, changePercent: 0, sector: 'Conglomerate', owned: 0 },
  { id: 'cheung', symbol: 'CKH', name: 'Cheung Kong Holdings', price: 550, change: 0, changePercent: 0, sector: 'Real Estate', owned: 0 },
  { id: 'boc', symbol: 'BOC', name: 'Bank of China HK', price: 95, change: 0, changePercent: 0, sector: 'Banking', owned: 0 },
  { id: 'citic', symbol: 'CITIC', name: 'CITIC Pacific', price: 145, change: 0, changePercent: 0, sector: 'Conglomerate', owned: 0 },
];

export const StockMarketApp = ({
  money,
  portfolio,
  onBuyStock,
  onSellStock,
}: StockMarketAppProps) => {
  const [stocks, setStocks] = useState<Stock[]>(INITIAL_STOCKS);
  const [selectedStock, setSelectedStock] = useState<Stock | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [customQuantity, setCustomQuantity] = useState('');
  const [marketTrend, setMarketTrend] = useState<'bull' | 'bear' | 'neutral'>('neutral');
  const [showTradeModal, setShowTradeModal] = useState(false);

  // Simulate market changes
  useEffect(() => {
    const updateMarket = () => {
      const trendRoll = Math.random();
      const newTrend = trendRoll > 0.6 ? 'bull' : trendRoll > 0.25 ? 'neutral' : 'bear';
      setMarketTrend(newTrend);

      setStocks(prev => prev.map(stock => {
        let volatility = 0.08;
        if (stock.sector === 'Finance' || stock.sector === 'Banking') volatility = 0.12;
        if (stock.sector === 'Transport') volatility = 0.15;

        let trendBias = 0;
        if (newTrend === 'bull') trendBias = 0.03;
        if (newTrend === 'bear') trendBias = -0.02;

        const randomChange = (Math.random() - 0.45) * volatility + trendBias;
        const newPrice = Math.max(10, stock.price * (1 + randomChange));
        const priceChange = newPrice - stock.price;
        const percentChange = (priceChange / stock.price) * 100;

        return {
          ...stock,
          price: Math.round(newPrice * 100) / 100,
          change: Math.round(priceChange * 100) / 100,
          changePercent: Math.round(percentChange * 100) / 100,
          owned: portfolio[stock.id]?.shares || 0,
        };
      }));
    };

    updateMarket();
    const interval = setInterval(updateMarket, 10000);
    return () => clearInterval(interval);
  }, [portfolio]);

  const calculatePortfolioValue = () => {
    return stocks.reduce((total, stock) => {
      const entry = portfolio[stock.id];
      const shares = entry?.shares || 0;
      return total + (shares * stock.price);
    }, 0);
  };

  const calculateTotalProfitLoss = () => {
    return stocks.reduce((total, stock) => {
      const entry = portfolio[stock.id];
      if (!entry || entry.shares <= 0) return total;
      const currentValue = entry.shares * stock.price;
      const costBasis = entry.shares * entry.avgBuyPrice;
      return total + (currentValue - costBasis);
    }, 0);
  };

  const getStockProfitLoss = (stock: Stock) => {
    const entry = portfolio[stock.id];
    if (!entry || entry.shares <= 0) return null;
    const currentValue = entry.shares * stock.price;
    const costBasis = entry.shares * entry.avgBuyPrice;
    return {
      value: currentValue - costBasis,
      percent: ((stock.price - entry.avgBuyPrice) / entry.avgBuyPrice) * 100,
      avgBuyPrice: entry.avgBuyPrice,
    };
  };

  const handleStockSelect = (stock: Stock) => {
    setSelectedStock(stock);
    setQuantity(1);
    setCustomQuantity('');
    setShowTradeModal(true);
  };

  const effectiveQuantity = customQuantity ? parseInt(customQuantity) || 0 : quantity;

  const handleBuy = () => {
    if (!selectedStock || effectiveQuantity <= 0) return;
    const totalCost = selectedStock.price * effectiveQuantity;
    if (totalCost > money) return;
    onBuyStock(selectedStock.id, effectiveQuantity, totalCost, selectedStock.price);
    setShowTradeModal(false);
    setSelectedStock(null);
  };

  const handleSell = () => {
    if (!selectedStock || effectiveQuantity <= 0) return;
    const entry = portfolio[selectedStock.id];
    const ownedShares = entry?.shares || 0;
    if (effectiveQuantity > ownedShares) return;
    const totalValue = selectedStock.price * effectiveQuantity;
    onSellStock(selectedStock.id, effectiveQuantity, totalValue);
    setShowTradeModal(false);
    setSelectedStock(null);
  };

  const portfolioValue = calculatePortfolioValue();
  const totalProfitLoss = calculateTotalProfitLoss();
  const totalValue = money + portfolioValue;

  return (
    <>
      <ScrollArea className="h-full">
        <div className="p-4 space-y-4">
          {/* Portfolio Overview */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/30">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-gold" />
                <span className="text-sm text-muted-foreground">Portfolio</span>
              </div>
              <div className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium ${
                marketTrend === 'bull' ? 'bg-accent/20 text-accent' :
                marketTrend === 'bear' ? 'bg-destructive/20 text-destructive' :
                'bg-muted/40 text-muted-foreground'
              }`}>
                {marketTrend === 'bull' ? '📈 Bull' : marketTrend === 'bear' ? '📉 Bear' : '📊 Stable'}
              </div>
            </div>
            <div className="font-display text-2xl text-gold">${portfolioValue.toLocaleString()}</div>
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>Cash: ${money.toLocaleString()}</span>
              <span className="text-accent">Total: ${totalValue.toLocaleString()}</span>
            </div>
            {/* Total P/L */}
            {portfolioValue > 0 && (
              <div className={`mt-2 text-sm font-medium ${totalProfitLoss >= 0 ? 'text-accent' : 'text-destructive'}`}>
                {totalProfitLoss >= 0 ? '+' : ''}{totalProfitLoss.toFixed(2)} overall
              </div>
            )}
          </div>

          {/* Stock List */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h3 className="text-xs uppercase tracking-wider text-muted-foreground">Hang Seng Stocks</h3>
              <RefreshCw className="h-3 w-3 text-muted-foreground animate-spin" style={{ animationDuration: '3s' }} />
            </div>
            
            {stocks.map((stock) => {
              const profitLoss = getStockProfitLoss(stock);
              const entry = portfolio[stock.id];
              const shares = entry?.shares || 0;
              
              return (
                <button
                  key={stock.id}
                  onClick={() => handleStockSelect(stock)}
                  className="w-full p-3 rounded-lg border bg-muted/20 border-border hover:bg-muted/40 transition-colors text-left"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm text-foreground">{stock.symbol}</span>
                        {shares > 0 && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-gold/20 text-gold">
                            {shares}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">{stock.name}</div>
                      {/* Show avg buy price and P/L if owned */}
                      {profitLoss && (
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] text-muted-foreground">
                            Avg: ${profitLoss.avgBuyPrice.toFixed(2)}
                          </span>
                          <span className={`text-[10px] font-medium ${profitLoss.value >= 0 ? 'text-accent' : 'text-destructive'}`}>
                            {profitLoss.value >= 0 ? '+' : ''}{profitLoss.percent.toFixed(1)}%
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-sm text-foreground">${stock.price.toFixed(2)}</div>
                      <div className={`flex items-center gap-1 text-xs ${
                        stock.change >= 0 ? 'text-accent' : 'text-destructive'
                      }`}>
                        {stock.change >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                        {stock.changePercent >= 0 ? '+' : ''}{stock.changePercent.toFixed(2)}%
                      </div>
                      {/* Show profit/loss value */}
                      {profitLoss && (
                        <div className={`text-xs font-medium ${profitLoss.value >= 0 ? 'text-accent' : 'text-destructive'}`}>
                          {profitLoss.value >= 0 ? '+' : ''}${profitLoss.value.toFixed(2)}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Risk Warning */}
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/30">
            <div className="text-xs text-destructive">
              ⚠️ 1997 market volatility. Handover uncertainty.
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Trade Modal */}
      <Dialog open={showTradeModal} onOpenChange={setShowTradeModal}>
        <DialogContent className="max-w-xs p-0 bg-card border-border overflow-hidden">
          {selectedStock && (
            <div className="p-4 space-y-4">
              {/* Stock Header */}
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-display text-xl text-foreground">{selectedStock.symbol}</div>
                  <div className="text-xs text-muted-foreground">{selectedStock.name}</div>
                </div>
                <div className="text-right">
                  <div className="font-medium text-lg text-foreground">${selectedStock.price.toFixed(2)}</div>
                  <div className={`text-xs ${selectedStock.change >= 0 ? 'text-accent' : 'text-destructive'}`}>
                    {selectedStock.change >= 0 ? '+' : ''}{selectedStock.change.toFixed(2)} ({selectedStock.changePercent.toFixed(2)}%)
                  </div>
                </div>
              </div>

              {/* Owned shares with buy price */}
              <div className="p-3 rounded-lg bg-muted/30 space-y-1">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">You own</span>
                  <span className="font-medium text-foreground">{portfolio[selectedStock.id]?.shares || 0} shares</span>
                </div>
                {portfolio[selectedStock.id]?.shares > 0 && (
                  <>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Avg buy price</span>
                      <span className="text-foreground">${portfolio[selectedStock.id].avgBuyPrice.toFixed(2)}</span>
                    </div>
                    {(() => {
                      const pl = getStockProfitLoss(selectedStock);
                      if (!pl) return null;
                      return (
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Profit/Loss</span>
                          <span className={`font-medium ${pl.value >= 0 ? 'text-accent' : 'text-destructive'}`}>
                            {pl.value >= 0 ? '+' : ''}${pl.value.toFixed(2)} ({pl.percent.toFixed(1)}%)
                          </span>
                        </div>
                      );
                    })()}
                  </>
                )}
              </div>

              {/* Quantity Selector */}
              <div className="space-y-3">
                <div className="text-xs text-muted-foreground">Quantity</div>
                
                {/* Quick select */}
                <div className="flex gap-2">
                  {[1, 5, 10, 25].map((q) => (
                    <button
                      key={q}
                      onClick={() => { setQuantity(q); setCustomQuantity(''); }}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-colors ${
                        quantity === q && !customQuantity
                          ? 'bg-primary/20 text-primary border border-primary/40' 
                          : 'bg-muted/30 text-muted-foreground'
                      }`}
                    >
                      {q}
                    </button>
                  ))}
                </div>

                {/* Custom amount */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setCustomQuantity(String(Math.max(1, (parseInt(customQuantity) || quantity) - 1)))}
                    className="w-10 h-10 rounded-lg bg-muted/30 flex items-center justify-center hover:bg-muted/50"
                  >
                    <Minus className="h-4 w-4 text-foreground" />
                  </button>
                  <Input
                    type="number"
                    min="1"
                    placeholder="Custom"
                    value={customQuantity}
                    onChange={(e) => setCustomQuantity(e.target.value)}
                    className="text-center bg-muted/20 border-border"
                  />
                  <button 
                    onClick={() => setCustomQuantity(String((parseInt(customQuantity) || quantity) + 1))}
                    className="w-10 h-10 rounded-lg bg-muted/30 flex items-center justify-center hover:bg-muted/50"
                  >
                    <Plus className="h-4 w-4 text-foreground" />
                  </button>
                </div>

                {/* Total */}
                <div className="p-3 rounded-lg bg-gold/10 border border-gold/30 flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total</span>
                  <span className="font-display text-lg text-gold">
                    ${(selectedStock.price * effectiveQuantity).toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleBuy}
                  disabled={money < selectedStock.price * effectiveQuantity || effectiveQuantity <= 0}
                  className="flex items-center justify-center gap-2 py-3 rounded-lg bg-accent text-accent-foreground font-medium disabled:opacity-50"
                >
                  <ArrowUpRight className="h-4 w-4" />
                  Buy
                </button>
                <button
                  onClick={handleSell}
                  disabled={(portfolio[selectedStock.id]?.shares || 0) < effectiveQuantity || effectiveQuantity <= 0}
                  className="flex items-center justify-center gap-2 py-3 rounded-lg bg-destructive/80 text-destructive-foreground font-medium disabled:opacity-50"
                >
                  <ArrowDownRight className="h-4 w-4" />
                  Sell
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
