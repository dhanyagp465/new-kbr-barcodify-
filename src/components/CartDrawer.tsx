import { useState, useEffect } from "react";
import { Drawer } from "vaul";
import { ShoppingCart, X, Trash2, Plus, Minus, ArrowRight, ShoppingBag, PackageCheck } from "lucide-react";
import { useCart } from "@/lib/cartStore";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

const CartDrawer = () => {
  const { items, totalItems, totalPrice, clearCart } = useCart();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setOpen(true);
    window.addEventListener("openCart", handleOpen);
    return () => window.removeEventListener("openCart", handleOpen);
  }, []);

  return (
    <Drawer.Root open={open} onOpenChange={setOpen}>
      <Drawer.Trigger asChild>
        <button className="relative p-2 rounded-xl hover:bg-muted/50 transition-colors group">
          <ShoppingCart className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
          {totalItems > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute top-1 right-1 min-w-[16px] h-4 bg-primary text-primary-foreground text-[10px] font-black rounded-full flex items-center justify-center px-1 border border-background shadow-lg shadow-primary/20"
            >
              {totalItems}
            </motion.span>
          )}
        </button>
      </Drawer.Trigger>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]" />
        <Drawer.Content className="bg-background border-t border-border flex flex-col rounded-t-[2.5rem] h-[85vh] mt-24 fixed bottom-0 left-0 right-0 z-[70] outline-none">
          <div className="mx-auto w-12 h-1.5 flex-shrink-0 rounded-full bg-muted my-4" />
          
          <div className="p-6 flex-1 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-heading text-xl font-black tracking-tight text-foreground">Your Basket</h2>
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">{totalItems} items selected</p>
                </div>
              </div>
              <button onClick={() => setOpen(false)} className="p-2 rounded-xl hover:bg-muted/50 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 opacity-50">
                <div className="w-20 h-20 bg-muted rounded-[2rem] flex items-center justify-center">
                  <ShoppingBag className="w-10 h-10 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-black text-lg">Basket is empty</h3>
                  <p className="text-sm font-medium">Add some healthy snacks to get started!</p>
                </div>
              </div>
            ) : (
              <>
                <ScrollArea className="flex-1 -mx-2 px-2">
                  <div className="space-y-4">
                    {items.map((item) => (
                      <motion.div 
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={item.id} 
                        className="glass p-4 rounded-3xl border border-border/40 flex gap-4 group"
                      >
                        <div className="w-20 h-20 rounded-2xl bg-white p-2 border border-border/50 shrink-0">
                          <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <h4 className="font-black text-sm truncate group-hover:text-primary transition-colors">{item.name}</h4>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{item.brand}</p>
                          </div>
                          <div className="flex items-center justify-between mt-2">
                            <span className="font-black text-lg text-primary">₹{item.price}</span>
                            <div className="flex items-center gap-3 bg-muted/50 rounded-xl p-1 px-2 border border-border/50">
                              <span className="text-xs font-black px-2">Qty: {item.quantity}</span>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>

                <div className="pt-6 mt-6 border-t border-border/50 space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm font-medium text-muted-foreground">
                      <span>Subtotal</span>
                      <span className="font-bold">₹{totalPrice}</span>
                    </div>
                    <div className="flex justify-between text-sm font-medium text-muted-foreground">
                      <span>Shipping</span>
                      <span className="text-safe font-black uppercase tracking-widest text-[10px]">Free Delivery</span>
                    </div>
                    <div className="flex justify-between text-xl font-black pt-2">
                      <span>Total</span>
                      <span className="text-foreground tracking-tight">₹{totalPrice}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="ghost" 
                      onClick={() => { clearCart(); toast.success("Cart cleared"); }}
                      className="h-14 rounded-2xl text-muted-foreground font-black uppercase tracking-widest text-[10px]"
                    >
                      <Trash2 className="w-4 h-4 mr-2" /> Clear
                    </Button>
                    <Button 
                      onClick={() => { setOpen(false); /* This would trigger the checkout modal or page */ }}
                      className="h-14 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-black uppercase tracking-widest text-[10px] shadow-xl shadow-primary/20"
                    >
                      Checkout <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  );
};

export default CartDrawer;
