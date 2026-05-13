import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AlternativeProduct } from "@/lib/openFoodFacts";
import {
  TrendingUp,
  Sparkles,
  ImageOff,
  ArrowRight,
  ShieldCheck,
  Zap,
  Droplets,
  Beef,
  Wheat,
  ShoppingCart,
  CreditCard,
} from "lucide-react";

interface AlternativesProps {
  alternatives: AlternativeProduct[];
  currentGrade?: string;
  currentNutriments?: {
    energy?: number;
    fat?: number;
    sugars?: number;
    proteins?: number;
  };
}

/* ── Grade helpers ─────────────────────────────────── */
const gradeConfig: Record<
  string,
  { bg: string; text: string; label: string }
> = {
  A: {
    bg: "bg-safe",
    text: "text-white",
    label: "Excellent",
  },
  B: {
    bg: "bg-safe/80",
    text: "text-white",
    label: "Good",
  },
  C: {
    bg: "bg-moderate",
    text: "text-white",
    label: "Moderate",
  },
  D: {
    bg: "bg-harmful/80",
    text: "text-white",
    label: "Poor",
  },
  E: {
    bg: "bg-harmful",
    text: "text-white",
    label: "Avoid",
  },
};

/* ── Nutrient comparison bar ───────────────────────── */
const NutrientBar = ({
  label,
  value,
  reference,
  unit,
  icon: Icon,
  lowerIsBetter = false,
}: {
  label: string;
  value?: number;
  reference?: number;
  unit: string;
  icon: React.ElementType;
  lowerIsBetter?: boolean;
}) => {
  if (value === undefined) return null;
  const max = Math.max(value, reference ?? 0, 0.1) * 1.3;
  const pct = Math.min((value / max) * 100, 100);
  const refPct = reference !== undefined ? Math.min((reference / max) * 100, 100) : null;

  const better =
    reference === undefined
      ? null
      : lowerIsBetter
      ? value < reference * 0.9
      : value > reference * 1.1;

  const barColor =
    better === null
      ? "bg-primary/50"
      : better
      ? "bg-safe"
      : "bg-harmful";

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[10px]">
        <span className="flex items-center gap-1.5 font-black text-muted-foreground uppercase tracking-widest">
          <Icon className="w-3 h-3 opacity-60" />
          {label}
        </span>
        <span
          className={`font-black text-xs ${
            better === true
              ? "text-safe"
              : better === false
              ? "text-harmful"
              : "text-foreground"
          }`}
        >
          {value.toFixed(1)}
          <span className="text-[10px] ml-0.5 opacity-60 uppercase">{unit}</span>
        </span>
      </div>
      <div className="relative h-2 bg-muted/40 rounded-full overflow-hidden border border-white/5">
        {/* reference tick */}
        {refPct !== null && (
          <div
            className="absolute top-0 h-full w-0.5 bg-foreground/30 z-10 shadow-[0_0_4px_black]"
            style={{ left: `${refPct}%` }}
            title="Current product level"
          />
        )}
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 1, ease: "circOut" }}
        />
      </div>
    </div>
  );
};

/* ── Product image with fallback ───────────────────── */
const ProductImage = ({
  imageUrl,
  imageSmallUrl,
  name,
}: {
  imageUrl: string;
  imageSmallUrl: string;
  name: string;
}) => {
  const [src, setSrc] = useState(imageSmallUrl || imageUrl || "");
  const [failed, setFailed] = useState(false);

  const tryFallback = () => {
    if (src !== imageUrl && imageUrl) {
      setSrc(imageUrl);
    } else {
      setFailed(true);
    }
  };

  if (!src || failed) {
    return (
      <div className="w-20 h-20 rounded-2xl bg-muted/40 flex flex-col items-center justify-center text-muted-foreground border border-border/30">
        <ImageOff className="w-7 h-7 opacity-30 mb-1" />
        <span className="text-[8px] font-black uppercase tracking-widest opacity-40">
          No Image
        </span>
      </div>
    );
  }

  return (
    <div className="w-20 h-20 rounded-2xl bg-white p-2 border border-border/50 overflow-hidden flex items-center justify-center group-hover:border-primary/40 transition-all shadow-inner shrink-0">
      <img
        src={src}
        alt={name}
        className="w-full h-full object-contain transform group-hover:scale-110 transition-transform duration-700"
        onError={tryFallback}
        loading="lazy"
      />
    </div>
  );
};

