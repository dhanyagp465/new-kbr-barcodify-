import { motion } from "framer-motion";
import type { AnalysisResult } from "@/lib/ingredientAnalysis";
import type { ProductData } from "@/lib/openFoodFacts";
import { Shield, AlertTriangle, XCircle, Leaf, Info, TrendingUp } from "lucide-react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import type { TooltipProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

interface ResultCardProps {
  product: ProductData;
  analysis: AnalysisResult;
}

/* ── Traffic-light helpers ───────────────────────────── */
type TLStatus = "green" | "amber" | "red";

const trafficLight = (
  value: number,
  thresholds: [number, number]     // [green<, amber<, else red]
): TLStatus => {
  if (value <= thresholds[0]) return "green";
  if (value <= thresholds[1]) return "amber";
  return "red";
};

const tlStyle: Record<TLStatus, { dot: string; label: string; bg: string; border: string }> = {
  green: {
    dot:    "bg-[hsl(var(--safe))]",
    label:  "text-[hsl(var(--safe))]",
    bg:     "bg-[hsl(var(--safe-light))]",
    border: "border-[hsl(var(--safe)/0.3)]",
  },
  amber: {
    dot:    "bg-[hsl(var(--moderate))]",
    label:  "text-[hsl(var(--moderate))]",
    bg:     "bg-[hsl(var(--moderate-light))]",
    border: "border-[hsl(var(--moderate)/0.3)]",
  },
  red: {
    dot:    "bg-[hsl(var(--harmful))]",
    label:  "text-[hsl(var(--harmful))]",
    bg:     "bg-[hsl(var(--harmful-light))]",
    border: "border-[hsl(var(--harmful)/0.3)]",
  },
};

/* ── Nutrition grade colors ──────────────────────────── */
const gradeColors: Record<string, string> = {
  A: "bg-[hsl(var(--safe))] text-white",
  B: "bg-[hsl(152_50%_45%)] text-white",
  C: "bg-[hsl(var(--moderate))] text-[hsl(38_80%_20%)]",
  D: "bg-[hsl(30_80%_52%)] text-white",
  E: "bg-[hsl(var(--harmful))] text-white",
};

const scoreColor = (score: number) =>
  score >= 7
    ? "text-[hsl(var(--safe))]"
    : score >= 4
    ? "text-[hsl(var(--moderate))]"
    : "text-[hsl(var(--harmful))]";

const statusIcon = (status: string) => {
  if (status === "Healthy")  return <Shield       className="w-5 h-5 text-[hsl(var(--safe))]"     />;
  if (status === "Moderate") return <AlertTriangle className="w-5 h-5 text-[hsl(var(--moderate))]" />;
  return                            <XCircle       className="w-5 h-5 text-[hsl(var(--harmful))]"  />;
};

/* ── Pie chart colours ───────────────────────────────── */
const PIE_COLORS = ["hsl(152 65% 38%)", "hsl(43 96% 52%)", "hsl(0 72% 58%)", "hsl(200 70% 50%)"];

/* ── Custom tooltip ──────────────────────────────────── */
const CustomTooltip = ({ active, payload }: TooltipProps<ValueType, NameType>) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-card border border-border rounded-xl px-3 py-2 shadow-lg text-sm font-semibold">
      <span className="text-muted-foreground">{name}: </span>
      <span className="text-foreground">{Number(value).toFixed(1)} g</span>
    </div>
  );
};

