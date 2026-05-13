import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Ticket, ArrowUpRight, History, Sparkles, Coins, Gift, AlertCircle, ShoppingBag, CheckCircle2, Calendar } from "lucide-react";
import { getCoinStats, redeemCoins, CoinStats } from "@/lib/healthProfile";
import { useCart } from "@/lib/cartStore";
import { Button } from "./ui/button";
import { toast } from "sonner";
import { format } from "date-fns";

interface CoinsDashboardProps {
  onClose?: () => void;
}

const CoinsDashboard = ({ onClose }: CoinsDashboardProps) => {
  const [stats, setStats] = useState<CoinStats>(getCoinStats());
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [activeTab, setActiveTab] = useState<'stats' | 'orders'>('stats');
  const { orderHistory } = useCart();

  useEffect(() => {
    const update = () => setStats(getCoinStats());
    window.addEventListener("coinsUpdated", update);
    return () => window.removeEventListener("coinsUpdated", update);
  }, []);

  const handleRedeem = () => {
    if (stats.current < 100) {
      toast.error("Minimum 100 coins required to generate a coupon");
      return;
    }
    
    setIsRedeeming(true);
    setTimeout(() => {
      const success = redeemCoins(100);
      if (success) {
        toast.success("₹50 Discount Coupon Generated!");
      }
      setIsRedeeming(false);
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex gap-2 p-1 glass border border-border/40 rounded-2xl">
        <button 
          onClick={() => setActiveTab('stats')}
          className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'stats' ? 'bg-primary text-primary-foreground shadow-lg' : 'text-muted-foreground hover:bg-muted/50'}`}
        >
          My Rewards
        </button>
        <button 
          onClick={() => setActiveTab('orders')}
          className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'orders' ? 'bg-primary text-primary-foreground shadow-lg' : 'text-muted-foreground hover:bg-muted/50'}`}
        >
          Orders
        </button>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'stats' ? (
          <motion.div 
            key="stats"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="space-y-6"
          >
            {/* Main Stats Card */}
            <div className="glass rounded-[2rem] p-8 border border-amber-500/20 bg-gradient-to-br from-amber-500/10 to-transparent relative overflow-hidden text-center">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
              
              <div className="w-16 h-16 bg-amber-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <Trophy className="w-8 h-8 text-amber-500" />
              </div>
              
              <h3 className="font-heading text-xl font-black text-foreground mb-1">Healthy Coins</h3>
              <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-6">Earn coins by scanning healthy products</p>
              
              <div className="relative mb-6">
                <motion.div 
                  key={stats.current}
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-6xl font-black text-amber-500 tracking-tighter"
                >
                  {stats.current}
                </motion.div>
                <div className="text-safe font-black text-lg mt-2 flex items-center justify-center gap-2">
                  ₹{stats.valueInINR.toFixed(0)} value
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-border/50 pt-6">
                <div className="text-center">
                  <div className="text-2xl font-black text-foreground">{stats.earned}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Earned</div>
                </div>
                <div className="border-l border-border/50 text-center">
                  <div className="text-2xl font-black text-foreground">{stats.redeemed}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Redeemed</div>
                </div>
              </div>
            </div>

            {/* Redemption Action */}
            <div className="space-y-3">
              <Button 
                onClick={handleRedeem}
                disabled={isRedeeming || stats.current < 100}
                className="w-full h-14 rounded-2xl bg-safe hover:bg-safe/90 text-white font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-xl shadow-safe/20 group"
              >
                {isRedeeming ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Ticket className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                )}
                Generate Coupon (100 coins min)
              </Button>
              <p className="text-[10px] text-center text-muted-foreground font-medium flex items-center justify-center gap-2">
                <Sparkles className="w-3 h-3 text-amber-500" /> 10 coins = ₹5 discount · 100 coins min
              </p>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            key="orders"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between px-2 mb-2">
              <h4 className="text-sm font-black uppercase tracking-widest text-muted-foreground">Recent Orders</h4>
              <div className="text-[10px] font-black text-primary bg-primary/10 px-2 py-1 rounded-lg">{orderHistory.length} Total</div>
            </div>

            {orderHistory.length === 0 ? (
              <div className="text-center py-20 opacity-30">
                <ShoppingBag className="w-12 h-12 mx-auto mb-4" />
                <p className="text-xs font-black uppercase tracking-widest">No orders yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orderHistory.map((order) => (
                  <div key={order.id} className="glass rounded-2xl p-4 border border-border/40 hover:border-primary/30 transition-all group">
                    <div className="flex items-center justify-between mb-3 pb-3 border-b border-border/20">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-safe/10 flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-safe" />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-foreground tracking-tight">Order #{order.id}</p>
                          <p className="text-[8px] font-bold text-muted-foreground flex items-center gap-1 uppercase">
                            <Calendar className="w-2.5 h-2.5" /> {format(new Date(order.date), 'MMM dd, yyyy · HH:mm')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-black text-primary">₹{order.total}</p>
                        <p className="text-[8px] font-black text-safe uppercase tracking-widest">Successful</p>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-muted/30 rounded-lg p-1 pr-3 border border-border/20">
                          <img src={item.imageUrl} alt={item.name} className="w-6 h-6 object-contain rounded-md bg-white p-0.5" />
                          <span className="text-[9px] font-bold truncate max-w-[100px]">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {onClose && (
        <Button 
          variant="ghost" 
          onClick={onClose}
          className="w-full h-12 rounded-xl text-muted-foreground hover:text-foreground font-black uppercase tracking-widest text-[10px]"
        >
          Close Dashboard
        </Button>
      )}
    </div>
  );
};

export default CoinsDashboard;
