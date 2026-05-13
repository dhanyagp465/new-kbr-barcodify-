import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { getCoins } from "@/lib/healthProfile";

export const CoinsBadge = () => {
  const [coins, setCoins] = useState(getCoins());
  const [bump, setBump] = useState(0);
  const [showBurst, setShowBurst] = useState(false);

  useEffect(() => {
    const update = () => {
      const next = getCoins();
      setCoins((prev) => {
        if (next > prev) {
          setBump((b) => b + 1);
          setShowBurst(true);
          setTimeout(() => setShowBurst(false), 600);
        }
        return next;
      });
    };
    window.addEventListener("coinsUpdated", update);
    return () => window.removeEventListener("coinsUpdated", update);
  }, []);

  return (
    <div className="relative">
      {/* Burst ring */}
      <AnimatePresence>
        {showBurst && (
          <motion.div
            key="burst"
            initial={{ scale: 0.8, opacity: 0.8 }}
            animate={{ scale: 2.2, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="absolute inset-0 rounded-full pointer-events-none"
            style={{ background: "var(--gradient-coin)", zIndex: 0 }}
          />
        )}
      </AnimatePresence>

      <motion.div
        animate={showBurst ? { scale: [1, 1.3, 0.95, 1] } : {}}
        transition={{ duration: 0.4 }}
        className="relative z-10 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-sm font-bold border"
        style={{
          background: "var(--gradient-coin)",
          boxShadow: "var(--shadow-coin)",
          borderColor: "hsl(43 96% 60%)",
          color: "hsl(38 80% 18%)",
        }}
      >
        {/* Coin icon */}
        <motion.span
          animate={showBurst ? { rotate: [0, -15, 15, -10, 10, 0] } : {}}
          transition={{ duration: 0.45 }}
          className="text-base leading-none select-none"
        >
          🪙
        </motion.span>
        <AnimatePresence mode="popLayout">
          <motion.span
            key={bump}
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 10, opacity: 0 }}
            transition={{ type: "spring", stiffness: 400 }}
            className="tabular-nums"
          >
            {coins}
          </motion.span>
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default CoinsBadge;