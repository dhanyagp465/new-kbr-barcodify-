import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getCoins } from "@/lib/healthProfile";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";
import { ScrollArea } from "./ui/scroll-area";
import CoinsDashboard from "./CoinsDashboard";

export const CoinsBadge = () => {
  const [coins, setCoins] = useState(getCoins());
  const [bump, setBump] = useState(0);
  const [showBurst, setShowBurst] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const update = () => {
      const next = getCoins();
      setCoins((prev) => {
        if (next > prev) {
          setBump((b) => b + 1);
          setShowBurst(true);
          setTimeout(() => setShowBurst(false), 800);
        }
        return next;
      });
    };
    window.addEventListener("coinsUpdated", update);
    return () => window.removeEventListener("coinsUpdated", update);
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="relative outline-none group">
          <AnimatePresence>
            {showBurst && (
              <>
                <motion.div
                  key="burst-outer"
                  initial={{ scale: 0.8, opacity: 1, border: "2px solid hsl(43, 96%, 52%)" }}
                  animate={{ scale: 3, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className="absolute inset-0 rounded-full pointer-events-none z-0"
                />
                <motion.div
                  key="burst-inner"
                  initial={{ scale: 0.5, opacity: 0.5 }}
                  animate={{ scale: 2, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                  className="absolute inset-0 rounded-full pointer-events-none z-0 bg-gradient-to-tr from-amber-400 to-yellow-200 blur-md"
                />
              </>
            )}
          </AnimatePresence>

          <motion.div
            animate={showBurst ? { scale: [1, 1.25, 0.9, 1.05, 1], y: [0, -5, 2, -1, 0] } : {}}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            transition={{ duration: 0.5, ease: "backOut" }}
            className="relative z-10 flex items-center gap-2 px-4 py-2 rounded-full text-sm font-black glass border-amber-500/40 shadow-[0_4px_15px_rgba(245,158,11,0.2)] group cursor-pointer"
            style={{
              background: "linear-gradient(135deg, rgba(245, 158, 11, 0.15) 0%, rgba(251, 191, 36, 0.05) 100%)",
              color: "hsl(38 80% 25%)",
            }}
          >
            <motion.div
              animate={showBurst ? { rotate: [0, -20, 20, -15, 15, 0], scale: [1, 1.4, 1] } : { rotate: 0 }}
              transition={{ duration: 0.6 }}
              className="relative"
            >
               <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 shadow-[0_0_8px_rgba(245,158,11,0.5)] flex items-center justify-center border border-amber-200/50">
                 <span className="text-[10px] text-amber-900 font-black">C</span>
               </div>
               <motion.div 
                 animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
                 transition={{ duration: 2, repeat: Infinity }}
                 className="absolute -top-1 -right-1 text-[8px]"
               >
                 ✨
               </motion.div>
            </motion.div>

            <AnimatePresence mode="popLayout">
              <motion.span
                key={bump}
                initial={{ y: -15, opacity: 0, filter: "blur(4px)" }}
                animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
                exit={{ y: 15, opacity: 0, filter: "blur(4px)" }}
                transition={{ type: "spring", stiffness: 500, damping: 25 }}
                className="tabular-nums tracking-tight"
              >
                {coins.toLocaleString()}
              </motion.span>
            </AnimatePresence>

            <motion.span 
              initial={{ opacity: 0.4, x: -2 }}
              animate={{ opacity: 0.6, x: 0 }}
              className="text-[9px] font-black uppercase tracking-widest opacity-40"
            >
              PTS
            </motion.span>
          </motion.div>
        </button>
      </DialogTrigger>
      <DialogContent className="glass border-border/50 max-w-md rounded-[2.5rem] p-0 overflow-hidden">
        <ScrollArea className="max-h-[85vh]">
          <div className="p-8">
            <CoinsDashboard onClose={() => setIsOpen(false)} />
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default CoinsBadge;