import { useCart } from "@/lib/cartStore";
import CheckoutModal from "./CheckoutModal";

/* ── Main component ────────────────────────────────── */
const Alternatives = ({ alternatives, currentGrade, currentNutriments }: AlternativesProps) => {
  const [expanded, setExpanded] = useState<string | null>(null);
  const { addToCart } = useCart();
  const [checkoutProduct, setCheckoutProduct] = useState<any>(null);

  if (!alternatives.length) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-[2.5rem] border border-dashed border-border/50 p-12 text-center space-y-4"
      >
        <div className="w-16 h-16 bg-muted/30 rounded-[1.5rem] flex items-center justify-center mx-auto">
          <TrendingUp className="w-8 h-8 text-muted-foreground/50" />
        </div>
        <h5 className="font-heading text-lg font-black tracking-tight">No alternatives found</h5>
        <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed font-medium">
          We couldn't find a healthier swap in the database for this product yet.
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-2">
        <h4 className="font-heading text-xl font-black text-foreground flex items-center gap-3">
          <Sparkles className="w-6 h-6 text-primary" />
          Healthier Swaps
        </h4>
        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground bg-muted/40 px-3 py-1.5 rounded-xl border border-border/50">
          {alternatives.length} OPTIONS
        </span>
      </div>

      {/* Cards */}
      <div className="space-y-4">
        {alternatives.map((alt, i) => {
          const grade = gradeConfig[alt.nutritionGrade] ?? {
            bg: "bg-muted",
            text: "text-muted-foreground",
            label: "Unknown",
          };
          const isOpen = expanded === alt.code;

          return (
            <motion.div
              key={`${alt.code || 'alt'}-${i}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              layout
              className="group glass rounded-[2rem] border border-border/40 overflow-hidden cursor-pointer hover:shadow-2xl hover:border-primary/40 transition-all duration-500 relative"
              onClick={() => setExpanded(isOpen ? null : alt.code || String(i))}
            >
              {/* Active indicator */}
              <div className={`absolute left-0 top-0 bottom-0 w-1.5 ${grade.bg} transition-all ${isOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'}`} />

              <div className="p-6 flex items-start gap-5">
                {/* Image */}
                <div className="relative shrink-0">
                  <ProductImage
                    imageUrl={alt.imageUrl}
                    imageSmallUrl={(alt as AlternativeProduct & { imageSmallUrl?: string }).imageSmallUrl ?? ""}
                    name={alt.name}
                  />
                  <div
                    className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-xl flex items-center justify-center text-xs font-black shadow-lg border-2 border-card ${grade.bg} ${grade.text}`}
                  >
                    {alt.nutritionGrade || "?"}
                  </div>
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0 pt-1">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h5 className="font-black text-base text-foreground group-hover:text-primary transition-colors leading-tight line-clamp-2 tracking-tight">
                        {alt.name}
                      </h5>
                      <p className="text-[10px] font-black text-muted-foreground mt-1.5 uppercase tracking-widest opacity-60">
                        {alt.brand !== "Unknown" ? alt.brand : "Premium Product"}
                      </p>
                    </div>
                    <div className="shrink-0">
                      <div className={`text-[9px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider ${grade.bg} ${grade.text}`}>
                        {grade.label}
                      </div>
                    </div>
                  </div>

                  {/* Reason badges - Simple English Benefits */}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg bg-safe/10 text-safe border border-safe/20">
                      <Sparkles className="w-3 h-3" />
                      Better Choice
                    </div>
                    {alt.nutritionGrade && currentGrade && (alt.nutritionGrade < currentGrade) && (
                      <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg bg-blue-500/10 text-blue-600 border border-blue-500/20">
                        <TrendingUp className="w-3 h-3" />
                        Higher Nutrition
                      </div>
                    )}
                    {(alt.nutriments?.sugars || 0) < (currentNutriments?.sugars || 999) && (
                      <div className="flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg bg-amber-500/10 text-amber-600 border border-amber-500/20">
                        <Droplets className="w-3 h-3" />
                        Less Sugar
                      </div>
                    )}
                  </div>

                  <div className="mt-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-primary/80">
                      <ShieldCheck className="w-4 h-4" />
                      Smart Choice
                    </div>
                    <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                      <button 
                        onClick={() => setCheckoutProduct({
                          name: alt.name,
                          brand: alt.brand,
                          price: Math.floor(Math.random() * 950) + 49,
                          imageUrl: alt.imageUrl
                        })}
                        className="px-3 py-2 rounded-xl bg-primary text-primary-foreground font-black uppercase tracking-widest text-[8px] flex items-center gap-1.5 shadow-lg shadow-primary/20 hover:scale-105 transition-all active:scale-[0.95]"
                      >
                        <CreditCard className="w-3 h-3" /> Buy
                      </button>
                      <button 
                        onClick={() => addToCart(alt)}
                        className="px-3 py-2 rounded-xl glass border border-primary/20 text-primary font-black uppercase tracking-widest text-[8px] flex items-center gap-1.5 hover:bg-primary/5 hover:scale-105 transition-all active:scale-[0.95]"
                      >
                        <ShoppingCart className="w-3 h-3" /> Cart
                      </button>
                    </div>
                    <motion.div
                      animate={{ rotate: isOpen ? 90 : 0, scale: isOpen ? 1.2 : 1 }}
                      className={`transition-colors ${isOpen ? 'text-primary' : 'text-muted-foreground opacity-40'}`}
                    >
                      <ArrowRight className="w-5 h-5" />
                    </motion.div>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {isOpen && alt.nutriments && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="overflow-hidden"
                  >
                    <div className="px-6 pb-6 pt-2 border-t border-border/20 space-y-5 bg-primary/5">
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">
                          Nutrient Comparison <span className="opacity-40 normal-case font-medium ml-1">(per 100g)</span>
                        </p>
                        <div className="flex items-center gap-2">
                           <div className="w-2 h-2 bg-foreground/30 rounded-full" />
                           <span className="text-[9px] font-black text-muted-foreground uppercase tracking-widest opacity-60">Scanned Item</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
                        <NutrientBar
                          label="Energy"
                          value={alt.nutriments.energy}
                          reference={currentNutriments?.energy}
                          unit="kcal"
                          icon={Zap}
                          lowerIsBetter
                        />
                        <NutrientBar
                          label="Sugars"
                          value={alt.nutriments.sugars}
                          reference={currentNutriments?.sugars}
                          unit="g"
                          icon={Droplets}
                          lowerIsBetter
                        />
                        <NutrientBar
                          label="Fat"
                          value={alt.nutriments.fat}
                          reference={currentNutriments?.fat}
                          unit="g"
                          icon={Wheat}
                          lowerIsBetter
                        />
                        <NutrientBar
                          label="Protein"
                          value={alt.nutriments.proteins}
                          reference={currentNutriments?.proteins}
                          unit="g"
                          icon={Beef}
                          lowerIsBetter={false}
                        />
                      </div>

                      {/* Stat chips */}
                      <div className="flex flex-wrap gap-2.5 pt-2">
                        {[
                          { l: "Energy", v: alt.nutriments.energy, u: "kcal", c: "bg-orange-500/10 text-orange-600 border-orange-500/20" },
                          { l: "Fat", v: alt.nutriments.fat, u: "g", c: "bg-purple-500/10 text-purple-600 border-purple-500/20" },
                          { l: "Sugars", v: alt.nutriments.sugars, u: "g", c: "bg-blue-500/10 text-blue-600 border-blue-500/20" },
                          { l: "Protein", v: alt.nutriments.proteins, u: "g", c: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" },
                          { l: "Salt", v: alt.nutriments.salt, u: "g", c: "bg-red-500/10 text-red-600 border-red-500/20" },
                        ]
                          .filter((x) => x.v !== undefined)
                          .map(({ l, v, u, c }) => (
                            <div
                              key={l}
                              className={`rounded-xl px-4 py-2 border ${c} transition-transform hover:scale-105`}
                            >
                              <p className="text-[8px] font-black uppercase tracking-[0.2em] opacity-80 mb-1">
                                {l}
                              </p>
                              <p className="text-sm font-black">
                                {(v as number).toFixed(1)}
                                <span className="text-[9px] font-bold ml-0.5 opacity-70 uppercase">{u}</span>
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      <CheckoutModal 
        isOpen={!!checkoutProduct} 
        onClose={() => setCheckoutProduct(null)} 
        product={checkoutProduct} 
      />

      <p className="text-center text-[10px] font-black text-muted-foreground/50 tracking-[0.2em] uppercase pt-4">
        Tap to compare nutrition · Data by Open Food Facts
      </p>
    </motion.div>
  );
};

export default Alternatives;
