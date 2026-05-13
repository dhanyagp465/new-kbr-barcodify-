import { motion } from "framer-motion";
import type { AnalysisResult } from "@/lib/ingredientAnalysis";
import type { ProductData } from "@/lib/openFoodFacts";
import { Shield, AlertTriangle, ListChecks, Activity, Zap, Leaf, TrendingUp } from "lucide-react";
import ProductAnalysisGraphs from "./ProductAnalysisGraphs";
import Alternatives from "./Alternatives";
import type { AlternativeProduct } from "@/lib/openFoodFacts";
import { fetchAlternatives } from "@/lib/openFoodFacts";
import { useState, useEffect } from "react";
import { Badge } from "./ui/badge";

interface ResultCardProps {
  product: ProductData;
  analysis: AnalysisResult;
}

/* ── Traffic-light helpers ───────────────────────────── */
type TLStatus = "green" | "amber" | "red";

const trafficLight = (
  value: number,
  thresholds: [number, number]
): TLStatus => {
  if (value <= thresholds[0]) return "green";
  if (value <= thresholds[1]) return "amber";
  return "red";
};

const tlStyle: Record<TLStatus, { label: string; bg: string; border: string; dot: string }> = {
  green: {
    label:  "text-safe",
    bg:     "bg-safe/5",
    border: "border-safe/20",
    dot:    "bg-safe shadow-[0_0_8px_hsl(var(--safe))]",
  },
  amber: {
    label:  "text-moderate",
    bg:     "bg-moderate/5",
    border: "border-moderate/20",
    dot:    "bg-moderate shadow-[0_0_8px_hsl(var(--moderate))]",
  },
  red: {
    label:  "text-harmful",
    bg:     "bg-harmful/5",
    border: "border-harmful/20",
    dot:    "bg-harmful shadow-[0_0_8px_hsl(var(--harmful))]",
  },
};

const gradeColors: Record<string, string> = {
  A: "bg-safe text-white",
  B: "bg-safe/80 text-white",
  C: "bg-moderate text-white",
  D: "bg-harmful/80 text-white",
  E: "bg-harmful text-white",
};

import { useCart } from "@/lib/cartStore";
import CheckoutModal from "./CheckoutModal";