/* ── Component ───────────────────────────────────────── */
const ResultCard = ({ product, analysis }: ResultCardProps) => {
  const n = product.nutriments;

  /* Build nutrition pie chart data */
  const pieData = [
    { name: "Protein", value: Number(n.proteins) || 0 },
    { name: "Carbs",   value: Number(n.carbohydrates) || 0 },
    { name: "Fat",     value: Number(n.fat) || 0 },
    { name: "Fiber",   value: Number(n.fiber) || 0 },
  ].filter(d => d.value > 0);

  /* Traffic-light checks (per 100 g typical thresholds) */
  const tlItems = [
    { label: "Sugars",   value: Number(n.sugars), unit: "g", tl: trafficLight(Number(n.sugars), [5, 12.5]) },
    { label: "Fat",      value: Number(n.fat),    unit: "g", tl: trafficLight(Number(n.fat),    [3, 17.5]) },
    { label: "Salt",     value: Number(n.salt),   unit: "g", tl: trafficLight(Number(n.salt),   [0.3, 1.5]) },
    { label: "Saturates",value: Number(n.saturatedFat ?? 0), unit: "g", tl: trafficLight(Number(n.saturatedFat ?? 0), [1.5, 5]) },
  ];

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      className="py-10"
    >
      <div className="container mx-auto px-4 max-w-3xl space-y-5">

        {/* ── Product info card ── */}
        <div
          className="bg-card rounded-3xl border border-border p-6 shadow-lg flex flex-col sm:flex-row gap-6"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          {product.imageUrl && (
            <div className="flex-shrink-0 mx-auto sm:mx-0">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="w-28 h-28 object-contain rounded-2xl bg-muted border border-border"
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h3 className="font-heading text-xl font-bold text-foreground leading-tight">{product.name}</h3>
                <p className="text-muted-foreground text-sm mt-0.5">{product.brand} · {product.category}</p>
              </div>
              {product.nutritionGrade && (
                <span className={`px-3 py-1.5 rounded-full text-sm font-extrabold flex-shrink-0 ${gradeColors[product.nutritionGrade] || "bg-muted text-muted-foreground"}`}>
                  {product.nutritionGrade}
                </span>
              )}
            </div>

            {/* Key nutriments */}
            <div className="grid grid-cols-3 gap-2 mt-3">
              {[
                { label: "Calories", value: `${n.energy ?? "–"} kcal` },
                { label: "Sugars",   value: `${n.sugars ?? "–"} g` },
                { label: "Fat",      value: `${n.fat ?? "–"} g` },
              ].map(item => (
                <div key={item.label} className="bg-muted/70 rounded-xl px-3 py-2.5 text-center">
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="font-bold text-foreground text-sm mt-0.5">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Health Score card ── */}
        <div
          className="bg-card rounded-3xl border border-border p-6 shadow-lg"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <div className="flex items-center justify-between mb-5">
            <h4 className="font-heading text-lg font-bold text-foreground flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" /> Health Score
            </h4>
            <div className="flex items-center gap-2">
              {statusIcon(analysis.status)}
              <span className="font-semibold text-foreground">{analysis.status}</span>
            </div>
          </div>

          <div className="flex items-center gap-5 mb-4">
            <div className={`text-6xl font-heading font-extrabold ${scoreColor(analysis.healthScore)} leading-none`}>
              {analysis.healthScore}
              <span className="text-2xl text-muted-foreground font-medium">/10</span>
            </div>
            <div className="flex-1">
              <div className="w-full h-4 rounded-full bg-muted overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${analysis.healthScore * 10}%` }}
                  transition={{ duration: 1.2, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    analysis.healthScore >= 7
                      ? "bg-[hsl(var(--safe))]"
                      : analysis.healthScore >= 4
                      ? "bg-[hsl(var(--moderate))]"
                      : "bg-[hsl(var(--harmful))]"
                  }`}
                  style={{
                    boxShadow:
                      analysis.healthScore >= 7
                        ? "0 0 10px hsl(152 65% 38% / 0.4)"
                        : analysis.healthScore >= 4
                        ? "0 0 10px hsl(43 96% 52% / 0.4)"
                        : "0 0 10px hsl(0 72% 51% / 0.4)",
                  }}
                />
              </div>
              <p className="text-sm text-muted-foreground mt-2">{analysis.summary}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-2">
            <Leaf className={`w-4 h-4 ${analysis.isVegan ? "text-[hsl(var(--safe))]" : "text-muted-foreground"}`} />
            <span className="text-sm text-muted-foreground">
              {analysis.isVegan ? "Vegan-friendly" : "Contains animal-derived ingredients"}
            </span>
          </div>
        </div>

        {/* ── Traffic Light System ── */}
        <div
          className="bg-card rounded-3xl border border-border p-6 shadow-lg"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <h4 className="font-heading text-lg font-bold text-foreground mb-4 flex items-center gap-2">
            🚦 Traffic Light Indicators
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {tlItems.map(({ label, value, unit, tl }) => {
              const s = tlStyle[tl];
              return (
                <motion.div
                  key={label}
                  whileHover={{ y: -3 }}
                  className={`${s.bg} ${s.border} border rounded-2xl p-4 text-center flex flex-col items-center gap-2`}
                >
                  <div className={`w-4 h-4 rounded-full ${s.dot} shadow-sm`} />
                  <p className="text-xs text-muted-foreground font-medium">{label}</p>
                  <p className={`text-lg font-extrabold font-heading ${s.label}`}>
                    {isNaN(value) ? "–" : value.toFixed(1)}
                    <span className="text-sm font-medium ml-0.5">{unit}</span>
                  </p>
                </motion.div>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground mt-3 text-center">Per 100 g · Green = Low · Amber = Medium · Red = High</p>
        </div>

        {/* ── Nutrition Pie Chart ── */}
        {pieData.length > 0 && (
          <div
            className="bg-card rounded-3xl border border-border p-6 shadow-lg"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <h4 className="font-heading text-lg font-bold text-foreground mb-4">Macronutrient Breakdown</h4>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={900}
                >
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={10}
                  formatter={(value) => (
                    <span className="text-sm text-foreground font-medium">{value}</span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* ── Warnings ── */}
        {analysis.warnings.length > 0 && (
          <div
            className="bg-card rounded-3xl border border-border p-6 shadow-lg"
            style={{ boxShadow: "var(--shadow-card)" }}
          >
            <h4 className="font-heading text-lg font-bold text-foreground mb-3 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[hsl(var(--moderate))]" /> Warnings
            </h4>
            <div className="flex flex-wrap gap-2">
              {analysis.warnings.map(w => (
                <span
                  key={w}
                  className="inline-flex items-center gap-1.5 bg-[hsl(var(--moderate-light))] text-[hsl(var(--moderate))] border border-[hsl(var(--moderate)/0.2)] px-3 py-1.5 rounded-full text-sm font-medium"
                >
                  <Info className="w-3.5 h-3.5" /> {w}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── Ingredients ── */}
        <div
          className="bg-card rounded-3xl border border-border p-6 shadow-lg"
          style={{ boxShadow: "var(--shadow-card)" }}
        >
          <h4 className="font-heading text-lg font-bold text-foreground mb-3">Ingredient Analysis</h4>
          <div className="flex flex-wrap gap-2">
            {analysis.ingredients.map((ing, i) => {
              const map = {
                safe:     "bg-[hsl(var(--safe-light))]     text-[hsl(var(--safe))]     border-[hsl(var(--safe)/0.2)]",
                moderate: "bg-[hsl(var(--moderate-light))] text-[hsl(var(--moderate))] border-[hsl(var(--moderate)/0.2)]",
                harmful:  "bg-[hsl(var(--harmful-light))]  text-[hsl(var(--harmful))]  border-[hsl(var(--harmful)/0.2)]",
              };
              return (
                <span key={i} className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${map[ing.status]}`}>
                  {ing.name}
                </span>
              );
            })}
          </div>
          {analysis.ingredients.length === 0 && (
            <p className="text-sm text-muted-foreground">No ingredient data available for this product.</p>
          )}
        </div>

      </div>
    </motion.section>
  );
};

export default ResultCard;
