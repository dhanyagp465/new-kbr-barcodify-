import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CreditCard, ShoppingBag, CheckCircle, ArrowRight, ShieldCheck, QrCode, Smartphone, Loader2, Gift, Sparkles } from "lucide-react";
import { Button } from "./ui/button";
import { getCoins, redeemCoins } from "@/lib/healthProfile";
import { useCart } from "@/lib/cartStore";
import { toast } from "sonner";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: {
    name: string;
    brand: string;
    price: number;
    imageUrl: string;
  } | null;
}

const CheckoutModal = ({ isOpen, onClose, product }: CheckoutModalProps) => {
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'processing' | 'success'>('idle');
  const [discount, setDiscount] = useState(0);
  const [availableCoins, setAvailableCoins] = useState(getCoins());
  const { addOrder, clearCart, items } = useCart();
  
  useEffect(() => {
    if (isOpen) {
      setAvailableCoins(getCoins());
    } else {
      setPaymentStatus('idle');
      setDiscount(0);
    }
  }, [isOpen]);

  if (!product) return null;

  const totalPrice = Math.max(0, product.price - discount);
  const upiId = "BARCODIFY@upi";
  const upiLink = `upi://pay?pa=${upiId}&pn=Barcodify&am=${totalPrice}&cu=INR`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiLink)}`;

  const handlePayment = () => {
    setPaymentStatus('processing');
    
    setTimeout(() => {
      // If discount was applied, redeem the coins
      if (discount > 0) {
        redeemCoins(discount * 2); 
      }
      
      // Save order to history
      const orderItems = product ? [{
        id: Math.random().toString(36).substr(2, 9),
        name: product.name,
        brand: product.brand,
        price: product.price,
        imageUrl: product.imageUrl,
        quantity: 1
      }] : items;
      
      addOrder(orderItems, totalPrice);
      clearCart();
      
      setPaymentStatus('success');
    }, 3000);
  };

  const handleApplyDiscount = () => {
    if (availableCoins < 100) {
      toast.error("Minimum 100 coins required for discount");
      return;
    }
    const maxDiscount = Math.floor(availableCoins / 2); // 10 coins = ₹5, so coins / 2 = ₹ discount
    const applied = Math.min(maxDiscount, product.price - 10); // Leave at least ₹10
    setDiscount(applied);
    toast.success(`₹${applied} discount applied!`);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[100] bg-background/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed left-[50%] top-[50%] z-[101] w-full max-w-lg translate-x-[-50%] translate-y-[-50%] p-6"
          >
            <div className="glass rounded-[2.5rem] border border-border/50 shadow-2xl overflow-hidden relative max-h-[90vh] overflow-y-auto">
              <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl" />
              
              <button
                onClick={onClose}
                className="absolute top-6 right-6 p-2 rounded-xl hover:bg-muted/50 transition-colors z-20"
              >
                <X className="w-5 h-5 text-muted-foreground" />
              </button>

              <div className="p-8">
                {paymentStatus === 'success' ? (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <div className="w-20 h-20 bg-safe/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircle className="w-10 h-10 text-safe" />
                    </div>
                    <h2 className="text-2xl font-black mb-2">Payment Successful!</h2>
                    <p className="text-muted-foreground mb-8">Your order for {product.name} has been placed.</p>
                    <Button onClick={onClose} className="w-full h-12 rounded-xl">Back to Shopping</Button>
                  </motion.div>
                ) : (
                  <>
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Smartphone className="w-5 h-5 text-primary" />
                      </div>
                      <h2 className="font-heading text-xl font-black tracking-tight text-foreground">UPI Payment</h2>
                    </div>

                    <div className="flex gap-4 mb-6 p-3 glass border border-primary/10 rounded-2xl">
                      <div className="w-16 h-16 rounded-xl bg-white p-1.5 border border-border/50 shrink-0">
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-contain" />
                      </div>
                      <div className="flex flex-col justify-center min-w-0">
                        <h3 className="font-black text-sm leading-tight mb-0.5 truncate">{product.name}</h3>
                        <div className="flex items-baseline gap-2">
                          <div className="text-lg font-black text-primary">₹{totalPrice}</div>
                          {discount > 0 && <div className="text-xs text-muted-foreground line-through">₹{product.price}</div>}
                        </div>
                      </div>
                    </div>

                    {/* Discount Section */}
                    {discount === 0 && availableCoins >= 100 && (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3">
                          <Gift className="w-5 h-5 text-amber-500" />
                          <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-amber-600">Healthy Coins</p>
                            <p className="text-xs font-bold">{availableCoins} coins available</p>
                          </div>
                        </div>
                        <button 
                          onClick={handleApplyDiscount}
                          className="px-4 py-2 rounded-xl bg-amber-500 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-500/20"
                        >
                          Redeem
                        </button>
                      </motion.div>
                    )}

                    <div className="space-y-6">
                      <div className="flex flex-col items-center gap-4 py-4 glass border border-border/40 rounded-[2rem] bg-white/50 dark:bg-black/20">
                        <div className="p-4 bg-white rounded-2xl shadow-inner">
                          {paymentStatus === 'processing' ? (
                            <div className="w-[180px] h-[180px] flex flex-col items-center justify-center gap-4">
                              <Loader2 className="w-8 h-8 text-primary animate-spin" />
                              <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Verifying Payment...</p>
                            </div>
                          ) : (
                            <img src={qrUrl} alt="UPI QR Code" className="w-[180px] h-[180px]" />
                          )}
                        </div>
                        <div className="text-center space-y-1">
                          <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Scan with any UPI App</p>
                          <div className="flex items-center justify-center gap-3 grayscale opacity-40">
                            <span className="text-[10px] font-bold">GPay</span>
                            <span className="text-[10px] font-bold">PhonePe</span>
                            <span className="text-[10px] font-bold">Paytm</span>
                            <span className="text-[10px] font-bold">BHIM</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {discount > 0 && (
                          <div className="flex items-center justify-between text-xs font-bold text-safe px-1">
                            <span className="flex items-center gap-1"><Sparkles className="w-3 h-3" /> Coin Discount</span>
                            <span>-₹{discount}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-xs font-medium text-muted-foreground px-1">
                          <span>Total Payable</span>
                          <span className="font-black text-foreground text-base">₹{totalPrice}</span>
                        </div>
                        <Button 
                          disabled={paymentStatus === 'processing'}
                          onClick={handlePayment}
                          className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase tracking-[0.1em] text-xs flex items-center justify-center gap-3 shadow-xl shadow-primary/20 transition-all active:scale-[0.98]"
                        >
                          {paymentStatus === 'processing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                          {paymentStatus === 'processing' ? 'Confirming...' : 'I Have Paid'}
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CheckoutModal;