const ResultCard = ({ product, analysis }: ResultCardProps) => {
  const n = product.nutriments;
  const [alternatives, setAlternatives] = useState<AlternativeProduct[]>([]);
  const { addToCart } = useCart();
  const [checkoutProduct, setCheckoutProduct] = useState<any>(null);

  useEffect(() => {
    const loadAlts = async () => {
      if (product.category && product.nutritionGrade) {
        const alts = await fetchAlternatives(product.category, product.nutritionGrade, {
          nutriments: product.nutriments,
          ingredients: product.ingredients,
          code: product.code
        });
        setAlternatives(alts);
      }
    };
    loadAlts();
  }, [product]);

  const tlItems = [
    { label: "Sugars",   value: Number(n.sugars), unit: "g", tl: trafficLight(Number(n.sugars), [5, 12.5]) },
    { label: "Fat",      value: Number(n.fat),    unit: "g", tl: trafficLight(Number(n.fat),    [3, 17.5]) },
    { label: "Salt",     value: Number(n.salt),   unit: "g", tl: trafficLight(Number(n.salt),   [0.3, 1.5]) },
    { label: "Saturates",value: Number(n.saturatedFat ?? 0), unit: "g", tl: trafficLight(Number(n.saturatedFat ?? 0), [1.5, 5]) },
  ];

  return (
    <div className="space-y-8">
      {/* ── Product Header Card ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl flex flex-col md:flex-row gap-8 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-3xl" />
        
        {product.imageUrl && (
          <div className="flex-shrink-0 relative group mx-auto md:mx-0">
            <div className="absolute -inset-1 bg-gradient-to-tr from-primary/20 to-accent/20 rounded-3xl blur opacity-0 group-hover:opacity-100 transition duration-500" />
            <img
              src={product.imageUrl}
              alt={product.name}
              className="relative w-32 h-32 object-contain rounded-2xl bg-white p-2 border border-border/50 shadow-lg group-hover:scale-105 transition-transform duration-500"
            />
          </div>
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
            <div className="space-y-1">
              <h3 className="font-heading text-3xl font-black text-foreground leading-none tracking-tight">{product.name}</h3>
              <p className="text-muted-foreground font-bold text-sm tracking-wide uppercase opacity-70">
                {product.brand} · {product.category}
              </p>
            </div>
            {product.nutritionGrade && (
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black shadow-xl shadow-primary/10 ${gradeColors[product.nutritionGrade] || "bg-muted"}`}>
                {product.nutritionGrade}
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Energy", value: n.energy, unit: "kcal", icon: Activity, color: "text-orange-500" },
              { label: "Sugar",  value: n.sugars, unit: "g", icon: Zap, color: "text-blue-500" },
              { label: "Fat",    value: n.fat,    unit: "g", icon: Shield, color: "text-purple-500" },
            ].map(item => (
              <div key={item.label} className="glass rounded-2xl p-4 border border-border/30 text-center hover:scale-[1.02] transition-transform">
                <item.icon className={`w-4 h-4 mx-auto mb-2 ${item.color} opacity-70`} />
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest mb-1">{item.label}</p>
                <p className="font-black text-foreground text-lg leading-none">
                  {item.value ?? "–"}
                  <span className="text-[10px] ml-0.5 opacity-60">{item.unit}</span>
                </p>
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-4 mt-8">
            <button 
              onClick={() => setCheckoutProduct({
                name: product.name,
                brand: product.brand,
                price: Math.floor(Math.random() * 950) + 49,
                imageUrl: product.imageUrl
              })}
              className="flex-1 min-w-[140px] px-6 py-3 rounded-2xl bg-primary text-primary-foreground font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 shadow-lg shadow-primary/20 hover:scale-105 transition-all active:scale-[0.98]"
            >
              <Zap className="w-4 h-4" /> Buy Now
            </button>
            <button 
              onClick={() => addToCart(product)}
              className="flex-1 min-w-[140px] px-6 py-3 rounded-2xl glass border border-primary/20 text-primary font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 hover:bg-primary/5 hover:scale-105 transition-all active:scale-[0.98]"
            >
              <Activity className="w-4 h-4" /> Add to Cart
            </button>
          </div>
        </div>
      </motion.div>

      <CheckoutModal 
        isOpen={!!checkoutProduct} 
        onClose={() => setCheckoutProduct(null)} 
        product={checkoutProduct} 
      />

      {/* ── Health Score & Gauge ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-8">
          <h4 className="font-heading text-xl font-black text-foreground flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-primary" /> Health Score
          </h4>
          <Badge variant="outline" className={`rounded-xl px-4 py-1.5 font-black uppercase tracking-widest text-[10px] glass border-border/50 flex items-center gap-2`}>
            {analysis.status === "Healthy" ? <Shield className="w-3 h-3 text-safe" /> : <AlertTriangle className="w-3 h-3 text-moderate" />}
            {analysis.status}
          </Badge>
        </div>

        <div className="flex flex-col md:flex-row items-center gap-10">
          <div className="relative">
            <div className="w-32 h-32 rounded-full border-8 border-muted/30 flex items-center justify-center relative">
              <svg className="absolute -rotate-90 w-32 h-32 overflow-visible">
                <circle
                  cx="64" cy="64" r="56"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray="351.85"
                  strokeDashoffset={351.85 * (1 - (Number(analysis.healthScore) || 0) / 10)}
                  className={`transition-all duration-1000 ease-out ${(Number(analysis.healthScore) || 0) >= 7 ? 'text-safe' : (Number(analysis.healthScore) || 0) >= 4 ? 'text-moderate' : 'text-harmful'}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="text-center">
                <span className="text-4xl font-black block leading-none">{Number(analysis.healthScore) || 0}</span>
                <span className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">/ 10</span>
              </div>
            </div>
            <div className={`absolute inset-0 blur-2xl opacity-20 -z-10 rounded-full ${(Number(analysis.healthScore) || 0) >= 7 ? 'bg-safe' : (Number(analysis.healthScore) || 0) >= 4 ? 'bg-moderate' : 'bg-harmful'}`} />
          </div>
          
          <div className="flex-1 space-y-4 text-center md:text-left">
            <p className="text-lg font-bold leading-tight text-foreground/90">{analysis.summary}</p>
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <div className="flex items-center gap-2 glass px-4 py-2 rounded-xl border border-border/30">
                <Leaf className={`w-4 h-4 ${analysis.isVegan ? "text-safe" : "text-muted-foreground"}`} />
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  {analysis.isVegan ? "Vegan" : "Non-Vegan"}
                </span>
              </div>
              {analysis.warnings.length > 0 && (
                <div className="flex items-center gap-2 bg-harmful/5 px-4 py-2 rounded-xl border border-harmful/20">
                  <AlertTriangle className="w-4 h-4 text-harmful" />
                  <span className="text-xs font-black uppercase tracking-widest text-harmful">
                    {analysis.warnings.length} Warning{analysis.warnings.length > 1 ? 's' : ''}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── Advanced Visual Analysis ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl"
      >
        <h4 className="font-heading text-xl font-black text-foreground mb-8 flex items-center gap-3">
          <Activity className="w-6 h-6 text-primary" /> Visual Analysis
        </h4>
        <ProductAnalysisGraphs product={product} analysis={analysis} />
      </motion.div>

      {/* ── Nutrition Traffic Lights ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl"
      >
        <h4 className="font-heading text-xl font-black text-foreground mb-8 flex items-center gap-3">
          🚦 Nutrition Radar
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {tlItems.map(({ label, value, unit, tl }) => {
            const s = tlStyle[tl];
            return (
              <div
                key={label}
                className={`${s.bg} ${s.border} border rounded-3xl p-6 text-center flex flex-col items-center gap-3 group transition-all hover:scale-105 shadow-lg shadow-black/5`}
              >
                <div className={`w-3 h-3 rounded-full ${s.dot}`} />
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">{label}</p>
                <p className={`text-2xl font-black ${s.label} leading-none`}>
                  {isNaN(value) ? "–" : value.toFixed(1)}
                  <span className="text-[10px] font-bold ml-1 opacity-60 uppercase">{unit}</span>
                </p>
              </div>
            );
          })}
        </div>
      </motion.div>

      {/* ── Ingredient Analysis ── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass rounded-[2.5rem] border border-border/50 p-8 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-8">
          <h4 className="font-heading text-xl font-black text-foreground flex items-center gap-3">
            <ListChecks className="w-6 h-6 text-primary" /> Ingredient Tags
          </h4>
          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground bg-muted/40 px-3 py-1 rounded-lg border border-border/50">
            {analysis.ingredients.length} items
          </span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {analysis.ingredients.map((ing, i) => {
            const styleMap = {
              safe:     "bg-safe/5     text-safe     border-safe/20     hover:bg-safe/10",
              moderate: "bg-moderate/5 text-moderate border-moderate/20 hover:bg-moderate/10",
              harmful:  "bg-harmful/5  text-harmful  border-harmful/20  hover:bg-harmful/10",
            };
            return (
              <motion.span 
                key={i} 
                whileHover={{ y: -2, scale: 1.05 }}
                className={`px-4 py-2 rounded-xl text-xs font-black border transition-all cursor-default shadow-sm ${styleMap[ing.status]}`}
              >
                {ing.name}
              </motion.span>
            );
          })}
        </div>
        {analysis.ingredients.length === 0 && (
          <div className="text-center py-10 opacity-50 font-bold italic">
            No ingredient data found for this product.
          </div>
        )}
      </motion.div>

      {/* ── Healthier Alternatives Section ── */}
      <div className="pt-6">
        <Alternatives 
          alternatives={alternatives} 
          currentGrade={product.nutritionGrade}
          currentNutriments={product.nutriments} 
        />
      </div>
    </div>
  );
};

export default ResultCard;
